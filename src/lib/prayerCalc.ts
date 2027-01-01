import { CALCULATION_METHODS } from './cities';

export interface PrayerTimesResult {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  source: 'aladhan' | 'astronomical';
  hijriDate?: string;
  gregorianDate?: string;
}

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

function fixAngle(a: number) {
  a = a - 360 * Math.floor(a / 360);
  return a < 0 ? a + 360 : a;
}

function fixHour(h: number) {
  h = h - 24 * Math.floor(h / 24);
  return h < 0 ? h + 24 : h;
}

function julianDate(year: number, month: number, day: number) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function sunPosition(jd: number) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG) + 0.02 * Math.sin(2 * g * DEG));
  const e = 23.439 - 0.00000036 * D;
  const RA = Math.atan2(Math.cos(e * DEG) * Math.sin(L * DEG), Math.cos(L * DEG)) * RAD / 15;
  const decl = Math.asin(Math.sin(e * DEG) * Math.sin(L * DEG)) * RAD;
  const eqt = q / 15 - fixHour(RA);
  return { decl, eqt };
}

function formatHour(h: number): string {
  const fixed = fixHour(h + 0.5 / 60);
  const hours = Math.floor(fixed);
  const mins = Math.floor((fixed - hours) * 60);
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

/**
 * Pure astronomical NOAA solar calculation for prayer times.
 * Used as an offline/instant calculation fallback when AlAdhan API is unreachable.
 */
export function calculateAstronomicalPrayers(
  date: Date,
  lat: number,
  lng: number,
  methodId = 3,
  school = 0,
  tzOffsetHours?: number
): PrayerTimesResult {
  const tz = tzOffsetHours ?? -date.getTimezoneOffset() / 60;
  const jd = julianDate(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const method = CALCULATION_METHODS.find((m) => m.id === methodId) || CALCULATION_METHODS[0];

  const sunAt = (frac: number) => sunPosition(jd + frac);
  const midDay = (frac: number) => fixHour(12 - sunAt(frac).eqt);

  const sunAngleTime = (angle: number, frac: number, ccw = false) => {
    const { decl } = sunAt(frac);
    const cosH =
      (-Math.sin(angle * DEG) - Math.sin(decl * DEG) * Math.sin(lat * DEG)) /
      (Math.cos(decl * DEG) * Math.cos(lat * DEG));
    if (cosH < -1 || cosH > 1) return ccw ? 5 : 19;
    const t = (Math.acos(cosH) * RAD) / 15;
    return midDay(frac) + (ccw ? -t : t);
  };

  const asrTime = (factor: number, frac: number) => {
    const { decl } = sunAt(frac);
    const angle = -Math.atan(1 / (factor + Math.tan(Math.abs(lat - decl) * DEG))) * RAD;
    return sunAngleTime(angle, frac, false);
  };

  const fajr = sunAngleTime(method.fajr, 5 / 24, true);
  const sunrise = sunAngleTime(0.833, 6 / 24, true);
  const dhuhr = midDay(12 / 24);
  const asr = asrTime(school === 1 ? 2 : 1, 13 / 24);
  const sunset = sunAngleTime(0.833, 18 / 24, false);
  const isha =
    method.isha > 30 ? sunset + method.isha / 60 : sunAngleTime(method.isha, 18 / 24, false);

  const adjust = (t: number) => formatHour(t + tz - lng / 15);

  return {
    Fajr: adjust(fajr),
    Sunrise: adjust(sunrise),
    Dhuhr: adjust(dhuhr),
    Asr: adjust(asr),
    Maghrib: adjust(sunset),
    Isha: adjust(isha),
    source: 'astronomical',
    hijriDate: getHijriDateString(date),
    gregorianDate: date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  };
}

export async function fetchPrayerTimes(
  lat: number,
  lng: number,
  method = 3,
  school = 0,
  date = new Date()
): Promise<PrayerTimesResult> {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${day}-${month}-${year}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`
    );
    if (!res.ok) throw new Error('AlAdhan API error');
    const json = await res.json();
    const t = json?.data?.timings;
    const h = json?.data?.date?.hijri;
    const g = json?.data?.date?.gregorian;
    if (!t) throw new Error('Invalid prayer response');
    const strip = (s: string) => s.split(' ')[0];
    return {
      Fajr: strip(t.Fajr),
      Sunrise: strip(t.Sunrise),
      Dhuhr: strip(t.Dhuhr),
      Asr: strip(t.Asr),
      Maghrib: strip(t.Maghrib),
      Isha: strip(t.Isha),
      source: 'aladhan',
      hijriDate: h ? `${h.day} ${h.month.en} ${h.year} AH` : getHijriDateString(date),
      gregorianDate: g ? `${g.weekday.en}, ${g.day} ${g.month.en} ${g.year}` : undefined,
    };
  } catch {
    return calculateAstronomicalPrayers(date, lat, lng, method, school);
  }
}

export async function fetchMonthlyPrayers(
  lat: number,
  lng: number,
  year: number,
  month: number,
  method = 3,
  school = 0
): Promise<Array<{ day: number; hijri: string; Fajr: string; Sunrise: string; Dhuhr: string; Asr: string; Maghrib: string; Isha: string }>> {
  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/calendar/${year}/${month}?latitude=${lat}&longitude=${lng}&method=${method}&school=${school}`
    );
    if (!res.ok) throw new Error('Monthly calendar error');
    const json = await res.json();
    const rows = json?.data || [];
    return rows.map((row: any) => ({
      day: Number(row.date.gregorian.day),
      hijri: `${row.date.hijri.day} ${row.date.hijri.month.en}`,
      Fajr: row.timings.Fajr.split(' ')[0],
      Sunrise: row.timings.Sunrise.split(' ')[0],
      Dhuhr: row.timings.Dhuhr.split(' ')[0],
      Asr: row.timings.Asr.split(' ')[0],
      Maghrib: row.timings.Maghrib.split(' ')[0],
      Isha: row.timings.Isha.split(' ')[0],
    }));
  } catch {
    const daysInMonth = new Date(year, month, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const d = new Date(year, month - 1, i + 1);
      const calc = calculateAstronomicalPrayers(d, lat, lng, method, school);
      return {
        day: i + 1,
        hijri: getHijriShort(d),
        Fajr: calc.Fajr,
        Sunrise: calc.Sunrise,
        Dhuhr: calc.Dhuhr,
        Asr: calc.Asr,
        Maghrib: calc.Maghrib,
        Isha: calc.Isha,
      };
    });
  }
}

export function getNextPrayer(timings: PrayerTimesResult, now = new Date()): {
  name: 'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha';
  time: string;
  countdown: string;
} {
  const order: Array<'Fajr' | 'Dhuhr' | 'Asr' | 'Maghrib' | 'Isha'> = [
    'Fajr',
    'Dhuhr',
    'Asr',
    'Maghrib',
    'Isha',
  ];
  const nowSecs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

  for (const name of order) {
    const [hh, mm] = timings[name].split(':').map(Number);
    const targetSecs = hh * 3600 + mm * 60;
    if (targetSecs > nowSecs) {
      const diff = targetSecs - nowSecs;
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      return {
        name,
        time: timings[name],
        countdown: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
      };
    }
  }

  // After Isha -> next day's Fajr
  const [hh, mm] = timings.Fajr.split(':').map(Number);
  const diff = 24 * 3600 - nowSecs + hh * 3600 + mm * 60;
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return {
    name: 'Fajr',
    time: timings.Fajr,
    countdown: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
  };
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${suffix}`;
}

// Kaaba coordinates in Makkah
const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = lat * DEG;
  const phi2 = KAABA_LAT * DEG;
  const dLambda = (KAABA_LNG - lng) * DEG;
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  return (Math.atan2(y, x) * RAD + 360) % 360;
}

export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = (KAABA_LAT - lat) * DEG;
  const dLon = (KAABA_LNG - lng) * DEG;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat * DEG) * Math.cos(KAABA_LAT * DEG) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function getHijriParts(date: Date): { day: number; month: number; monthName: string; year: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(date);
    const monthName = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      month: 'long',
    }).format(date);
    const day = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const year = Number(parts.find((p) => p.type === 'year')?.value || 1448);
    return { day, month, monthName, year };
  } catch {
    return { day: 1, month: 1, monthName: 'Muharram', year: 1448 };
  }
}

export function getHijriDateString(date: Date): string {
  const p = getHijriParts(date);
  return `${p.day} ${p.monthName} ${p.year} AH`;
}

export function getHijriShort(date: Date): string {
  const p = getHijriParts(date);
  return `${p.day} ${p.monthName.split(' ')[0]}`;
}

export function findNextHijriEvent(targetMonth: number, targetDay: number, from = new Date()): { date: Date; daysUntil: number; hijriYear: number } {
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i <= 400; i++) {
    const p = getHijriParts(cursor);
    if (p.month === targetMonth && p.day === targetDay) {
      return { date: new Date(cursor), daysUntil: i, hijriYear: p.year };
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return { date: from, daysUntil: 0, hijriYear: getHijriParts(from).year };
}
