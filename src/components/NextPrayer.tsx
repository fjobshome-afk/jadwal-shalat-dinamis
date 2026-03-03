import React, { useEffect, useState } from 'react';
import { differenceInSeconds } from 'date-fns';
import { motion } from 'framer-motion';

interface NextPrayerProps {
  nextPrayerName: string;
  nextPrayerTime: Date;
}

export default function NextPrayer({ nextPrayerName, nextPrayerTime }: NextPrayerProps) {
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    const updateTimeLeft = () => {
      const diff = differenceInSeconds(nextPrayerTime, new Date());
      setTimeLeft(diff > 0 ? diff : 0);
    };

    updateTimeLeft();
    const interval = setInterval(updateTimeLeft, 1000);

    return () => clearInterval(interval);
  }, [nextPrayerTime]);

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const formatTime = (num: number) => num.toString().padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center justify-center space-y-4"
    >
      <h2 className="text-2xl md:text-4xl font-light text-white/80 uppercase tracking-[0.2em]">
        Menuju {nextPrayerName}
      </h2>
      <div className="flex items-baseline space-x-2 md:space-x-4">
        <div className="flex flex-col items-center">
          <span className="text-6xl md:text-9xl font-bold text-white font-mono tabular-nums">
            {formatTime(hours)}
          </span>
          <span className="text-sm md:text-lg text-white/60 uppercase tracking-widest mt-2">Jam</span>
        </div>
        <span className="text-6xl md:text-9xl font-bold text-white/50 animate-pulse pb-8">:</span>
        <div className="flex flex-col items-center">
          <span className="text-6xl md:text-9xl font-bold text-white font-mono tabular-nums">
            {formatTime(minutes)}
          </span>
          <span className="text-sm md:text-lg text-white/60 uppercase tracking-widest mt-2">Menit</span>
        </div>
        <span className="text-6xl md:text-9xl font-bold text-white/50 animate-pulse pb-8">:</span>
        <div className="flex flex-col items-center">
          <span className="text-6xl md:text-9xl font-bold text-emerald-400 font-mono tabular-nums">
            {formatTime(seconds)}
          </span>
          <span className="text-sm md:text-lg text-emerald-400/60 uppercase tracking-widest mt-2">Detik</span>
        </div>
      </div>
    </motion.div>
  );
}
