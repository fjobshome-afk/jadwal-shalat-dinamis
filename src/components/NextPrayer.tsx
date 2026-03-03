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
      className="flex flex-col items-center justify-center space-y-1"
    >
      <h2 className="text-sm md:text-base font-medium text-white/80 uppercase tracking-widest">
        Menuju {nextPrayerName}
      </h2>
      <div className="flex items-baseline space-x-1 md:space-x-2">
        <div className="flex items-center">
          <span className="text-3xl md:text-5xl font-bold text-white font-mono tabular-nums">
            {formatTime(hours)}
          </span>
        </div>
        <span className="text-3xl md:text-5xl font-bold text-white/50 pb-1">:</span>
        <div className="flex items-center">
          <span className="text-3xl md:text-5xl font-bold text-white font-mono tabular-nums">
            {formatTime(minutes)}
          </span>
        </div>
        <span className="text-3xl md:text-5xl font-bold text-white/50 pb-1">:</span>
        <div className="flex items-center">
          <span className="text-3xl md:text-5xl font-bold text-emerald-400 font-mono tabular-nums">
            {formatTime(seconds)}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
