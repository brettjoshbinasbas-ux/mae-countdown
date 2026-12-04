import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Music,
  Sparkles,
  Trophy,
  RotateCcw,
  Play,
  Pause,
  Volume2,
  Flame,
  Award,
  Radio
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { ambientMusicSynth } from '../../../audio/soundSynth';

interface FallingNote {
  id: number;
  lane: number; // 0, 1, 2, 3 (D, F, J, K)
  y: number; // 0 to 100%
  noteName: string;
  freq: number;
  hit: boolean;
}

interface SongDef {
  id: string;
  title: string;
  bpm: number;
  notes: { lane: number; note: string; freq: number }[];
}

const PIANO_KEYS = [
  { note: 'C4', label: 'C', freq: 261.63, keyBind: 'A' },
  { note: 'D4', label: 'D', freq: 293.66, keyBind: 'S' },
  { note: 'E4', label: 'E', freq: 329.63, keyBind: 'D' },
  { note: 'F4', label: 'F', freq: 349.23, keyBind: 'F' },
  { note: 'G4', label: 'G', freq: 392.00, keyBind: 'G' },
  { note: 'A4', label: 'A', freq: 440.00, keyBind: 'H' },
  { note: 'B4', label: 'B', freq: 493.88, keyBind: 'J' },
  { note: 'C5', label: 'C5', freq: 523.25, keyBind: 'K' },
];

const SONGS: SongDef[] = [
  {
    id: 'birthday',
    title: 'Happy Birthday Melody 🎂',
    bpm: 100,
    notes: [
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 1, note: 'D4', freq: 293.66 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 2, note: 'F4', freq: 349.23 },
      { lane: 1, note: 'E4', freq: 329.63 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 1, note: 'D4', freq: 293.66 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 3, note: 'G4', freq: 392.00 },
      { lane: 2, note: 'F4', freq: 349.23 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 3, note: 'C5', freq: 523.25 },
      { lane: 2, note: 'A4', freq: 440.00 },
      { lane: 2, note: 'F4', freq: 349.23 },
      { lane: 1, note: 'E4', freq: 329.63 },
      { lane: 1, note: 'D4', freq: 293.66 },
    ]
  },
  {
    id: 'starlight',
    title: 'Twinkle Starlight 🌟',
    bpm: 110,
    notes: [
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 0, note: 'C4', freq: 261.63 },
      { lane: 2, note: 'G4', freq: 392.00 },
      { lane: 2, note: 'G4', freq: 392.00 },
      { lane: 3, note: 'A4', freq: 440.00 },
      { lane: 3, note: 'A4', freq: 440.00 },
      { lane: 2, note: 'G4', freq: 392.00 },
      { lane: 1, note: 'F4', freq: 349.23 },
      { lane: 1, note: 'F4', freq: 349.23 },
      { lane: 1, note: 'E4', freq: 329.63 },
      { lane: 1, note: 'E4', freq: 329.63 },
      { lane: 0, note: 'D4', freq: 293.66 },
      { lane: 0, note: 'D4', freq: 293.66 },
      { lane: 0, note: 'C4', freq: 261.63 },
    ]
  }
];

export const MusicalGame: React.FC = () => {
  const { unlockSecretKey } = useApp();

  const [activeTab, setActiveTab] = useState<'rhythm' | 'piano'>('rhythm');

  // Rhythm Mode State
  const [selectedSong, setSelectedSong] = useState<SongDef>(SONGS[0]);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [accuracyText, setAccuracyText] = useState<{ text: string; color: string } | null>(null);
  const [fallingNotes, setFallingNotes] = useState<FallingNote[]>([]);
  const [isGameFinished, setIsGameFinished] = useState<boolean>(false);

  // Piano mode active key highlights
  const [activePianoNote, setActivePianoNote] = useState<string | null>(null);

  // Lane input keys: D, F, J, K
  const LANE_KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
  const LANE_LABELS = ['D', 'F', 'J', 'K'];

  // Animation frame loop for falling notes
  const requestRef = useRef<number | null>(null);
  const noteIndexRef = useRef<number>(0);
  const spawnTimerRef = useRef<number | null>(null);

  const startRhythmGame = (song = selectedSong) => {
    ambientMusicSynth.initContext();
    setSelectedSong(song);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setFallingNotes([]);
    setAccuracyText(null);
    setIsGameFinished(false);
    setIsPlaying(true);
    noteIndexRef.current = 0;

    // Interval to spawn notes according to BPM
    if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    const intervalMs = (60 / song.bpm) * 1000 * 0.75;

    spawnTimerRef.current = window.setInterval(() => {
      if (noteIndexRef.current < song.notes.length) {
        const item = song.notes[noteIndexRef.current];
        const newNote: FallingNote = {
          id: Date.now() + Math.random(),
          lane: item.lane,
          y: 0,
          noteName: item.note,
          freq: item.freq,
          hit: false
        };
        setFallingNotes(prev => [...prev, newNote]);
        noteIndexRef.current += 1;
      } else {
        // All notes spawned
        if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
      }
    }, intervalMs);
  };

  // Falling note physics loop
  useEffect(() => {
    if (!isPlaying) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }

    let lastTime = performance.now();
    const updatePhysics = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      setFallingNotes(prev => {
        let updated = false;
        const nextNotes: FallingNote[] = [];

        for (const n of prev) {
          const nextY = n.y + delta * 55; // 55% per second downward
          // Missed note check
          if (nextY > 95 && !n.hit) {
            setCombo(0);
            setAccuracyText({ text: 'MISS! 💨', color: '#EF4444' });
            updated = true;
          } else if (nextY <= 105) {
            nextNotes.push({ ...n, y: nextY });
          }
        }

        // Check if finished
        if (noteIndexRef.current >= selectedSong.notes.length && nextNotes.length === 0) {
          setIsPlaying(false);
          setIsGameFinished(true);
          confetti({
            particleCount: 80,
            spread: 80,
            colors: ['#A855F7', '#C084FC', '#FDE047']
          });
          unlockSecretKey('musical_master');
        }

        return nextNotes;
      });

      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (spawnTimerRef.current) clearInterval(spawnTimerRef.current);
    };
  }, [isPlaying, selectedSong, unlockSecretKey]);

  // Handle lane tap (click or keyboard)
  const hitLane = useCallback((laneIndex: number) => {
    ambientMusicSynth.initContext();
    if (!isPlaying) return;

    // Look for lowest note in this lane near the hit line (around 80% to 90%)
    setFallingNotes(prev => {
      let candidateIdx = -1;
      let minDistance = 999;

      prev.forEach((n, idx) => {
        if (n.lane === laneIndex && !n.hit) {
          const dist = Math.abs(n.y - 82);
          if (dist < minDistance && dist < 22) {
            minDistance = dist;
            candidateIdx = idx;
          }
        }
      });

      if (candidateIdx !== -1) {
        const targetNote = prev[candidateIdx];
        ambientMusicSynth.playMusicalNote(targetNote.freq, 0.45);

        // Accuracy evaluation
        let points = 50;
        let acc = { text: 'GOOD! 🎵', color: '#60A5FA' };
        if (minDistance < 6) {
          points = 150;
          acc = { text: 'PERFECT! ✨', color: '#FDE047' };
        } else if (minDistance < 12) {
          points = 100;
          acc = { text: 'GREAT! 💜', color: '#C084FC' };
        }

        setAccuracyText(acc);
        setScore(s => s + points);
        setCombo(c => {
          const next = c + 1;
          setMaxCombo(m => Math.max(m, next));
          if (next >= 12) {
            unlockSecretKey('musical_master');
          }
          return next;
        });

        const copy = [...prev];
        copy[candidateIdx] = { ...targetNote, hit: true };
        return copy;
      } else {
        // Bad timing tap
        setCombo(0);
        setAccuracyText({ text: 'EARLY! ⚠️', color: '#F87171' });
        return prev;
      }
    });
  }, [isPlaying, unlockSecretKey]);

  // Keyboard controls listener
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (activeTab === 'rhythm') {
        const idx = LANE_KEYS.indexOf(e.code);
        if (idx !== -1) {
          e.preventDefault();
          hitLane(idx);
        }
      } else if (activeTab === 'piano') {
        const key = PIANO_KEYS.find(k => k.keyBind.toLowerCase() === e.key.toLowerCase());
        if (key) {
          e.preventDefault();
          ambientMusicSynth.playMusicalNote(key.freq, 0.7);
          setActivePianoNote(key.note);
          setTimeout(() => setActivePianoNote(null), 250);
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTab, hitLane]);

  // Piano Play Helper
  const playPianoNote = (freq: number, noteName: string) => {
    ambientMusicSynth.initContext();
    ambientMusicSynth.playMusicalNote(freq, 0.8);
    setActivePianoNote(noteName);
    setTimeout(() => setActivePianoNote(null), 300);
  };

  return (
    <div className="w-full flex flex-col items-center select-none font-cozy">
      {/* Top Header & Tab Switcher */}
      <div className="w-full max-w-xl flex flex-wrap items-center justify-between gap-3 mb-3 px-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#C084FC] flex items-center justify-center text-white shadow-md">
            <Music className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base sm:text-lg flex items-center gap-1.5">
              Purple Synth Harmony 🎵
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#8B5CF6]/30 text-[#E9D5FF] border border-[#C084FC]/30">
                Music Game
              </span>
            </h3>
            <p className="text-xs text-[#E9D5FF]/80">Catch rhythmic purple notes or play the neon synth piano!</p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-1.5 bg-[#1F0E3D]/80 p-1 rounded-xl border border-[#8B5CF6]/30 text-xs">
          <button
            onClick={() => setActiveTab('rhythm')}
            className={`px-3 py-1 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'rhythm'
                ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
                : 'text-[#E9D5FF]/70 hover:text-white'
            }`}
          >
            Rhythm Beats
          </button>
          <button
            onClick={() => setActiveTab('piano')}
            className={`px-3 py-1 rounded-lg font-medium transition cursor-pointer ${
              activeTab === 'piano'
                ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
                : 'text-[#E9D5FF]/70 hover:text-white'
            }`}
          >
            Free Piano
          </button>
        </div>
      </div>

      {activeTab === 'rhythm' ? (
        /* ================= RHYTHM BEATS MODE ================= */
        <div className="w-full max-w-xl bg-gradient-to-b from-[#1C0A36] to-[#100520] rounded-3xl p-4 sm:p-5 border-2 border-[#8B5CF6]/40 shadow-[0_12px_40px_rgba(139,92,246,0.25)] relative overflow-hidden flex flex-col items-center">
          
          {/* Song Selector & Stats */}
          <div className="w-full flex items-center justify-between mb-3 text-xs bg-[#16072A]/90 p-2.5 rounded-2xl border border-[#8B5CF6]/30">
            <div className="flex items-center gap-2">
              <span className="text-purple-300 font-semibold">Song:</span>
              <select
                disabled={isPlaying}
                value={selectedSong.id}
                onChange={(e) => {
                  const s = SONGS.find(song => song.id === e.target.value);
                  if (s) setSelectedSong(s);
                }}
                className="bg-[#2D124D] text-white text-xs px-2.5 py-1 rounded-lg border border-[#C084FC]/30 outline-none cursor-pointer"
              >
                {SONGS.map(s => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-purple-300 block">Score</span>
                <span className="text-sm font-bold text-white">{score}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-amber-300 block">Streak</span>
                <span className="text-sm font-bold text-amber-300">{combo}x</span>
              </div>
            </div>
          </div>

          {/* 4-Lane Rhythm Track */}
          <div className="relative w-full h-72 sm:h-80 bg-[#0D041A] rounded-2xl border border-[#8B5CF6]/40 overflow-hidden flex">
            {/* Lane Dividers */}
            {[0, 1, 2, 3].map(lane => (
              <div
                key={lane}
                onClick={() => hitLane(lane)}
                className="flex-1 h-full border-r border-[#8B5CF6]/20 relative hover:bg-white/5 active:bg-[#9333EA]/20 transition cursor-pointer flex flex-col justify-end items-center pb-2"
              >
                {/* Lane key label at bottom */}
                <div className="z-10 w-9 h-9 rounded-xl bg-[#260D44] border border-[#C084FC]/40 text-[#E9D5FF] font-bold text-xs flex items-center justify-center shadow-md">
                  {LANE_LABELS[lane]}
                </div>
              </div>
            ))}

            {/* Hit Target Line */}
            <div className="absolute top-[82%] left-0 right-0 h-1.5 bg-gradient-to-r from-[#9333EA] via-[#C084FC] to-[#FDE047] shadow-[0_0_12px_#C084FC] pointer-events-none" />

            {/* Falling Notes */}
            {fallingNotes.map(note => {
              if (note.hit) return null;
              const leftPercent = note.lane * 25 + 12.5;
              return (
                <div
                  key={note.id}
                  style={{
                    top: `${note.y}%`,
                    left: `${leftPercent}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  className="absolute z-20 pointer-events-none"
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C084FC] to-[#9333EA] border-2 border-white shadow-[0_0_16px_#C084FC] flex items-center justify-center text-[10px] font-bold text-white">
                    {note.noteName}
                  </div>
                </div>
              );
            })}

            {/* Accuracy Feedback Popup */}
            <AnimatePresence>
              {accuracyText && (
                <motion.div
                  key={Date.now()}
                  initial={{ opacity: 1, scale: 0.8, y: 0 }}
                  animate={{ opacity: 0, scale: 1.25, y: -20 }}
                  transition={{ duration: 0.6 }}
                  className="absolute top-[68%] left-1/2 -translate-x-1/2 font-extrabold text-base pointer-events-none z-30 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
                  style={{ color: accuracyText.color }}
                >
                  {accuracyText.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Action Button */}
          <div className="w-full mt-3">
            {!isPlaying ? (
              <button
                onClick={() => startRhythmGame()}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] via-[#A855F7] to-[#C084FC] hover:from-[#A855F7] hover:to-[#D946EF] text-white font-bold text-sm sm:text-base shadow-lg shadow-purple-900/40 cursor-pointer flex items-center justify-center gap-2 transition transform hover:scale-[1.01]"
              >
                <Play className="w-4 h-4 fill-white" />
                {isGameFinished ? 'Play Again 🎉' : 'Start Rhythm Beats!'}
              </button>
            ) : (
              <div className="w-full py-3 text-center text-xs text-[#E9D5FF] bg-[#280F4A]/80 rounded-2xl border border-[#C084FC]/30">
                Tap the lanes (or press <span className="text-white font-bold">D, F, J, K</span>) when the notes touch the glowing line! ✨
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ================= FREE PLAY PIANO MODE ================= */
        <div className="w-full max-w-xl bg-gradient-to-b from-[#1C0A36] to-[#100520] rounded-3xl p-5 border-2 border-[#8B5CF6]/40 shadow-[0_12px_40px_rgba(139,92,246,0.25)] flex flex-col items-center">
          <p className="text-xs text-[#E9D5FF]/80 mb-4 text-center">
            Tap the synth keys or use keys <span className="font-bold text-white">A, S, D, F, G, H, J, K</span> on your keyboard!
          </p>

          {/* 8-Key Neon Piano */}
          <div className="w-full flex justify-between gap-1 sm:gap-2 h-44 sm:h-52 bg-[#0C0417] p-2 sm:p-3 rounded-2xl border border-[#8B5CF6]/40 shadow-inner">
            {PIANO_KEYS.map((k) => {
              const isActive = activePianoNote === k.note;
              return (
                <button
                  key={k.note}
                  onClick={() => playPianoNote(k.freq, k.note)}
                  className={`flex-1 h-full rounded-xl transition-all cursor-pointer flex flex-col justify-between items-center py-3 relative select-none ${
                    isActive
                      ? 'bg-gradient-to-t from-[#D946EF] to-[#FAF5FF] scale-95 shadow-[0_0_20px_#C084FC]'
                      : 'bg-gradient-to-b from-[#FAF5FF] via-[#E9D5FF] to-[#C084FC] hover:brightness-105 active:scale-95 shadow-md'
                  }`}
                >
                  <span className={`text-[11px] font-bold ${isActive ? 'text-white' : 'text-purple-900'}`}>
                    {k.keyBind}
                  </span>
                  <div className="flex flex-col items-center">
                    <span className={`text-xs sm:text-sm font-extrabold ${isActive ? 'text-white' : 'text-purple-950'}`}>
                      {k.note}
                    </span>
                    <span className={`text-[9px] ${isActive ? 'text-purple-200' : 'text-purple-700'}`}>
                      {k.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Melody presets */}
          <div className="w-full flex items-center justify-center gap-3 mt-4">
            <button
              onClick={() => {
                const birthdayNotes = [261.63, 261.63, 293.66, 261.63, 349.23, 329.63];
                birthdayNotes.forEach((freq, idx) => {
                  setTimeout(() => {
                    ambientMusicSynth.playMusicalNote(freq, 0.4);
                  }, idx * 360);
                });
              }}
              className="px-3.5 py-2 rounded-xl bg-[#2D124D] hover:bg-[#3D1868] text-xs font-semibold text-[#E9D5FF] border border-[#C084FC]/30 flex items-center gap-1.5 cursor-pointer transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Demo: Birthday Chimes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
