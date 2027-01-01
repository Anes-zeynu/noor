import React, { useEffect, useState } from 'react';
import { Compass, Crosshair } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateDistanceToKaabaKm, calculateQiblaBearing } from '../lib/prayerCalc';

export const QiblaPage: React.FC = () => {
  const { prefs, detectGpsLocation } = useApp();
  const [heading, setHeading] = useState<number>(0);
  const [sensorActive, setSensorActive] = useState(false);
  const [sensorNote, setSensorNote] = useState('Using manual heading mode — drag the slider or enable compass on mobile devices.');

  const qiblaBearing = calculateQiblaBearing(prefs.lat, prefs.lng);
  const distanceKm = calculateDistanceToKaabaKm(prefs.lat, prefs.lng);
  const relativeAngle = (qiblaBearing - heading + 360) % 360;
  const aligned = relativeAngle < 8 || relativeAngle > 352;

  useEffect(() => {
    const handler = (event: DeviceOrientationEvent) => {
      const webkitHeading = (event as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        setHeading(webkitHeading);
        setSensorActive(true);
      } else if (typeof event.alpha === 'number') {
        setHeading((360 - event.alpha) % 360);
        setSensorActive(true);
      }
    };
    if (sensorActive) {
      window.addEventListener('deviceorientation', handler, true);
    }
    return () => window.removeEventListener('deviceorientation', handler, true);
  }, [sensorActive]);

  const enableCompass = async () => {
    const DOE = DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DeviceOrientationEvent === 'undefined') {
      setSensorNote('Compass sensors are unavailable on this device. Use the calculated bearing below.');
      return;
    }
    if (typeof DOE.requestPermission === 'function') {
      try {
        const res = await DOE.requestPermission();
        if (res === 'granted') {
          setSensorActive(true);
          setSensorNote('Compass active. Move your phone in a figure-eight to calibrate if needed.');
        } else {
          setSensorNote('Compass permission denied. Use the calculated bearing and manual slider.');
        }
      } catch {
        setSensorNote('Could not request compass permission.');
      }
    } else {
      setSensorActive(true);
      setSensorNote('Listening to device orientation sensor. If the dial stays still, use the manual slider.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#202820] dark:text-[#F1F0EA]">
            Qibla Compass
          </h1>
          <p className="text-sm text-[#566159] dark:text-[#A4B5AC] mt-1">
            {prefs.city}, {prefs.country} ({prefs.lat.toFixed(2)}°, {prefs.lng.toFixed(2)}°)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => detectGpsLocation()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] text-xs font-medium text-[#202820] dark:text-[#F1F0EA]"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Update GPS</span>
          </button>
          <button
            onClick={enableCompass}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#064E3B] text-[#FAF9F4] text-xs font-medium hover:bg-[#0B6B50]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>{sensorActive ? 'Compass Active' : 'Enable Sensor'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-8 flex flex-col items-center gap-6">
          <div className="relative h-72 w-72 sm:h-80 sm:w-80">
            {/* Outer compass ring rotated by -heading */}
            <svg
              viewBox="0 0 300 300"
              className="w-full h-full transition-transform duration-150"
              style={{ transform: `rotate(${-heading}deg)` }}
            >
              <circle cx="150" cy="150" r="138" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#E3DFD2] dark:text-[#233830]" />
              <circle cx="150" cy="150" r="118" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" className="text-[#E3DFD2] dark:text-[#233830]" />
              {/* Degree ticks */}
              {Array.from({ length: 36 }).map((_, i) => (
                <line
                  key={i}
                  x1="150"
                  y1="14"
                  x2="150"
                  y2={i % 9 === 0 ? '28' : i % 3 === 0 ? '22' : '18'}
                  stroke="currentColor"
                  strokeWidth={i % 9 === 0 ? '2.5' : '1'}
                  className={i === 0 ? 'text-[#991B1B]' : 'text-[#566159] dark:text-[#A4B5AC]'}
                  transform={`rotate(${i * 10} 150 150)`}
                />
              ))}
              <text x="150" y="48" textAnchor="middle" className="fill-[#991B1B] text-xs font-bold">N</text>
              <text x="255" y="154" textAnchor="middle" className="fill-[#566159] dark:fill-[#A4B5AC] text-xs font-medium">E</text>
              <text x="150" y="264" textAnchor="middle" className="fill-[#566159] dark:fill-[#A4B5AC] text-xs font-medium">S</text>
              <text x="45" y="154" textAnchor="middle" className="fill-[#566159] dark:fill-[#A4B5AC] text-xs font-medium">W</text>

              {/* Qibla needle rotated to exact bearing */}
              <g transform={`rotate(${qiblaBearing} 150 150)`}>
                <line x1="150" y1="150" x2="150" y2="54" stroke="#064E3B" strokeWidth="4" strokeLinecap="round" className="dark:stroke-[#D4AF37]" />
                <polygon points="150,36 141,58 159,58" fill="#064E3B" className="dark:fill-[#D4AF37]" />
                <rect x="142" y="18" width="16" height="16" rx="2" fill="#101B17" stroke="#D4AF37" strokeWidth="1.5" />
              </g>
              <circle cx="150" cy="150" r="8" fill="#D4AF37" />
            </svg>
          </div>

          <p className={`text-sm font-medium ${aligned ? 'text-[#064E3B] dark:text-[#D4AF37]' : 'text-[#566159] dark:text-[#A4B5AC]'}`}>
            {aligned ? 'Aligned toward the Kaaba in Makkah.' : `Turn ${Math.round(relativeAngle)}° clockwise from your current heading.`}
          </p>

          {/* Manual heading slider fallback */}
          <div className="w-full max-w-sm space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#566159] dark:text-[#A4B5AC]">
              <label htmlFor="heading-slider">Manual device heading</label>
              <span className="tabular-nums">{Math.round(heading)}°</span>
            </div>
            <input
              id="heading-slider"
              type="range"
              min={0}
              max={359}
              value={heading}
              onChange={(e) => {
                setSensorActive(false);
                setHeading(Number(e.target.value));
              }}
              className="w-full accent-[#064E3B] dark:accent-[#D4AF37]"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#FFFFFF] dark:bg-[#15241F] p-6 space-y-4">
            <div>
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">Qibla Bearing from North</p>
              <p className="font-display text-4xl font-semibold tabular-nums text-[#064E3B] dark:text-[#D4AF37] mt-1">
                {qiblaBearing.toFixed(1)}°
              </p>
            </div>
            <div className="pt-4 border-t border-[#E3DFD2] dark:border-[#233830]">
              <p className="text-xs text-[#566159] dark:text-[#A4B5AC]">Distance to Al-Kaaba, Makkah</p>
              <p className="font-display text-3xl font-semibold tabular-nums text-[#202820] dark:text-[#F1F0EA] mt-1">
                {distanceKm.toLocaleString()} km
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E3DFD2] dark:border-[#233830] bg-[#F2F0E6]/60 dark:bg-[#1B2E27] p-6 space-y-2">
            <h2 className="text-sm font-semibold text-[#202820] dark:text-[#F1F0EA]">Calibration & Fallback</h2>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC] leading-relaxed">{sensorNote}</p>
            <p className="text-xs text-[#566159] dark:text-[#A4B5AC] leading-relaxed">
              On desktop or devices without a magnetometer, hold a standard compass facing North (0°) and turn clockwise to {qiblaBearing.toFixed(0)}°.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
