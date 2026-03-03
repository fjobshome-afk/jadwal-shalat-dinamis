import React, { useEffect, useRef, useState } from 'react';
import { differenceInSeconds } from 'date-fns';
import { Volume2, VolumeX, Settings, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AudioControllerProps {
  nextPrayerTime: Date;
  nextPrayerName: string;
}

const TARHIM_OPTIONS = [
  { id: 'tarhim1', name: 'Shalawat Tarhim', url: 'https://drive.usercontent.google.com/download?id=15wtS8Q8qPeSUMwZNh-2mbYba3gDMAmI8&export=download' },
  { id: 'tarhim2', name: 'Tilawah Pra-Adzan (Al-Fatihah)', url: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3' },
  { id: 'tarhim3', name: 'Tilawah Pra-Adzan (Ayat Kursi)', url: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/262.mp3' },
];

const ADHAN_OPTIONS = [
  { id: 'adhan1', name: 'Adzan Makkah', url: 'https://www.islamcan.com/audio/adhan/azan1.mp3' },
  { id: 'adhan2', name: 'Adzan Al-Aqsa', url: 'https://www.islamcan.com/audio/adhan/azan3.mp3' },
];

const ADHAN_SUBUH_OPTIONS = [
  { id: 'subuh1', name: 'Adzan Subuh (Makkah)', url: 'https://archive.org/download/AdzanSubuhMakkah/Adzan%20Subuh%20Makkah.mp3' },
  { id: 'subuh2', name: 'Adzan Subuh (Merdu)', url: 'https://archive.org/download/AdzanSubuhMerdu/Adzan%20Subuh%20Merdu.mp3' },
  { id: 'subuh3', name: 'Adzan Subuh (Wikimedia)', url: 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Adhan_Fajr.ogg' },
];

export default function AudioController({ nextPrayerTime, nextPrayerName }: AudioControllerProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(1);
  const [isPlayingTarhim, setIsPlayingTarhim] = useState(false);
  const [isPlayingAdhan, setIsPlayingAdhan] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  const [selectedTarhim, setSelectedTarhim] = useState(TARHIM_OPTIONS[0].id);
  const [selectedAdhan, setSelectedAdhan] = useState(ADHAN_OPTIONS[0].id);
  const [selectedAdhanSubuh, setSelectedAdhanSubuh] = useState(ADHAN_SUBUH_OPTIONS[0].id);

  const tarhimAudioRef = useRef<HTMLAudioElement | null>(null);
  const adhanAudioRef = useRef<HTMLAudioElement | null>(null);
  const adhanSubuhAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    tarhimAudioRef.current = new Audio(TARHIM_OPTIONS.find(t => t.id === selectedTarhim)?.url);
    adhanAudioRef.current = new Audio(ADHAN_OPTIONS.find(a => a.id === selectedAdhan)?.url);
    adhanSubuhAudioRef.current = new Audio(ADHAN_SUBUH_OPTIONS.find(a => a.id === selectedAdhanSubuh)?.url);

    return () => {
      if (tarhimAudioRef.current) {
        tarhimAudioRef.current.pause();
        tarhimAudioRef.current.src = '';
      }
      if (adhanAudioRef.current) {
        adhanAudioRef.current.pause();
        adhanAudioRef.current.src = '';
      }
      if (adhanSubuhAudioRef.current) {
        adhanSubuhAudioRef.current.pause();
        adhanSubuhAudioRef.current.src = '';
      }
    };
  }, [selectedTarhim, selectedAdhan, selectedAdhanSubuh]);

  useEffect(() => {
    if (tarhimAudioRef.current) {
      tarhimAudioRef.current.muted = isMuted;
      tarhimAudioRef.current.volume = volume;
    }
    if (adhanAudioRef.current) {
      adhanAudioRef.current.muted = isMuted;
      adhanAudioRef.current.volume = volume;
    }
    if (adhanSubuhAudioRef.current) {
      adhanSubuhAudioRef.current.muted = isMuted;
      adhanSubuhAudioRef.current.volume = volume;
    }
  }, [isMuted, volume]);

  useEffect(() => {
    const checkTime = () => {
      const diff = differenceInSeconds(nextPrayerTime, new Date());

      // Tarhim 10 minutes before prayer (600 seconds)
      // Play if diff is between 590 and 600 to ensure it triggers
      if (diff <= 600 && diff > 590 && !isPlayingTarhim && !isPlayingAdhan && nextPrayerName !== 'Terbit') {
        if (tarhimAudioRef.current) {
          tarhimAudioRef.current.play().catch(console.error);
          setIsPlayingTarhim(true);
        }
      }

      // Adhan at exact time (0 seconds)
      // Play if diff is between -5 and 5
      if (diff <= 5 && diff > -5 && !isPlayingAdhan && nextPrayerName !== 'Terbit') {
        if (tarhimAudioRef.current) {
          tarhimAudioRef.current.pause();
          tarhimAudioRef.current.currentTime = 0;
          setIsPlayingTarhim(false);
        }
        
        const currentAdhanRef = nextPrayerName === 'Subuh' ? adhanSubuhAudioRef.current : adhanAudioRef.current;
        
        if (currentAdhanRef) {
          currentAdhanRef.play().catch(console.error);
          setIsPlayingAdhan(true);
        }
      }

      // Reset states after prayer time has passed significantly
      if (diff < -60) {
        setIsPlayingTarhim(false);
        setIsPlayingAdhan(false);
      }
    };

    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, [nextPrayerTime, isPlayingTarhim, isPlayingAdhan, nextPrayerName]);

  const testAudio = (type: 'tarhim' | 'adhan' | 'adhanSubuh') => {
    if (isMuted) setIsMuted(false);
    
    const stopAll = () => {
      if (tarhimAudioRef.current) { tarhimAudioRef.current.pause(); tarhimAudioRef.current.currentTime = 0; }
      if (adhanAudioRef.current) { adhanAudioRef.current.pause(); adhanAudioRef.current.currentTime = 0; }
      if (adhanSubuhAudioRef.current) { adhanSubuhAudioRef.current.pause(); adhanSubuhAudioRef.current.currentTime = 0; }
      setIsPlayingTarhim(false);
      setIsPlayingAdhan(false);
    };

    if (type === 'tarhim') {
      if (isPlayingTarhim) {
        stopAll();
      } else {
        stopAll();
        tarhimAudioRef.current?.play().catch(console.error);
        setIsPlayingTarhim(true);
      }
    } else if (type === 'adhan') {
      if (isPlayingAdhan && adhanAudioRef.current && !adhanAudioRef.current.paused) {
        stopAll();
      } else {
        stopAll();
        adhanAudioRef.current?.play().catch(console.error);
        setIsPlayingAdhan(true);
      }
    } else if (type === 'adhanSubuh') {
      if (isPlayingAdhan && adhanSubuhAudioRef.current && !adhanSubuhAudioRef.current.paused) {
        stopAll();
      } else {
        stopAll();
        adhanSubuhAudioRef.current?.play().catch(console.error);
        setIsPlayingAdhan(true);
      }
    }
  };

  return (
    <>
      <div className="absolute top-3 right-3 z-50 flex items-center space-x-2">
        {isMuted && !showSettings && (
          <span className="hidden md:block text-[10px] font-medium text-white/80 bg-black/40 backdrop-blur-md px-2 py-1 rounded-full animate-pulse">
            Klik untuk suara
          </span>
        )}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white hover:bg-white/20 transition-colors"
          title={isMuted ? "Unmute" : "Mute"}
        >
          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white hover:bg-white/20 transition-colors"
          title="Pengaturan Suara"
        >
          <Settings size={16} />
        </button>
      </div>

      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-white">Pengaturan Suara</h3>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="text-white/60 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Volume Control */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-white/80 flex justify-between">
                    <span>Volume</span>
                    <span>{Math.round(volume * 100)}%</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>

                {/* Tarhim Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-white/80">Pilihan Pra-Adzan</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedTarhim}
                      onChange={(e) => setSelectedTarhim(e.target.value)}
                      className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
                    >
                      {TARHIM_OPTIONS.map(option => (
                        <option key={option.id} value={option.id} className="bg-slate-900">
                          {option.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => testAudio('tarhim')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isPlayingTarhim ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                      }`}
                    >
                      {isPlayingTarhim ? 'Stop' : 'Test'}
                    </button>
                  </div>
                </div>

                {/* Adhan Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-white/80">Pilihan Adzan (Dzuhur-Isya)</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedAdhan}
                      onChange={(e) => setSelectedAdhan(e.target.value)}
                      className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
                    >
                      {ADHAN_OPTIONS.map(option => (
                        <option key={option.id} value={option.id} className="bg-slate-900">
                          {option.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => testAudio('adhan')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isPlayingAdhan && adhanAudioRef.current && !adhanAudioRef.current.paused ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                      }`}
                    >
                      {isPlayingAdhan && adhanAudioRef.current && !adhanAudioRef.current.paused ? 'Stop' : 'Test'}
                    </button>
                  </div>
                </div>

                {/* Adhan Subuh Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium text-white/80">Pilihan Adzan Subuh</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedAdhanSubuh}
                      onChange={(e) => setSelectedAdhanSubuh(e.target.value)}
                      className="flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500"
                    >
                      {ADHAN_SUBUH_OPTIONS.map(option => (
                        <option key={option.id} value={option.id} className="bg-slate-900">
                          {option.name}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => testAudio('adhanSubuh')}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isPlayingAdhan && adhanSubuhAudioRef.current && !adhanSubuhAudioRef.current.paused ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-500/30'
                      }`}
                    >
                      {isPlayingAdhan && adhanSubuhAudioRef.current && !adhanSubuhAudioRef.current.paused ? 'Stop' : 'Test'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
