import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';

interface BubbleItem {
  id: number;
  x: number; // percentage from left (8 to 88)
  size: number; // px diameter
  duration: number; // float duration in seconds
  spawnTime: number;
}

// Web Audio API Synthesizer pop sound
const playPoofSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + 0.04);
    osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Ignore restricted audio
  }
};

export const FloatingPoofBubbles: React.FC = () => {
  const [bubbles, setBubbles] = useState<BubbleItem[]>([]);

  // Helper to create a single bubble
  const createBubble = useCallback((id: number): BubbleItem => {
    return {
      id,
      x: Math.floor(Math.random() * 80) + 10, // 10% to 90%
      size: Math.floor(Math.random() * 16) + 40, // 40px to 56px
      duration: Math.floor(Math.random() * 8) + 14, // 14s to 22s steady float
      spawnTime: Date.now()
    };
  }, []);

  // Initialize pool of 5 floating bubbles
  useEffect(() => {
    let nextId = 1;
    const initial: BubbleItem[] = [];

    for (let i = 0; i < 5; i++) {
      initial.push(createBubble(nextId++));
    }
    setBubbles(initial);

    // Periodically refresh bubbles that float off screen
    const interval = setInterval(() => {
      setBubbles((prev) => {
        const now = Date.now();
        const alive = prev.filter((b) => now - b.spawnTime < 24000);

        while (alive.length < 5) {
          alive.push(createBubble(nextId++));
        }
        return alive;
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [createBubble]);

  // Handle bubble pop / poof
  const handlePop = (bubble: BubbleItem, e: React.MouseEvent) => {
    playPoofSound();

    const clientX = e.clientX || window.innerWidth / 2;
    const clientY = e.clientY || window.innerHeight / 2;

    // Remove the popped bubble from state immediately
    setBubbles((prev) => prev.filter((b) => b.id !== bubble.id));

    // Playful micro-confetti burst at click coordinates
    confetti({
      particleCount: 16,
      spread: 50,
      origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
      colors: ['#C084FC', '#E9D5FF', '#F472B6', '#FAF5FF'],
      ticks: 35,
      gravity: 0.8,
      scalar: 0.7
    });

    // Spawn a replacement bubble after a short delay
    setTimeout(() => {
      setBubbles((prev) => {
        if (prev.length >= 5) return prev;
        return [...prev, createBubble(Date.now())];
      });
    }, 1500);
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-30 overflow-hidden select-none">
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          initial={{
            y: '105vh',
            x: `${bubble.x}vw`,
            opacity: 0,
            scale: 0.8
          }}
          animate={{
            y: '-15vh',
            opacity: [0, 0.85, 0.9, 0],
            scale: [0.8, 1, 1, 0.85]
          }}
          transition={{
            duration: bubble.duration,
            ease: 'linear'
          }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={(e) => handlePop(bubble, e)}
          className="absolute pointer-events-auto cursor-pointer p-1.5 flex items-center justify-center"
          style={{
            width: bubble.size,
            height: bubble.size
          }}
          title="Click to pop! 🫧"
        >
          {/* Iridescent Lavender Soap Bubble Body */}
          <div
            className="w-full h-full rounded-full relative overflow-hidden backdrop-blur-[1px] shadow-[0_0_15px_rgba(192,132,252,0.45)]"
            style={{
              background: 'radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.85) 0%, rgba(216, 180, 254, 0.45) 45%, rgba(244, 114, 182, 0.25) 75%, rgba(192, 132, 252, 0.3) 100%)',
              border: '1.5px solid rgba(255, 255, 255, 0.8)',
              boxShadow: 'inset -2px -2px 6px rgba(0, 0, 0, 0.1), inset 2px 2px 7px rgba(255, 255, 255, 0.9)'
            }}
          >
            {/* Specular Light Crescent Reflections */}
            <div className="absolute top-1.5 left-2 w-2.5 h-2.5 rounded-full bg-white/90 blur-[0.5px]" />
            <div className="absolute bottom-1.5 right-2 w-1.5 h-1.5 rounded-full bg-white/45 blur-[0.5px]" />

            {/* Sparkle glyph in center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] text-white/55 select-none">✧</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
};