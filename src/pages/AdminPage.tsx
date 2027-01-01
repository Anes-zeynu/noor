import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminPage: React.FC = () => {
  const { user, authHeaders, setupAdmin, login } = useApp();
  const qc = useQueryClient();
  const [tab, setTab] = useState<'overview' | 'users' | 'articles' | 'announcements' | 'duas'>('overview');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupCode, setSetupCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [notice, setNotice] = useState('');

  // Forms
  const [artForm, setArtForm] = useState({ title: '', category: 'Prayer', summary: '', body: '', reference: '', readMinutes: 4 });
  const [annForm, setAnnForm] = useState({ title: '', message: '', category: 'reminder' as 'community' | 'reminder' | 'update' });
  const [duaForm, setDuaForm] = useState({
    category: 'daily',
    title: '',
    arabic: '',
    transliteration: '',
    english: '',
    amharic: '',
    afaanOromo: '',
    reference: '',
    repeat: 1,
  });

  const { data: configStatus, refetch: refetchConfig } = useQuery({
    queryKey: ['config-status'],
    queryFn: async () => {
      const res = await fetch('/api/config/status');
      return res.json() as Promise<{ database: string; adminInitialized: boolean; adminCodeRequired: boolean }>;
    },
  });

  const isAdmin = user?.role === 'admin';

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    enabled: isAdmin,
    queryFn: async () => {
      const res = await fetch('/api/admin/overview', { headers: authHeaders() });
      if (!res.ok) throw new Error('Forbidden');
      return res.json();
    },
  });

  const { data: usersData, refetch: refetchUsers } = useQuery({
    queryKey: ['admin-users'],
    enabled: isAdmin,
    queryFn: async () => {
      const res = await fetch('/api/admin/users', { headers: authHeaders() });
      if (!res.ok) return { users: [] };
      return res.json();
    },
  });

  const { data: articlesData, refetch: refetchArticles } = useQuery({
    queryKey: ['content-articles'],
    enabled: isAdmin,
    queryFn: async () => (await fetch('/api/content/articles')).json(),
  });

  const { data: annsData, refetch: refetchAnns } = useQuery({
    queryKey: ['announcements'],
    enabled: isAdmin,
    queryFn: async () => (await fetch('/api/content/announcements')).json(),
  });

  const { data: duasData, refetch: refetchDuas } = useQuery({
    queryKey: ['content-duas'],
    enabled: isAdmin,
    queryFn: async () => (await fetch('/api/content/duas')).json(),
  });

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (!configStatus?.adminInitialized || configStatus?.adminCodeRequired) {
        await setupAdmin(name, email, password, setupCode || undefined);
      } else {
        await login(email, password);
      }
      await refetchConfig();
    } catch (err) {
      setAuthError((err as Error).message);
    }
  };

  if (!isAdmin) {
    const needsSetup = !configStatus?.adminInitialized;
    return (
      <div className="max-w-md mx-auto space-y-6 py-8">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            {needsSetup ? 'Set Up Administrator Account' : 'Administrator Sign In'}
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            {needsSetup
              ? 'Create the first administrator account to manage articles, verified Duas, announcements, and users. This setup locks automatically once claimed.'
              : 'Sign in with an administrator account to access content management.'}
          </p>
        </div>

        <form onSubmit={handleAdminAuth} className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
          {(needsSetup || configStatus?.adminCodeRequired) && (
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
            <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Password</label>
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
            />
          </div>
          {configStatus?.adminCodeRequired && (
            <div>
              <label className="block text-xs font-medium text-[#566159] dark:text-[#A4B5AC] mb-1">Admin Setup Code</label>
              <input
                required
                type="password"
                value={setupCode}
                onChange={(e) => setSetupCode(e.target.value)}
                className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm"
              />
            </div>
          )}
          <button type="submit" className="w-full rounded-lg bg-[#064E3B] py-2.5 text-sm font-medium text-[#FAF9F4] hover:bg-[#0B6B50]">
            {needsSetup ? 'Claim Admin Account' : 'Sign In'}
          </button>
          {authError && <p className="text-xs text-[#991B1B] dark:text-[#F87171]">{authError}</p>}
        </form>
      </div>
    );
  }

  const createArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/admin/articles', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ...artForm, published: true }),
    });
    if (res.ok) {
      setArtForm({ title: '', category: 'Prayer', summary: '', body: '', reference: '', readMinutes: 4 });
      await refetchArticles();
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      setNotice('Article published.');
    }
  };

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/admin/announcements', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ ...annForm, active: true }),
    });
    if (res.ok) {
      setAnnForm({ title: '', message: '', category: 'reminder' });
      await refetchAnns();
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      setNotice('Announcement published.');
    }
  };

  const createDua = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice('');
    const res = await fetch('/api/admin/duas', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(duaForm),
    });
    if (res.ok) {
      setDuaForm({ category: 'daily', title: '', arabic: '', transliteration: '', english: '', amharic: '', afaanOromo: '', reference: '', repeat: 1 });
      await refetchDuas();
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      setNotice('Verified Dua added.');
    }
  };

  const stats = overview?.stats || { users: 0, bookmarks: 0, articles: 0, announcements: 0, duas: 0, worshipEntries: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
          Admin Dashboard
        </h1>
        <p className="text-xs text-[#566159] dark:text-[#A4B5AC] mt-1">
          Storage: {overview?.database === 'mongodb' ? 'MongoDB Atlas connected' : 'Preview memory store (configure MONGODB_URI to persist)'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F2F0E6] dark:bg-[#1B2E27] w-fit">
        {(['overview', 'users', 'articles', 'announcements', 'duas'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-medium capitalize ${
              tab === t ? 'bg-[#FFFFFF] dark:bg-[#15241F] text-[#202820] dark:text-[#F1F0EA] shadow-sm' : 'text-[#566159] dark:text-[#A4B5AC]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {notice && <p className="text-xs text-[#064E3B] dark:text-[#D4AF37]">{notice}</p>}

      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: 'Registered Users', val: stats.users },
            { label: 'Saved Bookmarks', val: stats.bookmarks },
            { label: 'Published Articles', val: stats.articles },
            { label: 'Announcements', val: stats.announcements },
            { label: 'Custom Duas', val: stats.duas },
            { label: 'Worship Logs', val: stats.worshipEntries },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-5">
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">{item.label}</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37] mt-1">
                {item.val}
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#FAF9F4] dark:bg-[#1B2E27] text-xs text-[#566159] border-b border-[#E3DFD2] dark:border-[#233830]">
              <tr>
                <th className="text-start px-4 py-3 font-medium">Name</th>
                <th className="text-start px-4 py-3 font-medium">Email</th>
                <th className="text-start px-4 py-3 font-medium">Role</th>
                <th className="text-end px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3DFD2] dark:divide-[#233830]">
              {(usersData?.users || []).map((u: any) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3 text-xs text-[#566159]">{u.email}</td>
                  <td className="px-4 py-3 capitalize">{u.role}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      onClick={async () => {
                        await fetch(`/api/admin/users/${u.id}/role`, {
                          method: 'PATCH',
                          headers: authHeaders(),
                          body: JSON.stringify({ role: u.role === 'admin' ? 'user' : 'admin' }),
                        });
                        refetchUsers();
                      }}
                      className="text-xs font-medium text-[#064E3B] dark:text-[#D4AF37] hover:underline"
                    >
                      Toggle Role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'articles' && (
        <div className="space-y-6">
          <form onSubmit={createArticle} className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold">Publish Article</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Title" value={artForm.title} onChange={(e) => setArtForm({ ...artForm, title: e.target.value })} className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
              <input required placeholder="Category" value={artForm.category} onChange={(e) => setArtForm({ ...artForm, category: e.target.value })} className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            </div>
            <input required placeholder="Summary" value={artForm.summary} onChange={(e) => setArtForm({ ...artForm, summary: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <textarea required rows={3} placeholder="Article body" value={artForm.body} onChange={(e) => setArtForm({ ...artForm, body: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <input required placeholder="Authentic source reference" value={artForm.reference} onChange={(e) => setArtForm({ ...artForm, reference: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium">Publish</button>
          </form>

          <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830] rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F]">
            {(articlesData?.articles || []).map((a: any) => (
              <div key={a.id} className="px-5 py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-[#566159]">{a.category} · {a.reference}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/articles/${a.id}`, { method: 'DELETE', headers: authHeaders() });
                    refetchArticles();
                  }}
                  aria-label="Delete article"
                  className="p-2 text-[#566159] hover:text-[#991B1B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="space-y-6">
          <form onSubmit={createAnnouncement} className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold">Post Announcement</h2>
            <input required placeholder="Title" value={annForm.title} onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <textarea required rows={2} placeholder="Message" value={annForm.message} onChange={(e) => setAnnForm({ ...annForm, message: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium">Post</button>
          </form>

          <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830] rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F]">
            {(annsData?.announcements || []).map((a: any) => (
              <div key={a.id} className="px-5 py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium">{a.title}</p>
                  <p className="text-xs text-[#566159]">{a.message}</p>
                </div>
                <button
                  onClick={async () => {
                    await fetch(`/api/admin/announcements/${a.id}`, { method: 'DELETE', headers: authHeaders() });
                    refetchAnns();
                  }}
                  aria-label="Delete announcement"
                  className="p-2 text-[#566159] hover:text-[#991B1B]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'duas' && (
        <div className="space-y-6">
          <form onSubmit={createDua} className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-3">
            <h2 className="font-display text-2xl font-semibold">Add Verified Dua</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input required placeholder="Title" value={duaForm.title} onChange={(e) => setDuaForm({ ...duaForm, title: e.target.value })} className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
              <select value={duaForm.category} onChange={(e) => setDuaForm({ ...duaForm, category: e.target.value })} className="rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm">
                <option value="morning">Morning</option>
                <option value="evening">Evening</option>
                <option value="after_salah">After Salah</option>
                <option value="sleep">Before Sleeping</option>
                <option value="waking">Upon Waking</option>
                <option value="travel">Travel</option>
                <option value="eating">Eating</option>
                <option value="protection">Protection</option>
                <option value="daily">Daily</option>
              </select>
            </div>
            <textarea required dir="rtl" rows={2} placeholder="Arabic text" value={duaForm.arabic} onChange={(e) => setDuaForm({ ...duaForm, arabic: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 font-arabic text-lg" />
            <input required placeholder="English translation" value={duaForm.english} onChange={(e) => setDuaForm({ ...duaForm, english: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <input placeholder="Amharic translation (optional)" value={duaForm.amharic} onChange={(e) => setDuaForm({ ...duaForm, amharic: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <input required placeholder="Verified Hadith/Quran reference" value={duaForm.reference} onChange={(e) => setDuaForm({ ...duaForm, reference: e.target.value })} className="w-full rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FAF9F4] dark:bg-[#1B2E27] px-3 py-2 text-sm" />
            <button type="submit" className="px-5 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-sm font-medium">Add Dua</button>
          </form>

          <div className="divide-y divide-[#E3DFD2] dark:divide-[#233830] rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F]">
            {(duasData?.duas || []).length === 0 ? (
              <p className="px-5 py-4 text-xs text-[#566159]">Built-in Hisn al-Muslim Duas are always active. Add extra verified Duas above.</p>
            ) : (
              (duasData?.duas || []).map((d: any) => (
                <div key={d.id} className="px-5 py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium">{d.title}</p>
                    <p className="text-xs text-[#566159]">{d.reference}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await fetch(`/api/admin/duas/${d.id}`, { method: 'DELETE', headers: authHeaders() });
                      refetchDuas();
                    }}
                    aria-label="Delete dua"
                    className="p-2 text-[#566159] hover:text-[#991B1B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
