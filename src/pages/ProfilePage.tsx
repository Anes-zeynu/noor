import React, { useState } from 'react';
import { LogOut, Trash2, Upload, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LANGUAGES, LangCode } from '../lib/i18n';

export const ProfilePage: React.FC = () => {
  const {
    user,
    login,
    register,
    logout,
    updateProfile,
    prefs,
    updatePrefs,
    bookmarks,
    removeBookmark,
    todayWorship,
    saveWorship,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        setPassword('');
        setMessage('Signed in successfully.');
      } else if (mode === 'register') {
        await register(name, email, password);
        setPassword('');
        setMessage('Account created and synced.');
      } else {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not process request.');
        setMessage(data.message);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    if (file.size > 150_000) {
      setError('Please choose an image smaller than 150 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        try {
          await updateProfile({ avatarUrl: reader.result });
          setMessage('Profile picture updated.');
        } catch (err) {
          setError((err as Error).message);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
          Profile & Preferences
        </h1>
        <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
          Core features work anytime in Guest Mode. Sign in to sync progress with your account.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Account Card */}
        <section className="lg:col-span-6 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-5">
          {user ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-16 w-16 rounded-full object-cover border border-[#E3DFD2] dark:border-[#233830]"
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-[#064E3B] text-[#FAF9F4] flex items-center justify-center">
                    <User className="h-7 w-7" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA] truncate">
                    {user.name}
                  </h2>
                  <p className="text-xs text-[#566159] dark:text-[#A4B5AC] truncate">
                    {user.email} · {user.role === 'admin' ? 'Administrator' : 'Member'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] text-xs font-medium cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Photo</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatarUpload} />
                </label>
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] text-xs font-medium text-[#566159] hover:text-[#202820] dark:hover:text-[#F1F0EA]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] w-fit">
                {([
                  { id: 'login', label: 'Sign In' },
                  { id: 'register', label: 'Create Account' },
                  { id: 'forgot', label: 'Forgot' },
                ] as const).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMode(tab.id);
                      setError('');
                      setMessage('');
                    }}
                    className={`px-3.5 py-1.5 rounded-md text-xs font-medium ${
                      mode === tab.id ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm' : 'text-[#566159] dark:text-[#A4B5AC]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Full Name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
                />
              </div>

              {mode !== 'forgot' && (
                <div>
                  <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Password</label>
                  <input
                    required
                    minLength={mode === 'register' ? 8 : 1}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
                  />
                </div>
              )}

              <button
                disabled={busy}
                type="submit"
                className="w-full rounded-lg bg-[#064E3B] py-2.5 text-sm font-medium text-[#FAF9F4] hover:bg-[#0B6B50] disabled:opacity-60"
              >
                {busy
                  ? 'Please wait...'
                  : mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Account'
                  : 'Request Reset Instructions'}
              </button>
            </form>
          )}

          {error && <p className="text-xs text-[#991B1B] dark:text-[#F87171]">{error}</p>}
          {message && <p className="text-xs text-[#064E3B] dark:text-[#D4AF37]">{message}</p>}
        </section>

        {/* Preferences & Personal Goals */}
        <section className="lg:col-span-6 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Preferences & Daily Goals
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Language</label>
              <select
                value={prefs.language}
                onChange={(e) => updatePrefs({ language: e.target.value as LangCode })}
                className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.native} ({l.label})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Appearance</label>
              <select
                value={prefs.theme}
                onChange={(e) => updatePrefs({ theme: e.target.value as 'light' | 'dark' })}
                className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
              >
                <option value="light">Light (Cream & Emerald)</option>
                <option value="dark">Dark (Deep Night & Gold)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Daily Quran Goal (pages)</label>
              <input
                type="number"
                min={1}
                max={50}
                value={todayWorship.goalQuranPages}
                onChange={(e) =>
                  saveWorship({ ...todayWorship, goalQuranPages: Math.max(1, Number(e.target.value) || 4) })
                }
                className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Daily Dhikr Goal</label>
              <input
                type="number"
                min={10}
                max={5000}
                value={todayWorship.goalDhikr}
                onChange={(e) =>
                  saveWorship({ ...todayWorship, goalDhikr: Math.max(10, Number(e.target.value) || 100) })
                }
                className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Saved Bookmarks */}
      <section className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Saved Bookmarks
          </h2>
          <span className="text-xs text-[#566159] dark:text-[#A4B5AC] tabular-nums">{bookmarks.length} saved</span>
        </div>

        {bookmarks.length === 0 ? (
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC]">
            Bookmark verses in the Quran reader or supplications in Adhkar to revisit them here.
          </p>
        ) : (
          <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830]">
            {bookmarks.map((b) => (
              <div key={b.id} className="py-4 flex items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-medium text-[#8C6D11] dark:text-[#D4AF37]">
                    {b.type === 'quran' ? 'Quran' : 'Dua'} · {b.title}
                  </p>
                  {b.arabic && (
                    <p dir="rtl" className="font-arabic text-xl text-[#064E3B] dark:text-[#FAF9F4] text-right">
                      {b.arabic}
                    </p>
                  )}
                  <p className="text-xs text-[#566159] dark:text-[#A4B5AC] leading-relaxed">{b.translation}</p>
                </div>
                <button
                  onClick={() => removeBookmark(b.id)}
                  aria-label="Remove bookmark"
                  className="p-2 rounded-lg text-[#566159] hover:text-[#991B1B] shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
