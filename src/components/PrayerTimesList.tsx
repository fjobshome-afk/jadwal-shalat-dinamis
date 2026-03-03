import React from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface PrayerTimesListProps {
  prayers: { name: string; time: Date }[];
  nextPrayerName: string;
}

export default function PrayerTimesList({ prayers, nextPrayerName }: PrayerTimesListProps) {
  return (
    <div className="flex flex-row gap-2 overflow-x-auto pb-2 w-full justify-start md:justify-center px-2">
      {prayers.map((prayer, index) => {
        const isNext = prayer.name === nextPrayerName;
        return (
          <motion.div
            key={prayer.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex flex-col items-center justify-center p-2 rounded-xl backdrop-blur-md border border-white/10 min-w-[70px] md:min-w-[90px] ${
              isNext ? 'bg-white/30 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'bg-black/30'
            }`}
          >
            <span className="text-[10px] md:text-xs font-medium text-white/80 uppercase tracking-wider mb-1">
              {prayer.name}
            </span>
            <span className="text-sm md:text-lg font-bold text-white font-mono">
              {format(prayer.time, 'HH:mm')}
            </span>
            {isNext && (
              <motion.div
                layoutId="next-indicator"
                className="w-6 h-0.5 bg-emerald-400 rounded-full mt-1.5"
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
