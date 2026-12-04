import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../audio/AudioContext';
import { birthdayConfig } from '../../content/birthdayConfig';
import {
  Crown,
  Sparkles,
  ArrowRight,
  SkipForward,
  SkipBack,
  Play,
  Pause,
  Shuffle,
  Music,
  Heart
} from 'lucide-react';

export const BirthdayReveal: React.FC = () => {
  const { enterHub, skipReveal, theme } = useApp();
  const {
    currentTrack,
    isPlaying,
    isShuffle,
    togglePlay,
    toggleShuffle,
    nextTrack,
    prevTrack
  } = useAudio();

  // Trigger celebratory confetti on reveal mount
  useEffect(() => {
    const fireConfetti = () => {
      // Dreamy purple, lavender, pink, gold, white confetti
      confetti({
        particleCount: 90,
        spread: 100,
        origin: { y: 0.6 },
        colors: ['#8B5CF6', '#C084FC', '#F472B6', '#FDE047', '#FAF5FF'],
        ticks: 350
      });

      // Side bursts
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 60,
          origin: { x: 0 },
          colors: ['#A855F7', '#E9D5FF', '#FAF5FF']
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 60,
          origin: { x: 1 },
          colors: ['#9333EA', '#FDE047', '#FAF5FF']
        });
      }, 500);
    };

    fireConfetti();
    const interval = setInterval(fireConfetti, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative min-h-[calc(100dvh-57px)] w-full overflow-y-auto overflow-x-hidden flex flex-col justify-between transition-colors font-cozy ${
      theme === 'dark'
        ? 'bg-gradient-to-b from-[#0F081D] via-[#1D0B38] to-[#280F4A] text-white selection:bg-[#8B5CF6]/40'
        : 'bg-gradient-to-b from-[#FAF5FF] via-[#F3E8FF] to-[#EDE9FE] text-[#1D0B38] selection:bg-[#8B5CF6]/30'
    }`}>
      
      {/* 1. Atmospheric dreamy background with soft bokeh, balloons, & floating petals */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Soft pastel radiant gradient glow */}
        <div className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full filter blur-3xl opacity-80 ${
          theme === 'dark'
            ? 'bg-gradient-to-tr from-[#8B5CF6]/30 via-[#2E1065]/40 to-[#0F081D]/60'
            : 'bg-gradient-to-tr from-[#C084FC]/30 via-[#E9D5FF]/50 to-[#FAF5FF]/70'
        }`} />
        
        {/* Floating Balloons */}
        <div className="absolute top-12 left-8 sm:left-24 animate-float opacity-75" style={{ animationDuration: '6s' }}>
          <div className="w-16 h-20 rounded-t-full rounded-b-[40%] bg-gradient-to-tr from-[#8B5CF6] to-[#C084FC] shadow-lg flex items-center justify-center">
            <div className="w-2 h-4 rounded-full bg-white/40 -mt-6 -ml-4" />
          </div>
          <div className="w-0.5 h-16 bg-[#C084FC]/40 mx-auto" />
        </div>

        <div className="absolute top-20 right-8 sm:right-28 animate-float opacity-70" style={{ animationDuration: '7.5s', animationDelay: '1s' }}>
          <div className="w-14 h-18 rounded-t-full rounded-b-[40%] bg-gradient-to-tr from-[#FDE047] to-[#F472B6] shadow-md border border-white/50">
            <div className="w-2 h-3 rounded-full bg-white/50 -mt-5 -ml-3" />
          </div>
          <div className="w-0.5 h-14 bg-[#C084FC]/30 mx-auto" />
        </div>

        {/* Scattered Scrapbook Polaroids framing the reveal */}
        <motion.div
          initial={{ opacity: 0, x: -30, rotate: -15 }}
          animate={{ opacity: 1, x: 0, rotate: -8 }}
          transition={{ duration: 0.8 }}
          className={`absolute top-16 left-4 sm:left-12 p-2 rounded-xl shadow-xl border hidden md:block max-w-[130px] ${
            theme === 'dark' ? 'bg-[#1C0A36] border-[#8B5CF6]/30 text-white' : 'bg-white border-purple-100 text-[#1D0B38]'
          }`}
        >
          <div className="w-full h-24 bg-gradient-to-br from-[#2D124D] to-[#8B5CF6] rounded-lg flex flex-col items-center justify-center text-white p-2 text-center">
            <span className="text-2xl">🎧</span>
            <span className="text-[10px] font-medium mt-1">Peace & Tunes</span>
          </div>
          <p className="font-handwriting text-xs mt-1.5 text-center">Music & Vibes</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotate: -20 }}
          animate={{ opacity: 1, y: 0, rotate: 6 }}
          transition={{ duration: 0.9, delay: 0.2 }}
          className={`absolute bottom-16 left-6 sm:left-20 p-2 rounded-xl shadow-xl border hidden lg:block max-w-[140px] ${
            theme === 'dark' ? 'bg-[#1C0A36] border-[#8B5CF6]/30 text-white' : 'bg-white border-purple-100 text-[#1D0B38]'
          }`}
        >
          <div className="w-full h-24 bg-gradient-to-br from-[#9333EA]/30 to-[#FDF4FF] rounded-lg flex flex-col items-center justify-center text-purple-950 p-2 text-center">
            <span className="text-2xl">🥤</span>
            <span className="text-[10px] font-semibold mt-1">Sweet Drink</span>
          </div>
          <p className="font-handwriting text-xs mt-1.5 text-center">Always Sweet 💜</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30, rotate: 20 }}
          animate={{ opacity: 1, x: 0, rotate: 8 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className={`absolute top-16 right-4 sm:right-16 p-2 rounded-xl shadow-xl border hidden md:block max-w-[140px] ${
            theme === 'dark' ? 'bg-[#1C0A36] border-[#8B5CF6]/30 text-white' : 'bg-white border-purple-100 text-[#1D0B38]'
          }`}
        >
          <div className="w-full h-24 bg-gradient-to-br from-[#8B5CF6] to-[#2D124D] rounded-lg flex flex-col items-center justify-center text-white p-2 text-center">
            <span className="text-2xl">🎮</span>
            <span className="text-[10px] font-medium mt-1">Gaming Fun</span>
          </div>
          <p className="font-handwriting text-xs mt-1.5 text-center">mae_pookie 💜</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 15 }}
          animate={{ opacity: 1, y: 0, rotate: -6 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className={`absolute bottom-16 right-6 sm:right-24 p-2 rounded-xl shadow-xl border hidden lg:block max-w-[140px] ${
            theme === 'dark' ? 'bg-[#1C0A36] border-[#8B5CF6]/30 text-white' : 'bg-white border-purple-100 text-[#1D0B38]'
          }`}
        >
          <div className="w-full h-24 bg-gradient-to-br from-[#FDF4FF] to-[#E9D5FF] rounded-lg flex flex-col items-center justify-center text-purple-950 p-2 text-center border border-purple-100">
            <span className="text-2xl">✨</span>
            <span className="text-[10px] font-semibold mt-1">Starlight Soul</span>
          </div>
          <p className="font-handwriting text-xs mt-1.5 text-center">Shining Bright 🌟</p>
        </motion.div>
      </div>

      {/* 2. Skip Animation Button (Top-Right) */}
      <div className="relative z-30 w-full px-6 pt-4 flex justify-end">
        <button
          onClick={skipReveal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs shadow-sm transition backdrop-blur-sm cursor-pointer ${
            theme === 'dark'
              ? 'bg-[#2D124D]/60 hover:bg-[#2D124D] border-[#C084FC]/30 text-[#FAF5FF]'
              : 'bg-white/80 hover:bg-white border-[#8B5CF6]/30 text-[#2D124D]'
          }`}
        >
          <span>Skip Animation</span>
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 3. Central Celebration Greeting Card */}
      <div className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 py-8 text-center max-w-3xl mx-auto">
        
        {/* Crown Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12, delay: 0.2 }}
          className="mb-3"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#FDE047] to-[#FAF5FF] p-0.5 shadow-lg flex items-center justify-center">
            <div className="w-full h-full rounded-full bg-[#17092C] flex items-center justify-center border border-[#FDE047]/40">
              <Crown className="w-7 h-7 text-[#FDE047] fill-current" />
            </div>
          </div>
        </motion.div>

        {/* Main Cursive Greeting: "Happy Birthday Mae!" */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="flex flex-col items-center mb-2"
        >
          <span className={`font-cursive text-4xl sm:text-6xl md:text-7xl leading-tight drop-shadow-sm ${
            theme === 'dark' ? 'text-[#FAF5FF]' : 'text-[#2D124D]'
          }`}>
            Happy Birthday
          </span>
          <span className={`font-cursive text-6xl sm:text-8xl md:text-9xl leading-none -mt-2 ${
            theme === 'dark'
              ? 'text-[#C084FC] drop-shadow-[0_4px_16px_rgba(192,132,252,0.5)]'
              : 'text-[#9333EA] drop-shadow-[0_4px_12px_rgba(147,51,234,0.35)]'
          }`}>
            Mae !
          </span>
        </motion.div>

        {/* Birthday Subheader Pill */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className={`inline-flex items-center gap-2 px-4 py-1 rounded-full border text-sm font-semibold mb-5 ${
            theme === 'dark'
              ? 'bg-[#2D124D]/60 border-[#C084FC]/30 text-[#FAF5FF]'
              : 'bg-[#2D124D]/10 border-[#8B5CF6]/30 text-[#2D124D]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>{birthdayConfig.greetingSubheader}</span>
          <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
        </motion.div>

        {/* Heartfelt Quotes */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className={`flex flex-col items-center gap-1.5 text-base sm:text-xl font-serif-display italic mb-6 max-w-xl ${
            theme === 'dark' ? 'text-[#E9D5FF]' : 'text-[#2D124D]'
          }`}
        >
          <p className="font-medium">"{birthdayConfig.personalNote}"</p>
          <p className={`text-sm sm:text-base font-sans not-italic ${
            theme === 'dark' ? 'text-[#C084FC]/80' : 'text-[#7C3AED]'
          }`}>
            Here's a little corner made with love just for you.
          </p>
        </motion.div>

        {/* Celebratory Scene Music Player */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className={`mb-8 flex items-center gap-2 px-4 py-1.5 rounded-full border backdrop-blur-md shadow-md ${
            theme === 'dark'
              ? 'bg-[#2D124D]/50 border-[#C084FC]/30 text-white'
              : 'bg-white/80 border-[#8B5CF6]/30 text-[#1D0B38]'
          }`}
        >
          <div className={`flex items-center gap-1.5 pr-2 border-r max-w-[150px] sm:max-w-[220px] ${
            theme === 'dark' ? 'border-white/20' : 'border-[#8B5CF6]/20'
          }`}>
            <Music className={`w-3.5 h-3.5 flex-shrink-0 ${isPlaying ? 'animate-bounce text-[#C084FC]' : 'text-[#8B5CF6]'}`} />
            <span className="text-xs truncate font-medium">
              {currentTrack?.title || 'Birthday Song'}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={prevTrack}
              className={`p-1 transition cursor-pointer ${theme === 'dark' ? 'text-[#C084FC] hover:text-white' : 'text-[#2D124D] hover:text-[#8B5CF6]'}`}
              title="Previous song"
              aria-label="Previous track"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={togglePlay}
              className={`p-1 transition cursor-pointer ${theme === 'dark' ? 'text-[#FAF5FF] hover:text-white' : 'text-[#2D124D] hover:text-[#8B5CF6]'}`}
              title={isPlaying ? 'Pause' : 'Play'}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </button>

            <button
              onClick={nextTrack}
              className={`p-1 transition cursor-pointer ${theme === 'dark' ? 'text-[#C084FC] hover:text-white' : 'text-[#2D124D] hover:text-[#8B5CF6]'}`}
              title="Next song"
              aria-label="Next track"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={toggleShuffle}
              className={`p-1 transition cursor-pointer ${
                isShuffle ? 'text-[#FDE047]' : theme === 'dark' ? 'text-[#8B5CF6]' : 'text-gray-400 hover:text-[#2D124D]'
              }`}
              title={isShuffle ? 'Shuffle is ON' : 'Shuffle is OFF'}
              aria-label="Toggle shuffle"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>

        {/* Large Prominent Action Button: "Open Your Gifts →" */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', damping: 15, delay: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.98 }}
        >
          <button
            onClick={enterHub}
            className="group relative px-8 sm:px-12 py-4 rounded-full font-semibold text-base sm:text-lg transition-all flex items-center gap-3 cursor-pointer overflow-hidden border bg-gradient-to-r from-[#9333EA] via-[#A855F7] to-[#C084FC] text-white shadow-[0_10px_35px_rgba(147,51,234,0.45)] hover:brightness-110 border-white/40"
          >
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000" />
            
            <span>Open Your Gifts</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </motion.div>
      </div>

      {/* 4. Footer Note */}
      <div className={`relative z-20 w-full py-4 text-center text-xs ${
        theme === 'dark' ? 'text-[#E9D5FF]/60' : 'text-[#8B5CF6]/80'
      }`}>
        A handcrafted digital birthday gift for Mae 💜
      </div>
    </div>
  );
};
