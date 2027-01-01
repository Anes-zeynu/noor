# NOOR – Your Islamic Companion

> *Find Peace. Remember Allah. Live with Faith.*

A full-stack, multilingual, offline-ready Islamic web application (PWA) built with React, TypeScript, Vite, Tailwind CSS, Express, and MongoDB Atlas (Mongoose).

## Features

- **Home Dashboard**: Greeting, live Hijri & Gregorian dates, GPS/manual location (including full Ethiopia support), next prayer countdown, daily Quran verse, daily Hadith, reminder, and worship progress.
- **Holy Quran**: All 114 Surahs and 30 Juz fetched from [AlQuran Cloud API](https://alquran.cloud/api) with Uthmani Arabic script, Sahih International English translation, Amharic translation (`am.sadiq`), multiple reciters (play/pause/resume), verse bookmarks, last reading position, search, font sizing, and IndexedDB offline downloads.
- **Prayer Times**: Live accurate prayer times via [AlAdhan API](https://aladhan.com/prayer-times-api) with astronomical NOAA offline calculation fallback, automatic GPS, city selector (including Addis Ababa, Dire Dawa, Harar, Bahir Dar, Jimma, Adama, Hawassa, Mekelle, Dessie, Gondar, and global cities), multiple calculation methods, Shafi/Hanafi Asr option, monthly timetable, and prayer reminder toggles.
- **Qibla Compass**: Exact great-circle Kaaba bearing and distance calculation, `DeviceOrientationEvent` live compass integration (including iOS permission flow), calibration guidance, and manual fallback rotation.
- **Adhkar & Duas**: Authentic supplications categorized from *Hisn al-Muslim* with Arabic, transliteration, English, Amharic, and Afaan Oromo translations plus exact classical Hadith references, bookmarking, and offline availability.
- **Digital Tasbih**: Animated counter with SubhanAllah, Alhamdulillah, Allahu Akbar, Astaghfirullah, and custom Dhikr targets, subtle Web Audio click sound toggle, haptic vibration feedback, reset confirmation, daily history, and lifetime totals.
- **Islamic Learning Center**: Five Pillars of Islam, Six Pillars of Iman, Seerah, Prophets, Islamic manners, Wudu & Salah guides, basic Fiqh (noting scholarly differences), knowledge articles, and interactive quizzes with progress tracking.
- **Islamic Calendar**: Hijri and Gregorian calendar views, Ramadan / Eid al-Fitr / Eid al-Adha / Day of Arafah countdowns, and important Islamic dates with local moon-sighting note.
- **Multilingual (EN / AR / AM / OM)**: Full RTL support for Arabic and LTR support for English, Amharic, and Afaan Oromo with persistence.
- **Authentication & Admin Dashboard**: Secure JWT authentication (`bcryptjs` hashed passwords), guest mode, user profile, personal worship tracker, and role-protected admin panel for managing users, articles, verified Duas, and announcements.
- **Progressive Web App (PWA)**: Web manifest, install prompt (with iOS Safari guidance), service worker caching, IndexedDB offline Quran/Adhkar storage, and live online/offline status indicator.

## Environment Variables

Configure these variables in your host (Vercel / Render / AI Studio Secrets):

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/noor
JWT_SECRET=<strong-random-secret>
ADMIN_SETUP_CODE=<optional-initial-admin-code>
APP_URL=https://your-domain.com
```

When `MONGODB_URI` is not set, the backend runs cleanly in preview memory mode so every feature can be tested immediately.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run start
```

## Deployment

### Vercel (Frontend)
1. Push this repository to GitHub.
2. Import the project into Vercel.
3. Build command: `npm run build` | Output directory: `dist`.
4. `vercel.json` is preconfigured for SPA routing and PWA service worker headers.

### Render / Node Host (Full-Stack API + Frontend)
1. Set environment variables (`MONGODB_URI`, `JWT_SECRET`, `ADMIN_SETUP_CODE`, `APP_URL`).
2. Build command: `npm run build`.
3. Start command: `npm run start`.
4. Run on port `3000` (or `PORT`).
