const DB_NAME = 'noor-offline-db';
const DB_VERSION = 1;
const STORE_QURAN = 'surahs';

export interface CachedSurah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: Array<{
    number: number;
    numberInSurah: number;
    juz: number;
    page: number;
    arabic: string;
    english: string;
    amharic?: string;
    audio?: string;
  }>;
  savedAt: string;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_QURAN)) {
        db.createObjectStore(STORE_QURAN, { keyPath: 'number' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveSurahOffline(surah: CachedSurah): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_QURAN, 'readwrite');
    tx.objectStore(STORE_QURAN).put(surah);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSurahOffline(number: number): Promise<CachedSurah | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_QURAN, 'readonly');
      const req = tx.objectStore(STORE_QURAN).get(number);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function listOfflineSurahNumbers(): Promise<number[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_QURAN, 'readonly');
      const req = tx.objectStore(STORE_QURAN).getAllKeys();
      req.onsuccess = () => resolve((req.result || []).map(Number));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function removeSurahOffline(number: number): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_QURAN, 'readwrite');
    tx.objectStore(STORE_QURAN).delete(number);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
