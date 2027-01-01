import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HIJRI_OCCASIONS } from '../data/authenticContent';
import { findNextHijriEvent, getHijriDateString, getHijriParts } from '../lib/prayerCalc';

export const CalendarPage: React.FC = () => {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [view, setView] = useState<'gregorian' | 'hijri'>('hijri');

  const ramadan = useMemo(() => findNextHijriEvent(9, 1, today), []);
  const eidFitr = useMemo(() => findNextHijriEvent(10, 1, today), []);
  const arafah = useMemo(() => findNextHijriEvent(12, 9, today), []);
  const eidAdha = useMemo(() => findNextHijriEvent(12, 10, today), []);

  const days = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date | null; hijriDay?: number; hijriMonth?: string }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ date: null });
    for (let d = 1; d <= totalDays; d++) {
      const dt = new Date(year, month, d);
      const hp = getHijriParts(dt);
      cells.push({ date: dt, hijriDay: hp.day, hijriMonth: hp.monthName });
    }
    return cells;
  }, [cursor]);

  const monthTitle =
    view === 'hijri'
      ? `${getHijriParts(new Date(cursor.getFullYear(), cursor.getMonth(), 15)).monthName} ${getHijriParts(
          new Date(cursor.getFullYear(), cursor.getMonth(), 15)
        ).year} AH`
      : cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const monthSub =
    view === 'hijri'
      ? cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : getHijriDateString(new Date(cursor.getFullYear(), cursor.getMonth(), 15));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Islamic Calendar
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            Today: {getHijriDateString(today)} · {today.toLocaleDateString('en-US', { dateStyle: 'long' })}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] w-fit">
          <button
            onClick={() => setView('hijri')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium ${
              view === 'hijri' ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm' : 'text-[#566159] dark:text-[#A4B5AC]'
            }`}
          >
            Hijri Primary
          </button>
          <button
            onClick={() => setView('gregorian')}
            className={`px-4 py-1.5 rounded-md text-xs font-medium ${
              view === 'gregorian' ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm' : 'text-[#566159] dark:text-[#A4B5AC]'
            }`}
          >
            Gregorian Primary
          </button>
        </div>
      </div>

      {/* Key Countdowns */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Ramadan', days: ramadan.daysUntil, date: ramadan.date },
          { label: 'Eid al-Fitr', days: eidFitr.daysUntil, date: eidFitr.date },
          { label: 'Day of Arafah', days: arafah.daysUntil, date: arafah.date },
          { label: 'Eid al-Adha', days: eidAdha.daysUntil, date: eidAdha.date },
        ].map((ev) => (
          <div
            key={ev.label}
            className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-5 space-y-1"
          >
            <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">{ev.label}</p>
            <p className="font-display text-3xl font-semibold tabular-nums text-[#064E3B] dark:text-[#FAF9F4]">
              {ev.days === 0 ? 'Today' : `${ev.days} days`}
            </p>
            <p className="text-[11px] text-[#566159] dark:text-[#A4B5AC]">
              Approx. {ev.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Month Grid */}
      <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">{monthTitle}</h2>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{monthSub}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              aria-label="Previous month"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
              className="p-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] hover:bg-[#FAF9F4] dark:hover:bg-[#1B2E27]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              aria-label="Next month"
              onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
              className="p-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] hover:bg-[#FAF9F4] dark:hover:bg-[#1B2E27]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-[#566159] dark:text-[#A4B5AC]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((cell, idx) => {
            if (!cell.date) return <div key={idx} />;
            const isToday =
              cell.date.getDate() === today.getDate() &&
              cell.date.getMonth() === today.getMonth() &&
              cell.date.getFullYear() === today.getFullYear();
            return (
              <div
                key={idx}
                className={`rounded-xl p-2 sm:p-3 border text-center transition-colors ${
                  isToday
                    ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4] dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#101B17]'
                    : 'border-[#E3DFD2]/70 dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27]'
                }`}
              >
                <p className="text-sm font-semibold tabular-nums">
                  {view === 'hijri' ? cell.hijriDay : cell.date.getDate()}
                </p>
                <p className={`text-[10px] tabular-nums mt-0.5 ${isToday ? 'opacity-85' : 'text-[#566159] dark:text-[#A4B5AC]'}`}>
                  {view === 'hijri' ? cell.date.getDate() : cell.hijriDay}
                </p>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-[#566159] dark:text-[#A4B5AC] pt-2 border-t border-[#E3DFD2] dark:border-[#233830]">
          Note: Islamic Hijri dates are calculated using the Umm al-Qura astronomical calendar and may vary by 1–2 days depending on local moon sighting.
        </p>
      </div>

      {/* Occasions List */}
      <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] divide-y divide-[#E3DFD2] dark:divide-[#233830]">
        {HIJRI_OCCASIONS.map((o) => {
          const ev = findNextHijriEvent(o.month, o.day, today);
          return (
            <div key={o.name} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-medium text-sm text-[#202820] dark:text-[#F1F0EA]">{o.name}</p>
                <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{o.note}</p>
              </div>
              <div className="text-start sm:text-end">
                <p className="text-xs font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
                  {ev.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
                <p className="text-[11px] text-[#566159] dark:text-[#A4B5AC] tabular-nums">
                  {ev.daysUntil === 0 ? 'Today' : `In ${ev.daysUntil} days`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
