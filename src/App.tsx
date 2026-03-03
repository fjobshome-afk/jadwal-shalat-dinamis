import React, { useEffect, useState } from 'react';
import { Coordinates, CalculationMethod, PrayerTimes } from 'adhan';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { MapPin, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

import Background from './components/Background';
import NextPrayer from './components/NextPrayer';
import PrayerTimesList from './components/PrayerTimesList';
import AudioController from './components/AudioController';

export default function App() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationName, setLocationName] = useState<string>('Mencari lokasi...');
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ lat: latitude, lng: longitude });

          try {
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=id`
            );
            const data = await response.json();
            setLocationName(data.city || data.locality || 'Lokasi Ditemukan');
          } catch (e) {
            setLocationName('Lokasi Ditemukan');
          }
        },
        (err) => {
          // Fallback to Jakarta
          setLocation({ lat: -6.2088, lng: 106.8456 });
          setLocationName('Jakarta (Default)');
        }
      );
    } else {
      // Fallback to Jakarta
      setLocation({ lat: -6.2088, lng: 106.8456 });
      setLocationName('Jakarta (Default)');
    }
  }, []);

  useEffect(() => {
    if (location) {
      const coordinates = new Coordinates(location.lat, location.lng);
      // Using Singapore calculation method as it matches Kemenag standard (20 deg Fajr, 18 deg Isha)
      const params = CalculationMethod.Singapore();
      const date = new Date();
      const pt = new PrayerTimes(coordinates, date, params);
      setPrayerTimes(pt);
    }
  }, [location, currentTime.getDate()]); // Recalculate if day changes

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white p-4 text-center">
        <div className="bg-red-500/20 p-6 rounded-2xl border border-red-500/50 max-w-md">
          <p className="text-lg">{error}</p>
        </div>
      </div>
    );
  }

  if (!prayerTimes || !location) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white space-y-4">
        <Loader2 className="w-12 h-12 animate-spin text-emerald-400" />
        <p className="text-lg font-light tracking-widest animate-pulse">Mencari Lokasi...</p>
      </div>
    );
  }

  const prayers = [
    { name: 'Subuh', time: prayerTimes.fajr },
    { name: 'Terbit', time: prayerTimes.sunrise },
    { name: 'Dzuhur', time: prayerTimes.dhuhr },
    { name: 'Ashar', time: prayerTimes.asr },
    { name: 'Maghrib', time: prayerTimes.maghrib },
    { name: 'Isya', time: prayerTimes.isha },
  ];

  const nextPrayerName = prayerTimes.nextPrayer();
  let nextPrayerTime = prayerTimes.timeForPrayer(nextPrayerName);

  // If next prayer is none (after Isha), calculate for tomorrow's Fajr
  if (nextPrayerName === 'none' || !nextPrayerTime) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowPt = new PrayerTimes(new Coordinates(location.lat, location.lng), tomorrow, CalculationMethod.Singapore());
    nextPrayerTime = tomorrowPt.fajr;
  }

  const nextPrayerLabel = nextPrayerName === 'none' ? 'Subuh' : 
    nextPrayerName === 'fajr' ? 'Subuh' :
    nextPrayerName === 'sunrise' ? 'Terbit' :
    nextPrayerName === 'dhuhr' ? 'Dzuhur' :
    nextPrayerName === 'asr' ? 'Ashar' :
    nextPrayerName === 'maghrib' ? 'Maghrib' : 'Isya';

  return (
    <div className="relative h-[250px] w-full overflow-hidden font-sans text-white selection:bg-emerald-500/30">
      <Background currentTime={currentTime} sunrise={prayerTimes.sunrise} sunset={prayerTimes.sunset} />
      
      <AudioController nextPrayerTime={nextPrayerTime} nextPrayerName={nextPrayerLabel} />

      <main className="relative z-10 flex flex-col h-full p-3 justify-between">
        {/* Header: Location and Current Date/Time */}
        <header className="flex flex-row justify-between items-center gap-2">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center space-x-1.5 bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs md:text-sm font-medium tracking-wide truncate max-w-[150px] md:max-w-[200px]">{locationName}</span>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex flex-col items-end pr-16 md:pr-20"
          >
            <span className="text-lg md:text-xl font-bold font-mono tabular-nums tracking-tight leading-none">
              {format(currentTime, 'HH:mm:ss')}
            </span>
            <span className="text-[10px] md:text-xs font-medium text-white/70 uppercase tracking-widest mt-0.5">
              {format(currentTime, 'EEEE, d MMM yyyy', { locale: id })}
            </span>
          </motion.div>
        </header>

        {/* Center: Next Prayer Countdown */}
        <div className="flex-1 flex items-center justify-center -mt-2">
          <NextPrayer nextPrayerName={nextPrayerLabel} nextPrayerTime={nextPrayerTime} />
        </div>

        {/* Bottom: Prayer Times List */}
        <div className="w-full max-w-5xl mx-auto">
          <PrayerTimesList prayers={prayers} nextPrayerName={nextPrayerLabel} />
        </div>
      </main>
    </div>
  );
}
