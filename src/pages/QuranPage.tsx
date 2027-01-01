import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { QURAN_RECITERS } from '../lib/cities';
import {
  CachedSurah,
  getSurahOffline,
  listOfflineSurahNumbers,
  removeSurahOffline,
  saveSurahOffline,
} from '../lib/indexedDb';

interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

const JUZ_START_SURAH = [
  1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 11, 12, 15, 17, 18, 21, 23, 25, 27, 29, 33, 36, 39, 41, 46, 51, 58, 67, 78,
];

export const QuranPage: React.FC = () => {
  const { prefs, updatePrefs, isBookmarked, toggleBookmark, lastRead, setLastRead } = useApp();
  const [selectedSurah, setSelectedSurah] = useState<number>(lastRead?.surahNumber || 1);
  const [viewMode, setViewMode] = useState<'surah' | 'juz'>('surah');
  const [searchTerm, setSearchTerm] = useState('');
  const [verseFilter, setVerseFilter] = useState('');
  const [showAmharic, setShowAmharic] = useState(prefs.language === 'am');
  const [offlineIds, setOfflineIds] = useState<number[]>([]);
  const [downloading, setDownloading] = useState(false);
  const [playingIdx, setPlayingIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    listOfflineSurahNumbers().then(setOfflineIds);
  }, []);

  // Fetch all 114 Surahs list
  const { data: surahs = [], isLoading: listLoading } = useQuery<SurahMeta[]>({
    queryKey: ['quran-surahs'],
    queryFn: async () => {
      const res = await fetch('https://api.alquran.cloud/v1/surah');
      if (!res.ok) throw new Error('Failed to load Surahs');
      const json = await res.json();
      return json.data || [];
    },
    staleTime: Infinity,
  });

  // Load selected Surah from IndexedDB first if offline/cached, else AlQuran Cloud API
  const { data: surahData, isLoading: surahLoading, error: surahError } = useQuery<CachedSurah>({
    queryKey: ['quran-surah', selectedSurah, prefs.reciter, showAmharic],
    queryFn: async () => {
      const cached = await getSurahOffline(selectedSurah);
      if (cached && (!navigator.onLine || (cached.ayahs[0]?.amharic || !showAmharic))) {
        return cached;
      }
      const editions = ['quran-uthmani', 'en.sahih', prefs.reciter];
      if (showAmharic) editions.push('am.sadiq');
      try {
        const res = await fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/editions/${editions.join(',')}`);
        if (!res.ok) throw new Error('Could not fetch Surah text');
        const json = await res.json();
        const arEd = json.data[0];
        const enEd = json.data[1];
        const audioEd = json.data[2];
        const amEd = showAmharic ? json.data[3] : null;
        return {
          number: arEd.number,
          name: arEd.name,
          englishName: arEd.englishName,
          englishNameTranslation: arEd.englishNameTranslation,
          revelationType: arEd.revelationType,
          numberOfAyahs: arEd.numberOfAyahs,
          ayahs: arEd.ayahs.map((a: any, i: number) => ({
            number: a.number,
            numberInSurah: a.numberInSurah,
            juz: a.juz,
            page: a.page,
            arabic: a.text,
            english: enEd?.ayahs?.[i]?.text || '',
            amharic: amEd?.ayahs?.[i]?.text || '',
            audio: audioEd?.ayahs?.[i]?.audio || '',
          })),
          savedAt: new Date().toISOString(),
        };
      } catch (err) {
        if (cached) return cached;
        throw err;
      }
    },
    staleTime: 1000 * 60 * 60 * 24,
  });

  // Update last reading position when Surah loads
  useEffect(() => {
    if (surahData) {
      setLastRead({
        surahNumber: surahData.number,
        surahName: surahData.englishName,
        ayahNumber: 1,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [surahData?.number]);

  // Stop audio on Surah change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingIdx(null);
    setIsPaused(false);
  }, [selectedSurah, prefs.reciter]);

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const playAyahAt = (idx: number) => {
    if (!surahData) return;
    const ayah = surahData.ayahs[idx];
    if (!ayah?.audio) {
      setStatusMessage('Audio unavailable for this verse right now.');
      return;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    const audio = new Audio(ayah.audio);
    audioRef.current = audio;
    setPlayingIdx(idx);
    setIsPaused(false);
    setStatusMessage('');
    audio.play().catch(() => {
      setStatusMessage('Playback requires a direct tap or active connection.');
      setPlayingIdx(null);
    });
    audio.onended = () => {
      if (idx + 1 < surahData.ayahs.length) {
        playAyahAt(idx + 1);
      } else {
        setPlayingIdx(null);
        setIsPaused(false);
      }
    };
  };

  const togglePlayPause = () => {
    if (!audioRef.current) {
      playAyahAt(playingIdx ?? 0);
      return;
    }
    if (audioRef.current.paused) {
      audioRef.current.play().catch(() => {});
      setIsPaused(false);
    } else {
      audioRef.current.pause();
      setIsPaused(true);
    }
  };

  const handleSaveOffline = async () => {
    if (!surahData) return;
    setDownloading(true);
    try {
      await saveSurahOffline(surahData);
      setOfflineIds((prev) => (prev.includes(surahData.number) ? prev : [...prev, surahData.number]));
      setStatusMessage(`Surah ${surahData.englishName} saved for offline reading.`);
    } catch {
      setStatusMessage('Unable to save offline in this browser.');
    } finally {
      setDownloading(false);
    }
  };

  const handleRemoveOffline = async () => {
    if (!surahData) return;
    await removeSurahOffline(surahData.number);
    setOfflineIds((prev) => prev.filter((id) => id !== surahData.number));
    setStatusMessage(`Removed offline copy of Surah ${surahData.englishName}.`);
  };

  const filteredSurahs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number) === q
    );
  }, [surahs, searchTerm]);

  const filteredAyahs = useMemo(() => {
    if (!surahData) return [];
    const q = verseFilter.trim().toLowerCase();
    if (!q) return surahData.ayahs;
    return surahData.ayahs.filter(
      (a) =>
        String(a.numberInSurah) === q ||
        a.english.toLowerCase().includes(q) ||
        (a.amharic && a.amharic.toLowerCase().includes(q)) ||
        a.arabic.includes(q)
    );
  }, [surahData, verseFilter]);

  const isSavedOffline = offlineIds.includes(selectedSurah);
  const readingProgress = Math.round((selectedSurah / 114) * 100);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Holy Quran
          </h1>
          <p className="text-xs sm:text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            114 Surahs · 30 Juz · Verified Uthmani text from AlQuran Cloud · {offlineIds.length} saved offline
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Reciter"
            value={prefs.reciter}
            onChange={(e) => updatePrefs({ reciter: e.target.value })}
            className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] px-3 py-2 text-xs font-medium text-[#202820] dark:text-[#F1F0EA]"
          >
            {QURAN_RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowAmharic((v) => !v)}
            className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              showAmharic
                ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4]'
                : 'bg-[#FFFFFF] dark:bg-[#15241F] border-[#E3DFD2] dark:border-[#233830] text-[#202820] dark:text-[#F1F0EA]'
            }`}
          >
            Amharic {showAmharic ? 'On' : 'Off'}
          </button>

          <div className="inline-flex items-center rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-hidden">
            <button
              aria-label="Decrease Arabic font size"
              onClick={() => updatePrefs({ quranFontSize: Math.max(20, prefs.quranFontSize - 2) })}
              className="p-2 hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27]"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs tabular-nums">{prefs.quranFontSize}px</span>
            <button
              aria-label="Increase Arabic font size"
              onClick={() => updatePrefs({ quranFontSize: Math.min(48, prefs.quranFontSize + 2) })}
              className="p-2 hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Surah/Juz Navigator + Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <aside className="lg:col-span-4 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-hidden">
          <div className="p-4 border-b border-[#E3DFD2] dark:border-[#233830] space-y-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27]">
              <button
                onClick={() => setViewMode('surah')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  viewMode === 'surah'
                    ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm'
                    : 'text-[#566159] dark:text-[#A4B5AC]'
                }`}
              >
                Surahs (114)
              </button>
              <button
                onClick={() => setViewMode('juz')}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  viewMode === 'juz'
                    ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm'
                    : 'text-[#566159] dark:text-[#A4B5AC]'
                }`}
              >
                Juz (30)
              </button>
            </div>

            {viewMode === 'surah' && (
              <div className="relative">
                <Search className="h-4 w-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#566159] dark:text-[#A4B5AC]" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Surah name or number..."
                  className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] ps-9 pe-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#064E3B]"
                />
              </div>
            )}
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-[#E3DFD2]/70 dark:divide-[#233830]">
            {viewMode === 'surah' ? (
              listLoading ? (
                <div className="p-6 text-xs text-[#566159] dark:text-[#A4B5AC]">Loading Surahs...</div>
              ) : (
                filteredSurahs.map((s) => {
                  const active = s.number === selectedSurah;
                  const saved = offlineIds.includes(s.number);
                  return (
                    <button
                      key={s.number}
                      onClick={() => {
                        setSelectedSurah(s.number);
                        setVerseFilter('');
                      }}
                      className={`w-full text-start px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        active
                          ? 'bg-[#064E3B]/8 dark:bg-[#0B6B50]/25'
                          : 'hover:bg-[#FAF9F4] dark:hover:bg-[#1B2E27]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="h-8 w-8 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] inline-flex items-center justify-center text-xs font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37] shrink-0">
                          {s.number}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#202820] dark:text-[#F1F0EA] truncate">
                            {s.englishName}
                          </p>
                          <p className="text-[11px] text-[#566159] dark:text-[#A4B5AC] truncate">
                            {s.numberOfAyahs} ayahs · {s.revelationType}{saved ? ' · Offline' : ''}
                          </p>
                        </div>
                      </div>
                      <span dir="rtl" className="font-arabic text-base text-[#064E3B] dark:text-[#D4AF37] shrink-0">
                        {s.name.replace('سُورَةُ ', '')}
                      </span>
                    </button>
                  );
                })
              )
            ) : (
              <div className="p-3 grid grid-cols-3 gap-2">
                {JUZ_START_SURAH.map((surahNum, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedSurah(surahNum)}
                    className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] py-2.5 text-center hover:border-[#064E3B] transition-colors"
                  >
                    <p className="text-xs font-semibold text-[#202820] dark:text-[#F1F0EA] tabular-nums">
                      Juz {i + 1}
                    </p>
                    <p className="text-[10px] text-[#566159] dark:text-[#A4B5AC] tabular-nums">
                      Surah {surahNum}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Reader Pane */}
        <section className="lg:col-span-8 space-y-4">
          {statusMessage && (
            <div className="rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] px-4 py-2.5 text-xs text-[#202820] dark:text-[#F1F0EA]">
              {statusMessage}
            </div>
          )}

          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-hidden">
            {/* Surah Header */}
            {surahData && (
              <div className="p-6 border-b border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27]/60 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#8C6D11] dark:text-[#D4AF37] font-medium">
                      Surah {surahData.number} · {surahData.revelationType} · {surahData.numberOfAyahs} ayahs
                    </p>
                    <h2 className="font-display text-3xl font-semibold text-[#202820] dark:text-[#F1F0EA] mt-1">
                      {surahData.englishName}
                    </h2>
                    <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">
                      {surahData.englishNameTranslation}
                    </p>
                  </div>
                  <p dir="rtl" className="font-arabic text-3xl text-[#064E3B] dark:text-[#D4AF37]">
                    {surahData.name}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={togglePlayPause}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-xs font-medium hover:bg-[#0B6B50]"
                    >
                      {playingIdx !== null && !isPaused ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      <span>
                        {playingIdx !== null && !isPaused
                          ? `Playing ayah ${surahData.ayahs[playingIdx]?.numberInSurah}`
                          : isPaused
                          ? 'Resume Audio'
                          : 'Play Surah'}
                      </span>
                    </button>

                    {!isSavedOffline ? (
                      <button
                        onClick={handleSaveOffline}
                        disabled={downloading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-xs font-medium text-[#202820] dark:text-[#F1F0EA]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>{downloading ? 'Saving...' : 'Save Offline'}</span>
                      </button>
                    ) : (
                      <button
                        onClick={handleRemoveOffline}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#064E3B]/30 dark:border-[#D4AF37]/40 text-xs font-medium text-[#064E3B] dark:text-[#D4AF37]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Offline</span>
                        <Trash2 className="h-3 w-3 ms-1 opacity-70" />
                      </button>
                    )}
                  </div>

                  <div className="relative flex-1 sm:max-w-[200px]">
                    <Search className="h-3.5 w-3.5 absolute start-2.5 top-1/2 -translate-y-1/2 text-[#566159]" />
                    <input
                      value={verseFilter}
                      onChange={(e) => setVerseFilter(e.target.value)}
                      placeholder="Filter verse..."
                      className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] ps-8 pe-3 py-1.5 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                {/* Reading Position Progress */}
                <div className="flex items-center gap-3 text-[11px] text-[#566159] dark:text-[#A4B5AC]">
                  <span>Quran Position</span>
                  <div className="flex-1 h-1.5 rounded-full bg-[#E3DFD2] dark:bg-[#233830] overflow-hidden">
                    <div className="h-full bg-[#064E3B] dark:bg-[#D4AF37]" style={{ width: `${readingProgress}%` }} />
                  </div>
                  <span className="tabular-nums">{readingProgress}%</span>
                </div>
              </div>
            )}

            {/* Ayah List */}
            {surahLoading ? (
              <div className="p-10 text-center text-sm text-[#566159] dark:text-[#A4B5AC]">
                Loading verified Quran text...
              </div>
            ) : surahError ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-[#202820] dark:text-[#F1F0EA]">
                  Could not load this Surah right now.
                </p>
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">
                  Check your internet connection or open a Surah you previously saved offline.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830]">
                {filteredAyahs.map((ayah, idx) => {
                  const refId = `${surahData!.number}:${ayah.numberInSurah}`;
                  const saved = isBookmarked('quran', refId);
                  const activeAudio = playingIdx === idx;
                  return (
                    <article
                      key={ayah.number}
                      className={`p-6 space-y-4 transition-colors ${
                        activeAudio ? 'bg-[#064E3B]/5 dark:bg-[#0B6B50]/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs font-medium tabular-nums text-[#566159] dark:text-[#A4B5AC]">
                          {surahData!.number}:{ayah.numberInSurah} · Juz {ayah.juz} · Page {ayah.page}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => playAyahAt(idx)}
                            aria-label={`Play ayah ${ayah.numberInSurah}`}
                            className="p-2 rounded-lg text-[#566159] dark:text-[#A4B5AC] hover:text-[#064E3B] dark:hover:text-[#D4AF37] hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27]"
                          >
                            {activeAudio && !isPaused ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </button>
                          <button
                            onClick={() =>
                              toggleBookmark({
                                type: 'quran',
                                refId,
                                title: `${surahData!.englishName} ${refId}`,
                                subtitle: `Juz ${ayah.juz}`,
                                arabic: ayah.arabic,
                                translation: ayah.english,
                              })
                            }
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark verse'}
                            className={`p-2 rounded-lg hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] ${
                              saved ? 'text-[#8C6D11] dark:text-[#D4AF37]' : 'text-[#566159] dark:text-[#A4B5AC]'
                            }`}
                          >
                            {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      <p
                        dir="rtl"
                        style={{ fontSize: `${prefs.quranFontSize}px` }}
                        className="font-arabic text-right text-[#064E3B] dark:text-[#FAF9F4] leading-[2.15]"
                      >
                        {ayah.arabic}
                      </p>

                      <p className="text-sm sm:text-[15px] text-[#202820] dark:text-[#E3E7E4] leading-relaxed">
                        {ayah.english}
                      </p>

                      {showAmharic && ayah.amharic && (
                        <p className="text-sm text-[#566159] dark:text-[#A4B5AC] leading-relaxed pt-1 border-t border-[#E3DFD2]/50 dark:border-[#233830]/60">
                          {ayah.amharic}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
