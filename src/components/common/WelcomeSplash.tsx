import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Music, Heart } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../audio/AudioContext';

export const WelcomeSplash: React.FC = () => {
  const { setHasEnteredSplash } = useApp();
  const { enableAudio } = useAudio();
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleEnter = () => {
    setIsUnlocking(true);
    enableAudio();
    setTimeout(() => {
      setHasEnteredSplash(true);
    }, 450);
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F081D] overflow-hidden select-none font-cozy"
    >
      {/* Background Starry Glow & Particles */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-[#8B5CF6]/20 via-[#2D124D]/30 to-transparent blur-3xl" />
        
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white animate-twinkle"
            style={{
              top: `${(i * 17) % 95}%`,
              left: `${(i * 29) % 95}%`,
              width: `${(i % 3) + 1.5}px`,
              height: `${(i % 3) + 1.5}px`,
              animationDelay: `${(i * 0.2) % 3}s`,
              opacity: 0.3 + ((i % 5) * 0.15)
            }}
          />
        ))}
      </div>

      {/* Main Glassmorphic Welcome Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          filter: isUnlocking ? 'brightness(1.2)' : 'brightness(1)'
        }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="relative z-10 max-w-md w-full text-center space-y-6 p-8 rounded-3xl bg-[#1C0A36]/85 border border-[#8B5CF6]/30 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
      >
        {/* Sparkle Badge */}
        <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-[#9333EA] to-[#C084FC] border border-[#E9D5FF]/40 flex items-center justify-center text-3xl shadow-lg">
          💜
        </div>

        {/* Headline */}
        <div className="space-y-1">
          <span className="font-cursive text-5xl sm:text-6xl text-[#FAF5FF] drop-shadow-[0_0_15px_rgba(192,132,252,0.5)] block">
            Hey Mae... ♡
          </span>
          <p className="font-handwriting text-xl text-[#C084FC] pt-1">
            "Click here to enter your magical corner 💜"
          </p>
        </div>

        <p className="text-xs sm:text-sm text-[#E9D5FF]/80 max-w-xs mx-auto leading-relaxed">
          A cozy starlight corner made just for Mae. Step inside to listen to music and explore the countdown. 💜
        </p>

        {/* Enter Button */}
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleEnter}
          disabled={isUnlocking}
          className="group relative w-full py-4 px-6 rounded-full bg-gradient-to-r from-[#9333EA] via-[#A855F7] to-[#C084FC] hover:brightness-110 text-white font-semibold text-sm sm:text-base shadow-[0_10px_30px_rgba(147,51,234,0.5)] border border-white/30 cursor-pointer overflow-hidden flex items-center justify-center gap-2.5 transition-all"
        >
          <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000" />

          <Music className={`w-4 h-4 text-[#FDE047] ${isUnlocking ? 'animate-spin' : 'animate-bounce'}`} />
          <span>{isUnlocking ? "Opening Mae's World... ✨" : "Enter Mae's World ✨"}</span>
          <Heart className="w-4 h-4 text-pink-300 fill-current" />
        </motion.button>

        <p className="text-[11px] text-[#C084FC]/60 font-mono">
          Plays cozy melodies upon entry 🎵
        </p>
      </motion.div>
    </motion.div>
  );
};
