import React, { useState } from 'react';
import { specialMessageData } from '../../../content/specialMessage';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, RotateCcw } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const SpecialMessageView: React.FC = () => {
  const { secretKeys, unlockSecretKey, theme } = useApp();
  const [openingPhase, setOpeningPhase] = useState<'sealed' | 'unsealing' | 'opened'>('sealed');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const playFanfareChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const audioCtx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + idx * 0.08);
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.2, audioCtx.currentTime + idx * 0.08 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + idx * 0.08 + 0.35);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + idx * 0.08);
        osc.stop(audioCtx.currentTime + idx * 0.08 + 0.4);
      });
    } catch {
      // AudioContext unavailable
    }
  };

  const handleSecretKeyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!secretKeys.special_message) {
      playFanfareChime();
      unlockSecretKey('special_message');

      const clientX = e.clientX || window.innerWidth / 2;
      const clientY = e.clientY || window.innerHeight / 2;

      confetti({
        particleCount: 50,
        spread: 80,
        origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
        colors: ['#FBBF24', '#C084FC', '#FAF5FF', '#F472B6']
      });

      setToastMessage('🗝️ You found the secret key! Heartfelt Wish Key Unlocked!');
      setTimeout(() => setToastMessage(null), 4500);
    } else {
      setToastMessage('✨ Heartfelt Wish Key already collected!');
      setTimeout(() => setToastMessage(null), 2500);
    }
  };

  const handleOpenEnvelope = () => {
    setOpeningPhase('unsealing');
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.5 },
      colors: ['#C084FC', '#E9D5FF', '#F472B6', '#FAF5FF']
    });

    setTimeout(() => {
      setOpeningPhase('opened');
    }, 700);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Heading Section */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Mae's Dedicated Envelope 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>
        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          Special Message ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          A heartfelt letter written just for Mae.
        </p>
      </div>

      {/* 2. Main Letter Experience Container */}
      <div className="max-w-3xl mx-auto pt-2">
        <AnimatePresence mode="wait">
          {openingPhase !== 'opened' ? (
            /* Sealed Envelope State with 3D Flap Unfolding */
            <motion.div
              key="sealed"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center justify-center p-8 sm:p-12 text-center"
            >
              {/* Decorative Purple Envelope with Wax Seal */}
              <motion.div
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenEnvelope}
                className="w-full max-w-md aspect-[4/3] rounded-3xl bg-gradient-to-br from-[#7E22CE] via-[#6B21A8] to-[#3B0764] border-2 border-purple-300/40 shadow-2xl p-6 flex flex-col justify-between relative cursor-pointer group overflow-hidden perspective-[1000px]"
              >
                {/* Triangular Flap with 3D Rotation */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{
                    rotateX: openingPhase === 'unsealing' ? -180 : 0
                  }}
                  transition={{ duration: 0.6, ease: 'easeInOut' }}
                  className="absolute top-0 inset-x-0 h-1/2 bg-[#581C87] border-b border-purple-300/30 shadow-md origin-top group-hover:-rotate-x-12"
                  style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
                />

                {/* Wax Seal Centerpiece */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                  <motion.div
                    animate={{
                      scale: openingPhase === 'unsealing' ? 1.4 : 1,
                      opacity: openingPhase === 'unsealing' ? 0 : 1
                    }}
                    transition={{ duration: 0.35 }}
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-purple-400 to-[#FAF5FF] shadow-lg flex items-center justify-center border-2 border-white/60 group-hover:scale-110 transition-transform"
                  >
                    <Heart className="w-7 h-7 text-[#581C87] fill-current" />
                  </motion.div>
                </div>

                <div className="z-10 flex items-center justify-between text-xs text-purple-200/80 font-mono">
                  <span>SPECIAL DELIVERY</span>
                  <span>MAY 20</span>
                </div>

                <div className="z-10 text-center">
                  <span className="font-cursive text-3xl sm:text-4xl text-[#FAF5FF] drop-shadow-sm">
                    For Mae ♡
                  </span>
                  <p className="text-xs text-purple-200 font-handwriting text-base mt-1">
                    {openingPhase === 'unsealing' ? 'Unsealing... ✨' : 'Click to break seal & open letter ✨'}
                  </p>
                </div>
              </motion.div>

              <p className={`text-xs font-cozy mt-6 ${
                theme === 'dark' ? 'text-purple-300/70' : 'text-purple-700'
              }`}>
                Take a quiet moment, play your favorite song, and unseal when ready.
              </p>
            </motion.div>
          ) : (
            /* Unsealed / Emerging Letter Stationery */
            <motion.div
              key="opened"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="relative rounded-3xl bg-[#FFFDF8] border-2 border-purple-300 shadow-2xl p-6 sm:p-12 paper-texture overflow-hidden"
            >
              {/* Delicate Floral Corner Decorations */}
              <div className="absolute top-3 left-4 text-3xl opacity-80 pointer-events-none">
                💜
              </div>
              <div className="absolute bottom-4 right-5 text-3xl opacity-80 pointer-events-none">
                ✨💜
              </div>

              {/* Reset to seal action */}
              <button
                onClick={() => setOpeningPhase('sealed')}
                className="absolute top-4 right-4 p-2 text-xs text-purple-600 hover:text-purple-900 flex items-center gap-1 transition cursor-pointer"
                title="Reseal letter"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="text-[11px]">Reseal</span>
              </button>

              {/* Letter Header */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="border-b border-purple-200 pb-4 mb-6"
              >
                <span className="text-xs text-purple-600 font-mono tracking-wider uppercase block">
                  A Final Birthday Letter • {specialMessageData.date}
                </span>
                <h2 className="font-cursive text-4xl sm:text-5xl text-purple-950 mt-1">
                  {specialMessageData.salutation}
                </h2>
              </motion.div>

              {/* Letter Body Paragraphs with Staggered Reveal */}
              <div className="space-y-4 text-base sm:text-lg text-purple-950 font-cozy leading-relaxed">
                {specialMessageData.paragraphs.map((p, idx) => {
                  const isBlessingParagraph = p.includes('endless reasons to smile');

                  return (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.35 + idx * 0.15 }}
                      className={
                        p.startsWith('[Creator Note')
                          ? 'p-3 rounded-xl bg-purple-100 border border-purple-300 text-xs font-mono text-purple-900'
                          : 'indent-4'
                      }
                    >
                      {p}
                      {isBlessingParagraph && (
                        <span
                          onClick={handleSecretKeyClick}
                          className={`inline-block cursor-pointer transition-all duration-300 ml-1.5 align-baseline ${
                            secretKeys.special_message
                              ? 'scale-110 drop-shadow-[0_0_8px_rgba(251,191,36,0.7)]'
                              : 'hover:scale-135 active:scale-90 hover:drop-shadow-[0_0_10px_rgba(251,191,36,0.9)] opacity-90 hover:opacity-100 animate-pulse'
                          }`}
                          title={
                            secretKeys.special_message
                              ? 'Heartfelt Wish Key 🗝️ (Collected!)'
                              : 'A hidden key? Click to collect! ✨'
                          }
                          role="button"
                          tabIndex={0}
                          aria-label="Secret Heartfelt Wish Key"
                        >
                          🗝️
                        </span>
                      )}
                    </motion.p>
                  );
                })}
              </div>

              {/* Closing Sign-off */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.8 }}
                className="mt-8 pt-6 border-t border-purple-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div>
                  <p className="font-cursive text-3xl sm:text-4xl text-purple-950">
                    {specialMessageData.closing}
                  </p>
                  <p className="text-sm text-purple-700 font-handwriting text-lg whitespace-pre-line mt-1">
                    {specialMessageData.signature}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-purple-600">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Always with you 💜</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Toast Notification when the secret key is found */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-purple-700 to-amber-500 border-2 border-amber-300 text-white text-xs sm:text-sm font-semibold shadow-[0_10px_30px_rgba(245,158,11,0.4)] backdrop-blur-md flex items-center gap-2 pointer-events-auto"
          >
            <span>🗝️</span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};