import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface BackgroundProps {
  currentTime: Date;
  sunrise: Date;
  sunset: Date;
}

export default function Background({ currentTime, sunrise, sunset }: BackgroundProps) {
  const [stars, setStars] = useState<{ id: number; top: string; left: string; delay: string; duration: string }[]>([]);

  useEffect(() => {
    // Generate random stars
    const newStars = Array.from({ length: 100 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 5}s`,
      duration: `${Math.random() * 3 + 2}s`,
    }));
    setStars(newStars);
  }, []);

  const getDayProgress = () => {
    const now = currentTime.getTime();
    const rise = sunrise.getTime();
    const set = sunset.getTime();

    if (now >= rise && now <= set) {
      // Daytime progress (0 to 1)
      return (now - rise) / (set - rise);
    } else {
      // Nighttime progress
      // We need to know if it's before sunrise or after sunset
      if (now < rise) {
        // Before sunrise (midnight to sunrise)
        // Let's assume previous sunset was 12 hours before current sunrise for simplicity
        const prevSet = rise - 12 * 60 * 60 * 1000;
        return (now - prevSet) / (rise - prevSet);
      } else {
        // After sunset (sunset to midnight)
        // Let's assume next sunrise is 12 hours after current sunset
        const nextRise = set + 12 * 60 * 60 * 1000;
        return (now - set) / (nextRise - set);
      }
    }
  };

  const isDay = currentTime >= sunrise && currentTime <= sunset;
  const progress = getDayProgress();

  // Calculate sun/moon position based on a semi-circle path
  // progress 0 = left (horizon), 0.5 = top (zenith), 1 = right (horizon)
  const angle = progress * Math.PI;
  const radiusX = 45; // vw
  const radiusY = 40; // vh
  
  // Center is bottom middle
  const x = 50 - Math.cos(angle) * radiusX;
  const y = 100 - Math.sin(angle) * radiusY;

  // Background colors
  const getSkyColor = () => {
    if (isDay) {
      if (progress < 0.1) return 'from-orange-400 via-red-400 to-blue-500'; // Sunrise
      if (progress > 0.9) return 'from-blue-600 via-red-500 to-orange-500'; // Sunset
      return 'from-blue-400 to-blue-200'; // Day
    } else {
      if (progress < 0.1) return 'from-indigo-900 to-purple-900'; // Dusk
      if (progress > 0.9) return 'from-slate-900 to-indigo-900'; // Dawn
      return 'from-gray-900 to-black'; // Night
    }
  };

  return (
    <div className={`fixed inset-0 z-0 overflow-hidden transition-colors duration-1000 bg-gradient-to-b ${getSkyColor()}`}>
      {/* Stars */}
      {!isDay && (
        <div className="absolute inset-0">
          {stars.map((star) => (
            <div
              key={star.id}
              className="absolute w-1 h-1 bg-white rounded-full opacity-0 animate-twinkle"
              style={{
                top: star.top,
                left: star.left,
                animationDelay: star.delay,
                animationDuration: star.duration,
              }}
            />
          ))}
        </div>
      )}

      {/* Sun or Moon */}
      <motion.div
        className="absolute w-12 h-12 md:w-16 md:h-16 rounded-full shadow-2xl"
        animate={{
          left: `${x}vw`,
          top: `${y}vh`,
          x: '-50%',
          y: '-50%',
        }}
        transition={{ type: 'tween', duration: 1 }}
        style={{
          background: isDay 
            ? 'radial-gradient(circle, #ffd700 0%, #ff8c00 100%)' 
            : 'radial-gradient(circle, #f4f6f0 0%, #d1d5db 100%)',
          boxShadow: isDay 
            ? '0 0 30px 10px rgba(255, 215, 0, 0.4)' 
            : '0 0 20px 5px rgba(255, 255, 255, 0.2)',
        }}
      >
        {!isDay && (
          <div className="absolute top-1 right-1 w-8 h-8 md:w-10 md:h-10 rounded-full bg-transparent shadow-[-5px_5px_0_0_rgba(0,0,0,0.1)]" />
        )}
      </motion.div>

      {/* Landscape Silhouette */}
      <div className="absolute bottom-0 left-0 right-0 h-16 md:h-24 bg-black/80 z-10" style={{
        clipPath: 'polygon(0% 100%, 0% 40%, 10% 30%, 20% 50%, 30% 20%, 40% 60%, 50% 10%, 60% 50%, 70% 30%, 80% 60%, 90% 20%, 100% 40%, 100% 100%)'
      }} />
      <div className="absolute bottom-0 left-0 right-0 h-20 md:h-32 bg-black/60 z-0" style={{
        clipPath: 'polygon(0% 100%, 0% 60%, 15% 40%, 25% 70%, 40% 30%, 55% 80%, 65% 40%, 80% 70%, 95% 30%, 100% 50%, 100% 100%)'
      }} />
    </div>
  );
}
