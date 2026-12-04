import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Trophy,
  RotateCcw,
  Eye,
  Shuffle,
  CheckCircle2,
  HelpCircle,
  Puzzle,
  ChevronRight,
  Flame
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

interface PuzzleImage {
  id: string;
  title: string;
  src: string;
  tag: string;
  aspectClass: string;
}

const PUZZLE_IMAGES: PuzzleImage[] = [
  {
    id: 'sketch',
    title: 'Purple Starlight Art',
    src: '/assets/images/placeholders/starlight-art.svg',
    tag: 'Art & Dreams',
    aspectClass: 'aspect-square'
  },
  {
    id: 'garden',
    title: 'Lavender Wisteria Garden',
    src: '/assets/images/placeholders/lavender-garden.svg',
    tag: 'Florals & Sparkles',
    aspectClass: 'aspect-square'
  },
  {
    id: 'boba',
    title: 'Cozy Taro Boba Break',
    src: '/assets/images/placeholders/cozy-boba.svg',
    tag: 'Sweet Treats',
    aspectClass: 'aspect-square'
  },
  {
    id: 'gaming-1',
    title: 'Late Night Gaming Vibes',
    src: '/assets/images/placeholders/gaming-night.svg',
    tag: 'Gaming Journey',
    aspectClass: 'aspect-square'
  },
  {
    id: 'birthday',
    title: 'Mae’s Birthday Crown ✨',
    src: '/assets/images/placeholders/birthday-crown.svg',
    tag: 'Celebration',
    aspectClass: 'aspect-square'
  }
];

type Difficulty = 3 | 4 | 5; // 3x3, 4x4, 5x5

interface Piece {
  id: number;
  originalIndex: number;
}

export const ImagePuzzleGame: React.FC = () => {
  const { unlockSecretKey } = useApp();
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [difficulty, setDifficulty] = useState<Difficulty>(3);
  const [pieces, setPieces] = useState<Piece[]>([]);
  const [selectedPieceIndex, setSelectedPieceIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState<number>(0);
  const [timer, setTimer] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [hasWon, setHasWon] = useState<boolean>(false);
  const [showBlueprint, setShowBlueprint] = useState<boolean>(false);

  const currentImage = PUZZLE_IMAGES[selectedImageIndex];
  const totalPieces = difficulty * difficulty;

  // Initialize and shuffle puzzle
  const startNewPuzzle = useCallback((diff: Difficulty = difficulty, imgIdx: number = selectedImageIndex) => {
    const count = diff * diff;
    const initial = Array.from({ length: count }, (_, i) => ({ id: i, originalIndex: i }));

    // Shuffle thoroughly
    let shuffled: Piece[] = [];
    let isSame = true;
    while (isSame) {
      shuffled = [...initial].sort(() => Math.random() - 0.5);
      isSame = shuffled.every((p, idx) => p.originalIndex === idx);
    }

    setPieces(shuffled);
    setSelectedPieceIndex(null);
    setMoves(0);
    setTimer(0);
    setHasWon(false);
    setIsPlaying(true);
  }, [difficulty, selectedImageIndex]);

  // Initial load
  useEffect(() => {
    startNewPuzzle(difficulty, selectedImageIndex);
  }, [difficulty, selectedImageIndex, startNewPuzzle]);

  // Timer tick
  useEffect(() => {
    let interval: number;
    if (isPlaying && !hasWon) {
      interval = window.setInterval(() => {
        setTimer((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, hasWon]);

  // Swap pieces logic
  const handlePieceClick = (index: number) => {
    if (hasWon) return;

    if (selectedPieceIndex === null) {
      // First piece selected
      setSelectedPieceIndex(index);
    } else if (selectedPieceIndex === index) {
      // Deselect
      setSelectedPieceIndex(null);
    } else {
      // Swap the two pieces!
      const newPieces = [...pieces];
      const temp = newPieces[selectedPieceIndex];
      newPieces[selectedPieceIndex] = newPieces[index];
      newPieces[index] = temp;

      setPieces(newPieces);
      setSelectedPieceIndex(null);
      setMoves((m) => m + 1);

      // Check win condition
      const won = newPieces.every((p, idx) => p.originalIndex === idx);
      if (won) {
        setHasWon(true);
        setIsPlaying(false);

        // Confetti celebration
        confetti({
          particleCount: 80,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#A855F7', '#C084FC', '#FDE047', '#FAF5FF']
        });

        // Secret key unlock on 5x5
        if (difficulty === 5) {
          unlockSecretKey('puzzle_5x5');
        }
      }
    }
  };

  // Change image
  const handleNextPhoto = () => {
    const nextIdx = (selectedImageIndex + 1) % PUZZLE_IMAGES.length;
    setSelectedImageIndex(nextIdx);
  };

  const handleDifficultyClick = (d: Difficulty) => {
    setDifficulty(d);
    startNewPuzzle(d, selectedImageIndex);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full flex flex-col items-center select-none font-cozy">
      {/* 1. Header Bar */}
      <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-3 mb-3 px-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#C084FC] flex items-center justify-center text-white shadow-md">
            <Puzzle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base sm:text-lg flex items-center gap-1.5">
              Photo Slider Puzzle 🧩
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8B5CF6]/30 text-[#E9D5FF] border border-[#C084FC]/30">
                Memories Edition
              </span>
            </h3>
            <p className="text-xs text-[#E9D5FF]/80">Rearrange the scrambled image pieces to assemble the picture!</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowBlueprint(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2D124D] hover:bg-[#3D1868] text-[#E9D5FF] text-xs font-medium transition cursor-pointer border border-[#C084FC]/30"
            title="Peek Blueprint (Reference)"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Blueprint</span>
          </button>

          <button
            onClick={handleNextPhoto}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2D124D] hover:bg-[#3D1868] text-[#E9D5FF] text-xs font-medium transition cursor-pointer border border-[#C084FC]/30"
            title="Switch Photo"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Next Photo 🎲</span>
          </button>

          <button
            onClick={() => startNewPuzzle(difficulty)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white text-xs font-bold transition cursor-pointer shadow-sm hover:brightness-110"
            title="Reshuffle Puzzle"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
        </div>
      </div>

      {/* 2. Stats Bar & Difficulty Chooser */}
      <div className="w-full max-w-xl grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {/* Difficulty Selector */}
        <div className="p-3 rounded-2xl bg-[#1C0A36]/90 border border-[#8B5CF6]/30 flex flex-col justify-between text-white col-span-2 sm:col-span-1">
          <span className="text-[10px] text-[#E9D5FF]/70 font-semibold uppercase tracking-wider">
            Difficulty
          </span>
          <div className="flex gap-1.5 mt-1.5">
            {[
              { val: 3 as Difficulty, label: '3x3', name: 'Cozy' },
              { val: 4 as Difficulty, label: '4x4', name: 'Medium' },
              { val: 5 as Difficulty, label: '5x5 🗝️', name: 'Master (Secret Key)' }
            ].map((d) => (
              <button
                key={d.val}
                onClick={() => handleDifficultyClick(d.val)}
                className={`flex-1 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  difficulty === d.val
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'bg-[#2D124D]/60 text-[#E9D5FF]/70 hover:bg-[#2D124D]'
                }`}
                title={`${d.label} - ${d.name}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Moves Counter */}
        <div className="p-3 rounded-2xl bg-[#1C0A36]/90 border border-[#8B5CF6]/30 flex flex-col justify-between text-white">
          <span className="text-[10px] text-[#E9D5FF]/70 font-semibold uppercase tracking-wider">
            Moves Made
          </span>
          <div className="text-lg font-bold font-mono text-[#FDE047] mt-1">
            {moves}
          </div>
        </div>

        {/* Time Elapsed */}
        <div className="p-3 rounded-2xl bg-[#1C0A36]/90 border border-[#8B5CF6]/30 flex flex-col justify-between text-white">
          <span className="text-[10px] text-[#E9D5FF]/70 font-semibold uppercase tracking-wider">
            Time Elapsed
          </span>
          <div className="text-lg font-bold font-mono text-purple-200 mt-1">
            {formatTimer(timer)}
          </div>
        </div>

        {/* Current Photo Title */}
        <div className="p-3 rounded-2xl bg-[#1C0A36]/90 border border-[#8B5CF6]/30 flex flex-col justify-between text-white">
          <span className="text-[10px] text-[#E9D5FF]/70 font-semibold uppercase tracking-wider">
            Selected Picture
          </span>
          <div className="text-xs font-bold text-white truncate mt-1">
            {currentImage.title}
          </div>
        </div>
      </div>

      {/* 3. The Interactive Puzzle Board */}
      <div className="w-full max-w-xl flex flex-col items-center justify-center relative">
        <div
          className="w-full max-w-[420px] sm:max-w-[460px] aspect-square p-2.5 sm:p-3 rounded-3xl bg-[#16072A] border-2 border-[#8B5CF6]/50 shadow-[0_12px_45px_rgba(139,92,246,0.3)] relative overflow-hidden"
        >
          {/* Win overlay announcement */}
          <AnimatePresence>
            {hasWon && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 bg-[#16072A]/90 backdrop-blur-md rounded-3xl flex flex-col items-center justify-center p-6 text-center text-white"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#9333EA] to-[#FDE047] flex items-center justify-center mb-3 shadow-lg shadow-purple-500/40">
                  <Trophy className="w-9 h-9 text-purple-950" />
                </div>
                <h4 className="text-xl sm:text-2xl font-bold text-white mb-1">
                  Puzzle Solved! ✨
                </h4>
                <p className="text-xs sm:text-sm text-[#E9D5FF] max-w-xs mb-4">
                  Completed in <span className="font-bold text-[#FDE047]">{moves} moves</span> and <span className="font-bold text-purple-200">{formatTimer(timer)}</span>!
                </p>

                {difficulty === 5 && (
                  <div className="mb-4 px-3 py-1.5 rounded-xl bg-[#2D124D] border border-[#FDE047]/60 text-xs text-[#FDE047] font-semibold flex items-center gap-1.5 animate-pulse">
                    <Sparkles className="w-4 h-4" />
                    Unlocked: Master Architect Key 🗝️
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => startNewPuzzle(difficulty)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] hover:brightness-110 text-white font-bold text-xs shadow-md transition cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    onClick={handleNextPhoto}
                    className="px-4 py-2 rounded-xl bg-[#2D124D] hover:bg-[#3D1868] text-[#E9D5FF] font-semibold text-xs border border-[#C084FC]/30 transition cursor-pointer"
                  >
                    Next Photo 🎲
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grid Container */}
          <div
            className="w-full h-full grid gap-1 sm:gap-1.5 rounded-2xl overflow-hidden bg-black/40 p-1"
            style={{
              gridTemplateColumns: `repeat(${difficulty}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${difficulty}, minmax(0, 1fr))`
            }}
          >
            {pieces.map((piece, currentSlotIndex) => {
              const isSelected = selectedPieceIndex === currentSlotIndex;
              const isCorrect = piece.originalIndex === currentSlotIndex;

              // Calculate background image position
              const originalCol = piece.originalIndex % difficulty;
              const originalRow = Math.floor(piece.originalIndex / difficulty);
              const xPercent = difficulty > 1 ? (originalCol / (difficulty - 1)) * 100 : 0;
              const yPercent = difficulty > 1 ? (originalRow / (difficulty - 1)) * 100 : 0;

              return (
                <div
                  key={piece.id}
                  onClick={() => handlePieceClick(currentSlotIndex)}
                  className={`relative rounded-xl overflow-hidden cursor-pointer transition-all duration-150 transform ${
                    isSelected
                      ? 'ring-4 ring-[#FDE047] scale-[0.96] shadow-xl z-20 brightness-110'
                      : isCorrect && hasWon
                      ? 'ring-1 ring-emerald-400'
                      : 'hover:scale-[0.98] hover:brightness-105 active:scale-95'
                  }`}
                  style={{
                    backgroundImage: `url(${currentImage.src})`,
                    backgroundSize: `${difficulty * 100}% ${difficulty * 100}%`,
                    backgroundPosition: `${xPercent}% ${yPercent}%`,
                    backgroundColor: '#2D124D'
                  }}
                >
                  {/* Subtle number helper overlay */}
                  <span className="absolute top-1 left-1.5 text-[9px] font-bold text-white/70 bg-black/40 px-1 rounded-sm pointer-events-none">
                    {piece.originalIndex + 1}
                  </span>

                  {/* Selected Badge */}
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#FDE047]/20 border-2 border-[#FDE047] flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded-md">
                        Selected
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Blueprint Reference Modal */}
      <AnimatePresence>
        {showBlueprint && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-[#1C0A36] rounded-3xl p-5 border-2 border-[#8B5CF6]/50 max-w-sm w-full shadow-2xl flex flex-col items-center"
            >
              <div className="w-full flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-purple-200">Blueprint Reference: {currentImage.title}</span>
                <button
                  onClick={() => setShowBlueprint(false)}
                  className="text-[#E9D5FF] hover:text-white text-xs px-2 py-1 rounded-lg bg-white/10 cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>

              <div className="w-full aspect-square rounded-2xl overflow-hidden border border-[#C084FC]/30 bg-[#2D124D] shadow-md">
                <img
                  src={currentImage.src}
                  alt={currentImage.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <p className="text-[11px] text-[#E9D5FF]/70 mt-3 text-center">
                Match each numbered tile to rebuild this picture!
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
