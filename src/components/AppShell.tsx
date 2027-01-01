import React, { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CalendarDays,
  CircleDot,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  Home,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, LangCode } from '../lib/i18n';
import { BrandMark } from './BrandMark';
import { OfflineBanner } from './OfflineBanner';
import { PWAInstallButton } from './PWAInstallButton';

export const AppShell: React.FC = () => {
  const { t, prefs, updatePrefs, user } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { to: '/dashboard', label: t('home'), icon: Home },
    { to: '/quran', label: t('quran'), icon: BookOpen },
    { to: '/prayer', label: t('prayer'), icon: Clock },
    { to: '/qibla', label: t('qibla'), icon: Compass },
    { to: '/adhkar', label: t('adhkar'), icon: HeartHandshake },
    { to: '/tasbih', label: t('tasbih'), icon: CircleDot },
    { to: '/learn', label: t('learn'), icon: GraduationCap },
    { to: '/calendar', label: t('calendar'), icon: CalendarDays },
    { to: '/profile', label: t('profile'), icon: User },
  ];

  const mobileTabs = [
    { to: '/dashboard', label: t('home'), icon: Home },
    { to: '/quran', label: t('quran'), icon: BookOpen },
    { to: '/prayer', label: t('prayer'), icon: Clock },
    { to: '/tasbih', label: t('tasbih'), icon: CircleDot },
  ];

  const currentItem =
    navItems.find((i) => location.pathname.startsWith(i.to)) ||
    (location.pathname.startsWith('/admin') ? { label: t('admin') } : { label: t('home') });

  return (
    <div className="min-h-screen bg-[#FAF9F4] dark:bg-[#101B17] text-[#202820] dark:text-[#F1F0EA] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 border-e border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#13201B] z-30">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-[#E3DFD2] dark:border-[#233830]">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B] rounded-lg"
          >
            <BrandMark size={28} />
            <span className="font-display text-2xl font-semibold tracking-tight text-[#064E3B] dark:text-[#FAF9F4]">
              {t('brand')}
            </span>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#064E3B] text-[#FAF9F4] dark:bg-[#0B6B50] dark:text-[#FAF9F4]'
                      : 'text-[#566159] dark:text-[#A4B5AC] hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] hover:text-[#202820] dark:hover:text-[#F1F0EA]'
                  }`
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}

          <div className="pt-4 mt-4 border-t border-[#E3DFD2] dark:border-[#233830]">
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#064E3B] text-[#FAF9F4]'
                    : 'text-[#566159] dark:text-[#A4B5AC] hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] hover:text-[#202820] dark:hover:text-[#F1F0EA]'
                }`
              }
            >
              <ShieldCheck className="h-[18px] w-[18px] shrink-0" />
              <span className="truncate">{t('admin')}</span>
            </NavLink>
          </div>
        </nav>

        <div className="p-4 border-t border-[#E3DFD2] dark:border-[#233830] space-y-3">
          <PWAInstallButton compact />
          <div className="flex items-center justify-between gap-2 text-xs text-[#566159] dark:text-[#A4B5AC]">
            <select
              aria-label="Language"
              value={prefs.language}
              onChange={(e) => updatePrefs({ language: e.target.value as LangCode })}
              className="flex-1 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-2.5 py-1.5 text-xs font-medium text-[#202820] dark:text-[#F1F0EA] focus:outline-none focus:ring-1 focus:ring-[#064E3B]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
            <button
              onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              aria-label={prefs.theme === 'dark' ? t('lightMode') : t('darkMode')}
              className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] text-[#202820] dark:text-[#F1F0EA] hover:bg-[#F2F0E6] dark:hover:bg-[#233830] transition-colors shrink-0"
            >
              {prefs.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:ps-64 flex flex-col min-h-screen">
        {/* Top Bar (compact 52px on mobile, 64px on desktop) */}
        <header className="sticky top-0 z-20 h-[52px] lg:h-16 bg-[#FAF9F4]/90 dark:bg-[#101B17]/90 backdrop-blur-md border-b border-[#E3DFD2] dark:border-[#233830] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => navigate('/')}
              className="lg:hidden shrink-0"
              aria-label="NOOR Home"
            >
              <BrandMark size={24} />
            </button>
            <span className="font-display text-lg lg:text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA] truncate">
              {currentItem.label}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>
            <select
              aria-label="Language"
              value={prefs.language}
              onChange={(e) => updatePrefs({ language: e.target.value as LangCode })}
              className="lg:hidden rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] px-2 py-1 text-xs font-medium text-[#202820] dark:text-[#F1F0EA]"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
            <button
              onClick={() => updatePrefs({ theme: prefs.theme === 'dark' ? 'light' : 'dark' })}
              aria-label="Toggle theme"
              className="lg:hidden min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F]"
            >
              {prefs.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-xs font-medium text-[#202820] dark:text-[#F1F0EA] hover:bg-[#F2F0E6] dark:hover:bg-[#1B2E27] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="h-3.5 w-3.5" />
              <span className="max-w-[120px] truncate">{user ? user.name : t('guestMode')}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation (compact 58px height to respect 15% sticky cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-[58px] pb-safe bg-[#FFFFFF]/95 dark:bg-[#13201B]/95 backdrop-blur-md border-t border-[#E3DFD2] dark:border-[#233830] grid grid-cols-5 items-center"
      >
        {mobileTabs.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-medium transition-colors ${
                  isActive
                    ? 'text-[#064E3B] dark:text-[#D4AF37]'
                    : 'text-[#566159] dark:text-[#A4B5AC]'
                }`
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          );
        })}
        <button
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-medium text-[#566159] dark:text-[#A4B5AC]"
        >
          <Menu className="h-5 w-5" />
          <span>{t('more')}</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end">
          <div className="w-full rounded-t-3xl bg-[#FAF9F4] dark:bg-[#13201B] border-t border-[#E3DFD2] dark:border-[#233830] p-6 pb-8 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
                {t('brand')}
              </span>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-lg text-[#566159] dark:text-[#A4B5AC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { to: '/qibla', label: t('qibla'), icon: Compass },
                { to: '/adhkar', label: t('adhkar'), icon: HeartHandshake },
                { to: '/learn', label: t('learn'), icon: GraduationCap },
                { to: '/calendar', label: t('calendar'), icon: CalendarDays },
                { to: '/profile', label: t('profile'), icon: User },
                { to: '/admin', label: t('admin'), icon: ShieldCheck },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 p-3.5 rounded-xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-sm font-medium text-[#202820] dark:text-[#F1F0EA]"
                  >
                    <Icon className="h-4 w-4 text-[#064E3B] dark:text-[#D4AF37]" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
            <div className="pt-2">
              <PWAInstallButton />
            </div>
          </div>
        </div>
      )}

      <OfflineBanner />
    </div>
  );
};
