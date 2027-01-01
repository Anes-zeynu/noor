import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';

const DashboardPage = React.lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const QuranPage = React.lazy(() => import('./pages/QuranPage').then((m) => ({ default: m.QuranPage })));
const PrayerPage = React.lazy(() => import('./pages/PrayerPage').then((m) => ({ default: m.PrayerPage })));
const QiblaPage = React.lazy(() => import('./pages/QiblaPage').then((m) => ({ default: m.QiblaPage })));
const AdhkarPage = React.lazy(() => import('./pages/AdhkarPage').then((m) => ({ default: m.AdhkarPage })));
const TasbihPage = React.lazy(() => import('./pages/TasbihPage').then((m) => ({ default: m.TasbihPage })));
const LearnPage = React.lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })));
const CalendarPage = React.lazy(() => import('./pages/CalendarPage').then((m) => ({ default: m.CalendarPage })));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminPage = React.lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const PageFallback = () => (
  <div className="py-20 text-center text-sm text-[#566159] dark:text-[#A4B5AC]">
    Loading...
  </div>
);

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppProvider>
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route element={<AppShell />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/quran" element={<QuranPage />} />
                  <Route path="/prayer" element={<PrayerPage />} />
                  <Route path="/qibla" element={<QiblaPage />} />
                  <Route path="/adhkar" element={<AdhkarPage />} />
                  <Route path="/tasbih" element={<TasbihPage />} />
                  <Route path="/learn" element={<LearnPage />} />
                  <Route path="/calendar" element={<CalendarPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route path="/admin" element={<AdminPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AppProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
