import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CircleDot,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  MapPin,
} from 'lucide-react';
import { useApp, emptyWorship } from '../context/AppContext';
import { DAILY_HADITHS } from '../data/authenticContent';
import {
  calculateAstronomicalPrayers,
  fetchPrayerTimes,
  formatTime12h,
  getHijriDateString,
  getNextPrayer,
} from '../lib/prayerCalc';

const DAILY_VERSE_REFS = ['2:186', '13:28', '94:5', '2:255', '39:53', '65:3', '55:13'];
const REMINDERS = [
  'Even a brief pause for sincere Dhikr brings steadiness to a busy day.',
  'Consistency in small good deeds is more beloved to Allah than rare bursts.',
  'Renew your intention before each prayer—turn the ordinary into worship.',
  'Kind words to family and neighbors are a quiet form of daily charity.',
];

export const DashboardPage: React.FC = () => {
  const { t, prefs, user, todayWorship, worshipRecords, saveWorship, lastRead } = useApp();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const daySeed = Math.floor(Date.now() / 86_400_000);
  const verseRef = DAILY_VERSE_REFS[daySeed % DAILY_VERSE_REFS.length];
  const hadith = DAILY_HADITHS[daySeed % DAILY_HADITHS.length];
  const reminder = REMINDERS[daySeed % REMINDERS.length];

  const { data: prayerData } = useQuery({
    queryKey: ['prayers', prefs.lat, prefs.lng, prefs.method, prefs.school],
    queryFn: () => fetchPrayerTimes(prefs.lat, prefs.lng, prefs.method, prefs.school),
    initialData: () => calculateAstronomicalPrayers(new Date(), prefs.lat, prefs.lng, prefs.method, prefs.school),
    staleTime: 1000 * 60 * 30,
  });

  const { data: dailyVerse } = useQuery({
    queryKey: ['daily-verse', verseRef],
    queryFn: async () => {
      const res = await fetch(`https://api.alquran.cloud/v1/ayah/${verseRef}/editions/quran-uthmani,en.sahih`);
      if (!res.ok) throw new Error('Verse fetch failed');
      const json = await res.json();
      const [ar, en] = json.data;
      return {
        arabic: ar.text as string,
        english: en.text as string,
        ref: `${en.surah.englishName} ${en.surah.number}:${en.numberInSurah}`,
      };
    },
    staleTime: 1000 * 60 * 60 * 12,
  });

  const { data: announcements } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const res = await fetch('/api/content/announcements');
      if (!res.ok) return [];
      const json = await res.json();
      return (json.announcements || []) as Array<{ id: string; title: string; message: string; category: string }>;
    },
    staleTime: 1000 * 60 * 5,
  });

  const next = getNextPrayer(prayerData, now);

  const prayedCount = Object.values(todayWorship.prayers).filter(Boolean).length;
  const adhkarScore = (todayWorship.adhkarMorning ? 1 : 0) + (todayWorship.adhkarEvening ? 1 : 0);
  const overallProgress = Math.min(
    100,
    Math.round(
      ((prayedCount / 5) * 60) +
        (Math.min(1, todayWorship.quranPages / Math.max(1, todayWorship.goalQuranPages)) * 20) +
        ((adhkarScore / 2) * 20)
    )
  );

  // Build 7-day weekly worship summary
  const weekDays = useMemo(() => {
    const arr: Array<{ label: string; key: string; prayed: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const rec = worshipRecords[key] || emptyWorship(key);
      arr.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2),
        key,
        prayed: Object.values(rec.prayers).filter(Boolean).length,
      });
    }
    return arr;
  }, [worshipRecords]);

  const togglePrayer = (key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha') => {
    saveWorship({
      ...todayWorship,
      prayers: { ...todayWorship.prayers, [key]: !todayWorship.prayers[key] },
    });
  };

  return (
    <div className="space-y-8">
      {/* Greeting & Next Prayer Hero Card */}
      <section className="rounded-2xl overflow-hidden bg-[#064E3B] text-[#FAF9F4] p-6 sm:p-8 islamic-pattern-hero">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#E7C96B]">
              <span>{getHijriDateString(now)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-balance">
              {t('greeting')}{user ? `, ${user.name}` : ''}
            </h1>
            <Link
              to="/prayer"
              className="inline-flex items-center gap-1.5 text-sm text-[#DCE7E1] hover:text-[#FAF9F4] transition-colors"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>{prefs.city}, {prefs.country}</span>
            </Link>
          </div>

          <div className="rounded-xl bg-[#043729]/80 border border-[#D4AF37]/30 px-6 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div>
              <p className="text-xs text-[#E7C96B]">{t('nextPrayer')}</p>
              <p className="font-display text-2xl font-semibold leading-tight">
                {t(next.name.toLowerCase())} · {formatTime12h(next.time)}
              </p>
            </div>
            <div className="sm:border-s sm:border-[#D4AF37]/25 sm:ps-4">
              <p className="text-xs text-[#CBE0D6]">Countdown</p>
              <p className="text-2xl font-semibold tabular-nums tracking-tight text-[#FAF9F4]">
                {next.countdown}
              </p>
            </div>
          </div>
        </div>

        {/* Five Daily Prayers Row */}
        <div className="mt-7 grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((p) => {
            const k = p.toLowerCase() as 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
            const done = todayWorship.prayers[k];
            const isNext = next.name === p;
            return (
              <button
                key={p}
                onClick={() => togglePrayer(k)}
                className={`text-start rounded-xl p-3.5 border transition-colors ${
                  done
                    ? 'bg-[#D4AF37]/20 border-[#D4AF37]/60 text-[#FAF9F4]'
                    : isNext
                    ? 'bg-[#0B6B50] border-[#E7C96B]/60 text-[#FAF9F4]'
                    : 'bg-[#043729]/50 border-[#FAF9F4]/15 text-[#EAE8DF] hover:bg-[#043729]/75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#E7C96B]">{t(k)}</span>
                  <span
                    className={`h-5 w-5 rounded-full inline-flex items-center justify-center border text-[10px] ${
                      done
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-[#101B17]'
                        : 'border-[#FAF9F4]/35 text-transparent'
                    }`}
                    aria-label={done ? `${p} completed` : `Mark ${p} complete`}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                </div>
                <p className="mt-1.5 text-lg font-semibold tabular-nums">
                  {formatTime12h(prayerData[p])}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quick Access */}
      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
          {t('quickAccess')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { to: '/quran', label: t('quran'), sub: lastRead ? `Surah ${lastRead.surahNumber}` : '114 Surahs', icon: BookOpen },
            { to: '/prayer', label: t('prayer'), sub: 'Timetable', icon: Clock },
            { to: '/qibla', label: t('qibla'), sub: 'Kaaba Finder', icon: Compass },
            { to: '/adhkar', label: t('adhkar'), sub: 'Morning & Evening', icon: HeartHandshake },
            { to: '/tasbih', label: t('tasbih'), sub: 'Counter', icon: CircleDot },
            { to: '/learn', label: t('learn'), sub: 'Guides & Quiz', icon: GraduationCap },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-4 hover:border-[#064E3B] dark:hover:border-[#D4AF37] transition-colors flex flex-col gap-2"
              >
                <Icon className="h-5 w-5 text-[#064E3B] dark:text-[#D4AF37]" />
                <div>
                  <p className="text-sm font-semibold text-[#202820] dark:text-[#F1F0EA]">{item.label}</p>
                  <p className="text-xs text-[#566159] dark:text-[#A4B5AC] truncate">{item.sub}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Content: Worship Tracker & Daily Reflection */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Worship Tracker */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                {t('worshipProgress')}
              </h2>
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC] mt-1">
                {prayedCount === 5
                  ? 'May Allah accept your prayers today. Every step counts.'
                  : 'Take one calm step at a time—Allah loves consistent deeds, even small ones.'}
              </p>
            </div>
            <span className="text-2xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
              {overallProgress}%
            </span>
          </div>

          <div className="h-2.5 w-full rounded-full bg-[#F2F0E6] dark:bg-[#1B2E27] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#064E3B] dark:bg-[#D4AF37] transition-transform origin-left duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="rounded-xl bg-[#FAF9F4] dark:bg-[#1B2E27] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#566159] dark:text-[#A4B5AC]">
                <span>Quran reading (pages)</span>
                <span className="tabular-nums font-medium text-[#202820] dark:text-[#F1F0EA]">
                  {todayWorship.quranPages} / {todayWorship.goalQuranPages}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => saveWorship({ ...todayWorship, quranPages: Math.max(0, todayWorship.quranPages - 1) })}
                  className="h-8 w-8 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-sm font-medium"
                >
                  −
                </button>
                <button
                  onClick={() => saveWorship({ ...todayWorship, quranPages: todayWorship.quranPages + 1 })}
                  className="flex-1 h-8 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-xs font-medium hover:bg-[#0B6B50] transition-colors"
                >
                  + Log 1 page
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF9F4] dark:bg-[#1B2E27] p-4 space-y-2.5">
              <span className="text-xs text-[#566159] dark:text-[#A4B5AC] block">Daily Adhkar</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => saveWorship({ ...todayWorship, adhkarMorning: !todayWorship.adhkarMorning })}
                  className={`flex-1 h-8 rounded-lg text-xs font-medium border transition-colors ${
                    todayWorship.adhkarMorning
                      ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4]'
                      : 'border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA]'
                  }`}
                >
                  Morning
                </button>
                <button
                  onClick={() => saveWorship({ ...todayWorship, adhkarEvening: !todayWorship.adhkarEvening })}
                  className={`flex-1 h-8 rounded-lg text-xs font-medium border transition-colors ${
                    todayWorship.adhkarEvening
                      ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4]'
                      : 'border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA]'
                  }`}
                >
                  Evening
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Consistency Bars */}
          <div className="pt-2 border-t border-[#E3DFD2] dark:border-[#233830]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-[#566159] dark:text-[#A4B5AC]">
                7-Day Prayer Overview
              </span>
              <span className="text-xs text-[#566159] dark:text-[#A4B5AC] tabular-nums">
                {weekDays.reduce((a, b) => a + b.prayed, 0)} / 35 logged
              </span>
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-20">
              {weekDays.map((d) => (
                <div key={d.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <div className="w-full max-w-[32px] h-14 rounded-md bg-[#F2F0E6] dark:bg-[#1B2E27] flex items-end overflow-hidden">
                    <div
                      className="w-full bg-[#064E3B] dark:bg-[#D4AF37] rounded-md transition-all"
                      style={{ height: `${(d.prayed / 5) * 100}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#566159] dark:text-[#A4B5AC]">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Daily Quran Verse & Hadith */}
        <section className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">{t('dailyVerse')}</span>
              <Link to="/quran" className="text-xs font-medium text-[#064E3B] dark:text-[#D4AF37] inline-flex items-center gap-1">
                Read <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {dailyVerse ? (
              <>
                <p dir="rtl" className="font-arabic text-2xl text-[#064E3B] dark:text-[#FAF9F4] text-right leading-[2.1]">
                  {dailyVerse.arabic}
                </p>
                <p className="text-sm text-[#202820] dark:text-[#E3E7E4] leading-relaxed">
                  “{dailyVerse.english}”
                </p>
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{dailyVerse.ref}</p>
              </>
            ) : (
              <p className="text-sm text-[#566159] dark:text-[#A4B5AC]">Connecting to AlQuran Cloud...</p>
            )}
          </div>

          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-3">
            <span className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">{t('dailyHadith')}</span>
            <p dir="rtl" className="font-arabic text-xl text-[#064E3B] dark:text-[#FAF9F4] text-right leading-loose">
              {hadith.arabic}
            </p>
            <p className="text-sm text-[#202820] dark:text-[#E3E7E4] leading-relaxed">
              “{hadith.english}”
            </p>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{hadith.reference}</p>
          </div>
        </section>
      </div>

      {/* Daily Reminder & Announcements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#F2F0E6]/70 dark:bg-[#1B2E27] p-6 space-y-2">
          <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">{t('dailyReminder')}</p>
          <p className="font-display text-2xl text-[#202820] dark:text-[#F1F0EA] leading-snug">
            {reminder}
          </p>
          <Link to="/calendar" className="inline-flex items-center gap-1.5 pt-2 text-xs font-medium text-[#064E3B] dark:text-[#D4AF37]">
            <CalendarDays className="h-3.5 w-3.5" /> View upcoming Islamic dates
          </Link>
        </div>

        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-3">
          <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">Community Notes</p>
          <div className="space-y-3 divide-y divide-[#E3DFD2] dark:divide-[#233830]">
            {(announcements && announcements.length > 0 ? announcements.slice(0, 2) : []).map((a) => (
              <div key={a.id} className="pt-3 first:pt-0">
                <p className="text-sm font-semibold text-[#202820] dark:text-[#F1F0EA]">{a.title}</p>
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC] mt-0.5 leading-relaxed">{a.message}</p>
              </div>
            ))}
            {(!announcements || announcements.length === 0) && (
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">No new announcements right now.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
