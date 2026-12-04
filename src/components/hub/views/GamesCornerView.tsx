import React, { useState, useEffect, useRef } from 'react';
import { surpriseConfig } from '../../../content/surprises';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Star,
  Trophy,
  RotateCcw,
  Sparkles,
  Gamepad2,
  Puzzle,
  Cat,
  Music,
  Key
} from 'lucide-react';
import { ImagePuzzleGame } from '../games/ImagePuzzleGame';
import { FemboyClickerGame } from '../games/FemboyClickerGame';
import { MusicalGame } from '../games/MusicalGame';
import { useApp } from '../../../context/AppContext';

interface FloatingStar {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
}

type ActiveGameMode = 'femboy' | 'musical' | 'puzzle' | 'stars';

export const GamesCornerView: React.FC = () => {
  const { unlockSecretKey, unlockedKeyCount, isAllSecretsUnlocked, theme } = useApp();
  const [activeGame, setActiveGame] = useState<ActiveGameMode>('femboy');

  // Catch the Stars State
  const targetStars = surpriseConfig.gameSurprise.targetStars;
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasWon, setHasWon] = useState(false);
  const [timer, setTimer] = useState(0);
  const [stars, setStars] = useState<FloatingStar[]>([]);
  const [secretFlower, setSecretFlower] = useState<{ id: number; x: number; y: number } | null>(null);
  const [flowersCaught, setFlowersCaught] = useState<number>(0);
  const flowerMilestonesRef = useRef<number[]>([]);
  const flowerDismissTimeoutRef = useRef<number | null>(null);

  // Spawn stars
  const spawnStar = (id: number): FloatingStar => ({
    id,
    x: 10 + Math.random() * 80,
    y: 10 + Math.random() * 75,
    size: 24 + Math.random() * 16,
    speed: 2 + Math.random() * 3
  });

  const startStarsGame = () => {
    if (flowerDismissTimeoutRef.current) clearTimeout(flowerDismissTimeoutRef.current);
    setScore(0);
    setTimer(0);
    setFlowersCaught(0);
    setSecretFlower(null);

    const candidateScores = [3, 5, 7, 9, 11, 13, 15];
    const shuffled = [...candidateScores].sort(() => 0.5 - Math.random());
    flowerMilestonesRef.current = shuffled.slice(0, 3).sort((a, b) => a - b);

    setHasWon(false);
    setIsPlaying(true);
    setStars([spawnStar(1), spawnStar(2), spawnStar(3), spawnStar(4)]);
  };

  useEffect(() => {
    let interval: number;
    if (isPlaying && !hasWon) {
      interval = window.setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, hasWon]);

  useEffect(() => {
    if (!isPlaying || hasWon) {
      if (flowerDismissTimeoutRef.current) clearTimeout(flowerDismissTimeoutRef.current);
      setSecretFlower(null);
    }
    return () => {
      if (flowerDismissTimeoutRef.current) clearTimeout(flowerDismissTimeoutRef.current);
    };
  }, [isPlaying, hasWon]);

  const handleCatchSecretFlower = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (flowerDismissTimeoutRef.current) clearTimeout(flowerDismissTimeoutRef.current);
    setSecretFlower(null);

    setFlowersCaught(prev => {
      const next = prev + 1;
      if (next >= 3) {
        unlockSecretKey('stars_cosmic');
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.5 },
          colors: ['#A855F7', '#C084FC', '#FDE047', '#FAF5FF']
        });
      } else {
        confetti({
          particleCount: 25,
          spread: 45,
          origin: { y: 0.5 },
          colors: ['#C084FC', '#FAF5FF']
        });
      }
      return next;
    });
  };

  const handleCatchStar = (starId: number) => {
    const nextScore = score + 1;
    setScore(nextScore);

    if (flowerMilestonesRef.current.includes(nextScore)) {
      if (flowerDismissTimeoutRef.current) clearTimeout(flowerDismissTimeoutRef.current);
      setSecretFlower({
        id: Date.now(),
        x: 15 + Math.random() * 70,
        y: 15 + Math.random() * 65
      });

      flowerDismissTimeoutRef.current = window.setTimeout(() => {
        setSecretFlower(null);
      }, 900);
    }

    setStars((prev) =>
      prev.map((s) => (s.id === starId ? spawnStar(Date.now() + Math.random()) : s))
    );

    if (nextScore >= targetStars) {
      setHasWon(true);
      setIsPlaying(false);
      confetti({
        particleCount: 90,
        spread: 90,
        origin: { y: 0.5 },
        colors: ['#9333EA', '#C084FC', '#FDE047', '#FAF5FF']
      });
    }
  };

  return (
    <div className="space-y-6 pb-12 font-cozy">
      {/* 1. Heading Section */}
      <div className="text-center space-y-1.5">
        <h1 className="font-cursive text-5xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-purple-200 via-pink-200 to-purple-100 drop-shadow-md">
          Games Corner ♡
        </h1>
        <p className="text-xs sm:text-sm text-[#E9D5FF]/80">
          Playful mini-games and surprises crafted exclusively for Mae 💜
        </p>

        {/* Secret Achievements Status Bar */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#230F40]/80 border border-[#8B5CF6]/40 text-xs text-[#E9D5FF] mt-2">
          <Key className="w-3.5 h-3.5 text-[#FDE047]" />
          <span>
            Secret Keys Collected: <strong>{unlockedKeyCount}/7</strong>
          </span>
          {isAllSecretsUnlocked && (
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-[#FDE047] text-purple-950 font-bold">
              Golden Letter Unlocked! ✨
            </span>
          )}
        </div>
      </div>

      {/* 2. Game Mode Selector Tabs */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 flex-wrap max-w-2xl mx-auto px-2">
        <button
          onClick={() => setActiveGame('femboy')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeGame === 'femboy'
              ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-lg shadow-purple-900/30 scale-105'
              : 'bg-[#1C0A36]/80 text-[#E9D5FF] border border-[#8B5CF6]/30 hover:bg-[#2D124D]'
          }`}
        >
          <Cat className="w-4 h-4 text-pink-300" />
          <span>Femboy Clash 🐾</span>
        </button>

        <button
          onClick={() => setActiveGame('musical')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeGame === 'musical'
              ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-lg shadow-purple-900/30 scale-105'
              : 'bg-[#1C0A36]/80 text-[#E9D5FF] border border-[#8B5CF6]/30 hover:bg-[#2D124D]'
          }`}
        >
          <Music className="w-4 h-4 text-purple-300" />
          <span>Musical Harmony 🎵</span>
        </button>

        <button
          onClick={() => setActiveGame('puzzle')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeGame === 'puzzle'
              ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-lg shadow-purple-900/30 scale-105'
              : 'bg-[#1C0A36]/80 text-[#E9D5FF] border border-[#8B5CF6]/30 hover:bg-[#2D124D]'
          }`}
        >
          <Puzzle className="w-4 h-4 text-[#FDE047]" />
          <span>Photo Puzzle 🧩</span>
        </button>

        <button
          onClick={() => setActiveGame('stars')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeGame === 'stars'
              ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-lg shadow-purple-900/30 scale-105'
              : 'bg-[#1C0A36]/80 text-[#E9D5FF] border border-[#8B5CF6]/30 hover:bg-[#2D124D]'
          }`}
        >
          <Star className="w-4 h-4 text-amber-300" />
          <span>Cosmic Stars ⭐</span>
        </button>
      </div>

      {/* 3. Game Content Displays */}
      <div className="max-w-3xl mx-auto">
        {activeGame === 'femboy' && <FemboyClickerGame />}
        {activeGame === 'musical' && <MusicalGame />}
        {activeGame === 'puzzle' && <ImagePuzzleGame />}

        {activeGame === 'stars' && (
          <div className="bg-[#17092C] rounded-3xl p-6 sm:p-8 border-2 border-[#8B5CF6]/40 shadow-xl flex flex-col items-center">
            {/* Catch the Stars Header */}
            <div className="w-full flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-white text-lg flex items-center gap-2">
                  Cosmic Purple Starlight ⭐
                </h3>
                <p className="text-xs text-[#E9D5FF]/80">
                  Catch {targetStars} cosmic stars! Keep an eye out for hidden purple blossoms!
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold">
                <span className="text-[#FDE047]">Stars: {score} / {targetStars}</span>
                <span className="text-purple-300">Time: {timer}s</span>
              </div>
            </div>

            {/* Play Area */}
            <div className="relative w-full h-80 bg-[#0C0418] rounded-2xl border border-[#8B5CF6]/30 overflow-hidden relative">
              {!isPlaying && !hasWon ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20 bg-[#0C0418]/80 backdrop-blur-xs">
                  <Star className="w-12 h-12 text-[#FDE047] animate-spin mb-3" />
                  <h4 className="font-bold text-white text-lg mb-1">Catch the Purple Stars</h4>
                  <p className="text-xs text-[#E9D5FF] max-w-sm mb-4">
                    Click the twinkling stars as fast as you can. Catch 3 secret blossoms to unlock a key!
                  </p>
                  <button
                    onClick={startStarsGame}
                    className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] hover:brightness-110 text-white font-bold text-sm shadow-lg cursor-pointer"
                  >
                    Start Catching ⭐
                  </button>
                </div>
              ) : hasWon ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-20 bg-[#0C0418]/90 backdrop-blur-xs">
                  <Trophy className="w-14 h-14 text-[#FDE047] mb-2" />
                  <h4 className="font-bold text-white text-xl mb-1">Congratulations, Mae! 🎉</h4>
                  <p className="text-xs text-[#E9D5FF] mb-4">
                    You caught all {targetStars} stars in {timer} seconds!
                  </p>
                  <button
                    onClick={startStarsGame}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white font-bold text-xs cursor-pointer"
                  >
                    Play Again
                  </button>
                </div>
              ) : (
                <>
                  {/* Floating Stars */}
                  {stars.map((s) => (
                    <motion.button
                      key={s.id}
                      onClick={() => handleCatchStar(s.id)}
                      style={{
                        position: 'absolute',
                        left: `${s.x}%`,
                        top: `${s.y}%`,
                        width: `${s.size}px`,
                        height: `${s.size}px`
                      }}
                      animate={{
                        scale: [0.9, 1.15, 0.9],
                        rotate: [0, 180, 360]
                      }}
                      transition={{
                        duration: s.speed,
                        repeat: Infinity,
                        ease: 'easeInOut'
                      }}
                      className="cursor-pointer text-[#FDE047] hover:scale-125 transition drop-shadow-[0_0_8px_#C084FC]"
                    >
                      <Star className="w-full h-full fill-[#FDE047]" />
                    </motion.button>
                  ))}

                  {/* Secret Blossom Trigger */}
                  <AnimatePresence>
                    {secretFlower && (
                      <motion.button
                        key={secretFlower.id}
                        onClick={handleCatchSecretFlower}
                        style={{
                          position: 'absolute',
                          left: `${secretFlower.x}%`,
                          top: `${secretFlower.y}%`
                        }}
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: [1, 1.3, 1], opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="cursor-pointer z-30 p-2 rounded-full bg-purple-600/50 border border-purple-300 shadow-[0_0_15px_#C084FC]"
                        title="Quick! Catch the secret purple flower!"
                      >
                        <span className="text-2xl animate-bounce">💜</span>
                      </motion.button>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
