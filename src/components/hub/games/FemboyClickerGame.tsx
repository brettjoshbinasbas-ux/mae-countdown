import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Trophy,
  RotateCcw,
  Flame,
  Heart,
  Zap,
  Cat,
  Coffee,
  Crown
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ambientMusicSynth } from '../../../audio/soundSynth';

type GameDifficulty = 'easy' | 'medium' | 'hard';

interface FloatingQuote {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
}

const FEMBOY_HURT_QUOTES = [
  "Nyaaa~! Watch the oversized hoodie! >.<",
  "Wait! Don't spill my monster energy drink! 🥤",
  "My striped thigh-highs are slipping! Eep! 😳",
  "Did you just headpat me with 500 Newtons of force?! 💥",
  "Spinny skirt evasion maneuver failed! 💫",
  "Mercy Mae! I can't out-click you! 🏳️",
  "Why are your fingers moving at Mach 10?! 💀",
  "Please spare my cat ears! *sad nya* 🐾",
  "Oof! That was a critical tickle attack! 😂",
  "Hold on, my eyeliner is smudging! 💄",
  "I surrender! All hail the Birthday Queen Mae! 👑💜"
];

const FEMBOY_COUNTER_QUOTES = [
  "Nya-ha! Too slow, Mae! 🌸",
  "Spinny skirt dodge! 💫",
  "Monster energy speed boost! ⚡",
  "Catboy reflexes activated! 🐾",
  "You missed! *wiggles cat ears* 😜"
];

export const FemboyClickerGame: React.FC = () => {
  const { unlockSecretKey } = useApp();

  const [difficulty, setDifficulty] = useState<GameDifficulty>('easy');
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [femboyHp, setFemboyHp] = useState<number>(120);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [winner, setWinner] = useState<'player' | 'femboy' | null>(null);

  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [energy, setEnergy] = useState<number>(0); // 0 to 100 for Super Headpat Burst

  const [isFemboyHit, setIsFemboyHit] = useState<boolean>(false);
  const [femboyPose, setFemboyPose] = useState<'idle' | 'blush' | 'shock' | 'spin'>('idle');
  const [dialogue, setDialogue] = useState<string>("Ready when you are, Mae! Dare to challenge my catboy energy? 🐾✨");
  const [floatingQuotes, setFloatingQuotes] = useState<FloatingQuote[]>([]);

  const comboTimerRef = useRef<number | null>(null);
  const aiIntervalRef = useRef<number | null>(null);

  const difficultyConfig = {
    easy: { name: 'Cute & Chill', aiInterval: 1300, aiDmg: 4, bossMaxHp: 100, badge: 'Easy 🐾' },
    medium: { name: 'Caffeine Rush', aiInterval: 750, aiDmg: 6, bossMaxHp: 180, badge: 'Medium ⚡' },
    hard: { name: 'Ultra Boss Femboy', aiInterval: 480, aiDmg: 8, bossMaxHp: 260, badge: 'Hard 🔥' }
  };

  const startMatch = (diff: GameDifficulty = difficulty) => {
    setPlayerHp(100);
    setFemboyHp(difficultyConfig[diff].bossMaxHp);
    setCombo(0);
    setMaxCombo(0);
    setEnergy(0);
    setWinner(null);
    setFloatingQuotes([]);
    setDialogue("Ding ding! Round 1! Tap the cute femboy as fast as you can! 🔔✨");
    setIsPlaying(true);
    ambientMusicSynth.initContext();
  };

  const addFloatingQuote = (text: string, color: string = '#C084FC') => {
    const newQuote: FloatingQuote = {
      id: Date.now() + Math.random(),
      text,
      x: 25 + Math.random() * 50,
      y: 20 + Math.random() * 40,
      color
    };
    setFloatingQuotes(prev => [...prev.slice(-6), newQuote]);
  };

  // Player attacks / clicks
  const handlePlayerTap = useCallback(() => {
    if (!isPlaying || winner) return;

    // SFX
    ambientMusicSynth.playCuteTap(1.0 + Math.min(1.0, combo * 0.05));

    // Reset or extend combo timer
    if (comboTimerRef.current) clearTimeout(comboTimerRef.current);
    const newCombo = combo + 1;
    setCombo(newCombo);
    if (newCombo > maxCombo) setMaxCombo(newCombo);

    if (newCombo % 5 === 0) {
      ambientMusicSynth.playComboChime(newCombo);
    }

    comboTimerRef.current = window.setTimeout(() => {
      setCombo(0);
    }, 1100);

    // Energy charge
    setEnergy(prev => Math.min(100, prev + 8));

    // Damage calculations
    const baseDamage = 6;
    const comboBonus = Math.floor(newCombo / 3);
    const totalDmg = baseDamage + comboBonus;

    setIsFemboyHit(true);
    setFemboyPose(newCombo % 2 === 0 ? 'shock' : 'blush');
    setTimeout(() => setIsFemboyHit(false), 160);

    // Random hit quote
    const randomQuote = FEMBOY_HURT_QUOTES[Math.floor(Math.random() * FEMBOY_HURT_QUOTES.length)];
    setDialogue(randomQuote);
    addFloatingQuote(`-${totalDmg} NYA! 💥`, '#C084FC');

    setFemboyHp(prev => {
      const nextHp = prev - totalDmg;
      if (nextHp <= 0) {
        setIsPlaying(false);
        setWinner('player');
        setFemboyPose('spin');
        setDialogue("K.O.! Mae is the undisputed Femboy Champion! 👑🎉");
        unlockSecretKey('femboy_clash');
        confetti({
          particleCount: 100,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#A855F7', '#C084FC', '#F472B6', '#FDE047']
        });
        return 0;
      }
      return nextHp;
    });
  }, [isPlaying, winner, combo, maxCombo, unlockSecretKey]);

  // Super Burst Ability
  const handleSuperBurst = () => {
    if (!isPlaying || winner || energy < 100) return;
    setEnergy(0);
    setIsFemboyHit(true);
    setFemboyPose('spin');
    setTimeout(() => setIsFemboyHit(false), 300);

    const burstDmg = 35;
    addFloatingQuote(`✨ ULTIMATE HEADPAT BARRAGE! -${burstDmg}! ✨`, '#FDE047');
    setDialogue("KYAAA~! The cuteness overload is too powerful! (>///<)💫");
    ambientMusicSynth.playMusicalNote(880, 0.6);

    setFemboyHp(prev => {
      const next = prev - burstDmg;
      if (next <= 0) {
        setIsPlaying(false);
        setWinner('player');
        unlockSecretKey('femboy_clash');
        confetti({
          particleCount: 120,
          spread: 100,
          colors: ['#D946EF', '#C084FC', '#FAF5FF']
        });
        return 0;
      }
      return next;
    });
  };

  // AI Femboy playful counter-attack loop
  useEffect(() => {
    if (!isPlaying || winner) {
      if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
      return;
    }

    const cfg = difficultyConfig[difficulty];
    aiIntervalRef.current = window.setInterval(() => {
      setPlayerHp(prev => {
        const nextHp = prev - cfg.aiDmg;
        const tease = FEMBOY_COUNTER_QUOTES[Math.floor(Math.random() * FEMBOY_COUNTER_QUOTES.length)];
        setDialogue(tease);
        addFloatingQuote(`-${cfg.aiDmg} Tease 🌸`, '#F472B6');

        if (nextHp <= 0) {
          setIsPlaying(false);
          setWinner('femboy');
          setDialogue("Hehe! The femboy supremacy wins this round! Try again, Mae! 💖");
          return 0;
        }
        return nextHp;
      });
    }, cfg.aiInterval);

    return () => {
      if (aiIntervalRef.current) clearInterval(aiIntervalRef.current);
    };
  }, [isPlaying, winner, difficulty]);

  // Keyboard Spacebar attack support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isPlaying && !winner) {
        e.preventDefault();
        handlePlayerTap();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, winner, handlePlayerTap]);

  const maxFemboyHp = difficultyConfig[difficulty].bossMaxHp;
  const femboyHpPercent = Math.max(0, Math.min(100, (femboyHp / maxFemboyHp) * 100));
  const playerHpPercent = Math.max(0, Math.min(100, (playerHp / 100) * 100));

  return (
    <div className="w-full flex flex-col items-center select-none font-cozy">
      {/* Game Header Bar */}
      <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-3 mb-3 px-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#9333EA] to-[#C084FC] flex items-center justify-center text-white shadow-md">
            <Cat className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base sm:text-lg flex items-center gap-1.5">
              Femboy Hype Clash 🐾
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8B5CF6]/30 text-[#E9D5FF] border border-[#C084FC]/30">
                Clicker Bout
              </span>
            </h3>
            <p className="text-xs text-[#E9D5FF]/80">Tap furiously or press Spacebar to headpat & tickle!</p>
          </div>
        </div>

        {/* Difficulty Selector */}
        <div className="flex items-center gap-1.5 bg-[#1F0E3D]/80 p-1 rounded-xl border border-[#8B5CF6]/30 text-xs">
          {(['easy', 'medium', 'hard'] as GameDifficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => {
                setDifficulty(d);
                if (isPlaying) startMatch(d);
              }}
              className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer capitalize ${
                difficulty === d
                  ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
                  : 'text-[#E9D5FF]/70 hover:text-white'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Main Arena Box */}
      <div className="w-full max-w-xl bg-gradient-to-b from-[#1E0B38] to-[#120624] rounded-3xl p-4 sm:p-6 border-2 border-[#8B5CF6]/40 shadow-[0_12px_40px_rgba(139,92,246,0.25)] relative overflow-hidden">
        {/* Floating hit indicators */}
        <div className="absolute inset-0 pointer-events-none z-30">
          <AnimatePresence>
            {floatingQuotes.map(q => (
              <motion.div
                key={q.id}
                initial={{ opacity: 1, scale: 0.8, x: `${q.x}%`, y: `${q.y}%` }}
                animate={{ opacity: 0, scale: 1.25, y: `${q.y - 25}%` }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="absolute font-bold text-sm sm:text-base drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
                style={{ color: q.color }}
              >
                {q.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Health Bars */}
        <div className="grid grid-cols-2 gap-3 sm:gap-6 mb-4">
          {/* Player HP */}
          <div className="bg-[#17082A]/90 p-2.5 rounded-2xl border border-[#8B5CF6]/30">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-white flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-400" /> Mae 👑
              </span>
              <span className="text-pink-300">{playerHp} / 100</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden p-0.5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-400"
                style={{ width: `${playerHpPercent}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>

          {/* Femboy Boss HP */}
          <div className="bg-[#17082A]/90 p-2.5 rounded-2xl border border-[#8B5CF6]/30">
            <div className="flex items-center justify-between text-xs mb-1.5 font-bold">
              <span className="text-purple-200 flex items-center gap-1">
                <Cat className="w-3.5 h-3.5 text-purple-400" /> Chibi Femboy 🐾
              </span>
              <span className="text-purple-300">{femboyHp} / {maxFemboyHp}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden p-0.5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-purple-500 via-violet-400 to-fuchsia-400"
                style={{ width: `${femboyHpPercent}%` }}
                transition={{ duration: 0.2 }}
              />
            </div>
          </div>
        </div>

        {/* Speech Bubble */}
        <div className="relative mb-4">
          <div className="p-3 rounded-2xl bg-[#280F4A]/90 border border-[#C084FC]/40 text-center text-xs sm:text-sm text-purple-100 font-medium shadow-md">
            {dialogue}
          </div>
        </div>

        {/* Central Stage / Chibi Character Arena */}
        <div className="relative w-full h-56 sm:h-64 flex flex-col items-center justify-center">
          {/* Ambient Purple Arena Glow */}
          <div className="absolute w-44 h-44 rounded-full bg-[#9333EA]/20 blur-2xl pointer-events-none" />

          {/* Chibi Femboy Visual */}
          <motion.div
            animate={
              winner === 'femboy'
                ? { y: [0, -15, 0], rotate: [0, 5, -5, 0] }
                : winner === 'player'
                ? { y: 25, opacity: 0.6, rotate: 90 }
                : isFemboyHit
                ? { scale: [1, 0.9, 1.05, 1], x: [-6, 6, -3, 0] }
                : { y: [0, -6, 0] }
            }
            transition={{
              duration: isFemboyHit ? 0.18 : 2.5,
              repeat: isFemboyHit || winner ? 0 : Infinity,
              ease: 'easeInOut'
            }}
            onClick={handlePlayerTap}
            className="relative cursor-pointer z-10 flex flex-col items-center group"
          >
            {/* Cute Cat Ears */}
            <div className="flex gap-10 -mb-2 z-20">
              <div className="w-6 h-7 bg-purple-300 rounded-t-full border-2 border-purple-500 rotate-[-20deg] flex items-center justify-center">
                <div className="w-3 h-4 bg-pink-300 rounded-t-full" />
              </div>
              <div className="w-6 h-7 bg-purple-300 rounded-t-full border-2 border-purple-500 rotate-[20deg] flex items-center justify-center">
                <div className="w-3 h-4 bg-pink-300 rounded-t-full" />
              </div>
            </div>

            {/* Chibi Face & Hair */}
            <div className="w-24 h-24 rounded-full bg-[#FFEAE0] border-3 border-purple-400 shadow-lg relative flex flex-col items-center justify-center overflow-hidden">
              {/* Pastel Purple Hair Bangs */}
              <div className="absolute top-0 w-full h-9 bg-purple-300 rounded-b-xl border-b border-purple-400 flex justify-around px-1">
                <div className="w-4 h-6 bg-purple-300 rounded-b-full" />
                <div className="w-5 h-7 bg-purple-300 rounded-b-full" />
                <div className="w-4 h-6 bg-purple-300 rounded-b-full" />
              </div>

              {/* Eyes & Blushing Cheeks */}
              <div className="flex items-center gap-6 mt-4 z-10">
                <div className="w-3.5 h-3.5 rounded-full bg-[#581C87] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white self-start" />
                </div>
                <div className="w-3.5 h-3.5 rounded-full bg-[#581C87] flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-white self-start" />
                </div>
              </div>

              {/* Rosy Anime Blushes */}
              <div className="flex items-center gap-7 -mt-1 z-10">
                <div className="w-3 h-1.5 rounded-full bg-pink-400/80 blur-[0.5px]" />
                <div className="w-3 h-1.5 rounded-full bg-pink-400/80 blur-[0.5px]" />
              </div>

              {/* Expression Mouth */}
              <div className="text-[11px] font-bold text-pink-600 -mt-0.5">
                {winner === 'player' ? 'x_x' : isFemboyHit ? '>w<' : ':3'}
              </div>
            </div>

            {/* Oversized Purple Hoodie & Thigh Highs */}
            <div className="w-28 h-16 -mt-2 rounded-2xl bg-gradient-to-b from-[#A855F7] to-[#7E22CE] border-2 border-purple-300 flex flex-col items-center justify-center text-white text-[10px] font-bold shadow-md">
              <span className="opacity-90">NYA~ ✨</span>
              <div className="flex gap-4 mt-1">
                <div className="w-3 h-5 bg-white border-y-2 border-purple-900 rounded-b" />
                <div className="w-3 h-5 bg-white border-y-2 border-purple-900 rounded-b" />
              </div>
            </div>

            {/* Tap Me Hint */}
            {isPlaying && !winner && (
              <span className="mt-2 text-[10px] font-bold text-[#E9D5FF] bg-purple-950/70 px-2 py-0.5 rounded-full border border-purple-500/40 group-hover:scale-110 transition">
                TAP ME! 🐾
              </span>
            )}
          </motion.div>
        </div>

        {/* Combo & Energy Bar */}
        <div className="w-full flex items-center justify-between gap-3 my-3">
          {/* Combo badge */}
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
              combo >= 10
                ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white animate-pulse'
                : combo > 0
                ? 'bg-[#3B1766] text-[#E9D5FF] border border-[#8B5CF6]/40'
                : 'bg-black/30 text-gray-400'
            }`}>
              <Flame className="w-4 h-4 text-amber-300" />
              <span>{combo}x Combo</span>
            </div>
            {maxCombo > 0 && (
              <span className="text-[11px] text-[#E9D5FF]/70">Best: {maxCombo}x</span>
            )}
          </div>

          {/* Super Headpat Charge */}
          <div className="flex items-center gap-2 flex-1 max-w-[200px]">
            <div className="flex-1">
              <div className="flex justify-between text-[10px] text-[#E9D5FF]/80 mb-0.5">
                <span>Burst Charge</span>
                <span>{energy}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#9333EA] to-[#FDE047] transition-all duration-150"
                  style={{ width: `${energy}%` }}
                />
              </div>
            </div>
            <button
              onClick={handleSuperBurst}
              disabled={energy < 100 || !isPlaying || !!winner}
              className={`p-2 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                energy >= 100 && isPlaying && !winner
                  ? 'bg-gradient-to-r from-amber-400 to-pink-500 text-purple-950 shadow-lg shadow-amber-400/30 animate-bounce'
                  : 'bg-white/10 text-white/30 cursor-not-allowed'
              }`}
              title="Super Headpat Barrage!"
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="w-full flex flex-col sm:flex-row items-center gap-3 pt-2">
          {!isPlaying && !winner ? (
            <button
              onClick={() => startMatch()}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] via-[#A855F7] to-[#C084FC] hover:from-[#A855F7] hover:to-[#D946EF] text-white font-bold text-sm sm:text-base shadow-lg shadow-purple-900/40 cursor-pointer flex items-center justify-center gap-2 transition transform hover:scale-[1.02]"
            >
              <Sparkles className="w-4 h-4" />
              Start Femboy Clash!
            </button>
          ) : winner ? (
            <button
              onClick={() => startMatch()}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white font-bold text-sm shadow-md cursor-pointer flex items-center justify-center gap-2 transition hover:opacity-95"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again ({winner === 'player' ? 'You Won! 🎉' : 'Femboy Won! 🐾'})
            </button>
          ) : (
            <button
              onClick={handlePlayerTap}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-[#8B5CF6] via-[#A855F7] to-[#D946EF] hover:brightness-110 active:scale-[0.98] text-white font-extrabold text-base sm:text-lg shadow-xl shadow-purple-600/30 cursor-pointer flex items-center justify-center gap-2 transition"
            >
              <Cat className="w-5 h-5 animate-bounce" />
              TAP / HEADPAT NOW! 🐾 (Or Press Space)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
