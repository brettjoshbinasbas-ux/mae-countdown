import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const COMPANION_MESSAGES = [
  "Ow! Be gentle Mae, I'm just a bouncing ball! 😂",
  "Wheeeee! That was a 100mph fastball throw! 🚀",
  "Hey! Stop tossing me around! (Okay fine, do it again 😜)",
  "Still counting down every single second for your birthday 💜",
  "Don't forget to take a break and sip your sweet drink, Mae! 🥤",
  "You're practicing your throwing skills on me, aren't you? ⚾",
  "Mae has ungodly throwing power confirmed! 💥",
  "Proud of you today, tomorrow, and every day after. ✨",
  "Wait, Mae, did you just try to 3-point dunk me? 🏀",
  "You are the most fun, creative, and wonderful person! 💜",
  "Okay okay, timeout! *huffs and puffs* 🏳️",
  "You really love throwing me across the screen, huh? 😂",
  "Happy birthday season to our favorite star, Mae! 🌟",
  "Boing! Boing! Boing! You can't defeat the bouncy orb! 🔮",
  "I'm always cheering for you, even while spinning in mid-air! 💫"
];

const DIZZY_MESSAGES = [
  "WHOA WHOA WHOA! 😵💫 Stop shaking me Mae, my brain is scrambled!",
  "Aaaaah! The room is spinning! Too dizzy! 💫😵💫",
  "Hold on! *spins uncontrollably* Mae have mercy on my virtual skull! 🌀",
  "I think I see three Maes right now... 😵‍💫✨",
  "Buddy.exe has experienced severe centrifugal acceleration! 😵",
  "Mae please! I can't feel my pixels! 🌪️💫"
];

type ShakePhase = 'idle' | 'shaking' | 'decelerating' | 'steadying';

export const DraggableJoshBall: React.FC = () => {
  const { summonJoshBall, setSummonJoshBall } = useApp();
  const [currentMessage, setCurrentMessage] = useState<string>("Hey Mae! Drag me, toss me, fling me around! 💜");
  const [tossCount, setTossCount] = useState<number>(0);
  const [isBubbleVisible, setIsBubbleVisible] = useState<boolean>(true);
  const [isSquashing, setIsSquashing] = useState<boolean>(false);
  
  // Intricate multi-phase shake recovery
  const [shakePhase, setShakePhase] = useState<ShakePhase>('idle');

  // Anti-clipping dynamic alignment for speech bubble
  const [bubbleAlign, setBubbleAlign] = useState<'center' | 'left' | 'right'>('center');
  const [bubbleVertical, setBubbleVertical] = useState<'above' | 'below'>('above');

  // Velocity tracking ref
  const lastPos = useRef({ x: 0, y: 0, time: Date.now() });
  const velocityRef = useRef({ vx: 0, vy: 0 });
  const bubbleDismissTimeoutRef = useRef<number | null>(null);

  // Rapid shake detection tracking
  const shakeHistory = useRef<{ time: number; dx: number; dy: number }[]>([]);
  const lastDragPos = useRef({ x: 0, y: 0 });
  const shakeTimeoutRef = useRef<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Clamp speech bubble so it never clips off-screen
  const updateBubbleAlignment = () => {
    if (typeof window === 'undefined' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const screenW = window.innerWidth;

    if (rect.left < 140) {
      setBubbleAlign('left');
    } else if (rect.right > screenW - 140) {
      setBubbleAlign('right');
    } else {
      setBubbleAlign('center');
    }

    if (rect.top < 110) {
      setBubbleVertical('below');
    } else {
      setBubbleVertical('above');
    }
  };

  const showTemporaryMessage = (msg: string, duration = 4000) => {
    setCurrentMessage(msg);
    setIsBubbleVisible(true);
    updateBubbleAlignment();

    if (bubbleDismissTimeoutRef.current) {
      clearTimeout(bubbleDismissTimeoutRef.current);
    }
    bubbleDismissTimeoutRef.current = window.setTimeout(() => {
      setIsBubbleVisible(false);
    }, duration);
  };

  const handleDrag = (_: unknown, info: { point: { x: number; y: number }; delta: { x: number; y: number } }) => {
    updateBubbleAlignment();
    const now = Date.now();
    const dt = Math.max(1, now - lastPos.current.time);
    velocityRef.current = {
      vx: (info.point.x - lastPos.current.x) / dt,
      vy: (info.point.y - lastPos.current.y) / dt
    };
    lastPos.current = { x: info.point.x, y: info.point.y, time: now };

    const dragDx = info.point.x - lastDragPos.current.x;
    const dragDy = info.point.y - lastDragPos.current.y;
    lastDragPos.current = { x: info.point.x, y: info.point.y };

    shakeHistory.current.push({ time: now, dx: dragDx, dy: dragDy });
    shakeHistory.current = shakeHistory.current.filter(item => now - item.time < 600);

    let reversals = 0;
    for (let i = 1; i < shakeHistory.current.length; i++) {
      const prev = shakeHistory.current[i - 1];
      const curr = shakeHistory.current[i];
      if ((prev.dx > 12 && curr.dx < -12) || (prev.dx < -12 && curr.dx > 12)) reversals++;
      if ((prev.dy > 12 && curr.dy < -12) || (prev.dy < -12 && curr.dy > 12)) reversals++;
    }

    if (reversals >= 5 && shakePhase !== 'shaking') {
      setShakePhase('shaking');
      const dizzyMsg = DIZZY_MESSAGES[Math.floor(Math.random() * DIZZY_MESSAGES.length)];
      showTemporaryMessage(dizzyMsg, 5000);

      if (shakeTimeoutRef.current) clearTimeout(shakeTimeoutRef.current);
      shakeTimeoutRef.current = window.setTimeout(() => {
        setShakePhase('decelerating');
        setTimeout(() => setShakePhase('steadying'), 1000);
        setTimeout(() => setShakePhase('idle'), 2200);
      }, 1600);
    }
  };

  const handleDragStart = (_: unknown, info: { point: { x: number; y: number } }) => {
    lastPos.current = { x: info.point.x, y: info.point.y, time: Date.now() };
    lastDragPos.current = { x: info.point.x, y: info.point.y };
    shakeHistory.current = [];
    setIsSquashing(false);
  };

  const handleDragEnd = () => {
    setTossCount(prev => prev + 1);
    setIsSquashing(true);
    setTimeout(() => setIsSquashing(false), 300);

    if (shakePhase === 'idle') {
      const speed = Math.sqrt(
        velocityRef.current.vx * velocityRef.current.vx +
        velocityRef.current.vy * velocityRef.current.vy
      );

      if (speed > 1.4) {
        showTemporaryMessage("🚀 ZOOM! Into the stratosphere! Watch out for low-flying stars! ✨");
      } else {
        const randomMsg = COMPANION_MESSAGES[Math.floor(Math.random() * COMPANION_MESSAGES.length)];
        showTemporaryMessage(randomMsg, 4000);
      }
    }
  };

  const handleBallClick = () => {
    setIsSquashing(true);
    setTimeout(() => setIsSquashing(false), 200);
    const pokeMsg = COMPANION_MESSAGES[Math.floor(Math.random() * COMPANION_MESSAGES.length)];
    showTemporaryMessage(pokeMsg, 3500);
  };

  if (!summonJoshBall) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-40 overflow-hidden font-cozy">
      <motion.div
        ref={containerRef}
        drag
        dragConstraints={{ left: -150, right: 150, top: -150, bottom: 150 }}
        dragElastic={0.4}
        dragTransition={{ bounceStiffness: 300, bounceDamping: 15 }}
        onDrag={handleDrag}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        style={{ x, y }}
        className="absolute bottom-16 right-8 sm:bottom-24 sm:right-16 pointer-events-auto cursor-grab active:cursor-grabbing flex flex-col items-center"
      >
        {/* Dynamic Speech Bubble */}
        <AnimatePresence>
          {isBubbleVisible && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: bubbleVertical === 'above' ? 8 : -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className={`absolute z-50 max-w-[210px] w-max px-3 py-2 rounded-2xl bg-[#1C0A36]/95 border-2 border-[#C084FC]/70 text-white text-xs shadow-xl backdrop-blur-md ${
                bubbleVertical === 'above' ? 'bottom-full mb-3' : 'top-full mt-3'
              } ${
                bubbleAlign === 'left' ? 'left-0' : bubbleAlign === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <span className="leading-snug text-[#FAF5FF] font-medium">{currentMessage}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsBubbleVisible(false);
                  }}
                  className="text-purple-300 hover:text-white p-0.5 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bouncy Purple Companion Orb */}
        <motion.div
          onClick={handleBallClick}
          animate={
            shakePhase === 'shaking'
              ? { rotate: [0, 360, 720, 1080], scale: [1, 1.25, 0.9, 1.1] }
              : isSquashing
              ? { scaleX: 1.3, scaleY: 0.7 }
              : { y: [0, -6, 0] }
          }
          transition={{
            duration: shakePhase === 'shaking' ? 0.6 : isSquashing ? 0.2 : 2.5,
            repeat: shakePhase === 'shaking' || isSquashing ? 0 : Infinity,
            ease: 'easeInOut'
          }}
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#7E22CE] via-[#A855F7] to-[#E9D5FF] border-2 border-[#FAF5FF] shadow-[0_8px_25px_rgba(168,85,247,0.5)] flex flex-col items-center justify-center relative select-none hover:scale-105 transition-transform"
        >
          {/* Cute Anime Face on the Orb */}
          <div className="flex gap-3 mb-1">
            <div className="w-2 h-2 rounded-full bg-purple-950 flex items-center justify-center">
              <div className="w-0.5 h-0.5 rounded-full bg-white self-start" />
            </div>
            <div className="w-2 h-2 rounded-full bg-purple-950 flex items-center justify-center">
              <div className="w-0.5 h-0.5 rounded-full bg-white self-start" />
            </div>
          </div>
          {/* Smile / Expression */}
          <div className="text-[10px] font-bold text-purple-950 leading-none">
            {shakePhase === 'shaking' ? 'x_x' : 'w'}
          </div>
          {/* Subtle Blushes */}
          <div className="flex gap-4 -mt-1">
            <div className="w-2 h-1 rounded-full bg-pink-400/80" />
            <div className="w-2 h-1 rounded-full bg-pink-400/80" />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
