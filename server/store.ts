import crypto from 'crypto';
import mongoose from 'mongoose';
import {
  AnnouncementModel,
  ArticleModel,
  BookmarkModel,
  DuaModel,
  LearningProgressModel,
  UserModel,
  WorshipModel,
} from './models.ts';

export type UserRole = 'user' | 'admin';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl: string;
  preferences: {
    language: 'en' | 'ar' | 'am' | 'om';
    theme: 'light' | 'dark';
    city: string;
    country: string;
    lat: number;
    lng: number;
    method: number;
    school: number;
    quranFontSize: number;
    reciter: string;
  };
  createdAt: string;
}

export interface StoredBookmark {
  id: string;
  userId: string;
  type: 'quran' | 'dua';
  refId: string;
  title: string;
  subtitle: string;
  arabic: string;
  translation: string;
  createdAt: string;
}

export interface StoredWorship {
  userId: string;
  date: string;
  prayers: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  quranPages: number;
  dhikrCount: number;
  adhkarMorning: boolean;
  adhkarEvening: boolean;
  goalQuranPages: number;
  goalDhikr: number;
}

export interface StoredLearning {
  userId: string;
  completedLessons: string[];
  quizScores: Record<string, number>;
}

export interface StoredArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  body: string;
  reference: string;
  readMinutes: number;
  published: boolean;
  createdAt: string;
}

export interface StoredAnnouncement {
  id: string;
  title: string;
  message: string;
  category: 'community' | 'reminder' | 'update';
  active: boolean;
  createdAt: string;
}

export interface StoredDua {
  id: string;
  category: string;
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  amharic: string;
  afaanOromo: string;
  reference: string;
  repeat: number;
}

export const defaultPreferences = () => ({
  language: 'en' as const,
  theme: 'light' as const,
  city: 'Addis Ababa',
  country: 'Ethiopia',
  lat: 9.03,
  lng: 38.74,
  method: 3,
  school: 0,
  quranFontSize: 28,
  reciter: 'ar.alafasy',
});

// Authentic seeded editorial articles grounded in classical sources
const seedArticles: StoredArticle[] = [
  {
    id: 'art-khushu',
    title: 'Cultivating Khushu in Daily Salah',
    category: 'Prayer',
    summary: 'Practical prophetic habits for restoring stillness and presence of heart during the five daily prayers.',
    body: 'Khushu begins before saying Allahu Akbar. Arriving calmly, perfecting wudu with awareness, removing visual distractions, and pausing briefly between each posture allows the heart to meet the words being recited. Ibn al-Qayyim notes that reflecting on the meanings of Al-Fatihah transforms prayer from routine into a direct conversation with Allah.',
    reference: 'Sahih Muslim 395; Surah Al-Mu’minun 23:1–2',
    readMinutes: 5,
    published: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'art-ethiopia-hijrah',
    title: 'The First Hijrah to Abyssinia (Habasha)',
    category: 'History',
    summary: 'How early Muslims sought refuge in the Horn of Africa under the just ruler An-Najashi.',
    body: 'In the fifth year of Prophethood, when persecution in Makkah intensified, the Prophet (peace be upon him) advised his companions to migrate to Abyssinia (modern-day Ethiopia and Eritrea), describing it as a land ruled by a king under whom no one is wronged. Ja’far ibn Abi Talib recited Surah Maryam before the court, marking one of the earliest chapters of Islam in Africa.',
    reference: 'Sirat Ibn Hisham; Musnad Ahmad 1740',
    readMinutes: 6,
    published: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'art-dhikr-tranquility',
    title: 'Remembrance of Allah as a Daily Anchor',
    category: 'Spirituality',
    summary: 'Why short, consistent morning and evening adhkar steady the mind amid modern noise.',
    body: 'The Quran reminds us: "Verily, in the remembrance of Allah do hearts find rest" (13:28). Authentic morning and evening adhkar from Hisn al-Muslim anchor the believer at the transitions of dawn and dusk—opening the day with gratitude and closing it with forgiveness and trust.',
    reference: 'Surah Ar-Ra’d 13:28; Hisn al-Muslim',
    readMinutes: 4,
    published: true,
    createdAt: new Date().toISOString(),
  },
];

const seedAnnouncements: StoredAnnouncement[] = [
  {
    id: 'ann-welcome',
    title: 'Welcome to NOOR',
    message: 'All core features—Quran reading, live prayer times, Qibla compass, Adhkar, and Tasbih—work without an account and cache offline for daily use.',
    category: 'reminder',
    active: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'ann-ethiopia',
    title: 'Ethiopia City & Amharic Support',
    message: 'Select Addis Ababa, Dire Dawa, Harar, Bahir Dar, Jimma, Adama, Hawassa, Mekelle, Dessie, or Gondar for localized prayer timetables and Amharic Quran translation.',
    category: 'update',
    active: true,
    createdAt: new Date().toISOString(),
  },
];

const seedDuas: StoredDua[] = [];

// In-memory store used cleanly when MONGODB_URI is not configured
const mem = {
  users: new Map<string, StoredUser>(),
  bookmarks: new Map<string, StoredBookmark>(),
  worship: new Map<string, StoredWorship>(),
  learning: new Map<string, StoredLearning>(),
  articles: new Map<string, StoredArticle>(seedArticles.map((a) => [a.id, a])),
  announcements: new Map<string, StoredAnnouncement>(seedAnnouncements.map((a) => [a.id, a])),
  duas: new Map<string, StoredDua>(seedDuas.map((d) => [d.id, d])),
};

let mongoConnected = false;

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    return false;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    mongoConnected = true;
    await seedMongoIfEmpty();
    return true;
  } catch (err) {
    console.warn('MongoDB Atlas connection failed; running in memory preview mode.', (err as Error).message);
    mongoConnected = false;
    return false;
  }
}

async function seedMongoIfEmpty() {
  if (!mongoConnected) return;
  const articleCount = await ArticleModel.countDocuments();
  if (articleCount === 0) {
    await ArticleModel.insertMany(seedArticles.map(({ id: _id, createdAt: _c, ...rest }) => rest));
  }
  const annCount = await AnnouncementModel.countDocuments();
  if (annCount === 0) {
    await AnnouncementModel.insertMany(seedAnnouncements.map(({ id: _id, createdAt: _c, ...rest }) => rest));
  }
}

export function isMongoConnected(): boolean {
  return mongoConnected;
}

function mapUserDoc(doc: any): StoredUser {
  return {
    id: String(doc._id),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role,
    avatarUrl: doc.avatarUrl || '',
    preferences: { ...defaultPreferences(), ...(doc.preferences || {}) },
    createdAt: new Date(doc.createdAt || Date.now()).toISOString(),
  };
}

export const db = {
  async countAdmins(): Promise<number> {
    if (mongoConnected) return UserModel.countDocuments({ role: 'admin' });
    return [...mem.users.values()].filter((u) => u.role === 'admin').length;
  },

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.toLowerCase().trim();
    if (mongoConnected) {
      const doc = await UserModel.findOne({ email: normalized }).lean();
      return doc ? mapUserDoc(doc) : null;
    }
    for (const u of mem.users.values()) {
      if (u.email === normalized) return u;
    }
    return null;
  },

  async findUserById(id: string): Promise<StoredUser | null> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).lean();
      return doc ? mapUserDoc(doc) : null;
    }
    return mem.users.get(id) || null;
  },

  async createUser(input: { name: string; email: string; passwordHash: string; role: UserRole }): Promise<StoredUser> {
    if (mongoConnected) {
      const doc = await UserModel.create({
        name: input.name,
        email: input.email.toLowerCase().trim(),
        passwordHash: input.passwordHash,
        role: input.role,
        preferences: defaultPreferences(),
      });
      return mapUserDoc(doc.toObject());
    }
    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: input.name,
      email: input.email.toLowerCase().trim(),
      passwordHash: input.passwordHash,
      role: input.role,
      avatarUrl: '',
      preferences: defaultPreferences(),
      createdAt: new Date().toISOString(),
    };
    mem.users.set(user.id, user);
    return user;
  },

  async updateUser(id: string, patch: { name?: string; avatarUrl?: string; role?: UserRole; preferences?: Partial<StoredUser['preferences']> }): Promise<StoredUser | null> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return null;
      const existing = await UserModel.findById(id);
      if (!existing) return null;
      if (patch.name !== undefined) existing.name = patch.name;
      if (patch.avatarUrl !== undefined) existing.avatarUrl = patch.avatarUrl;
      if (patch.role !== undefined) existing.role = patch.role;
      if (patch.preferences) {
        existing.preferences = { ...(existing.preferences?.toObject?.() || existing.preferences || defaultPreferences()), ...patch.preferences };
      }
      await existing.save();
      return mapUserDoc(existing.toObject());
    }
    const user = mem.users.get(id);
    if (!user) return null;
    if (patch.name !== undefined) user.name = patch.name;
    if (patch.avatarUrl !== undefined) user.avatarUrl = patch.avatarUrl;
    if (patch.role !== undefined) user.role = patch.role;
    if (patch.preferences) user.preferences = { ...user.preferences, ...patch.preferences };
    mem.users.set(id, user);
    return user;
  },

  async listUsers(): Promise<Omit<StoredUser, 'passwordHash'>[]> {
    if (mongoConnected) {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d) => {
        const { passwordHash: _p, ...safe } = mapUserDoc(d);
        return safe;
      });
    }
    return [...mem.users.values()].map(({ passwordHash: _p, ...safe }) => safe);
  },

  async listBookmarks(userId: string): Promise<StoredBookmark[]> {
    if (mongoConnected) {
      const docs = await BookmarkModel.find({ userId }).sort({ createdAt: -1 }).lean();
      return docs.map((d: any) => ({
        id: String(d._id),
        userId: d.userId,
        type: d.type,
        refId: d.refId,
        title: d.title,
        subtitle: d.subtitle || '',
        arabic: d.arabic || '',
        translation: d.translation || '',
        createdAt: new Date(d.createdAt || Date.now()).toISOString(),
      }));
    }
    return [...mem.bookmarks.values()].filter((b) => b.userId === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async addBookmark(userId: string, item: Omit<StoredBookmark, 'id' | 'userId' | 'createdAt'>): Promise<StoredBookmark> {
    if (mongoConnected) {
      const doc = await BookmarkModel.create({ userId, ...item });
      return {
        id: String(doc._id),
        userId,
        type: doc.type,
        refId: doc.refId,
        title: doc.title,
        subtitle: doc.subtitle || '',
        arabic: doc.arabic || '',
        translation: doc.translation || '',
        createdAt: new Date(doc.createdAt || Date.now()).toISOString(),
      };
    }
    const b: StoredBookmark = {
      id: crypto.randomUUID(),
      userId,
      ...item,
      createdAt: new Date().toISOString(),
    };
    mem.bookmarks.set(b.id, b);
    return b;
  },

  async deleteBookmark(userId: string, id: string): Promise<boolean> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await BookmarkModel.deleteOne({ _id: id, userId });
      return res.deletedCount > 0;
    }
    const existing = mem.bookmarks.get(id);
    if (!existing || existing.userId !== userId) return false;
    mem.bookmarks.delete(id);
    return true;
  },

  async listWorship(userId: string): Promise<StoredWorship[]> {
    if (mongoConnected) {
      const docs = await WorshipModel.find({ userId }).sort({ date: -1 }).limit(60).lean();
      return docs.map((d: any) => ({
        userId: d.userId,
        date: d.date,
        prayers: d.prayers,
        quranPages: d.quranPages || 0,
        dhikrCount: d.dhikrCount || 0,
        adhkarMorning: Boolean(d.adhkarMorning),
        adhkarEvening: Boolean(d.adhkarEvening),
        goalQuranPages: d.goalQuranPages || 4,
        goalDhikr: d.goalDhikr || 100,
      }));
    }
    return [...mem.worship.values()].filter((w) => w.userId === userId).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 60);
  },

  async upsertWorship(record: StoredWorship): Promise<StoredWorship> {
    if (mongoConnected) {
      await WorshipModel.findOneAndUpdate(
        { userId: record.userId, date: record.date },
        { $set: record },
        { upsert: true, new: true }
      );
      return record;
    }
    mem.worship.set(`${record.userId}:${record.date}`, record);
    return record;
  },

  async getLearning(userId: string): Promise<StoredLearning> {
    if (mongoConnected) {
      const doc: any = await LearningProgressModel.findOne({ userId }).lean();
      return doc
        ? { userId, completedLessons: doc.completedLessons || [], quizScores: doc.quizScores || {} }
        : { userId, completedLessons: [], quizScores: {} };
    }
    return mem.learning.get(userId) || { userId, completedLessons: [], quizScores: {} };
  },

  async saveLearning(data: StoredLearning): Promise<StoredLearning> {
    if (mongoConnected) {
      await LearningProgressModel.findOneAndUpdate({ userId: data.userId }, { $set: data }, { upsert: true });
      return data;
    }
    mem.learning.set(data.userId, data);
    return data;
  },

  async listArticles(onlyPublished = true): Promise<StoredArticle[]> {
    if (mongoConnected) {
      const docs = await ArticleModel.find(onlyPublished ? { published: true } : {}).sort({ createdAt: -1 }).lean();
      return docs.map((d: any) => ({
        id: String(d._id),
        title: d.title,
        category: d.category,
        summary: d.summary,
        body: d.body,
        reference: d.reference,
        readMinutes: d.readMinutes || 4,
        published: Boolean(d.published),
        createdAt: new Date(d.createdAt || Date.now()).toISOString(),
      }));
    }
    return [...mem.articles.values()]
      .filter((a) => !onlyPublished || a.published)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createArticle(input: Omit<StoredArticle, 'id' | 'createdAt'>): Promise<StoredArticle> {
    if (mongoConnected) {
      const d: any = await ArticleModel.create(input);
      return { id: String(d._id), ...input, createdAt: new Date(d.createdAt || Date.now()).toISOString() };
    }
    const a: StoredArticle = { id: crypto.randomUUID(), ...input, createdAt: new Date().toISOString() };
    mem.articles.set(a.id, a);
    return a;
  },

  async deleteArticle(id: string): Promise<boolean> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await ArticleModel.deleteOne({ _id: id });
      return res.deletedCount > 0;
    }
    return mem.articles.delete(id);
  },

  async listAnnouncements(onlyActive = true): Promise<StoredAnnouncement[]> {
    if (mongoConnected) {
      const docs = await AnnouncementModel.find(onlyActive ? { active: true } : {}).sort({ createdAt: -1 }).lean();
      return docs.map((d: any) => ({
        id: String(d._id),
        title: d.title,
        message: d.message,
        category: d.category || 'reminder',
        active: Boolean(d.active),
        createdAt: new Date(d.createdAt || Date.now()).toISOString(),
      }));
    }
    return [...mem.announcements.values()]
      .filter((a) => !onlyActive || a.active)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createAnnouncement(input: Omit<StoredAnnouncement, 'id' | 'createdAt'>): Promise<StoredAnnouncement> {
    if (mongoConnected) {
      const d: any = await AnnouncementModel.create(input);
      return { id: String(d._id), ...input, createdAt: new Date(d.createdAt || Date.now()).toISOString() };
    }
    const a: StoredAnnouncement = { id: crypto.randomUUID(), ...input, createdAt: new Date().toISOString() };
    mem.announcements.set(a.id, a);
    return a;
  },

  async deleteAnnouncement(id: string): Promise<boolean> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await AnnouncementModel.deleteOne({ _id: id });
      return res.deletedCount > 0;
    }
    return mem.announcements.delete(id);
  },

  async listDuas(): Promise<StoredDua[]> {
    if (mongoConnected) {
      const docs = await DuaModel.find().sort({ createdAt: -1 }).lean();
      return docs.map((d: any) => ({
        id: String(d._id),
        category: d.category,
        title: d.title,
        arabic: d.arabic,
        transliteration: d.transliteration || '',
        english: d.english,
        amharic: d.amharic || '',
        afaanOromo: d.afaanOromo || '',
        reference: d.reference,
        repeat: d.repeat || 1,
      }));
    }
    return [...mem.duas.values()];
  },

  async createDua(input: Omit<StoredDua, 'id'>): Promise<StoredDua> {
    if (mongoConnected) {
      const d: any = await DuaModel.create(input);
      return { id: String(d._id), ...input };
    }
    const item: StoredDua = { id: crypto.randomUUID(), ...input };
    mem.duas.set(item.id, item);
    return item;
  },

  async deleteDua(id: string): Promise<boolean> {
    if (mongoConnected) {
      if (!mongoose.isValidObjectId(id)) return false;
      const res = await DuaModel.deleteOne({ _id: id });
      return res.deletedCount > 0;
    }
    return mem.duas.delete(id);
  },

  async getStats() {
    if (mongoConnected) {
      const [users, bookmarks, articles, announcements, duas, worshipEntries] = await Promise.all([
        UserModel.countDocuments(),
        BookmarkModel.countDocuments(),
        ArticleModel.countDocuments(),
        AnnouncementModel.countDocuments(),
        DuaModel.countDocuments(),
        WorshipModel.countDocuments(),
      ]);
      return { users, bookmarks, articles, announcements, duas, worshipEntries };
    }
    return {
      users: mem.users.size,
      bookmarks: mem.bookmarks.size,
      articles: mem.articles.size,
      announcements: mem.announcements.size,
      duas: mem.duas.size,
      worshipEntries: mem.worship.size,
    };
  },
};
