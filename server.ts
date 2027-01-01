import bcrypt from 'bcryptjs';
import cors from 'cors';
import crypto from 'crypto';
import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import { connectDatabase, db, isMongoConnected, StoredUser } from './server/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const JWT_SECRET = process.env.JWT_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const NODE_ENV = process.env.NODE_ENV || 'development';

interface AuthPayload {
  sub: string;
  email: string;
  role: 'user' | 'admin';
}

interface AuthedRequest extends Request {
  auth?: AuthPayload;
}

function sanitizeUser(u: StoredUser) {
  const { passwordHash: _p, ...safe } = u;
  return safe;
}

function signToken(u: StoredUser): string {
  return jwt.sign({ sub: u.id, email: u.email, role: u.role }, JWT_SECRET, { expiresIn: '7d' });
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET) as AuthPayload;
    req.auth = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
}

async function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  requireAuth(req, res, async () => {
    if (!req.auth) return;
    const user = await db.findUserById(req.auth.sub);
    if (!user || user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator access required.' });
      return;
    }
    req.auth.role = user.role;
    next();
  });
}

// Zod validation schemas
const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128),
});

const setupAdminSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(128),
  setupCode: z.string().optional(),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  avatarUrl: z
    .string()
    .max(200_000)
    .refine(
      (v) => v === '' || v.startsWith('https://') || v.startsWith('data:image/png;base64,') || v.startsWith('data:image/jpeg;base64,') || v.startsWith('data:image/webp;base64,'),
      'Avatar must be an https URL or image data URI'
    )
    .optional(),
  preferences: z
    .object({
      language: z.enum(['en', 'ar', 'am', 'om']).optional(),
      theme: z.enum(['light', 'dark']).optional(),
      city: z.string().trim().min(1).max(80).optional(),
      country: z.string().trim().min(1).max(80).optional(),
      lat: z.number().min(-90).max(90).optional(),
      lng: z.number().min(-180).max(180).optional(),
      method: z.number().int().min(0).max(23).optional(),
      school: z.number().int().min(0).max(1).optional(),
      quranFontSize: z.number().int().min(18).max(52).optional(),
      reciter: z.string().trim().min(2).max(60).optional(),
    })
    .optional(),
});

const bookmarkSchema = z.object({
  type: z.enum(['quran', 'dua']),
  refId: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().max(160).optional().default(''),
  arabic: z.string().max(2500).optional().default(''),
  translation: z.string().max(2500).optional().default(''),
});

const worshipSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  prayers: z.object({
    fajr: z.boolean(),
    dhuhr: z.boolean(),
    asr: z.boolean(),
    maghrib: z.boolean(),
    isha: z.boolean(),
  }),
  quranPages: z.number().int().min(0).max(604),
  dhikrCount: z.number().int().min(0).max(100000),
  adhkarMorning: z.boolean(),
  adhkarEvening: z.boolean(),
  goalQuranPages: z.number().int().min(1).max(100),
  goalDhikr: z.number().int().min(10).max(10000),
});

const learningSchema = z.object({
  completedLessons: z.array(z.string().max(80)).max(200),
  quizScores: z.record(z.string().max(80), z.number().min(0).max(100)),
});

const articleSchema = z.object({
  title: z.string().trim().min(3).max(140),
  category: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(400),
  body: z.string().trim().min(20).max(8000),
  reference: z.string().trim().min(3).max(200),
  readMinutes: z.number().int().min(1).max(60).default(4),
  published: z.boolean().default(true),
});

const announcementSchema = z.object({
  title: z.string().trim().min(3).max(120),
  message: z.string().trim().min(5).max(800),
  category: z.enum(['community', 'reminder', 'update']).default('reminder'),
  active: z.boolean().default(true),
});

const duaSchema = z.object({
  category: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(140),
  arabic: z.string().trim().min(2).max(2500),
  transliteration: z.string().max(2500).optional().default(''),
  english: z.string().trim().min(2).max(2500),
  amharic: z.string().max(2500).optional().default(''),
  afaanOromo: z.string().max(2500).optional().default(''),
  reference: z.string().trim().min(3).max(200),
  repeat: z.number().int().min(1).max(100).default(1),
});

async function startServer() {
  await connectDatabase();

  const app = express();
  app.set('trust proxy', 1);

  // Security headers allowing iframe preview & external Islamic audio/APIs
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false,
    })
  );

  // CORS without wildcard on credentialed/auth APIs
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const appUrl = process.env.APP_URL;
        const allowed =
          origin.includes('localhost') ||
          origin.includes('127.0.0.1') ||
          origin.endsWith('.run.app') ||
          origin.endsWith('.vercel.app') ||
          (appUrl && origin === appUrl);
        callback(null, Boolean(allowed));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '512kb' }));

  // Rate limiters
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again shortly.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many sign-in attempts. Please wait a few minutes.' },
  });

  app.use('/api', apiLimiter);

  // Health & public status
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', database: isMongoConnected() ? 'mongodb' : 'memory' });
  });

  app.get('/api/config/status', async (_req, res) => {
    const adminCount = await db.countAdmins();
    res.json({
      database: isMongoConnected() ? 'mongodb' : 'memory',
      adminInitialized: adminCount > 0,
      adminCodeRequired: Boolean(process.env.ADMIN_SETUP_CODE?.trim()),
    });
  });

  // Auth routes
  app.post('/api/auth/register', authLimiter, async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration data.' });
      return;
    }
    const existing = await db.findUserByEmail(parsed.data.email);
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await db.createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: 'user',
    });
    res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
  });

  app.post('/api/auth/login', authLimiter, async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email and password.' });
      return;
    }
    const user = await db.findUserByEmail(parsed.data.email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    res.json({ token: signToken(user), user: sanitizeUser(user) });
  });

  app.post('/api/auth/setup-admin', authLimiter, async (req, res) => {
    const parsed = setupAdminSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid admin details.' });
      return;
    }
    const envCode = process.env.ADMIN_SETUP_CODE?.trim();
    const adminCount = await db.countAdmins();

    if (envCode) {
      if (!parsed.data.setupCode || !safeCompare(parsed.data.setupCode, envCode)) {
        res.status(403).json({ error: 'Invalid administrator setup code.' });
        return;
      }
    } else if (adminCount > 0) {
      res.status(403).json({ error: 'An administrator account has already been configured.' });
      return;
    }

    const existing = await db.findUserByEmail(parsed.data.email);
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    let user: StoredUser;
    if (existing) {
      const updated = await db.updateUser(existing.id, { name: parsed.data.name, role: 'admin' });
      user = updated!;
    } else {
      user = await db.createUser({
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: 'admin',
      });
    }
    res.status(201).json({ token: signToken(user), user: sanitizeUser(user) });
  });

  app.post('/api/auth/forgot-password', authLimiter, (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    // Never reveal whether an email exists in the system
    res.json({
      message: 'If an account matches that email, password reset instructions require an SMTP provider configured on your server.',
    });
  });

  app.get('/api/auth/me', requireAuth, async (req: AuthedRequest, res) => {
    const user = await db.findUserById(req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  app.put('/api/auth/profile', requireAuth, async (req: AuthedRequest, res) => {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile update.' });
      return;
    }
    const updated = await db.updateUser(req.auth!.sub, parsed.data);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  // Bookmarks
  app.get('/api/bookmarks', requireAuth, async (req: AuthedRequest, res) => {
    const items = await db.listBookmarks(req.auth!.sub);
    res.json({ bookmarks: items });
  });

  app.post('/api/bookmarks', requireAuth, async (req: AuthedRequest, res) => {
    const parsed = bookmarkSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid bookmark entry.' });
      return;
    }
    const created = await db.addBookmark(req.auth!.sub, parsed.data);
    res.status(201).json({ bookmark: created });
  });

  app.delete('/api/bookmarks/:id', requireAuth, async (req: AuthedRequest, res) => {
    const deleted = await db.deleteBookmark(req.auth!.sub, req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Bookmark not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Worship tracker
  app.get('/api/worship', requireAuth, async (req: AuthedRequest, res) => {
    const records = await db.listWorship(req.auth!.sub);
    res.json({ records });
  });

  app.put('/api/worship', requireAuth, async (req: AuthedRequest, res) => {
    const parsed = worshipSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid worship tracking record.' });
      return;
    }
    const saved = await db.upsertWorship({ userId: req.auth!.sub, ...parsed.data });
    res.json({ record: saved });
  });

  // Learning progress
  app.get('/api/learning/progress', requireAuth, async (req: AuthedRequest, res) => {
    const progress = await db.getLearning(req.auth!.sub);
    res.json({ progress });
  });

  app.put('/api/learning/progress', requireAuth, async (req: AuthedRequest, res) => {
    const parsed = learningSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid learning progress data.' });
      return;
    }
    const progress = await db.saveLearning({ userId: req.auth!.sub, ...parsed.data });
    res.json({ progress });
  });

  // Public content endpoints
  app.get('/api/content/articles', async (_req, res) => {
    const articles = await db.listArticles(true);
    res.json({ articles });
  });

  app.get('/api/content/announcements', async (_req, res) => {
    const announcements = await db.listAnnouncements(true);
    res.json({ announcements });
  });

  app.get('/api/content/duas', async (_req, res) => {
    const duas = await db.listDuas();
    res.json({ duas });
  });

  // Admin routes (role-protected)
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    const stats = await db.getStats();
    res.json({ stats, database: isMongoConnected() ? 'mongodb' : 'memory' });
  });

  app.get('/api/admin/users', requireAdmin, async (_req, res) => {
    const users = await db.listUsers();
    res.json({ users });
  });

  app.patch('/api/admin/users/:id/role', requireAdmin, async (req: AuthedRequest, res) => {
    const role = req.body?.role;
    if (role !== 'user' && role !== 'admin') {
      res.status(400).json({ error: 'Role must be user or admin.' });
      return;
    }
    const updated = await db.updateUser(req.params.id, { role });
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user: sanitizeUser(updated) });
  });

  app.post('/api/admin/articles', requireAdmin, async (req, res) => {
    const parsed = articleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article.' });
      return;
    }
    const created = await db.createArticle(parsed.data);
    res.status(201).json({ article: created });
  });

  app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    const ok = await db.deleteArticle(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/announcements', requireAdmin, async (req, res) => {
    const parsed = announcementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid announcement.' });
      return;
    }
    const created = await db.createAnnouncement(parsed.data);
    res.status(201).json({ announcement: created });
  });

  app.delete('/api/admin/announcements/:id', requireAdmin, async (req, res) => {
    const ok = await db.deleteAnnouncement(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Announcement not found.' });
      return;
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/duas', requireAdmin, async (req, res) => {
    const parsed = duaSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid Dua entry.' });
      return;
    }
    const created = await db.createDua(parsed.data);
    res.status(201).json({ dua: created });
  });

  app.delete('/api/admin/duas/:id', requireAdmin, async (req, res) => {
    const ok = await db.deleteDua(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Dua not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Mount Vite middleware in dev or serve static dist in production
  if (NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOOR server listening on http://localhost:${PORT} (${isMongoConnected() ? 'MongoDB Atlas' : 'Memory preview store'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NOOR server:', err);
  process.exit(1);
});
