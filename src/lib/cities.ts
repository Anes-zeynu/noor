export interface CityPreset {
  name: string;
  country: string;
  lat: number;
  lng: number;
  region: 'Ethiopia' | 'Global';
}

export const CITIES: CityPreset[] = [
  // Ethiopia
  { name: 'Addis Ababa', country: 'Ethiopia', lat: 9.03, lng: 38.74, region: 'Ethiopia' },
  { name: 'Dire Dawa', country: 'Ethiopia', lat: 9.5931, lng: 41.8661, region: 'Ethiopia' },
  { name: 'Harar', country: 'Ethiopia', lat: 9.3138, lng: 42.1182, region: 'Ethiopia' },
  { name: 'Bahir Dar', country: 'Ethiopia', lat: 11.5742, lng: 37.3614, region: 'Ethiopia' },
  { name: 'Jimma', country: 'Ethiopia', lat: 7.6734, lng: 36.8344, region: 'Ethiopia' },
  { name: 'Adama', country: 'Ethiopia', lat: 8.54, lng: 39.27, region: 'Ethiopia' },
  { name: 'Hawassa', country: 'Ethiopia', lat: 7.0621, lng: 38.4763, region: 'Ethiopia' },
  { name: 'Mekelle', country: 'Ethiopia', lat: 13.4967, lng: 39.4753, region: 'Ethiopia' },
  { name: 'Dessie', country: 'Ethiopia', lat: 11.1333, lng: 39.6333, region: 'Ethiopia' },
  { name: 'Gondar', country: 'Ethiopia', lat: 12.6, lng: 37.4667, region: 'Ethiopia' },
  // Global
  { name: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, region: 'Global' },
  { name: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6112, region: 'Global' },
  { name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, region: 'Global' },
  { name: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, region: 'Global' },
  { name: 'Nairobi', country: 'Kenya', lat: -1.2921, lng: 36.8219, region: 'Global' },
  { name: 'Mogadishu', country: 'Somalia', lat: 2.0469, lng: 45.3182, region: 'Global' },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, region: 'Global' },
  { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, region: 'Global' },
  { name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, region: 'Global' },
  { name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, region: 'Global' },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, region: 'Global' },
  { name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, region: 'Global' },
];

export const CALCULATION_METHODS = [
  { id: 3, name: 'Muslim World League (MWL)', fajr: 18, isha: 17 },
  { id: 5, name: 'Egyptian General Authority', fajr: 19.5, isha: 17.5 },
  { id: 2, name: 'Islamic Society of North America (ISNA)', fajr: 15, isha: 15 },
  { id: 4, name: 'Umm al-Qura University, Makkah', fajr: 18.5, isha: 90 }, // isha 90 min
  { id: 1, name: 'University of Islamic Sciences, Karachi', fajr: 18, isha: 18 },
  { id: 13, name: 'Diyanet İşleri Başkanlığı, Turkey', fajr: 18, isha: 17 },
  { id: 15, name: 'Moonsighting Committee Worldwide', fajr: 18, isha: 18 },
];

export const QURAN_RECITERS = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy', style: 'Murattal' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary', style: 'Murattal' },
  { id: 'ar.abdurrahmaansudais', name: 'Abdurrahman As-Sudais', style: 'Haramain' },
  { id: 'ar.minshawi', name: 'Muhammad Siddiq Al-Minshawi', style: 'Murattal' },
];
