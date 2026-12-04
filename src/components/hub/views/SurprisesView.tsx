import React, { useState } from 'react';
import { surpriseItems, surpriseConfig } from '../../../content/surprises';
import { timelineMemories } from '../../../content/memories';
import { useAudio } from '../../../audio/AudioContext';
import { useApp } from '../../../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Gift,
  Video,
  Sparkles,
  Clock,
  X,
  Play,
  Heart,
  ChevronRight,
  Star,
  CheckCircle2
} from 'lucide-react';

export const SurprisesView: React.FC = () => {
  const { pauseForVideo, resumeAfterVideo } = useAudio();
  const { setActiveTab, isAllSecretsUnlocked, unlockedKeyCount, theme } = useApp();

  // Modals for each surprise
  const [isGiftOpen, setIsGiftOpen] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);

  // Quick Star Game state within modal
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [starsCaught, setStarsCaught] = useState(0);
  const targetStars = surpriseConfig.gameSurprise.targetStars;

  const handleOpenGift = () => {
    setIsGiftOpen(true);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#C084FC', '#E9D5FF', '#F472B6', '#FAF5FF']
    });
  };

  const handleOpenVideo = () => {
    pauseForVideo();
    setIsVideoModalOpen(true);
  };

  const handleCloseVideo = () => {
    setIsVideoModalOpen(false);
    resumeAfterVideo();
  };

  const handleCatchStar = () => {
    if (starsCaught + 1 >= targetStars) {
      setStarsCaught(targetStars);
      confetti({
        particleCount: 60,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#FBBF24', '#C084FC', '#FAF5FF']
      });
    } else {
      setStarsCaught((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Heading Section */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Surprises & Interactive Corners 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>
        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          Little Surprises ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          Click and explore! Each corner has something special prepared for Mae.
        </p>
      </div>

      {/* 2. Four Interactive Surprises Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
        
        {/* A. Open a Gift */}
        <motion.div
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleOpenGift}
          className={`p-5 rounded-2xl border shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group ${
            theme === 'dark'
              ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white hover:border-purple-400/60'
              : 'bg-gradient-to-br from-[#FFFDF9] to-[#F5EEFF] border-purple-200 hover:border-purple-300'
          }`}
        >
          <div>
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl shadow-sm mb-3 group-hover:rotate-6 transition-transform ${
              theme === 'dark' ? 'bg-purple-900/50 border-purple-400/40' : 'bg-white border-purple-200'
            }`}>
              🎁
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              theme === 'dark' ? 'bg-purple-500/25 text-purple-200' : 'bg-purple-100 text-purple-800'
            }`}>
              Tap to Unwrap
            </span>
            <h3 className={`font-serif-display font-bold text-base mt-2 mb-1 ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
            }`}>
              Open a Gift
            </h3>
            <p className={`text-xs font-cozy leading-relaxed ${
              theme === 'dark' ? 'text-purple-200/70' : 'text-purple-900/70'
            }`}>
              A wrapped lavender gift box tied with a delicate satin ribbon.
            </p>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
            theme === 'dark' ? 'border-purple-400/20 text-purple-300' : 'border-purple-100 text-purple-700'
          }`}>
            <span>Unwrap Now</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </motion.div>

        {/* B. Special Video */}
        <motion.div
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleOpenVideo}
          className={`p-5 rounded-2xl border shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group ${
            theme === 'dark'
              ? 'bg-[#1C0B36]/80 border-pink-400/30 text-white hover:border-pink-400/60'
              : 'bg-gradient-to-br from-[#FFFDF9] to-[#FDF4FF] border-pink-200 hover:border-pink-300'
          }`}
        >
          <div>
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl shadow-sm mb-3 group-hover:scale-105 transition-transform ${
              theme === 'dark' ? 'bg-purple-900/50 border-pink-400/40' : 'bg-white border-pink-200'
            }`}>
              🎬
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              theme === 'dark' ? 'bg-pink-500/20 text-pink-200' : 'bg-pink-100 text-pink-800'
            }`}>
              Video Player
            </span>
            <h3 className={`font-serif-display font-bold text-base mt-2 mb-1 ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
            }`}>
              A Special Video
            </h3>
            <p className={`text-xs font-cozy leading-relaxed ${
              theme === 'dark' ? 'text-purple-200/70' : 'text-purple-900/70'
            }`}>
              A dedicated video message recorded with love and cheers for Mae.
            </p>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
            theme === 'dark' ? 'border-purple-400/20 text-pink-300' : 'border-purple-100 text-purple-700'
          }`}>
            <span>Watch Video</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </motion.div>

        {/* C. Mini Game */}
        <motion.div
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsGameModalOpen(true)}
          className={`p-5 rounded-2xl border shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group ${
            theme === 'dark'
              ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white hover:border-purple-400/60'
              : 'bg-gradient-to-br from-[#FFFDF9] to-[#F3EEFA] border-purple-200 hover:border-purple-300'
          }`}
        >
          <div>
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl shadow-sm mb-3 group-hover:rotate-12 transition-transform ${
              theme === 'dark' ? 'bg-purple-900/50 border-purple-400/40' : 'bg-white border-purple-200'
            }`}>
              🧩
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              theme === 'dark' ? 'bg-purple-500/25 text-purple-200' : 'bg-purple-100 text-purple-800'
            }`}>
              Catch Stars Game
            </span>
            <h3 className={`font-serif-display font-bold text-base mt-2 mb-1 ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
            }`}>
              Mini Game
            </h3>
            <p className={`text-xs font-cozy leading-relaxed ${
              theme === 'dark' ? 'text-purple-200/70' : 'text-purple-900/70'
            }`}>
              Catch twinkling stars falling from the sky to reveal a birthday wish.
            </p>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
            theme === 'dark' ? 'border-purple-400/20 text-purple-300' : 'border-purple-100 text-purple-700'
          }`}>
            <span>Play Game</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </motion.div>

        {/* D. Memory Timeline */}
        <motion.div
          whileHover={{ y: -6, scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsTimelineModalOpen(true)}
          className={`p-5 rounded-2xl border shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between group ${
            theme === 'dark'
              ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white hover:border-purple-400/60'
              : 'bg-gradient-to-br from-[#FFFDF9] to-[#FAF5FF] border-purple-200 hover:border-purple-300'
          }`}
        >
          <div>
            <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center text-3xl shadow-sm mb-3 group-hover:scale-105 transition-transform ${
              theme === 'dark' ? 'bg-purple-900/50 border-purple-400/40' : 'bg-white border-purple-200'
            }`}>
              📸
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              theme === 'dark' ? 'bg-purple-500/25 text-purple-200' : 'bg-purple-100 text-purple-800'
            }`}>
              Scrapbook Path
            </span>
            <h3 className={`font-serif-display font-bold text-base mt-2 mb-1 ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
            }`}>
              Memory Timeline
            </h3>
            <p className={`text-xs font-cozy leading-relaxed ${
              theme === 'dark' ? 'text-purple-200/70' : 'text-purple-900/70'
            }`}>
              Step through the memorable milestones of friendship and growth.
            </p>
          </div>
          <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
            theme === 'dark' ? 'border-purple-400/20 text-purple-300' : 'border-purple-100 text-purple-700'
          }`}>
            <span>View Timeline</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </motion.div>

        {/* E. Special Secret Panel Card (Revealed ONLY when all 7 Secret Keys are Collected) */}
        {isAllSecretsUnlocked && (
          <motion.div
            whileHover={{ y: -4, scale: 1.01 }}
            onClick={() => setActiveTab('letters')}
            className={`col-span-1 sm:col-span-2 lg:col-span-4 p-5 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-4 ${
              theme === 'dark'
                ? 'bg-gradient-to-r from-amber-950/40 via-purple-900/40 to-amber-950/40 border-amber-400/60 shadow-[0_0_20px_rgba(251,191,36,0.25)] text-white'
                : 'bg-gradient-to-r from-[#FFFDF2] via-[#FAF5FF] to-[#FFF9E6] border-amber-300 shadow-md text-purple-950'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm bg-amber-400/20 border border-amber-400">
                💌
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className={`font-bold text-sm ${
                    theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
                  }`}>
                    ✨ Secret Letter: To Our Queen Mae 💜
                  </h4>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-purple-950 font-mono">
                    Ready to Open
                  </span>
                </div>
                <p className={`text-xs font-cozy mt-0.5 ${
                  theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
                }`}>
                  All 7 secret keys assembled! Tap to unseal the hidden golden letter.
                </p>
              </div>
            </div>
            <div className={`flex items-center gap-1.5 text-xs font-semibold ${
              theme === 'dark' ? 'text-amber-300' : 'text-purple-700'
            }`}>
              <span>Read Letter</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </motion.div>
        )}

      </div>

      {/* 3. Modal A: Open a Gift */}
      <AnimatePresence>
        {isGiftOpen && (
          <div
            onClick={() => setIsGiftOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-[#FFFDF8] rounded-3xl border-2 border-purple-300 shadow-2xl p-6 sm:p-8 text-center paper-texture text-purple-950 max-h-[85vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsGiftOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-700 transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-tr from-purple-400 to-pink-300 flex items-center justify-center text-4xl shadow-lg mb-4 animate-bounce">
                🎉
              </div>

              <h2 className="font-cursive text-4xl text-purple-950 mb-2">
                {surpriseConfig.giftSurprise.title}
              </h2>

              <p className="p-3.5 rounded-xl bg-purple-100/70 border border-purple-200 text-xs font-mono text-purple-900 mb-4">
                {surpriseConfig.giftSurprise.message}
              </p>

              <p className="text-sm text-purple-900/80 font-cozy mb-4">
                {surpriseConfig.giftSurprise.subtext}
              </p>

              <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 shadow-xs text-xs text-purple-900 font-medium font-handwriting text-base">
                {surpriseConfig.giftSurprise.itemPreview}
              </div>

              <button
                onClick={() => setIsGiftOpen(false)}
                className="mt-6 px-6 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition shadow cursor-pointer"
              >
                Cherish Surprise 💜
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 4. Modal B: Special Video Player */}
      <AnimatePresence>
        {isVideoModalOpen && (
          <div
            onClick={handleCloseVideo}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-[#140827] rounded-3xl overflow-hidden border border-purple-400/30 shadow-2xl p-6 text-white text-center"
            >
              <button
                onClick={handleCloseVideo}
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white transition cursor-pointer"
                aria-label="Close Video"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="font-serif-display text-2xl font-bold text-[#FAF5FF] mb-2">
                {surpriseConfig.videoSurprise.title}
              </h2>
              <p className="text-xs text-purple-200/80 mb-4 font-cozy">
                Background music is paused for video playback and will automatically resume afterward.
              </p>

              {/* Video Player or Fallback Stage */}
              <div className="w-full aspect-video rounded-2xl bg-black border border-purple-400/20 flex flex-col items-center justify-center p-6 relative overflow-hidden">
                <video
                  controls
                  className="w-full h-full object-contain rounded-xl"
                  src={surpriseConfig.videoSurprise.src}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                >
                  Your browser does not support the video tag.
                </video>

                {/* Aesthetic Video Placeholder if file is not yet dropped */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center pointer-events-none">
                  <div className="w-16 h-16 rounded-full bg-purple-900/60 border border-purple-400/40 flex items-center justify-center text-2xl mb-3 shadow-lg">
                    🎬
                  </div>
                  <span className="font-bold text-sm text-[#FAF5FF] mb-1">
                    Ready for Mae's Video
                  </span>
                  <p className="text-xs text-purple-200/70 max-w-md font-mono">
                    {surpriseConfig.videoSurprise.note}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={handleCloseVideo}
                  className="px-5 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition cursor-pointer"
                >
                  Close Video & Resume Music
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 5. Modal C: Catch the Stars Mini Game */}
      <AnimatePresence>
        {isGameModalOpen && (
          <div
            onClick={() => setIsGameModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-[#140827] rounded-3xl border border-purple-400/40 shadow-2xl p-6 sm:p-8 text-center text-white max-h-[85vh] overflow-y-auto"
            >
              <button
                onClick={() => setIsGameModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h2 className="font-cursive text-4xl text-[#FAF5FF] mb-1">
                Catch the Stars ✨
              </h2>
              <p className="text-xs text-purple-200/80 font-cozy mb-4">
                Tap the floating stars to fill the birthday meter!
              </p>

              {/* Progress Bar */}
              <div className="w-full bg-purple-950/60 rounded-full h-3.5 mb-2 overflow-hidden border border-purple-400/30">
                <div
                  className="bg-gradient-to-r from-purple-400 to-pink-400 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${(starsCaught / targetStars) * 100}%` }}
                />
              </div>
              <span className="text-xs font-mono text-purple-300">
                {starsCaught} / {targetStars} Stars Collected
              </span>

              {/* Interactive Star Catching Area */}
              {starsCaught < targetStars ? (
                <div className="my-6 h-48 rounded-2xl bg-[#0D0417] border border-purple-500/20 relative overflow-hidden flex items-center justify-center">
                  <motion.button
                    whileTap={{ scale: 0.8 }}
                    onClick={handleCatchStar}
                    className="absolute p-4 rounded-full bg-purple-500/20 hover:bg-purple-500/40 border border-purple-400 shadow-[0_0_20px_rgba(192,132,252,0.5)] cursor-pointer transition animate-bounce"
                    style={{
                      top: `${20 + (starsCaught * 23) % 55}%`,
                      left: `${15 + (starsCaught * 31) % 65}%`
                    }}
                  >
                    <Star className="w-8 h-8 text-amber-300 fill-current" />
                  </motion.button>
                  <span className="text-xs text-purple-300/40 font-mono pointer-events-none">
                    Tap the star!
                  </span>
                </div>
              ) : (
                <div className="my-6 p-6 rounded-2xl bg-purple-900/40 border border-purple-400 space-y-3">
                  <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/20 flex items-center justify-center text-2xl text-purple-300">
                    🌟
                  </div>
                  <p className="text-sm text-[#FAF5FF] font-cozy leading-relaxed">
                    {surpriseConfig.gameSurprise.congratsMessage}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStarsCaught(0)}
                  className="text-xs text-purple-300 hover:underline cursor-pointer"
                >
                  Restart Game
                </button>
                <button
                  onClick={() => {
                    setIsGameModalOpen(false);
                    setActiveTab('games');
                  }}
                  className="px-4 py-1.5 rounded-full bg-purple-600 text-xs text-white hover:bg-purple-700 cursor-pointer"
                >
                  Open Games Corner →
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 6. Modal D: Interactive Memory Timeline */}
      <AnimatePresence>
        {isTimelineModalOpen && (
          <div
            onClick={() => setIsTimelineModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-[#FFFDF8] rounded-3xl border-2 border-purple-300 shadow-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto paper-texture text-purple-950"
            >
              <button
                onClick={() => setIsTimelineModalOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-full bg-purple-100 hover:bg-purple-200 text-purple-700 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-6">
                <h2 className="font-cursive text-4xl text-purple-950">
                  Memory Timeline ♡
                </h2>
                <p className="text-xs text-purple-700 font-cozy">
                  Milestones and happy chapters along the way
                </p>
              </div>

              {/* Timeline Track */}
              <div className="relative border-l-2 border-purple-300 ml-4 sm:ml-8 space-y-6 pb-4">
                {timelineMemories.map((mem) => (
                  <div key={mem.id} className="relative pl-6 sm:pl-8 group">
                    {/* Timeline Node Icon */}
                    <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full bg-purple-600 border-2 border-white shadow-xs group-hover:scale-125 transition-transform" />

                    <div className="p-4 rounded-2xl bg-white border border-purple-200 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                          {mem.badge}
                        </span>
                        <span className="text-xs text-purple-600 font-mono">
                          {mem.date}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-purple-950 mb-1 font-serif-display">
                        {mem.title}
                      </h4>
                      <p className="text-xs text-purple-900/80 font-cozy leading-relaxed">
                        {mem.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-purple-100 flex justify-end">
                <button
                  onClick={() => setIsTimelineModalOpen(false)}
                  className="px-5 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition shadow cursor-pointer"
                >
                  Close Timeline
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};