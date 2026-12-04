import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../audio/AudioContext';
import { padZero } from '../../utils/timeUtils';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { DraggableJoshBall } from './DraggableJoshBall';
import { ambientMusicSynth } from '../../audio/soundSynth';
import {
  Sparkles,
  Heart,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Music,
  Radio,
  Cat,
  Coffee,
  Star,
  Flame,
  Volume2
} from 'lucide-react';

const SECRET_MAE_SEQUENCE = ['Days', 'Hours', 'Minutes', 'Seconds'];

const SWEET_NOTES = [
  { top: "Shine brightly,", mid: "sweet Mae 💜", bot: "You are adored ✨", full: "Shine brightly, sweet Mae 💜 You are adored ✨" },
  { top: "Every second,", mid: "brings us closer", bot: "to your birthday 🎂", full: "Every second brings us closer to your birthday 🎂" },
  { top: "Take a sip 🧋", mid: "Breathe easy,", bot: "you're doing great 💜", full: "Take a sip 🧋 Breathe easy, you're doing great 💜" },
  { top: "P.S. Queen Mae", mid: "deserves all", bot: "the happiness 🌟", full: "P.S. Queen Mae deserves all the happiness in the world 🌟" },
  { top: "Big smiles,", mid: "zero stress,", bot: "all love for you 🌸", full: "Big smiles, zero stress, all love for you 🌸" }
];

const CRYSTAL_FORTUNES = [
  "✨ Fortune says: Today is going to bring lots of laughter and zero stress!",
  "🔮 The orb whispers: Mae is certified 100% iconic, cute, and unbeatable!",
  "🌟 Starlight prophecy: A year full of exciting adventures & delicious treats awaits!",
  "💜 Crystal energy: You are someone's favorite reason to smile today!",
  "👑 Royal decree: Mae is officially crowned the most wonderful friend!"
];

export const CountdownScene: React.FC = () => {
  const { timeRemaining, toggleDevMode, theme } = useApp();
  const {
    currentTrack,
    isPlaying,
    isShuffle,
    togglePlay,
    toggleShuffle,
    nextTrack,
    prevTrack
  } = useAudio();

  const [activeToast, setActiveToast] = useState<string | null>(null);
  const [tapHistory, setTapHistory] = useState<string[]>([]);
  const [tappedCard, setTappedCard] = useState<string | null>(null);

  // Interactive items states
  const [bobaLevel, setBobaLevel] = useState<number>(4);
  const [noteIndex, setNoteIndex] = useState<number>(0);
  const [fortuneIndex, setFortuneIndex] = useState<number>(0);
  const [isCrystalGlowing, setIsCrystalGlowing] = useState<boolean>(false);
  const [isCatboyPurring, setIsCatboyPurring] = useState<boolean>(false);
  const [isCassettePlaying, setIsCassettePlaying] = useState<boolean>(false);
  const [flowerPetalsActive, setFlowerPetalsActive] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setActiveToast(msg);
    setTimeout(() => {
      setActiveToast((curr) => (curr === msg ? null : curr));
    }, 3800);
  };

  // Secret MAE Sequence Tap
  const handleCardTap = (label: string) => {
    setTappedCard(label);
    ambientMusicSynth.playMusicalNote(523.25, 0.2);
    setTimeout(() => setTappedCard(null), 300);

    const nextTap = [...tapHistory, label];
    const isMatching = nextTap.every((val, idx) => val === SECRET_MAE_SEQUENCE[idx]);

    if (!isMatching) {
      if (label === SECRET_MAE_SEQUENCE[0]) {
        setTapHistory([label]);
      } else {
        setTapHistory([]);
      }
      return;
    }

    if (nextTap.length === SECRET_MAE_SEQUENCE.length) {
      setTapHistory([]);
      toggleDevMode();
      confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.5 },
        colors: ['#A855F7', '#C084FC', '#FDE047', '#FAF5FF']
      });
      showToast('💜 Secret M-A-E sequence unlocked! Dev mode active ✨');
    } else {
      setTapHistory(nextTap);
    }
  };

  // Interactive Taro Boba Milk
  const handleBobaClick = () => {
    ambientMusicSynth.playCuteTap(1.4);
    if (bobaLevel > 0) {
      const nextLevel = bobaLevel - 1;
      setBobaLevel(nextLevel);
      if (nextLevel === 0) {
        showToast('🧋 *Slurp!* All boba finished! Tap again to refill cold taro milk! 🧊');
      } else {
        showToast(`🧋 *Sip!* Chewy sweet boba pearls! (${nextLevel} sip${nextLevel > 1 ? 's' : ''} left)`);
      }
    } else {
      setBobaLevel(4);
      showToast('🧋 Fresh sweet iced taro milk poured with extra boba pearls for Mae! 💜');
    }
  };

  // Interactive Fortune Crystal Orb
  const handleCrystalClick = () => {
    setIsCrystalGlowing(true);
    ambientMusicSynth.playMusicalNote(880, 0.6);
    setTimeout(() => setIsCrystalGlowing(false), 800);

    const nextFortune = (fortuneIndex + 1) % CRYSTAL_FORTUNES.length;
    setFortuneIndex(nextFortune);
    showToast(CRYSTAL_FORTUNES[nextFortune]);
  };

  // Interactive Catboy Plushie
  const handleCatboyClick = () => {
    setIsCatboyPurring(true);
    ambientMusicSynth.playCuteTap(1.8);
    setTimeout(() => setIsCatboyPurring(false), 600);
    showToast('🐾 *Purrrr!* The catboy plushie cuddles up happily! "Nya~ Mae is the sweetest!" ✨');
  };

  // Interactive Retro Neon Cassette Deck
  const handleCassetteClick = () => {
    const nextState = !isCassettePlaying;
    setIsCassettePlaying(nextState);
    if (nextState) {
      ambientMusicSynth.playMusicalNote(659.25, 0.5);
      showToast('📻 Neon synth tape spinning! Lo-fi cozy vibes drifting through the air ♫');
    } else {
      showToast('📻 Cassette player paused on standby.');
    }
  };

  // Interactive Lavender Terrarium
  const handleFlowerClick = () => {
    const nextState = !flowerPetalsActive;
    setFlowerPetalsActive(nextState);
    if (nextState) {
      confetti({
        particleCount: 30,
        spread: 60,
        origin: { y: 0.7, x: 0.8 },
        colors: ['#D8B4FE', '#C084FC', '#F3E8FF']
      });
      showToast('🌸 Fresh lavender blossoms releasing fragrant violet petals! 💜');
    } else {
      showToast('🌸 Lavender terrarium resting peacefully in its crystal pot.');
    }
  };

  // Cycle sticky notes
  const handleNoteClick = () => {
    const next = (noteIndex + 1) % SWEET_NOTES.length;
    setNoteIndex(next);
    ambientMusicSynth.playMusicalNote(440, 0.2);
    showToast(`📝 "${SWEET_NOTES[next].full}" — Note for Mae 💜`);
  };

  const countdownUnits = [
    { label: 'Days', value: timeRemaining.days },
    { label: 'Hours', value: padZero(timeRemaining.hours) },
    { label: 'Minutes', value: padZero(timeRemaining.minutes) },
    { label: 'Seconds', value: padZero(timeRemaining.seconds) }
  ];

  return (
    <div className={`relative h-[calc(100dvh-57px)] max-h-[calc(100dvh-57px)] w-full overflow-hidden flex flex-col justify-between select-none font-cozy transition-colors ${
      theme === 'dark'
        ? 'bg-gradient-to-b from-[#130728] via-[#200B3E] to-[#2D1052] text-[#FAF5FF]'
        : 'bg-gradient-to-b from-[#FAF5FF] via-[#F3E8FF] to-[#E9D5FF] text-[#260A3E]'
    }`}>
      
      {/* 1. Atmospheric Dreamy Background: Soft clouds and floating sparkles */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Soft Lavender Radial Glows */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[650px] h-[500px] rounded-full bg-gradient-to-b from-[#C084FC]/25 via-[#D8B4FE]/15 to-transparent blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[350px] rounded-full bg-[#A855F7]/15 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-[450px] h-[350px] rounded-full bg-[#E9D5FF]/30 blur-3xl" />

        {/* Floating Clouds */}
        <div className="absolute top-16 left-[5%] w-64 h-24 rounded-full bg-white/40 blur-xl animate-cloud" />
        <div className="absolute top-36 right-[8%] w-80 h-28 rounded-full bg-[#D8B4FE]/30 blur-xl animate-cloud" style={{ animationDelay: '3s' }} />

        {/* Twinkling Star Points */}
        {Array.from({ length: 32 }).map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full animate-twinkle ${theme === 'dark' ? 'bg-[#FDE047]' : 'bg-[#9333EA]'}`}
            style={{
              top: `${(i * 19) % 85}%`,
              left: `${(i * 27) % 96}%`,
              width: `${(i % 3) + 2}px`,
              height: `${(i % 3) + 2}px`,
              opacity: 0.35 + ((i % 4) * 0.15),
              animationDelay: `${(i * 0.3) % 4}s`
            }}
          />
        ))}
      </div>

      {/* Floating Active Feedback Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            className={`fixed top-18 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-xl backdrop-blur-md border flex items-center gap-2 pointer-events-none max-w-md text-center ${
              theme === 'dark'
                ? 'bg-[#2A104E]/90 text-[#FAF5FF] border-[#C084FC]/50 shadow-purple-950/40'
                : 'bg-white/95 text-[#3B0764] border-[#D8B4FE] shadow-purple-400/20'
            }`}
          >
            <span>{activeToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Top Header Title & Floating Starlight Badge */}
      <div className="relative z-10 pt-6 sm:pt-8 flex flex-col items-center text-center px-4">
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold mb-2 shadow-xs border bg-white/60 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>Mae's World ✦ Birthday Countdown</span>
          <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`font-cursive text-6xl sm:text-7xl lg:text-8xl leading-none drop-shadow-sm ${
            theme === 'dark' ? 'text-[#FAF5FF]' : 'text-[#3B0764]'
          }`}
        >
          Mae's Special Day ♡
        </motion.h1>
      </div>

      {/* 3. Main Center: 4 Floating Glass Countdown Capsules */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 max-w-4xl mx-auto w-full my-auto">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-6 w-full max-w-2xl px-2">
          {countdownUnits.map((unit) => {
            const isTapped = tappedCard === unit.label;
            return (
              <motion.div
                key={unit.label}
                whileHover={{ y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardTap(unit.label)}
                className={`relative p-4 sm:p-6 rounded-3xl cursor-pointer flex flex-col items-center justify-center transition-all duration-200 border-2 shadow-lg backdrop-blur-xl group select-none ${
                  isTapped
                    ? 'border-[#FDE047] ring-4 ring-[#FDE047]/40 scale-105'
                    : theme === 'dark'
                    ? 'bg-[#200B3E]/75 border-[#8B5CF6]/40 hover:border-[#C084FC] shadow-purple-950/40 text-white'
                    : 'bg-white/80 border-[#D8B4FE] hover:border-[#A855F7] shadow-purple-300/25 text-[#260A3E]'
                }`}
              >
                {/* Glowing Top Pill Indicator */}
                <div className="w-2 h-2 rounded-full bg-[#C084FC] group-hover:scale-150 transition-transform mb-2 shadow-[0_0_8px_#C084FC]" />

                <span className={`font-mono text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-none ${
                  theme === 'dark'
                    ? 'text-white drop-shadow-[0_2px_12px_rgba(192,132,252,0.4)]'
                    : 'text-[#3B0764] drop-shadow-[0_2px_8px_rgba(147,51,234,0.2)]'
                }`}>
                  {unit.value}
                </span>

                <span className={`text-[11px] sm:text-xs font-bold uppercase tracking-widest mt-2.5 ${
                  theme === 'dark' ? 'text-[#D8B4FE]' : 'text-[#7C3AED]'
                }`}>
                  {unit.label}
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 4. Bottom Interactive Lavender Terrace Lounge */}
      <div className="relative z-20 w-full max-w-3xl mx-auto px-4 pb-6 pt-2">
        <div className={`p-4 sm:p-5 rounded-3xl border shadow-xl backdrop-blur-2xl flex flex-wrap items-center justify-around gap-4 ${
          theme === 'dark'
            ? 'bg-[#1C0A36]/85 border-[#8B5CF6]/35 shadow-purple-950/50'
            : 'bg-white/85 border-[#D8B4FE] shadow-purple-300/20'
        }`}>
          
          {/* Item 1: Taro Boba Milk Drink */}
          <button
            onClick={handleBobaClick}
            className="flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95"
            title="Sip sweet taro boba milk!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-purple-900/40 border border-purple-300 dark:border-purple-600 flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              🧋
            </div>
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Boba ({bobaLevel}/4)
            </span>
          </button>

          {/* Item 2: Fortune Crystal Orb */}
          <button
            onClick={handleCrystalClick}
            className={`flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95 ${
              isCrystalGlowing ? 'animate-bounce' : ''
            }`}
            title="Touch the Crystal Orb for a fortune!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-purple-900/40 border border-purple-300 dark:border-purple-600 flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              🔮
            </div>
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Fortune Orb
            </span>
          </button>

          {/* Item 3: Catboy Plushie */}
          <button
            onClick={handleCatboyClick}
            className={`flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95 ${
              isCatboyPurring ? 'rotate-12' : ''
            }`}
            title="Poke the cute catboy plushie!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-purple-900/40 border border-purple-300 dark:border-purple-600 flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              🐾
            </div>
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Cat Plush
            </span>
          </button>

          {/* Item 4: Neon Synth Cassette */}
          <button
            onClick={handleCassetteClick}
            className="flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95"
            title="Spin retro synth tape!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-purple-900/40 border border-purple-300 dark:border-purple-600 flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              📻
            </div>
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Synth Deck
            </span>
          </button>

          {/* Item 5: Lavender Flower Terrarium */}
          <button
            onClick={handleFlowerClick}
            className="flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95"
            title="Release blooming lavender sparkles!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#F3E8FF] dark:bg-purple-900/40 border border-purple-300 dark:border-purple-600 flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              🌸
            </div>
            <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300">
              Lavender
            </span>
          </button>

          {/* Item 6: Sticky Pastel Note */}
          <button
            onClick={handleNoteClick}
            className="flex flex-col items-center gap-1 group cursor-pointer transition transform hover:scale-110 active:scale-95"
            title="Click to read handwritten note!"
          >
            <div className="w-12 h-12 rounded-2xl bg-[#FDE047]/30 border border-[#FDE047] flex items-center justify-center text-2xl shadow-xs group-hover:shadow-md">
              📝
            </div>
            <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300">
              Sweet Note
            </span>
          </button>
        </div>
      </div>

      {/* Floating Bouncy Draggable Companion */}
      <DraggableJoshBall />
    </div>
  );
};
