import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen, Clock, Compass, HeartHandshake } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useApp } from '../context/AppContext';
import {
  calculateAstronomicalPrayers,
  fetchPrayerTimes,
  formatTime12h,
  getHijriDateString,
  getNextPrayer,
} from '../lib/prayerCalc';

const HERO_IMG = '/src/assets/images/hero_mosque_courtyard_1798783074465.jpg';
const QURAN_IMG = '/src/assets/images/quran_manuscript_stilllife_1798783075323.jpg';
const ARCH_IMG = '/src/assets/images/islamic_arch_geometry_1798783075158.jpg';
const TASBIH_IMG = '/src/assets/images/tasbih_beads_minimal_1798783076134.jpg';

const DAILY_VERSE_REFS = ['2:186', '13:28', '94:5', '2:255', '39:53', '65:3', '55:13'];

export const LandingPage: React.FC = () => {
  const { t, prefs } = useApp();
  const navigate = useNavigate();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const dayIdx = Math.floor(Date.now() / 86_400_000) % DAILY_VERSE_REFS.length;
  const verseRef = DAILY_VERSE_REFS[dayIdx];

  const { data: prayerData } = useQuery({
    queryKey: ['landing-prayers', prefs.lat, prefs.lng, prefs.method, prefs.school],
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

  const next = getNextPrayer(prayerData, now);

  return (
    <div className="min-h-screen bg-[#FAF9F4] dark:bg-[#101B17] text-[#202820] dark:text-[#F1F0EA]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 bg-[#FAF9F4]/92 dark:bg-[#101B17]/92 backdrop-blur-md border-b border-[#E3DFD2] dark:border-[#233830]">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 font-display text-2xl font-semibold tracking-tight text-[#064E3B] dark:text-[#FAF9F4]"
          >
            <BrandMark size={26} />
            <span>{t('brand')}</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#566159] dark:text-[#A4B5AC]">
            <a href="#prayers" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              {t('prayers')}
            </a>
            <a href="#verse" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              {t('dailyVerse')}
            </a>
            <a href="#features" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              {t('features')}
            </a>
            <a href="#benefits" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37] transition-colors whitespace-nowrap shrink-0">
              {t('about')}
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-[#064E3B] text-[#FAF9F4] hover:bg-[#0B6B50] dark:bg-[#D4AF37] dark:text-[#101B17] dark:hover:bg-[#E2C35D] transition-colors whitespace-nowrap shrink-0"
            >
              {t('openApp')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#064E3B] text-[#FAF9F4]">
        <img
          src={HERO_IMG}
          alt="Serene contemporary mosque courtyard at twilight reflecting lantern light"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#062E23]/92 via-[#064E3B]/65 to-[#062E23]/45" />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wide text-[#E7C96B]">
              {t('tagline')} · {getHijriDateString(now)}
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.06] font-semibold text-balance text-[#FAF9F4]">
              {t('heroTitle')}
            </h1>
            <p className="text-base sm:text-lg text-[#EAE8DF] leading-relaxed max-w-xl">
              {t('heroDesc')}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#101B17] hover:bg-[#E2C35D] transition-colors whitespace-nowrap"
              >
                <span>{t('startJourney')}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link
                to="/quran"
                className="inline-flex items-center gap-2 rounded-lg border border-[#FAF9F4]/40 bg-[#062E23]/40 px-5 py-3 text-sm font-medium text-[#FAF9F4] hover:bg-[#062E23]/65 transition-colors whitespace-nowrap"
              >
                {t('quran')}
              </Link>
              <PWAInstallButton />
            </div>
          </div>
        </div>
      </section>

      {/* Live Prayer Time Preview Strip */}
      <section id="prayers" className="border-b border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F]">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">
                {prefs.city}, {prefs.country} · {prayerData.source === 'aladhan' ? 'Live Schedule' : 'Calculated Schedule'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#202820] dark:text-[#F1F0EA] mt-1">
                Today’s Prayer Times
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-end">
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{t('nextPrayer')}</p>
                <p className="text-lg font-semibold text-[#064E3B] dark:text-[#D4AF37] tabular-nums">
                  {next.name} in {next.countdown}
                </p>
              </div>
              <Link
                to="/prayer"
                className="text-sm font-medium text-[#064E3B] dark:text-[#D4AF37] hover:underline whitespace-nowrap"
              >
                Full timetable
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((key) => {
              const isNext = next.name === key;
              return (
                <div
                  key={key}
                  className={`rounded-xl p-4 border transition-colors ${
                    isNext
                      ? 'border-[#064E3B] bg-[#064E3B] text-[#FAF9F4] dark:border-[#D4AF37] dark:bg-[#0B6B50]'
                      : 'border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27]'
                  }`}
                >
                  <p className={`text-xs font-medium ${isNext ? 'text-[#E7C96B]' : 'text-[#566159] dark:text-[#A4B5AC]'}`}>
                    {t(key.toLowerCase())}
                  </p>
                  <p className="mt-1.5 text-lg font-semibold tabular-nums">
                    {formatTime12h(prayerData[key])}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Daily Quran Verse */}
      <section id="verse" className="islamic-pattern-subtle py-20 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">
            {t('dailyVerse')} · Verified AlQuran Cloud Text
          </p>
          {dailyVerse ? (
            <>
              <p
                dir="rtl"
                className="font-arabic text-3xl sm:text-4xl lg:text-[2.6rem] text-[#064E3B] dark:text-[#FAF9F4] leading-[2.2]"
              >
                {dailyVerse.arabic}
              </p>
              <p className="text-base sm:text-xl text-[#202820] dark:text-[#E3E7E4] max-w-2xl mx-auto leading-relaxed">
                “{dailyVerse.english}”
              </p>
              <p className="text-xs sm:text-sm font-medium text-[#566159] dark:text-[#A4B5AC]">
                {dailyVerse.ref} · Sahih International
              </p>
            </>
          ) : (
            <p className="text-sm text-[#566159] dark:text-[#A4B5AC]">
              Open the Quran reader to read verified Uthmani script with English and Amharic translations.
            </p>
          )}
        </div>
      </section>

      {/* Asymmetric Feature Overview */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-16 space-y-12">
        <div className="max-w-xl">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA] text-balance">
            Built for daily remembrance, reflection, and clarity
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
            Every module is thoughtfully crafted with authentic sources, offline readiness, and zero clutter.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Link
            to="/quran"
            className="lg:col-span-7 group rounded-2xl overflow-hidden border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] flex flex-col"
          >
            <div className="aspect-[16/9] overflow-hidden bg-[#1B2E27]">
              <img
                src={QURAN_IMG}
                alt="Open Quran manuscript resting on carved wooden rihal bookstand"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-[#8C6D11] dark:text-[#D4AF37] font-medium">
                  01. Holy Quran · 114 Surahs · 30 Juz
                </p>
                <h3 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                  Authentic reading with audio & offline storage
                </h3>
                <p className="mt-2 text-sm text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                  Read Uthmani Arabic alongside Sahih International English and Amharic translations, listen to renowned reciters, bookmark ayahs, and save Surahs directly to your device.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] dark:text-[#D4AF37]">
                Explore Quran <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>

          <Link
            to="/tasbih"
            className="lg:col-span-5 group rounded-2xl overflow-hidden border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] flex flex-col"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#1B2E27]">
              <img
                src={TASBIH_IMG}
                alt="Minimalist dark olive wood tasbih prayer beads on travertine stone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-[#8C6D11] dark:text-[#D4AF37] font-medium">
                  02. Digital Tasbih & Adhkar
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                  Tactile remembrance anywhere
                </h3>
                <p className="mt-2 text-sm text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                  Count SubhanAllah, Alhamdulillah, Allahu Akbar, or custom dhikr with subtle audio, haptic feedback, and daily history synced locally.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] dark:text-[#D4AF37]">
                Open Tasbih <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              to: '/qibla',
              icon: Compass,
              num: '03.',
              title: 'Qibla Compass',
              desc: 'Exact great-circle Kaaba bearing, distance in kilometers, live mobile compass sensor, and desktop fallback.',
            },
            {
              to: '/adhkar',
              icon: HeartHandshake,
              num: '04.',
              title: 'Verified Adhkar & Duas',
              desc: 'Morning, evening, after-salah, travel, and protection supplications from Hisn al-Muslim in Arabic, English, Amharic, and Afaan Oromo.',
            },
            {
              to: '/learn',
              icon: BookOpen,
              num: '05.',
              title: 'Learning & Hijri Calendar',
              desc: 'Pillars of Islam & Iman, Seerah, Wudu & Salah guides, interactive quizzes, and Ramadan/Eid countdowns.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 hover:border-[#064E3B] dark:hover:border-[#D4AF37] transition-colors flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <Icon className="h-5 w-5 text-[#064E3B] dark:text-[#D4AF37]" />
                  <h3 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                    {item.num} {item.title}
                  </h3>
                  <p className="text-sm text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#064E3B] dark:text-[#D4AF37]">
                  Open module <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Benefits Split */}
      <section id="benefits" className="border-t border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#13201B]">
        <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E3DFD2] dark:border-[#233830]">
            <img
              src={ARCH_IMG}
              alt="Sunlit Islamic geometric zellige arches in deep emerald and limestone"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="space-y-6">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA] text-balance">
              Calm, private, and welcoming across every language
            </h2>
            <div className="space-y-5 divide-y divide-[#E3DFD2] dark:divide-[#233830]">
              <div className="pt-4 first:pt-0">
                <h3 className="font-medium text-base text-[#202820] dark:text-[#F1F0EA]">Four languages with full RTL</h3>
                <p className="mt-1 text-sm text-[#566159] dark:text-[#A4B5AC]">
                  Switch seamlessly between Arabic (RTL), English, Amharic, and Afaan Oromo with localized Ethiopia city presets.
                </p>
              </div>
              <div className="pt-4">
                <h3 className="font-medium text-base text-[#202820] dark:text-[#F1F0EA]">Works offline as an installable PWA</h3>
                <p className="mt-1 text-sm text-[#566159] dark:text-[#A4B5AC]">
                  Install NOOR on Android, iPhone, tablet, or desktop. Saved Surahs, Adhkar, bookmarks, and Tasbih remain ready offline.
                </p>
              </div>
              <div className="pt-4">
                <h3 className="font-medium text-base text-[#202820] dark:text-[#F1F0EA]">Guest-first, privacy-respecting</h3>
                <p className="mt-1 text-sm text-[#566159] dark:text-[#A4B5AC]">
                  Use every core feature without creating an account. Sign in only when you wish to sync progress across devices.
                </p>
              </div>
            </div>
            <div className="pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#064E3B] px-6 py-3 text-sm font-medium text-[#FAF9F4] hover:bg-[#0B6B50] transition-colors"
              >
                <Clock className="h-4 w-4" />
                <span>Enter NOOR Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#101B17]">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <BrandMark size={22} />
              <span className="font-display text-xl font-semibold text-[#064E3B] dark:text-[#FAF9F4]">
                NOOR
              </span>
            </div>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">
              {t('tagline')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#566159] dark:text-[#A4B5AC]">
            <Link to="/quran" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Quran</Link>
            <Link to="/prayer" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Prayer Times</Link>
            <Link to="/qibla" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Qibla</Link>
            <Link to="/adhkar" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Adhkar</Link>
            <Link to="/learn" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Learning</Link>
            <Link to="/calendar" className="hover:text-[#064E3B] dark:hover:text-[#D4AF37]">Calendar</Link>
          </div>
          <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">
            Contact: hello@noorcompanion.org
          </p>
        </div>
      </footer>
    </div>
  );
};
