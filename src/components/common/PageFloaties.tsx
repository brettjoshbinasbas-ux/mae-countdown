import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useApp } from '../../context/AppContext';
import type { PageTab } from '../../types';

interface FloatieCardDef {
  id: string;
  icon: string;
  title: string;
  caption: string;
  gradient: string;
  position: string;
  rotate: number;
  slideX: number;
  floatDelay: number;
  hasKey?: boolean;
}

// Audio synthesizer for card slide & discovery fanfare
const playSlideSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(560, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.13);
  } catch {
    // Ignore
  }
};

const playFanfareChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const notes = [587.33, 739.99, 880.0, 1174.66]; // D5, F#5, A5, D6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.09);
      osc.stop(ctx.currentTime + idx * 0.09 + 0.55);
    });
  } catch {
    // Ignore
  }
};

// 5 unique, scattered floaties for each hub page
const PAGE_FLOATIES: Record<string, FloatieCardDef[]> = {
  home: [
    {
      id: 'home-debut',
      icon: '🎂',
      title: 'Birthday Debut',
      caption: 'May 20, 2027 ✨',
      gradient: 'from-[#FDE68A]/40 to-[#FAF5FF]',
      position: 'top-20 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -8,
      slideX: 55,
      floatDelay: 0
    },
    {
      id: 'home-flower',
      icon: '💜',
      title: 'Mae',
      caption: 'Always Adored ✨',
      gradient: 'from-[#9333EA] to-[#C084FC]',
      position: 'top-28 right-2 sm:right-5 md:right-8 lg:right-12',
      rotate: 9,
      slideX: -55,
      floatDelay: 0.8
    },
    {
      id: 'home-memories',
      icon: '🎀',
      title: 'Sweet Memories',
      caption: 'Wrapped with Care 💜',
      gradient: 'from-[#E9D5FF] to-[#FAF5FF]',
      position: 'bottom-28 left-2 sm:left-5 md:left-6 lg:left-8',
      rotate: 6,
      slideX: 55,
      floatDelay: 1.6
    },
    {
      id: 'home-star',
      icon: '🌟',
      title: 'Shooting Star',
      caption: 'Wishes for Mae 💫',
      gradient: 'from-[#6B21A8] to-[#A855F7]',
      position: 'bottom-12 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -11,
      slideX: -55,
      floatDelay: 2.2
    },
    {
      id: 'home-parcel',
      icon: '💌',
      title: 'Scrapbook Box',
      caption: 'Open with a Smile 🌸',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-[48%] right-2 sm:right-3 md:right-6 lg:right-12 hidden sm:block',
      rotate: -4,
      slideX: -55,
      floatDelay: 1.2
    }
  ],
  about: [
    {
      id: 'about-coffee',
      icon: '☕',
      title: 'Sweet Coffee Milk',
      caption: 'Always Sweet 💜',
      gradient: 'from-[#FDE68A]/40 to-[#FAF5FF]',
      position: 'bottom-20 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -7,
      slideX: 58,
      floatDelay: 0,
      hasKey: true // ⭐ THIS CARD HIDES THE SECRET KEY UNDERNEATH ⭐
    },
    {
      id: 'about-art',
      icon: '🎨',
      title: 'Art & Sketches',
      caption: 'Creative Soul ✨',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-20 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -12,
      slideX: -55,
      floatDelay: 1.4
    },
    {
      id: 'about-sweets',
      icon: '🍰',
      title: 'Pastry Treats',
      caption: 'Sweet Strawberry 🍓',
      gradient: 'from-[#FBCFE8] to-[#FAF5FF]',
      position: 'top-28 left-2 sm:left-5 md:left-6 lg:left-10',
      rotate: 8,
      slideX: 55,
      floatDelay: 0.6
    },
    {
      id: 'about-debut',
      icon: '👑',
      title: 'Debut Milestone',
      caption: 'Celebrating You 🌟',
      gradient: 'from-[#FDE68A]/50 to-[#E9D5FF]',
      position: 'bottom-14 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 10,
      slideX: -55,
      floatDelay: 2.0
    },
    {
      id: 'about-cozy',
      icon: '🐱',
      title: 'Warm & Cozy',
      caption: 'Late Night Chats 🌙',
      gradient: 'from-[#7E22CE] to-[#C084FC]',
      position: 'top-[46%] right-3 sm:right-6 md:right-8 lg:right-14 hidden sm:block',
      rotate: 4,
      slideX: -55,
      floatDelay: 1.0
    }
  ],
  letters: [
    {
      id: 'letters-words',
      icon: '💌',
      title: 'Handwritten Words',
      caption: 'With All Care 🌸',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-24 right-2 sm:right-4 md:right-6 lg:right-12',
      rotate: -8,
      slideX: -55,
      floatDelay: 0.5
    },
    {
      id: 'letters-seal',
      icon: '🪶',
      title: 'Wax Sealed',
      caption: 'Special Dispatch ✦',
      gradient: 'from-[#6B21A8] to-[#9333EA]',
      position: 'bottom-16 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 11,
      slideX: 55,
      floatDelay: 1.2
    },
    {
      id: 'letters-airmail',
      icon: '📮',
      title: 'Airmail Postmark',
      caption: 'May 20 Delivery ✈️',
      gradient: 'from-[#E9D5FF]/60 to-[#FAF5FF]',
      position: 'top-[44%] left-2 sm:left-5 md:left-6 lg:left-10 hidden sm:block',
      rotate: -5,
      slideX: 55,
      floatDelay: 1.8
    },
    {
      id: 'letters-friends',
      icon: '🕊️',
      title: 'From Friends',
      caption: 'Deepest Affection 💜',
      gradient: 'from-[#9333EA] to-[#C084FC]',
      position: 'bottom-28 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 7,
      slideX: -55,
      floatDelay: 2.3
    },
    {
      id: 'letters-parchment',
      icon: '📜',
      title: 'Heirloom Keepsake',
      caption: 'Treasured Always ✨',
      gradient: 'from-[#FDE68A]/40 to-[#E9D5FF]',
      position: 'top-20 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 4,
      slideX: 55,
      floatDelay: 0
    }
  ],
  gallery: [
    {
      id: 'gallery-snaps',
      icon: '📸',
      title: 'Polaroid Snaps',
      caption: 'Captured in Time 🎞️',
      gradient: 'from-[#E9D5FF] to-[#FAF5FF]',
      position: 'top-24 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -10,
      slideX: 55,
      floatDelay: 0.2
    },
    {
      id: 'gallery-nights',
      icon: '✨',
      title: 'Late Nights',
      caption: 'Endless Laughs 💜',
      gradient: 'from-[#7E22CE] to-[#C084FC]',
      position: 'top-22 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 8,
      slideX: -55,
      floatDelay: 1.0
    },
    {
      id: 'gallery-balloon',
      icon: '🎈',
      title: 'Celebration',
      caption: 'Happy Birthday Mae 🎂',
      gradient: 'from-[#FBCFE8] to-[#FAF5FF]',
      position: 'bottom-14 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -6,
      slideX: -55,
      floatDelay: 1.7
    },
    {
      id: 'gallery-canvas',
      icon: '🖼️',
      title: 'Sketch Canvas',
      caption: 'Lines of Feeling 🎨',
      gradient: 'from-[#6B21A8] to-[#9333EA]',
      position: 'bottom-24 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 7,
      slideX: 55,
      floatDelay: 2.4
    },
    {
      id: 'gallery-unfiltered',
      icon: '🤍',
      title: 'Unfiltered Joy',
      caption: 'Pure Smiles 💫',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-[48%] right-3 sm:right-5 md:right-8 lg:right-12 hidden sm:block',
      rotate: -12,
      slideX: -55,
      floatDelay: 0.7
    }
  ],
  surprises: [
    {
      id: 'surprises-box',
      icon: '🎁',
      title: 'The Lavender Box',
      caption: 'Unwrap with Care 🎀',
      gradient: 'from-[#6B21A8] to-[#A855F7]',
      position: 'top-22 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -11,
      slideX: 55,
      floatDelay: 0
    },
    {
      id: 'surprises-stars',
      icon: '⭐',
      title: 'Shooting Stars',
      caption: 'Catch a Wish 💫',
      gradient: 'from-[#FDE68A] to-[#FAF5FF]',
      position: 'top-28 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 9,
      slideX: -55,
      floatDelay: 0.9
    },
    {
      id: 'surprises-cake',
      icon: '🎂',
      title: 'Birthday Cake',
      caption: 'Blow the Candles 🕯️',
      gradient: 'from-[#FBCFE8] to-[#FAF5FF]',
      position: 'bottom-18 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 6,
      slideX: 55,
      floatDelay: 1.5
    },
    {
      id: 'surprises-magic',
      icon: '🪄',
      title: 'Little Miracles',
      caption: 'Secret Wonders 🌸',
      gradient: 'from-[#9333EA] to-[#C084FC]',
      position: 'bottom-12 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -8,
      slideX: -55,
      floatDelay: 2.1
    },
    {
      id: 'surprises-lantern',
      icon: '🎈',
      title: 'Sky Lantern',
      caption: 'Floating Wishes 💜',
      gradient: 'from-[#FAF5FF] to-[#FDE68A]',
      position: 'top-[46%] right-3 sm:right-6 md:right-8 lg:right-14 hidden sm:block',
      rotate: 12,
      slideX: -55,
      floatDelay: 1.1
    }
  ],
  playlist: [
    {
      id: 'playlist-music',
      icon: '🎧',
      title: 'Listening to Music',
      caption: 'Peace & Melodies 🎶',
      gradient: 'from-[#6B21A8] to-[#9333EA]',
      position: 'top-20 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 8,
      slideX: 55,
      floatDelay: 0.3
    },
    {
      id: 'playlist-vibes',
      icon: '📻',
      title: 'Acoustic Vibes',
      caption: 'Turn it Up 🎸',
      gradient: 'from-[#9333EA] to-[#C084FC]',
      position: 'top-26 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -11,
      slideX: -55,
      floatDelay: 1.0
    },
    {
      id: 'playlist-chevy',
      icon: '🌸',
      title: 'Curated Melodies',
      caption: 'Sweet Harmonies 🌷',
      gradient: 'from-[#FBCFE8] to-[#FAF5FF]',
      position: 'bottom-16 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -6,
      slideX: 55,
      floatDelay: 1.8
    },
    {
      id: 'playlist-ridleys',
      icon: '🌿',
      title: 'Cozy Chill',
      caption: 'Late Night Beats 🤍',
      gradient: 'from-[#3B0764] to-[#6B21A8]',
      position: 'bottom-12 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 7,
      slideX: -55,
      floatDelay: 2.3
    },
    {
      id: 'playlist-vinyl',
      icon: '🎵',
      title: 'Spun Vinyl',
      caption: '26 Tracks & More ✨',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-[48%] right-2 sm:right-5 md:right-8 lg:right-12 hidden sm:block',
      rotate: -4,
      slideX: -55,
      floatDelay: 0.7
    }
  ],
  games: [
    {
      id: 'games-femboy',
      icon: '🐱',
      title: 'Femboy Clash',
      caption: 'Headpat Combo 🐾',
      gradient: 'from-[#FBCFE8] to-[#FAF5FF]',
      position: 'top-20 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -7,
      slideX: -55,
      floatDelay: 0.4
    },
    {
      id: 'games-piano',
      icon: '🎹',
      title: 'Musical Beats',
      caption: 'Synth Piano 🎶',
      gradient: 'from-[#7E22CE] to-[#C084FC]',
      position: 'bottom-14 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 10,
      slideX: 55,
      floatDelay: 1.2
    },
    {
      id: 'games-puzzle',
      icon: '🧩',
      title: 'Photo Puzzle',
      caption: '5x5 Grid Solved ✨',
      gradient: 'from-[#E9D5FF] to-[#FAF5FF]',
      position: 'top-28 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -8,
      slideX: 55,
      floatDelay: 1.9
    },
    {
      id: 'games-stars',
      icon: '⭐',
      title: 'Cosmic Stars',
      caption: 'Catch the Starlight 💫',
      gradient: 'from-[#6B21A8] to-[#9333EA]',
      position: 'bottom-32 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -5,
      slideX: -55,
      floatDelay: 2.5
    },
    {
      id: 'games-arcade',
      icon: '🕹️',
      title: 'Arcade Corner',
      caption: 'Unlock All Keys 🏆',
      gradient: 'from-[#FAF5FF] to-[#E9D5FF]',
      position: 'top-[48%] left-2 sm:left-5 md:left-6 lg:left-10 hidden sm:block',
      rotate: 5,
      slideX: 55,
      floatDelay: 0.8
    }
  ],
  special: [
    {
      id: 'special-flower',
      icon: '💜',
      title: 'Our Star',
      caption: 'Shine Bright ✨',
      gradient: 'from-[#7E22CE] to-[#C084FC]',
      position: 'top-22 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: 6,
      slideX: 55,
      floatDelay: 0.2
    },
    {
      id: 'special-always',
      icon: '💜',
      title: 'Always with You',
      caption: 'Cherished Friend ✦',
      gradient: 'from-[#3B0764] to-[#1E0B36]',
      position: 'top-28 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: -9,
      slideX: -55,
      floatDelay: 1.0
    },
    {
      id: 'special-letter',
      icon: '💌',
      title: 'Final Letter',
      caption: 'From Our Heart ✨',
      gradient: 'from-[#FDE68A]/40 to-[#FAF5FF]',
      position: 'bottom-20 left-2 sm:left-4 md:left-6 lg:left-8',
      rotate: -5,
      slideX: 55,
      floatDelay: 1.7
    },
    {
      id: 'special-harbor',
      icon: '🕊️',
      title: 'Safe Harbor',
      caption: 'Never Alone 🌟',
      gradient: 'from-[#8B5CF6] to-[#C084FC]',
      position: 'bottom-12 right-2 sm:right-4 md:right-6 lg:right-10',
      rotate: 8,
      slideX: -55,
      floatDelay: 2.4
    },
    {
      id: 'special-day',
      icon: '👑',
      title: "Mae's Day",
      caption: 'Forever Celebrated ✨',
      gradient: 'from-[#C084FC] to-[#FAF5FF]',
      position: 'top-[46%] left-3 sm:left-6 md:left-6 lg:left-10 hidden sm:block',
      rotate: 11,
      slideX: 55,
      floatDelay: 0.9
    }
  ]
};

export const PageFloaties: React.FC = () => {
  const { activeTab, theme, secretKeys, unlockSecretKey } = useApp();
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentTab = (activeTab === 'memories' ? 'gallery' : activeTab) as PageTab;
  const floaties = PAGE_FLOATIES[currentTab] || PAGE_FLOATIES.home;

  const handleCardClick = (card: FloatieCardDef, e: React.MouseEvent) => {
    playSlideSound();

    if (openCardId !== card.id) {
      setOpenCardId(card.id);
      // Auto-return after 3.2 seconds
      setTimeout(() => {
        setOpenCardId((prev) => (prev === card.id ? null : prev));
      }, 3200);
    } else {
      // If already open and clicked again, collect key if it has one
      if (card.hasKey) {
        handleCollectKey(e);
      }
    }
  };

  const handleCollectKey = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (secretKeys.sidepanel) {
      setToastMessage('⭐ Curious Peeker Key already collected!');
      setTimeout(() => setToastMessage(null), 3000);
      return;
    }

    playFanfareChime();
    unlockSecretKey('sidepanel');

    const clientX = e.clientX || window.innerWidth / 2;
    const clientY = e.clientY || window.innerHeight / 2;

    confetti({
      particleCount: 50,
      spread: 80,
      origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
      colors: ['#FBBF24', '#C084FC', '#FAF5FF', '#F472B6']
    });

    setToastMessage('🗝️ You found the hidden key! Curious Peeker Key Unlocked!');
    setTimeout(() => setToastMessage(null), 4500);
  };

  return (
    <>
      {/* Toast Notification when the secret key is found */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.9 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500/90 via-purple-700/90 to-amber-500/90 border-2 border-amber-300 text-white text-xs sm:text-sm font-semibold shadow-[0_10px_30px_rgba(245,158,11,0.4)] backdrop-blur-md flex items-center gap-2 pointer-events-auto"
          >
            <Key className="w-4 h-4 text-amber-300 -rotate-45" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Polaroid Cards for this active page */}
      <div className="fixed inset-0 pointer-events-none z-30 select-none overflow-hidden">
        {floaties.map((card) => {
          const isOpen = openCardId === card.id;

          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, scale: 0.85, y: 15 }}
              animate={{
                opacity: 1,
                scale: 1,
                y: [0, -7, 0] // Gentle, calming floating bob animation
              }}
              transition={{
                opacity: { duration: 0.4 },
                scale: { duration: 0.4 },
                y: {
                  repeat: Infinity,
                  duration: 4.5,
                  delay: card.floatDelay,
                  ease: 'easeInOut'
                }
              }}
              className={`absolute pointer-events-auto ${card.position}`}
            >
              {/* Container for both the Hidden Underneath Layer and the Top Card */}
              <div className="relative w-20 sm:w-24 md:w-28">
                
                {/* 1. LAYER UNDERNEATH: Revealed when card shifts aside */}
                <div
                  onClick={(e) => {
                    if (card.hasKey) handleCollectKey(e);
                  }}
                  className={`absolute inset-0 rounded-xl p-2 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
                    card.hasKey
                      ? secretKeys.sidepanel
                        ? 'bg-amber-500/20 border-2 border-amber-400/40 text-amber-200'
                        : 'bg-gradient-to-tr from-amber-400/40 to-yellow-300/30 border-2 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.5)] text-amber-300 animate-pulse'
                      : theme === 'dark'
                        ? 'bg-[#1C0B36] border border-purple-400/30 text-white'
                        : 'bg-[#FAF5FF] border border-purple-200 text-purple-950'
                  }`}
                  title={card.hasKey ? (secretKeys.sidepanel ? 'Key already found!' : 'Click to collect key! 🗝️') : 'Underneath'}
                >
                  {card.hasKey ? (
                    <div className="flex flex-col items-center justify-center">
                      <Key className="w-5 h-5 sm:w-6 sm:h-6 -rotate-45 filter drop-shadow-md text-amber-300" />
                      <span className="text-[7.5px] sm:text-[8.5px] font-mono font-bold mt-1 text-amber-300 uppercase tracking-wider">
                        {secretKeys.sidepanel ? 'Found ⭐' : 'Collect!'}
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-1">
                      <span className="text-sm sm:text-base">🌸</span>
                      <p className="text-[7.5px] sm:text-[8px] font-handwriting text-purple-600 mt-1 leading-tight">
                        Just a memory ♡
                      </p>
                    </div>
                  )}
                </div>

                {/* 2. TOP LAYER: Floatie Polaroid Card */}
                <motion.div
                  animate={{
                    x: isOpen ? card.slideX : 0,
                    rotate: isOpen ? (card.rotate > 0 ? card.rotate + 14 : card.rotate - 14) : card.rotate
                  }}
                  transition={{ type: 'spring', damping: 18, stiffness: 220 }}
                  onClick={(e) => handleCardClick(card, e)}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  className={`relative p-1.5 rounded-xl shadow-xl border cursor-pointer select-none transition-colors ${
                    theme === 'dark'
                      ? 'bg-[#1C0B36] border-purple-400/30 text-white hover:border-purple-300'
                      : 'bg-white border-purple-100 text-purple-950 hover:border-purple-300'
                  }`}
                  title="Click to peek underneath! ✨"
                >
                  {/* Inner Photo Box */}
                  <div className={`w-full h-16 sm:h-20 rounded-lg bg-gradient-to-br ${card.gradient} flex flex-col items-center justify-center p-1 text-center shadow-inner`}>
                    <span className="text-lg sm:text-xl drop-shadow-xs">{card.icon}</span>
                    <span className="text-[8.5px] sm:text-[9.5px] font-semibold mt-1 truncate max-w-full px-0.5 text-purple-950 dark:text-purple-100">
                      {card.title}
                    </span>
                  </div>

                  {/* Handwriting Caption at Bottom */}
                  <p className="font-handwriting text-[9px] sm:text-[10px] mt-1 text-center truncate px-0.5 text-purple-700 dark:text-purple-300">
                    {card.caption}
                  </p>
                </motion.div>

              </div>
            </motion.div>
          );
        })}
      </div>
    </>
  );
};