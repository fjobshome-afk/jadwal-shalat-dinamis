import React from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';

interface PrayerTimesListProps {
  prayers: { name: string; time: Date }[];
  nextPrayerName: string;
}

export default function PrayerTimesList({ prayers, nextPrayerName }: PrayerTimesListProps) {
  return (
    <div className="flex flex-row gap-4 overflow-x-auto pb-4 w-full justify-start md:justify-center px-4">
      {prayers.map((prayer, index) => {
        const isNext = prayer.name === nextPrayerName;
        return (
          <motion.div
            key={prayer.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`flex flex-col items-center justify-center p-4 rounded-2xl backdrop-blur-md border border-white/10 min-w-[120px] ${
              isNext ? 'bg-white/30 shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'bg-black/30'
            }`}
          >
            <span className="text-sm font-medium text-white/80 uppercase tracking-wider mb-2">
              {prayer.name}
            </span>
            <span className="text-2xl font-bold text-white font-mono">
              {format(prayer.time, 'HH:mm')}
            </span>
            {isNext && (
              <motion.div
                layoutId="next-indicator"
                className="w-8 h-1 bg-emerald-400 rounded-full mt-3"
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
