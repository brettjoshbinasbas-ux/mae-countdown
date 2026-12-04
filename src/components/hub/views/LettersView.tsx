import React, { useState } from 'react';
import { initialLetters, SECRET_LETTER } from '../../../content/letters';
import type { LetterItem } from '../../../types';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, X, Flower2, RotateCcw, Key, Lock, CheckCircle2, Crown } from 'lucide-react';
import { useApp, SECRET_KEYS_METADATA, type SecretKeyId } from '../../../context/AppContext';

// Web Audio API Synthesizer helpers for tactile, cozy sound effects without external files
const playChimeSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (warm sparkling harp chime)
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
      gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
      gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + idx * 0.08 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.08 + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.65);
    });
  } catch {
    // Silently continue if audio interaction is restricted
  }
};

const playStampSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.2);
  } catch {
    // Silently continue
  }
};

export const LettersView: React.FC = () => {
  const { secretKeys, unlockedKeyCount, isAllSecretsUnlocked, theme } = useApp();
  // Opening animation stages: 'idle' | 'unsealing' | 'lifting' | 'extracting' | 'expanded' | 'retracting' | 'closing' | 'sealed'
  const [activeLetter, setActiveLetter] = useState<LetterItem | null>(null);
  const [openingPhase, setOpeningPhase] = useState<'idle' | 'unsealing' | 'lifting' | 'extracting' | 'expanded' | 'retracting' | 'closing' | 'sealed'>('idle');
  const [showSecretHintModal, setShowSecretHintModal] = useState<boolean>(false);

  const keyList: SecretKeyId[] = [
    'puzzle_5x5',
    'femboy_clash',
    'musical_master',
    'stars_cosmic',
    'music',
    'sidepanel',
    'special_message'
  ];

  const getEnvelopeTheme = (envelopeTheme: LetterItem['themeColor']) => {
    switch (envelopeTheme) {
      case 'gold':
        return {
          body: 'bg-gradient-to-b from-[#FFFDF0] to-[#FEF3C7] border-[#F59E0B]',
          flap: 'bg-[#FDE68A] border-[#F59E0B]',
          pocket: 'bg-[#FCD34D] border-[#F59E0B]',
          interior: 'bg-[#FBBF24]/30',
          seal: 'bg-gradient-to-tr from-[#F59E0B] via-[#FBBF24] to-[#FEF3C7] text-[#78350F] shadow-[0_0_20px_rgba(251,191,36,0.5)]',
          text: 'text-[#78350F]',
          svgFlapFill: '#FDE68A',
          svgPocketFill: '#FCD34D',
          svgStroke: '#F59E0B'
        };
      case 'cream':
        return {
          body: 'bg-gradient-to-b from-[#FAF5FF] to-[#F3E8FF] border-[#D8B4FE]',
          flap: 'bg-[#E9D5FF] border-[#D8B4FE]',
          pocket: 'bg-[#DDD6FE] border-[#D8B4FE]',
          interior: 'bg-[#EDE9FE]',
          seal: 'bg-gradient-to-tr from-[#A855F7] to-[#D8B4FE] text-white shadow-[0_0_12px_rgba(168,85,247,0.4)]',
          text: 'text-[#581C87]',
          svgFlapFill: '#E9D5FF',
          svgPocketFill: '#DDD6FE',
          svgStroke: '#D8B4FE'
        };
      case 'amethyst':
        return {
          body: 'bg-gradient-to-b from-[#4C1D95] to-[#2E1065] border-[#C084FC]/50 text-white',
          flap: 'bg-[#3B0764] border-[#C084FC]/50',
          pocket: 'bg-[#2E1065] border-[#C084FC]/50',
          interior: 'bg-[#1E0B36]',
          seal: 'bg-gradient-to-tr from-[#FBBF24] to-[#FDE047] text-[#2E1065] shadow-[0_0_15px_rgba(251,191,36,0.6)]',
          text: 'text-white',
          svgFlapFill: '#3B0764',
          svgPocketFill: '#2E1065',
          svgStroke: '#C084FC'
        };
      case 'lilac':
        return {
          body: 'bg-gradient-to-b from-[#FAF5FF] to-[#EDE9FE] border-[#A855F7]',
          flap: 'bg-[#E9D5FF] border-[#A855F7]',
          pocket: 'bg-[#DDD6FE] border-[#A855F7]',
          interior: 'bg-[#C4B5FD]/40',
          seal: 'bg-gradient-to-tr from-[#7E22CE] to-[#A855F7] text-white shadow-[0_0_14px_rgba(147,51,234,0.4)]',
          text: 'text-[#6B21A8]',
          svgFlapFill: '#E9D5FF',
          svgPocketFill: '#DDD6FE',
          svgStroke: '#A855F7'
        };
      case 'lavender':
      case 'powder':
      case 'navy':
      case 'blue':
      default:
        return {
          body: 'bg-gradient-to-b from-[#FAF5FF] to-[#F3E8FF] border-[#C084FC]',
          flap: 'bg-[#E9D5FF] border-[#C084FC]',
          pocket: 'bg-[#D8B4FE] border-[#C084FC]',
          interior: 'bg-[#C084FC]/30',
          seal: 'bg-gradient-to-tr from-[#9333EA] to-[#C084FC] text-white shadow-[0_0_15px_rgba(192,132,252,0.5)]',
          text: 'text-[#581C87]',
          svgFlapFill: '#E9D5FF',
          svgPocketFill: '#D8B4FE',
          svgStroke: '#C084FC'
        };
    }
  };

  const handleStartOpen = (letter: LetterItem) => {
    setActiveLetter(letter);
    setOpeningPhase('unsealing');
    playChimeSound();

    // Step 1: Pop wax seal with micro-confetti sparkles
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.5 },
      colors: ['#C084FC', '#E9D5FF', '#F472B6', '#FBBF24']
    });

    // Step 2: Smooth flap lift (600ms ease)
    setTimeout(() => {
      setOpeningPhase('lifting');
    }, 250);

    // Step 3: Paper glides smoothly up out of envelope once flap is fully open
    setTimeout(() => {
      setOpeningPhase('extracting');
    }, 850);

    // Step 4: Expand to full readable stationery modal
    setTimeout(() => {
      setOpeningPhase('expanded');
    }, 1500);
  };

  const handleClose = () => {
    // Reverse fold sequence: exact mirror of opening
    // 1. Paper slides smoothly back down into the envelope pocket (550ms)
    setOpeningPhase('retracting');

    // 2. Once paper is safely inside, flap folds smoothly forward over the pocket (600ms)
    setTimeout(() => {
      setOpeningPhase('closing');
    }, 550);

    // 3. Flap is fully closed at scaleY: 1, wax seal stamps back on (350ms)
    setTimeout(() => {
      setOpeningPhase('sealed');
      playStampSound();
    }, 1150);

    // 4. Return to idle and close modal
    setTimeout(() => {
      setOpeningPhase('idle');
      setActiveLetter(null);
    }, 1550);
  };

  const displayedLetters = isAllSecretsUnlocked
    ? [SECRET_LETTER, ...initialLetters]
    : initialLetters;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header Section with Elegant Romantic Delivery Pill */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Special Birthday Letters for Mae 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>

        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          Letters for You ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy max-w-md mx-auto ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          Click any sealed envelope to break its wax seal and unfold a personalized message written just for you.
        </p>

        {/* Secret Achievements Tracker Pill */}
        <div className="pt-1 flex items-center justify-center">
          <button
            onClick={() => setShowSecretHintModal(true)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-cozy transition-all cursor-pointer shadow-sm hover:scale-[1.02] ${
              isAllSecretsUnlocked
                ? 'bg-gradient-to-r from-amber-500/25 via-yellow-400/20 to-amber-500/25 border-amber-400 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.25)]'
                : theme === 'dark'
                  ? 'bg-purple-900/40 hover:bg-purple-900/60 border-purple-400/30 text-purple-100 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                  : 'bg-purple-100/70 hover:bg-purple-200/80 border-purple-300 text-purple-900 shadow-xs'
            }`}
            title="Click for Secret Letter Clues"
          >
            {isAllSecretsUnlocked ? (
              <Crown className="w-3.5 h-3.5 text-[#FFD700] animate-bounce" />
            ) : (
              <Key className="w-3.5 h-3.5 text-purple-500 dark:text-purple-300" />
            )}
            <span className="font-semibold">
              {isAllSecretsUnlocked
                ? '✨ Secret Golden Letter Unlocked! (7/7 Keys Assembled)'
                : `Hidden Secret Letter: ${unlockedKeyCount}/7 Secret Keys Found`}
            </span>
            <span className={`text-[10px] underline ml-1 font-mono ${
              theme === 'dark' ? 'text-purple-300' : 'text-purple-700'
            }`}>
              View Clues
            </span>
          </button>
        </div>
      </div>

      {/* 2. Grid of Decorative Envelopes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {displayedLetters.map((letter) => {
          const colors = getEnvelopeTheme(letter.themeColor);
          const isSecret = letter.id === SECRET_LETTER.id;

          return (
            <motion.div
              key={letter.id}
              whileHover={{ y: -7, rotate: 0.5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStartOpen(letter)}
              className={`relative cursor-pointer group flex flex-col items-center ${
                isSecret ? 'ring-2 ring-amber-400 rounded-2xl shadow-[0_0_25px_rgba(251,191,36,0.4)]' : ''
              }`}
            >
              {/* Secret Letter Banner Tag */}
              {isSecret && (
                <div className="absolute -top-3 z-30 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-[#1E0B36] font-bold text-[9px] tracking-wider uppercase shadow-md flex items-center gap-1">
                  <Crown className="w-3 h-3 text-[#1E0B36]" />
                  <span>Secret Letter Unlocked</span>
                </div>
              )}

              {/* Envelope Container */}
              <div
                className={`w-full aspect-[4/3] rounded-2xl border-2 ${colors.body} p-4 shadow-[0_12px_28px_rgba(147,51,234,0.12)] group-hover:shadow-[0_20px_40px_rgba(147,51,234,0.22)] transition-all flex flex-col justify-between relative overflow-hidden`}
              >
                {/* Subtle Inner Airmail Dashed Border */}
                <div className="absolute inset-2 rounded-xl border border-dashed border-white/40 pointer-events-none z-10" />

                {/* Triangular Envelope Flap Graphic */}
                <div
                  className={`absolute top-0 inset-x-0 h-1/2 ${colors.flap} border-b clip-triangle shadow-xs transition-transform duration-300 origin-top group-hover:-rotate-x-12`}
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)'
                  }}
                />

                {/* Scalloped Vintage Airmail Postage Stamp (Top-Right) */}
                <div className="absolute top-3 right-3 z-20 w-9 h-11 border border-dashed border-purple-400/60 bg-[#FFFDF8] rounded-xs flex flex-col items-center justify-between py-1 px-0.5 shadow-xs">
                  <span className="text-sm leading-none">{letter.stampIcon || '💜'}</span>
                  <div className="text-center leading-none">
                    <span className="text-[6.5px] font-mono text-purple-700 block">20 MAY</span>
                    <span className="text-[5.5px] font-bold text-purple-900 tracking-tighter uppercase">AIRMAIL</span>
                  </div>
                  {/* Miniature wavy cancellation lines SVG */}
                  <svg viewBox="0 0 30 6" className="w-full h-1 text-purple-400/60 overflow-visible">
                    <path d="M 0 3 Q 5 0, 10 3 T 20 3 T 30 3" fill="none" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </div>

                {/* Wax Seal Centerpiece with Embossed 3D Rim */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                  <div
                    className={`w-11 h-11 rounded-full ${colors.seal} shadow-[0_6px_16px_rgba(0,0,0,0.2),inset_0_2px_4px_rgba(255,255,255,0.5),inset_0_-2px_4px_rgba(0,0,0,0.2)] flex items-center justify-center border-2 border-white/70 group-hover:scale-110 transition-transform`}
                  >
                    <div className="w-8 h-8 rounded-full border border-white/40 flex items-center justify-center">
                      {letter.sealType === 'heart' ? (
                        <Heart className="w-4 h-4 fill-current drop-shadow-xs" />
                      ) : letter.sealType === 'star' ? (
                        <Sparkles className="w-4 h-4 drop-shadow-xs" />
                      ) : (
                        <Flower2 className="w-4 h-4 drop-shadow-xs" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Sender Tag */}
                <div className="z-10 text-[10px] uppercase tracking-wider text-purple-900/80 font-bold flex items-center gap-1">
                  <span>From:</span>
                  <span className="font-semibold">{letter.sender}</span>
                </div>

                {/* Title at Bottom */}
                <div className="z-10 text-center w-full">
                  <h3 className="font-serif-display font-semibold text-sm text-purple-950">
                    {letter.title}
                  </h3>
                  <p className="text-[11px] text-purple-700/80 font-handwriting mt-0.5">
                    Click to unseal & read 💌
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 3. Multi-Step Unsealing, Flap Lifting & Paper Extraction Animation Modal */}
      <AnimatePresence>
        {activeLetter && (() => {
          const activeColors = getEnvelopeTheme(activeLetter.themeColor);
          return (
            <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md overflow-hidden">
              
              {/* Dreamy Ambient Floating Stardust & Purple Sparkles */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(16)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{
                      y: '100vh',
                      x: `${(i * 6.25 + 2) % 96}vw`,
                      opacity: 0,
                      scale: 0.5
                    }}
                    animate={{
                      y: '-10vh',
                      opacity: [0, 0.75, 0.85, 0],
                      scale: [0.5, 1.2, 0.9, 0.4]
                    }}
                    transition={{
                      duration: 8 + (i % 4) * 2,
                      repeat: Infinity,
                      delay: (i * 0.4) % 5,
                      ease: 'linear'
                    }}
                    className="absolute"
                  >
                    {i % 4 === 0 ? (
                      <span className="text-[#C084FC] text-sm drop-shadow-[0_0_8px_rgba(192,132,252,0.9)]">✦</span>
                    ) : i % 4 === 1 ? (
                      <span className="text-[#FBBF24] text-xs drop-shadow-[0_0_6px_rgba(251,191,36,0.9)]">✧</span>
                    ) : i % 4 === 2 ? (
                      <span className="text-purple-300 text-[10px] drop-shadow-[0_0_6px_rgba(216,180,254,0.8)]">💜</span>
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-[#FAF5FF] shadow-[0_0_8px_#FAF5FF]" />
                    )}
                  </motion.div>
                ))}
              </div>

              {/* Layer 1: Physical Envelope Animation Rig */}
              <div
                className={`absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-300 ${
                  openingPhase === 'expanded' ? 'opacity-0 pointer-events-none' : 'opacity-100'
                }`}
              >
                <div className="relative flex flex-col items-center justify-center w-full max-w-sm">
                  {/* Envelope Container with Dynamic Matching Color Palette */}
                  <motion.div
                    animate={{
                      y: (openingPhase === 'extracting' || openingPhase === 'expanded' || openingPhase === 'retracting') ? 40 : 0
                    }}
                    transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
                    className={`relative w-80 h-56 rounded-2xl shadow-2xl ${activeColors.body} border-2 overflow-visible flex items-center justify-center`}
                  >
                    {/* Envelope Back Interior */}
                    <div className={`absolute inset-0 z-0 rounded-2xl ${activeColors.interior} opacity-70`} />

                    {/* Vintage Postage Stamp on 3D Envelope Front */}
                    <div className="absolute top-3 right-3 z-10 w-9 h-11 border border-dashed border-purple-400/60 bg-[#FFFDF8] rounded-xs flex flex-col items-center justify-between py-1 px-0.5 shadow-xs pointer-events-none">
                      <span className="text-sm leading-none">{activeLetter.stampIcon || '💜'}</span>
                      <div className="text-center leading-none">
                        <span className="text-[6.5px] font-mono text-purple-700 block">20 MAY</span>
                        <span className="text-[5.5px] font-bold text-purple-900 tracking-tighter uppercase">AIRMAIL</span>
                      </div>
                      <svg viewBox="0 0 30 6" className="w-full h-1 text-purple-400/60 overflow-visible">
                        <path d="M 0 3 Q 5 0, 10 3 T 20 3 T 30 3" fill="none" stroke="currentColor" strokeWidth="0.8" />
                      </svg>
                    </div>

                    {/* Addressed Calligraphy on 3D Envelope */}
                    <div className="absolute bottom-3.5 left-4 z-10 pointer-events-none font-handwriting text-xs text-purple-900/80 leading-tight">
                      <span className="block font-bold">To: Mae ♡ (Pookie 💜)</span>
                      <span className="block text-[9px] font-mono tracking-wider opacity-60">CONFIDENTIAL • MAY 20</span>
                    </div>

                    {/* Envelope Flap with Curved Corner SVG & Smooth 3D Hinge Rotation */}
                    <motion.div
                      initial={{ rotateX: 0 }}
                      animate={{
                        rotateX: (openingPhase === 'lifting' || openingPhase === 'extracting' || openingPhase === 'expanded' || openingPhase === 'retracting') ? -180 : 0
                      }}
                      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute -top-[1px] inset-x-0 h-[120px] origin-top overflow-visible pointer-events-none"
                      style={{
                        transformOrigin: 'top center',
                        zIndex: (openingPhase === 'extracting' || openingPhase === 'expanded' || openingPhase === 'retracting') ? 5 : 30
                      }}
                    >
                      <svg viewBox="0 0 320 120" className="w-full h-full overflow-visible drop-shadow-md">
                        <path
                          d="M 0 16 A 16 16 0 0 1 16 0 L 304 0 A 16 16 0 0 1 320 16 L 160 116 Z"
                          fill={activeColors.svgFlapFill}
                          stroke={activeColors.svgStroke}
                          strokeWidth="2"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </motion.div>

                    {/* Letter Paper Sliding Out / In */}
                    <motion.div
                      initial={{ x: '-50%', y: 0, opacity: 0.8 }}
                      animate={{
                        x: '-50%',
                        y: (openingPhase === 'extracting' || openingPhase === 'expanded' || openingPhase === 'retracting') ? (openingPhase === 'retracting' ? 0 : -150) : 0,
                        opacity: (openingPhase === 'extracting' || openingPhase === 'retracting' || openingPhase === 'expanded') ? 1 : 0.8,
                        scale: (openingPhase === 'extracting' || openingPhase === 'retracting' || openingPhase === 'expanded') ? 1.05 : 0.95
                      }}
                      transition={{ duration: 0.55, ease: [0.33, 1, 0.68, 1] }}
                      className="absolute left-1/2 w-72 h-44 rounded-xl bg-[#FFFDF8] border-2 border-purple-300 shadow-xl p-4 flex flex-col justify-between paper-texture pointer-events-none overflow-hidden"
                      style={{
                        zIndex: (openingPhase === 'extracting' || openingPhase === 'expanded' || openingPhase === 'retracting') ? 25 : 10,
                        transform: 'translateZ(10px)'
                      }}
                    >
                      {/* Paper Top Stripe Accent */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400" />

                      <div className="border-b border-purple-200 pb-1.5 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] uppercase font-bold text-purple-600 tracking-wider block">
                            From: {activeLetter.sender}
                          </span>
                          <h4 className="font-cursive text-xl text-purple-950 leading-none mt-0.5">
                            {activeLetter.title}
                          </h4>
                        </div>
                        <span className="text-xs">💜</span>
                      </div>

                      {/* Faux fountain-pen written lines */}
                      <div className="space-y-1.5 py-1">
                        <div className="h-2 bg-purple-500/10 rounded w-full" />
                        <div className="h-2 bg-purple-500/10 rounded w-11/12" />
                        <div className="h-2 bg-purple-500/10 rounded w-5/6" />
                        <div className="h-2 bg-purple-500/10 rounded w-4/6" />
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-purple-600 font-handwriting">
                        <span className="text-[9px] opacity-70">✦ Mae's Birthday ✦</span>
                        <span>
                          {openingPhase === 'retracting' ? 'Resealing letter... 💌' : 'Unfolding letter... 💜'}
                        </span>
                      </div>
                    </motion.div>

                    {/* Envelope Front Pocket */}
                    <div
                      className={`absolute inset-0 rounded-2xl ${activeColors.pocket} border-t`}
                      style={{
                        clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)',
                        zIndex: 20
                      }}
                    />

                    {/* Wax Seal Breaking on open, stamping on reseal */}
                    <AnimatePresence>
                      {(openingPhase === 'unsealing' || openingPhase === 'sealed' || openingPhase === 'idle') && (
                        <motion.div
                          initial={{ scale: openingPhase === 'sealed' ? 0.3 : 1, opacity: 1 }}
                          animate={{
                            scale: openingPhase === 'sealed' ? [0.3, 1.25, 1] : (openingPhase === 'unsealing' ? 1.4 : 1),
                            opacity: openingPhase === 'unsealing' ? 0 : 1
                          }}
                          exit={{ scale: 1.5, opacity: 0 }}
                          transition={{ duration: 0.35 }}
                          className={`absolute z-40 w-13 h-13 rounded-full ${activeColors.seal} border-2 border-white/80 shadow-[0_8px_25px_rgba(0,0,0,0.35),inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-2px_4px_rgba(0,0,0,0.3)] flex items-center justify-center text-xl cursor-pointer left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2`}
                        >
                          <div className="w-9 h-9 rounded-full border border-white/40 flex items-center justify-center">
                            <Heart className="w-5 h-5 fill-current text-purple-200 animate-pulse drop-shadow-xs" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  {openingPhase !== 'expanded' && (
                    <p className="mt-8 text-xs text-purple-100 font-cozy animate-pulse flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-300" />
                      <span>
                        {openingPhase === 'retracting' || openingPhase === 'closing' ? 'Resealing envelope... 💌' : 'Unsealing letter for Mae... 💜'}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Layer 2: Full Readable Stationery Paper Modal */}
              <div className="absolute inset-0 flex items-center justify-center p-4 z-50 pointer-events-none">
                <AnimatePresence>
                  {openingPhase === 'expanded' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9, y: 30 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.88, y: 20 }}
                      transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                      className="pointer-events-auto relative w-full max-w-2xl bg-[#FFFDF8] rounded-3xl border-2 border-purple-300 ring-2 ring-purple-300/40 ring-offset-4 ring-offset-[#FFFDF8] shadow-[0_25px_60px_-15px_rgba(147,51,234,0.3),0_0_35px_rgba(216,180,254,0.25)] p-6 sm:p-10 max-h-[85vh] overflow-y-auto paper-texture"
                    >
                      {/* Lavender Corner Filigree Accents */}
                      <span className="absolute top-3 left-3 text-purple-400 text-lg pointer-events-none select-none opacity-70">✦</span>
                      <span className="absolute bottom-3 left-3 text-purple-400 text-lg pointer-events-none select-none opacity-70">✦</span>
                      <span className="absolute bottom-3 right-3 text-purple-400 text-lg pointer-events-none select-none opacity-70">✦</span>

                      {/* Close Button */}
                      <button
                        onClick={handleClose}
                        className="absolute top-4 right-4 p-2 rounded-full bg-purple-100 hover:bg-purple-600 hover:text-white transition text-purple-700 cursor-pointer shadow-xs"
                        aria-label="Close Letter"
                        title="Reseal Letter"
                      >
                        <X className="w-5 h-5" />
                      </button>

                      {/* Dispatch Ribbon */}
                      <div className="text-center mb-2">
                        <span className="inline-block text-[9px] uppercase tracking-widest font-mono text-purple-700 bg-purple-100/80 px-3 py-0.5 rounded-full border border-purple-200">
                          ✿ Airmail Birthday Correspondence ✿
                        </span>
                      </div>

                      {/* Letter Header */}
                      <div className="border-b border-purple-200 pb-4 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-xs uppercase tracking-wider text-purple-600 font-semibold">
                            From: {activeLetter.sender}
                          </span>
                          <h2 className="font-cursive text-4xl sm:text-5xl text-purple-950 mt-0.5">
                            {activeLetter.title}
                          </h2>
                        </div>
                        <div className="text-right">
                          <span className="inline-block px-3.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-xs font-handwriting text-purple-900 shadow-xs">
                            ✦ {activeLetter.date || 'May 20, 2027'} ✦
                          </span>
                        </div>
                      </div>

                      {/* Elegant Floral Divider */}
                      <div className="text-center text-purple-400 text-xs font-serif tracking-widest mb-6 select-none flex items-center justify-center gap-3 opacity-80">
                        <span className="h-[1px] bg-gradient-to-r from-transparent to-purple-300 flex-1" />
                        <span>✦ · ୨୧ · 💜 · ୨୧ · ✦</span>
                        <span className="h-[1px] bg-gradient-to-l from-transparent to-purple-300 flex-1" />
                      </div>

                      {/* Letter Body (Multi-line content) */}
                      <div className="space-y-4 text-sm sm:text-base text-purple-950 font-cozy leading-relaxed">
                        {activeLetter.content.map((para, i) => (
                          <p
                            key={i}
                            className={
                              para.startsWith('[Creator Note')
                                ? 'p-4 rounded-2xl bg-gradient-to-r from-purple-100 to-pink-50 border-l-4 border-purple-400 text-xs font-mono text-purple-900 shadow-xs'
                                : 'indent-2'
                            }
                          >
                            {para}
                          </p>
                        ))}
                      </div>

                      {/* Letter Footer & Close Action */}
                      <div className="mt-8 pt-5 border-t border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2 text-xs text-purple-600 font-handwriting text-base">
                          <Heart className="w-4 h-4 fill-current text-pink-400 animate-pulse" />
                          <span>Folded with affection for Mae 💜</span>
                        </div>

                        <button
                          onClick={handleClose}
                          className="px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-purple-700 to-purple-800 text-white text-xs sm:text-sm font-semibold hover:from-purple-700 hover:to-purple-900 transition-all shadow-md hover:shadow-lg border border-purple-300/40 cursor-pointer flex items-center gap-2"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reseal Letter 💌</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

            </div>
          );
        })()}
      </AnimatePresence>

      {/* Secret Letter Clues & Progress Modal (All 7 Keys) */}
      <AnimatePresence>
        {showSecretHintModal && (
          <div
            onClick={() => setShowSecretHintModal(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-lg w-full p-6 sm:p-7 rounded-3xl bg-[#170929] border-2 border-purple-400/40 shadow-2xl text-white space-y-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-purple-400/20 pb-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 text-xl shadow-xs">
                    🗝️
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#FAF5FF]">7 Secret Keys to Unlock the Secret Letter</h3>
                    <p className="text-[11px] text-purple-200/80 font-cozy">
                      Current Progress: {unlockedKeyCount}/7 Keys Assembled
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSecretHintModal(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-xs text-purple-200 hover:text-white transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Secret Keys Visual Rack */}
              <div className="p-3 sm:p-4 rounded-2xl bg-[#0D0417] border-2 border-purple-400/40 shadow-[0_4px_20px_rgba(0,0,0,0.5)] flex flex-col items-center gap-2.5">
                {/* Header Badge: Key circle + X/7 count */}
                <div className="flex flex-col items-center justify-center">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 border-2 border-purple-400 flex items-center justify-center text-purple-300 shadow-xs">
                    <Key className="w-4 h-4 -rotate-45" />
                  </div>
                  <span className="text-xs font-mono font-bold text-purple-300 mt-1">
                    {unlockedKeyCount}/7
                  </span>
                </div>

                {/* Divider Line */}
                <div className="w-full h-px bg-gradient-to-r from-transparent via-purple-400/40 to-transparent" />

                {/* 7 Slots Row */}
                <div className="flex items-center justify-center gap-1.5 sm:gap-2.5 w-full flex-wrap">
                  {keyList.map((keyId) => {
                    const meta = SECRET_KEYS_METADATA[keyId];
                    const isUnlocked = secretKeys[keyId];

                    return (
                      <div
                        key={keyId}
                        className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center text-lg sm:text-xl transition-all ${
                          isUnlocked
                            ? 'bg-gradient-to-tr from-purple-500/40 to-pink-500/30 border-2 border-purple-300 text-white shadow-[0_0_15px_rgba(192,132,252,0.5)]'
                            : 'bg-black/50 border border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] opacity-40'
                        }`}
                        title={isUnlocked ? `Unlocked: ${meta.title}` : 'Secret Mystery Key (Locked)'}
                      >
                        {isUnlocked ? (
                          <span>{meta.icon}</span>
                        ) : (
                          <Key className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-500/70 -rotate-45" />
                        )}

                        {/* Green Checkmark Pip on Unlocked Slots */}
                        {isUnlocked && (
                          <div className="absolute -top-1 -right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-500 border border-white text-white flex items-center justify-center text-[8px] sm:text-[9px] font-bold shadow">
                            ✓
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* All 7 Keys Clues List */}
              <div className="space-y-2.5 pt-1">
                {keyList.map((keyId, index) => {
                  const meta = SECRET_KEYS_METADATA[keyId];
                  const isUnlocked = secretKeys[keyId];
                  return (
                    <div
                      key={keyId}
                      className={`p-3.5 rounded-2xl border transition ${
                        isUnlocked
                          ? 'bg-emerald-950/40 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                          : 'bg-white/5 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          {isUnlocked ? (
                            <span className="text-lg">{meta.icon}</span>
                          ) : (
                            <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500">
                              <Key className="w-3.5 h-3.5 -rotate-45" />
                            </div>
                          )}
                          <div>
                            <span className="font-semibold text-xs text-[#FAF5FF] block">
                              {index + 1}. {isUnlocked ? meta.title : 'Secret Mystery Key'}
                            </span>
                            {isUnlocked && (
                              <span className="text-[10px] text-purple-200/60 font-cozy block">
                                {meta.subtitle}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                            isUnlocked
                              ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                              : 'bg-white/10 text-gray-400 border border-white/10'
                          }`}
                        >
                          {isUnlocked ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Assembled</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Locked</span>
                            </>
                          )}
                        </span>
                      </div>
                      <p className="text-[11px] text-purple-100/80 font-cozy mt-2 leading-relaxed">
                        {meta.clue}
                      </p>
                    </div>
                  );
                })}
              </div>

              {isAllSecretsUnlocked ? (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/25 to-purple-500/25 border-2 border-amber-400/60 text-center text-xs text-amber-200 font-semibold shadow-md">
                  ✨ All 7 keys assembled! The Secret Golden Letter is shining in the Letters catalog above! 💌
                </div>
              ) : (
                <p className="text-[10px] text-center text-purple-200/60 font-mono">
                  Keep exploring, listening to songs, playing games, and clicking around! 💜
                </p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};