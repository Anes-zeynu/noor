import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell, BellOff, Crosshair, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CALCULATION_METHODS, CITIES } from '../lib/cities';
import {
  calculateAstronomicalPrayers,
  fetchMonthlyPrayers,
  fetchPrayerTimes,
  formatTime12h,
  getNextPrayer,
} from '../lib/prayerCalc';

const REMINDER_KEY = 'noor_prayer_reminders_v1';

export const PrayerPage: React.FC = () => {
  const { prefs, updatePrefs, setCity, detectGpsLocation, t } = useApp();
  const [now, setNow] = useState(new Date());
  const [tab, setTab] = useState<'daily' | 'monthly'>('daily');
  const [gpsStatus, setGpsStatus] = useState('');
  const [reminders, setReminders] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(REMINDER_KEY) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const { data: prayerData } = useQuery({
    queryKey: ['prayers', prefs.lat, prefs.lng, prefs.method, prefs.school],
    queryFn: () => fetchPrayerTimes(prefs.lat, prefs.lng, prefs.method, prefs.school),
    initialData: () => calculateAstronomicalPrayers(new Date(), prefs.lat, prefs.lng, prefs.method, prefs.school),
    staleTime: 1000 * 60 * 30,
  });

  const { data: monthly = [], isLoading: monthlyLoading } = useQuery({
    queryKey: ['monthly-prayers', prefs.lat, prefs.lng, now.getFullYear(), now.getMonth() + 1, prefs.method, prefs.school],
    queryFn: () => fetchMonthlyPrayers(prefs.lat, prefs.lng, now.getFullYear(), now.getMonth() + 1, prefs.method, prefs.school),
    enabled: tab === 'monthly',
    staleTime: 1000 * 60 * 60 * 6,
  });

  const next = getNextPrayer(prayerData, now);

  const handleGps = async () => {
    setGpsStatus('Requesting location...');
    const res = await detectGpsLocation();
    setGpsStatus(res.message);
  };

  const toggleReminder = async (key: string) => {
    const nextVal = !reminders[key];
    if (nextVal && 'Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
    const updated = { ...reminders, [key]: nextVal };
    setReminders(updated);
    localStorage.setItem(REMINDER_KEY, JSON.stringify(updated));
  };

  const currentMethod = CALCULATION_METHODS.find((m) => m.id === prefs.method)?.name || 'Muslim World League';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Prayer Times
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            {prefs.city}, {prefs.country} · {prayerData.hijriDate} · {prayerData.source === 'aladhan' ? 'AlAdhan API' : 'Astronomical NOAA fallback'}
          </p>
        </div>

        <button
          onClick={handleGps}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-xs font-medium hover:bg-[#0B6B50] transition-colors self-start sm:self-auto"
        >
          <Crosshair className="h-4 w-4" />
          <span>{t('useGps')}</span>
        </button>
      </div>

      {gpsStatus && (
        <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{gpsStatus}</p>
      )}

      {/* Next Prayer Banner */}
      <section className="rounded-2xl bg-[#064E3B] text-[#FAF9F4] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 islamic-pattern-hero">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#E7C96B]">{t('nextPrayer')}</p>
          <p className="font-display text-4xl font-semibold">
            {t(next.name.toLowerCase())} at {formatTime12h(next.time)}
          </p>
          <p className="text-xs text-[#CBE0D6]">Method: {currentMethod} · Asr: {prefs.school === 1 ? 'Hanafi' : 'Shafi‘i / Standard'}</p>
        </div>
        <div className="text-start sm:text-end">
          <p className="text-xs text-[#CBE0D6]">Time Remaining</p>
          <p className="font-display text-4xl sm:text-5xl font-semibold tabular-nums">{next.countdown}</p>
        </div>
      </section>

      {/* Location & Calculation Settings */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-5">
        <div>
          <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1.5">
            City (Ethiopia & Global)
          </label>
          <select
            value={prefs.city}
            onChange={(e) => {
              const found = CITIES.find((c) => c.name === e.target.value);
              if (found) setCity(found);
            }}
            className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm text-[#202820] dark:text-[#F1F0EA]"
          >
            <optgroup label="Ethiopia">
              {CITIES.filter((c) => c.region === 'Ethiopia').map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </optgroup>
            <optgroup label="Global">
              {CITIES.filter((c) => c.region === 'Global').map((c) => (
                <option key={c.name} value={c.name}>{c.name}, {c.country}</option>
              ))}
            </optgroup>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1.5">
            {t('method')}
          </label>
          <select
            value={prefs.method}
            onChange={(e) => updatePrefs({ method: Number(e.target.value) })}
            className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm text-[#202820] dark:text-[#F1F0EA]"
          >
            {CALCULATION_METHODS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1.5">
            Asr Madhhab
          </label>
          <select
            value={prefs.school}
            onChange={(e) => updatePrefs({ school: Number(e.target.value) })}
            className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm text-[#202820] dark:text-[#F1F0EA]"
          >
            <option value={0}>Shafi‘i / Maliki / Hanbali (Standard)</option>
            <option value={1}>Hanafi</option>
          </select>
        </div>
      </section>

      {/* Daily / Monthly Switch */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] w-fit">
        <button
          onClick={() => setTab('daily')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
            tab === 'daily'
              ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm'
              : 'text-[#566159] dark:text-[#A4B5AC]'
          }`}
        >
          Daily Timetable
        </button>
        <button
          onClick={() => setTab('monthly')}
          className={`px-4 py-1.5 rounded-md text-xs font-medium transition-colors ${
            tab === 'monthly'
              ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm'
              : 'text-[#566159] dark:text-[#A4B5AC]'
          }`}
        >
          Monthly Timetable
        </button>
      </div>

      {tab === 'daily' ? (
        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] divide-y divide-[#E3DFD2] dark:divide-[#233830]">
          {(['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const).map((key) => {
            const isNext = next.name === key;
            const alertOn = Boolean(reminders[key]);
            return (
              <div
                key={key}
                className={`px-6 py-4 flex items-center justify-between gap-4 ${
                  isNext ? 'bg-[#064E3B]/6 dark:bg-[#0B6B50]/20' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <MapPin className={`h-4 w-4 ${isNext ? 'text-[#064E3B] dark:text-[#D4AF37]' : 'text-[#566159] opacity-40'}`} />
                  <div>
                    <p className="font-medium text-base text-[#202820] dark:text-[#F1F0EA]">
                      {t(key.toLowerCase())}
                    </p>
                    {isNext && (
                      <p className="text-xs text-[#064E3B] dark:text-[#D4AF37]">Upcoming prayer</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-5">
                  <span className="text-lg font-semibold tabular-nums text-[#202820] dark:text-[#F1F0EA]">
                    {formatTime12h(prayerData[key])}
                  </span>
                  {key !== 'Sunrise' && (
                    <button
                      onClick={() => toggleReminder(key)}
                      aria-label={`Toggle ${key} reminder`}
                      className={`p-2 rounded-lg border transition-colors ${
                        alertOn
                          ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4]'
                          : 'border-[#E3DFD2] dark:border-[#233830] text-[#566159] dark:text-[#A4B5AC]'
                      }`}
                    >
                      {alertOn ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-x-auto">
          {monthlyLoading ? (
            <div className="p-8 text-center text-sm text-[#566159] dark:text-[#A4B5AC]">
              Loading monthly schedule...
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-[#FAF9F4] dark:bg-[#1B2E27] text-xs text-[#566159] dark:text-[#A4B5AC] border-b border-[#E3DFD2] dark:border-[#233830]">
                <tr>
                  <th className="text-start px-4 py-3 font-medium">Day</th>
                  <th className="text-start px-4 py-3 font-medium">Hijri</th>
                  <th className="text-end px-4 py-3 font-medium">Fajr</th>
                  <th className="text-end px-4 py-3 font-medium">Sunrise</th>
                  <th className="text-end px-4 py-3 font-medium">Dhuhr</th>
                  <th className="text-end px-4 py-3 font-medium">Asr</th>
                  <th className="text-end px-4 py-3 font-medium">Maghrib</th>
                  <th className="text-end px-4 py-3 font-medium">Isha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3DFD2] dark:divide-[#233830]">
                {monthly.map((row) => {
                  const isToday = row.day === now.getDate();
                  return (
                    <tr
                      key={row.day}
                      className={isToday ? 'bg-[#064E3B]/8 dark:bg-[#0B6B50]/25 font-medium' : ''}
                    >
                      <td className="px-4 py-2.5 tabular-nums">{row.day}</td>
                      <td className="px-4 py-2.5 text-xs text-[#566159] dark:text-[#A4B5AC]">{row.hijri}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums">{row.Fajr}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums text-[#566159] dark:text-[#A4B5AC]">{row.Sunrise}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums">{row.Dhuhr}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums">{row.Asr}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums">{row.Maghrib}</td>
                      <td className="px-4 py-2.5 text-end tabular-nums">{row.Isha}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};
