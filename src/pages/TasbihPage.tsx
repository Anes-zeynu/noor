import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Volume2, VolumeX, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface DhikrPreset {
  id: string;
  label: string;
  arabic: string;
  meaning: string;
  target: number;
}

const DEFAULT_PRESETS: DhikrPreset[] = [
  { id: 'subhanallah', label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'Glory be to Allah', target: 33 },
  { id: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'All praise is for Allah', target: 33 },
  { id: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'Allah is the Greatest', target: 34 },
  { id: 'astaghfirullah', label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'I seek forgiveness from Allah', target: 100 },
];

interface HistoryEntry {
  date: string;
  label: string;
  count: number;
}

const STORE_KEY = 'noor_tasbih_v1';

export const TasbihPage: React.FC = () => {
  const { todayWorship, saveWorship } = useApp();
  const [selected, setSelected] = useState<DhikrPreset>(DEFAULT_PRESETS[0]);
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [soundOn, setSoundOn] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [customArabic, setCustomArabic] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [totalLifetime, setTotalLifetime] = useState(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (typeof saved.totalLifetime === 'number') setTotalLifetime(saved.totalLifetime);
      if (Array.isArray(saved.history)) setHistory(saved.history);
    } catch {
      // ignore corrupt cache
    }
  }, []);

  const persist = (nextLifetime: number, nextHistory: HistoryEntry[]) => {
    localStorage.setItem(STORE_KEY, JSON.stringify({ totalLifetime: nextLifetime, history: nextHistory.slice(0, 20) }));
  };

  const playClick = (completed = false) => {
    if (!soundOn) return;
    try {
      const ctx = audioCtxRef.current || new AudioContext();
      audioCtxRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(completed ? 660 : 420, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (completed ? 0.25 : 0.06));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + (completed ? 0.25 : 0.06));
    } catch {
      // Audio API blocked/unavailable
    }
  };

  const handleTap = () => {
    const next = count + 1;
    const hitTarget = next === target;
    setCount(next);

    if (navigator.vibrate) {
      navigator.vibrate(hitTarget ? [30, 40, 30] : 12);
    }
    playClick(hitTarget);

    const nextLifetime = totalLifetime + 1;
    setTotalLifetime(nextLifetime);

    const todayStr = new Date().toISOString().slice(0, 10);
    const existingIdx = history.findIndex((h) => h.date === todayStr && h.label === selected.label);
    const nextHistory = [...history];
    if (existingIdx >= 0) {
      nextHistory[existingIdx] = { ...nextHistory[existingIdx], count: nextHistory[existingIdx].count + 1 };
    } else {
      nextHistory.unshift({ date: todayStr, label: selected.label, count: 1 });
    }
    setHistory(nextHistory);
    persist(nextLifetime, nextHistory);

    saveWorship({ ...todayWorship, dhikrCount: todayWorship.dhikrCount + 1 });
  };

  const selectPreset = (preset: DhikrPreset) => {
    setSelected(preset);
    setTarget(preset.target);
    setCount(0);
    setConfirmReset(false);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customLabel.trim()) return;
    const preset: DhikrPreset = {
      id: `custom-${Date.now()}`,
      label: customLabel.trim(),
      arabic: customArabic.trim() || customLabel.trim(),
      meaning: 'Custom remembrance',
      target,
    };
    selectPreset(preset);
    setCustomLabel('');
    setCustomArabic('');
    setShowCustomForm(false);
  };

  const progressPct = Math.min(100, Math.round((count / Math.max(1, target)) * 100));
  const ringCircumference = 2 * Math.PI * 116;
  const strokeOffset = ringCircumference - (progressPct / 100) * ringCircumference;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Digital Tasbih
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            Tap gently to count your remembrance. Progress saves automatically on this device.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundOn((s) => !s)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-xs font-medium text-[#202820] dark:text-[#F1F0EA]"
          >
            {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span>{soundOn ? 'Sound On' : 'Muted'}</span>
          </button>
          <button
            onClick={() => setShowCustomForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-xs font-medium hover:bg-[#0B6B50]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Custom Dhikr</span>
          </button>
        </div>
      </div>

      {/* Presets */}
      <div className="flex flex-wrap gap-2">
        {DEFAULT_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => selectPreset(preset)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              selected.id === preset.id
                ? 'bg-[#064E3B] border-[#064E3B] text-[#FAF9F4] dark:bg-[#D4AF37] dark:border-[#D4AF37] dark:text-[#101B17]'
                : 'bg-[#FFFFFF] dark:bg-[#15241F] border-[#E3DFD2] dark:border-[#233830] text-[#202820] dark:text-[#F1F0EA] hover:border-[#064E3B]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {showCustomForm && (
        <form
          onSubmit={handleCreateCustom}
          className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">
              Phrase / Label
            </label>
            <input
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g. La ilaha illallah"
              className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#064E3B]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">
              Arabic (optional)
            </label>
            <input
              dir="rtl"
              value={customArabic}
              onChange={(e) => setCustomArabic(e.target.value)}
              placeholder="لَا إِلَهَ إِلَّا اللَّهُ"
              className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm font-arabic focus:outline-none focus:ring-1 focus:ring-[#064E3B]"
            />
          </div>
          <button
            type="submit"
            className="h-10 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium hover:bg-[#0B6B50]"
          >
            Use Phrase
          </button>
        </form>
      )}

      {/* Main Counter & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-8 flex flex-col items-center text-center gap-6">
          <div className="space-y-1">
            <p dir="rtl" className="font-arabic text-3xl sm:text-4xl text-[#064E3B] dark:text-[#D4AF37]">
              {selected.arabic}
            </p>
            <p className="text-sm font-medium text-[#202820] dark:text-[#F1F0EA]">{selected.label}</p>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{selected.meaning}</p>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={handleTap}
            aria-label={`Increment ${selected.label} counter`}
            className="relative h-64 w-64 rounded-full flex flex-col items-center justify-center bg-[#FAF9F4] dark:bg-[#1B2E27] shadow-inner select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#064E3B]"
          >
            <svg className="absolute inset-0 -rotate-90 h-full w-full" viewBox="0 0 256 256">
              <circle
                cx="128"
                cy="128"
                r="116"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-[#E3DFD2] dark:text-[#233830]"
              />
              <circle
                cx="128"
                cy="128"
                r="116"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={strokeOffset}
                className="text-[#064E3B] dark:text-[#D4AF37] transition-all duration-150"
              />
            </svg>
            <span className="font-display text-6xl font-semibold tabular-nums text-[#064E3B] dark:text-[#FAF9F4]">
              {count}
            </span>
            <span className="text-xs text-[#566159] dark:text-[#A4B5AC] mt-1 tabular-nums">
              Goal: {target}
            </span>
          </motion.button>

          {count >= target && (
            <p className="text-sm font-medium text-[#064E3B] dark:text-[#D4AF37]">
              Target reached ({target}). You may continue counting or reset.
            </p>
          )}

          <div className="w-full max-w-sm flex items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-xs text-[#566159] dark:text-[#A4B5AC]">
              <label htmlFor="tasbih-target">Target</label>
              <input
                id="tasbih-target"
                type="number"
                min={1}
                max={10000}
                value={target}
                onChange={(e) => setTarget(Math.max(1, Number(e.target.value) || 33))}
                className="w-20 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-2.5 py-1.5 text-xs tabular-nums text-[#202820] dark:text-[#F1F0EA]"
              />
            </div>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E3DFD2] dark:border-[#233830] text-xs font-medium text-[#566159] dark:text-[#A4B5AC] hover:text-[#202820] dark:hover:text-[#F1F0EA]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setCount(0);
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#991B1B] text-white text-xs font-medium"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E3DFD2] dark:border-[#233830] text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">Today’s Dhikr</p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
                {todayWorship.dhikrCount}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">Total Lifetime</p>
              <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-[#202820] dark:text-[#F1F0EA]">
                {totalLifetime}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
              Daily History
            </h2>
            {history.length === 0 ? (
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">
                Your counted sessions will appear here automatically.
              </p>
            ) : (
              <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830]">
                {history.slice(0, 8).map((entry, idx) => (
                  <div key={`${entry.date}-${entry.label}-${idx}`} className="py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-[#202820] dark:text-[#F1F0EA]">{entry.label}</p>
                      <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{entry.date}</p>
                    </div>
                    <span className="font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37]">
                      {entry.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
