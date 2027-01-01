import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CITIES, CityPreset } from '../lib/cities';
import { LANGUAGES, LangCode, TRANSLATIONS } from '../lib/i18n';

export interface UserPreferences {
  language: LangCode;
  theme: 'light' | 'dark';
  city: string;
  country: string;
  lat: number;
  lng: number;
  method: number;
  school: number;
  quranFontSize: number;
  reciter: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatarUrl: string;
  preferences: UserPreferences;
  createdAt: string;
}

export interface BookmarkItem {
  id: string;
  type: 'quran' | 'dua';
  refId: string;
  title: string;
  subtitle: string;
  arabic: string;
  translation: string;
  createdAt: string;
}

export interface WorshipRecord {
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

export interface LastReadPosition {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  updatedAt: string;
}

const DEFAULT_PREFS: UserPreferences = {
  language: 'en',
  theme: 'light',
  city: CITIES[0].name,
  country: CITIES[0].country,
  lat: CITIES[0].lat,
  lng: CITIES[0].lng,
  method: 3,
  school: 0,
  quranFontSize: 28,
  reciter: 'ar.alafasy',
};

const STORAGE_PREFS = 'noor_prefs_v1';
const STORAGE_BOOKMARKS = 'noor_bookmarks_v1';
const STORAGE_WORSHIP = 'noor_worship_v1';
const STORAGE_LEARNING = 'noor_learning_v1';
const STORAGE_LAST_READ = 'noor_last_read_v1';

function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function emptyWorship(date = todayKey()): WorshipRecord {
  return {
    date,
    prayers: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    quranPages: 0,
    dhikrCount: 0,
    adhkarMorning: false,
    adhkarEvening: false,
    goalQuranPages: 4,
    goalDhikr: 100,
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface AppContextValue {
  prefs: UserPreferences;
  updatePrefs: (patch: Partial<UserPreferences>) => void;
  setCity: (city: CityPreset) => void;
  detectGpsLocation: () => Promise<{ ok: boolean; message: string }>;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
  // Auth (in-memory JWT token — never stored in localStorage)
  token: string | null;
  user: AuthUser | null;
  authHeaders: () => Record<string, string>;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  setupAdmin: (name: string, email: string, password: string, setupCode?: string) => Promise<AuthUser>;
  logout: () => void;
  updateProfile: (patch: { name?: string; avatarUrl?: string }) => Promise<void>;
  // Bookmarks
  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  isBookmarked: (type: 'quran' | 'dua', refId: string) => boolean;
  // Worship
  worshipRecords: Record<string, WorshipRecord>;
  todayWorship: WorshipRecord;
  saveWorship: (record: WorshipRecord) => Promise<void>;
  // Learning
  completedLessons: string[];
  quizScores: Record<string, number>;
  toggleLessonComplete: (lessonId: string) => Promise<void>;
  recordQuizScore: (quizId: string, score: number) => Promise<void>;
  // Quran position
  lastRead: LastReadPosition | null;
  setLastRead: (pos: LastReadPosition) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(() => ({
    ...DEFAULT_PREFS,
    ...readJson<Partial<UserPreferences>>(STORAGE_PREFS, {}),
  }));
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    readJson<BookmarkItem[]>(STORAGE_BOOKMARKS, [])
  );
  const [worshipRecords, setWorshipRecords] = useState<Record<string, WorshipRecord>>(() =>
    readJson<Record<string, WorshipRecord>>(STORAGE_WORSHIP, {})
  );
  const [learning, setLearning] = useState<{ completedLessons: string[]; quizScores: Record<string, number> }>(() =>
    readJson(STORAGE_LEARNING, { completedLessons: [], quizScores: {} })
  );
  const [lastRead, setLastReadState] = useState<LastReadPosition | null>(() =>
    readJson<LastReadPosition | null>(STORAGE_LAST_READ, null)
  );

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs.theme]);

  // Sync language & RTL/LTR direction on <html>
  const dir = useMemo<'ltr' | 'rtl'>(() => {
    return LANGUAGES.find((l) => l.code === prefs.language)?.dir || 'ltr';
  }, [prefs.language]);

  useEffect(() => {
    document.documentElement.lang = prefs.language;
    document.documentElement.dir = dir;
  }, [prefs.language, dir]);

  // Persist local preferences
  useEffect(() => {
    localStorage.setItem(STORAGE_PREFS, JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    if (!user) localStorage.setItem(STORAGE_BOOKMARKS, JSON.stringify(bookmarks));
  }, [bookmarks, user]);

  useEffect(() => {
    if (!user) localStorage.setItem(STORAGE_WORSHIP, JSON.stringify(worshipRecords));
  }, [worshipRecords, user]);

  useEffect(() => {
    if (!user) localStorage.setItem(STORAGE_LEARNING, JSON.stringify(learning));
  }, [learning, user]);

  const t = useCallback(
    (key: string) => TRANSLATIONS[prefs.language]?.[key] || TRANSLATIONS.en[key] || key,
    [prefs.language]
  );

  const authHeaders = useCallback((): Record<string, string> => {
    return token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
  }, [token]);

  const syncAfterLogin = useCallback(async (jwt: string, loggedUser: AuthUser) => {
    setToken(jwt);
    setUser(loggedUser);
    if (loggedUser.preferences) {
      setPrefs((prev) => ({ ...prev, ...loggedUser.preferences }));
    }
    const headers = { Authorization: `Bearer ${jwt}` };
    try {
      const [bRes, wRes, lRes] = await Promise.all([
        fetch('/api/bookmarks', { headers }),
        fetch('/api/worship', { headers }),
        fetch('/api/learning/progress', { headers }),
      ]);
      if (bRes.ok) {
        const data = await bRes.json();
        setBookmarks(data.bookmarks || []);
      }
      if (wRes.ok) {
        const data = await wRes.json();
        const mapped: Record<string, WorshipRecord> = {};
        for (const r of data.records || []) mapped[r.date] = r;
        setWorshipRecords((prev) => ({ ...prev, ...mapped }));
      }
      if (lRes.ok) {
        const data = await lRes.json();
        if (data.progress) {
          setLearning({
            completedLessons: data.progress.completedLessons || [],
            quizScores: data.progress.quizScores || {},
          });
        }
      }
    } catch {
      // Keep local view if offline
    }
  }, []);

  const updatePrefs = useCallback(
    (patch: Partial<UserPreferences>) => {
      setPrefs((prev) => {
        const next = { ...prev, ...patch };
        if (token) {
          fetch('/api/auth/profile', {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({ preferences: patch }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [token]
  );

  const setCity = useCallback(
    (city: CityPreset) => {
      updatePrefs({ city: city.name, country: city.country, lat: city.lat, lng: city.lng });
    },
    [updatePrefs]
  );

  const detectGpsLocation = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    if (!navigator.geolocation) {
      return { ok: false, message: 'Geolocation is not supported by your browser.' };
    }
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lng = Number(pos.coords.longitude.toFixed(4));
          updatePrefs({ city: 'Current Location', country: `${lat}°, ${lng}°`, lat, lng });
          resolve({ ok: true, message: 'Location updated via GPS.' });
        },
        () => resolve({ ok: false, message: 'Location permission denied. Please choose a city manually.' }),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }, [updatePrefs]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Sign in failed.');
      await syncAfterLogin(data.token, data.user);
      return data.user;
    },
    [syncAfterLogin]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<AuthUser> => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed.');
      await syncAfterLogin(data.token, data.user);
      return data.user;
    },
    [syncAfterLogin]
  );

  const setupAdmin = useCallback(
    async (name: string, email: string, password: string, setupCode?: string): Promise<AuthUser> => {
      const res = await fetch('/api/auth/setup-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, setupCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin setup failed.');
      await syncAfterLogin(data.token, data.user);
      return data.user;
    },
    [syncAfterLogin]
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: { name?: string; avatarUrl?: string }) => {
      if (!token) return;
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile.');
      setUser(data.user);
    },
    [token]
  );

  const isBookmarked = useCallback(
    (type: 'quran' | 'dua', refId: string) => bookmarks.some((b) => b.type === type && b.refId === refId),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    async (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
      const existing = bookmarks.find((b) => b.type === item.type && b.refId === item.refId);
      if (existing) {
        setBookmarks((prev) => prev.filter((b) => b.id !== existing.id));
        if (token) {
          fetch(`/api/bookmarks/${existing.id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => {});
        }
        return;
      }
      if (token) {
        const res = await fetch('/api/bookmarks', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const data = await res.json();
          setBookmarks((prev) => [data.bookmark, ...prev]);
          return;
        }
      }
      const local: BookmarkItem = {
        id: `${item.type}-${item.refId}-${Date.now()}`,
        ...item,
        createdAt: new Date().toISOString(),
      };
      setBookmarks((prev) => [local, ...prev]);
    },
    [bookmarks, token]
  );

  const removeBookmark = useCallback(
    async (id: string) => {
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      if (token) {
        fetch(`/api/bookmarks/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => {});
      }
    },
    [token]
  );

  const todayWorship = useMemo(() => {
    const k = todayKey();
    return worshipRecords[k] || emptyWorship(k);
  }, [worshipRecords]);

  const saveWorship = useCallback(
    async (record: WorshipRecord) => {
      setWorshipRecords((prev) => ({ ...prev, [record.date]: record }));
      if (token) {
        fetch('/api/worship', {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(record),
        }).catch(() => {});
      }
    },
    [token]
  );

  const toggleLessonComplete = useCallback(
    async (lessonId: string) => {
      setLearning((prev) => {
        const exists = prev.completedLessons.includes(lessonId);
        const completedLessons = exists
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId];
        const next = { ...prev, completedLessons };
        if (token) {
          fetch('/api/learning/progress', {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(next),
          }).catch(() => {});
        }
        return next;
      });
    },
    [token]
  );

  const recordQuizScore = useCallback(
    async (quizId: string, score: number) => {
      setLearning((prev) => {
        const next = { ...prev, quizScores: { ...prev.quizScores, [quizId]: Math.max(prev.quizScores[quizId] || 0, score) } };
        if (token) {
          fetch('/api/learning/progress', {
            method: 'PUT',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(next),
          }).catch(() => {});
        }
        return next;
      });
    },
    [token]
  );

  const setLastRead = useCallback((pos: LastReadPosition) => {
    setLastReadState(pos);
    localStorage.setItem(STORAGE_LAST_READ, JSON.stringify(pos));
  }, []);

  const value: AppContextValue = {
    prefs,
    updatePrefs,
    setCity,
    detectGpsLocation,
    t,
    dir,
    token,
    user,
    authHeaders,
    login,
    register,
    setupAdmin,
    logout,
    updateProfile,
    bookmarks,
    toggleBookmark,
    removeBookmark,
    isBookmarked,
    worshipRecords,
    todayWorship,
    saveWorship,
    completedLessons: learning.completedLessons,
    quizScores: learning.quizScores,
    toggleLessonComplete,
    recordQuizScore,
    lastRead,
    setLastRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
