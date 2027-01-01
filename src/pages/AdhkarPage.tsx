import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, BookmarkCheck, RotateCcw, Search } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AUTHENTIC_DUAS, DUA_CATEGORIES, DuaEntry } from '../data/authenticContent';

export const AdhkarPage: React.FC = () => {
  const { prefs, isBookmarked, toggleBookmark } = useApp();
  const [category, setCategory] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});

  // Merge any verified admin-added duas from backend
  const { data: extraDuas = [] } = useQuery<DuaEntry[]>({
    queryKey: ['content-duas'],
    queryFn: async () => {
      const res = await fetch('/api/content/duas');
      if (!res.ok) return [];
      const json = await res.json();
      return (json.duas || []) as DuaEntry[];
    },
    staleTime: 1000 * 60 * 5,
  });

  const allDuas = useMemo(() => [...AUTHENTIC_DUAS, ...extraDuas], [extraDuas]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allDuas.filter((d) => {
      if (category !== 'all' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.english.toLowerCase().includes(q) ||
        d.reference.toLowerCase().includes(q) ||
        d.arabic.includes(q)
      );
    });
  }, [allDuas, category, query]);

  const getTranslation = (d: DuaEntry) => {
    if (prefs.language === 'am' && d.amharic) return d.amharic;
    if (prefs.language === 'om' && d.afaanOromo) return d.afaanOromo;
    return d.english;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Adhkar & Duas
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            Authentic supplications from Hisn al-Muslim and Sahih collections, available offline.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 absolute start-3 top-1/2 -translate-y-1/2 text-[#566159]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search duas or sources..."
            className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] ps-9 pe-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#064E3B]"
          />
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {DUA_CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              category === c.id
                ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4] dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#101B17]'
                : 'bg-[#FFFFFF] dark:bg-[#15241F] border-[#E3DFD2] dark:border-[#233830] text-[#566159] dark:text-[#A4B5AC] hover:text-[#202820] dark:hover:text-[#F1F0EA]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Dua Entries */}
      <div className="space-y-4">
        {filtered.map((dua) => {
          const saved = isBookmarked('dua', dua.id);
          const cur = counts[dua.id] || 0;
          const done = cur >= dua.repeat;
          return (
            <article
              key={dua.id}
              className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                    {dua.title}
                  </h2>
                  <p className="text-xs text-[#566159] dark:text-[#A4B5AC] mt-0.5">
                    {dua.reference} · Repeat {dua.repeat}×
                  </p>
                </div>
                <button
                  onClick={() =>
                    toggleBookmark({
                      type: 'dua',
                      refId: dua.id,
                      title: dua.title,
                      subtitle: dua.reference,
                      arabic: dua.arabic,
                      translation: dua.english,
                    })
                  }
                  aria-label={saved ? 'Remove bookmark' : 'Bookmark dua'}
                  className={`p-2 rounded-lg hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] ${
                    saved ? 'text-[#8C6D11] dark:text-[#D4AF37]' : 'text-[#566159] dark:text-[#A4B5AC]'
                  }`}
                >
                  {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                </button>
              </div>

              <p dir="rtl" className="font-arabic text-2xl sm:text-[1.7rem] text-right text-[#064E3B] dark:text-[#FAF9F4] leading-[2.15]">
                {dua.arabic}
              </p>

              {dua.transliteration && (
                <p className="text-xs sm:text-sm italic text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                  {dua.transliteration}
                </p>
              )}

              <p className="text-sm sm:text-[15px] text-[#202820] dark:text-[#E3E7E4] leading-relaxed">
                {getTranslation(dua)}
              </p>

              {prefs.language !== 'en' && getTranslation(dua) !== dua.english && (
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC] border-t border-[#E3DFD2]/60 dark:border-[#233830] pt-2">
                  {dua.english}
                </p>
              )}

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCounts((prev) => ({ ...prev, [dua.id]: Math.min(dua.repeat, cur + 1) }))}
                    className={`px-4 py-1.5 rounded-lg text-xs font-medium tabular-nums transition-colors ${
                      done
                        ? 'bg-[#064E3B]/15 text-[#064E3B] dark:bg-[#D4AF37]/20 dark:text-[#D4AF37]'
                        : 'bg-[#064E3B] text-[#FAF9F4] hover:bg-[#0B6B50]'
                    }`}
                  >
                    {done ? `Completed (${cur}/${dua.repeat})` : `Count ${cur} / ${dua.repeat}`}
                  </button>
                  {cur > 0 && (
                    <button
                      onClick={() => setCounts((prev) => ({ ...prev, [dua.id]: 0 }))}
                      aria-label="Reset count"
                      className="p-1.5 rounded-lg text-[#566159] hover:text-[#202820] dark:hover:text-[#F1F0EA]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-10 text-center text-sm text-[#566159] dark:text-[#A4B5AC]">
            No supplications match your filter.
          </div>
        )}
      </div>
    </div>
  );
};
