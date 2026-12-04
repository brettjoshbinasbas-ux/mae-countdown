import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Heart,
  Smartphone,
  Tablet,
  Download,
  Share,
  Clock,
  ArrowRight,
  ShieldCheck,
  Lock,
  KeyRound,
  AlertCircle,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const WebAccessGate: React.FC = () => {
  const {
    gateVerified,
    gateInstalled,
    gateInstallTime,
    gateUserName,
    gateRemainingSeconds,
    verifyGateCredentials,
    confirmGateInstallation,
    isStandalone
  } = useApp();

  // Stage 1: Auth form states
  const [inputName, setInputName] = useState('');
  const [inputFriend, setInputFriend] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stage 2: Install states
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(true);
  const [isIOS, setIsIOS] = useState(false);

  // Confetti when holding lock completes automatically
  useEffect(() => {
    if (gateInstallTime && gateRemainingSeconds === 0) {
      confetti({
        particleCount: 80,
        spread: 100,
        origin: { y: 0.5 },
        colors: ['#C084FC', '#E9D5FF', '#FBBF24', '#FAF5FF']
      });
    }
  }, [gateInstallTime, gateRemainingSeconds]);

  // Detect iOS and listen for PWA install prompt
  useEffect(() => {
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isApple = /iphone|ipad|ipod/.test(userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isApple);

    // Pick up globally captured prompt if already fired on page load
    if (typeof window !== 'undefined' && (window as any).__deferredPwaPrompt) {
      setDeferredPrompt((window as any).__deferredPwaPrompt);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      (window as any).__deferredPwaPrompt = e;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      confirmGateInstallation();
      setDeferredPrompt(null);
      (window as any).__deferredPwaPrompt = null;
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [confirmGateInstallation]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsSubmitting(true);

    const success = verifyGateCredentials(inputName, inputFriend);

    if (success) {
      confetti({
        particleCount: 75,
        spread: 85,
        origin: { y: 0.5 },
        colors: ['#C084FC', '#E9D5FF', '#FBBF24', '#F472B6']
      });
    } else {
      setAuthError("Oops, that doesn't seem quite right! Check with your friends 💜");
    }
    setIsSubmitting(false);
  };

  const handleTriggerInstall = async () => {
    const prompt = deferredPrompt || (typeof window !== 'undefined' && (window as any).__deferredPwaPrompt);
    if (prompt) {
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') {
          confirmGateInstallation();
        }
      } catch (err) {
        console.warn('Install prompt notice:', err);
      }
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') {
        (window as any).__deferredPwaPrompt = null;
      }
    } else {
      setShowGuide(true);
    }
  };

  const formatLockTime = (totalSecs: number) => {
    const m = Math.floor(totalSecs / 60);
    const s = totalSecs % 60;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  // Stage 1: Auth
  if (!gateVerified) {
    return (
      <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-start sm:justify-center p-4 py-8 bg-gradient-to-b from-[#0D0417] via-[#1A0A2E] to-[#2E1065] text-white selection:bg-purple-500/30 overflow-y-auto">
        {/* Starry night ambient background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 35 }).map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-purple-200 animate-twinkle"
              style={{
                top: `${(i * 17) % 95}%`,
                left: `${(i * 23) % 98}%`,
                width: `${(i % 3) + 1.5}px`,
                height: `${(i % 3) + 1.5}px`,
                animationDelay: `${(i * 0.3) % 4}s`,
                opacity: 0.4 + ((i % 5) * 0.12)
              }}
            />
          ))}
          <div className="shooting-star" style={{ top: '18%', left: '25%', width: '130px', animationDelay: '1.2s' }} />
          <div className="shooting-star" style={{ top: '35%', left: '65%', width: '100px', animationDelay: '5s' }} />
        </div>

        {/* Central Auth Gateway Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative z-10 w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#150727]/90 border border-purple-400/40 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl flex flex-col items-center text-center"
        >
          {/* Lavender Lock Emblem */}
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#3B0764] to-[#1E0B36] border border-purple-400/60 flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(192,132,252,0.3)] mb-3">
            <Lock className="w-6 h-6 text-purple-300" />
          </div>

          <h1 className="font-serif-display font-bold text-xl sm:text-2xl text-[#FAF5FF] tracking-wide mb-1">
            Mae's Special Corner ♡
          </h1>
          <p className="text-xs text-purple-200/80 font-cozy max-w-xs mb-6 leading-relaxed">
            Before stepping inside, let's verify who is entering! 💜✨
          </p>

          <form onSubmit={handleAuthSubmit} className="w-full space-y-4 text-left">
            <div>
              <label className="block text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                <span>Who is this special space made for? 💜</span>
              </label>
              <input
                type="text"
                required
                autoComplete="off"
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                placeholder="Enter recipient name or nickname..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#0D0417]/80 border border-purple-400/30 text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 text-sm transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-purple-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
                <span>Who crafted this cozy corner for you? ✨</span>
              </label>
              <input
                type="text"
                required
                autoComplete="off"
                value={inputFriend}
                onChange={(e) => setInputFriend(e.target.value)}
                placeholder="Enter creator name or nickname..."
                className="w-full px-4 py-2.5 rounded-xl bg-[#0D0417]/80 border border-purple-400/30 text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 text-sm transition"
              />
            </div>

            {/* Error Message */}
            <AnimatePresence>
              {authError && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                  <span>{authError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !inputName.trim() || !inputFriend.trim()}
              className="w-full py-3 mt-2 rounded-xl bg-gradient-to-r from-purple-500 via-purple-600 to-pink-500 text-white font-bold text-sm shadow-lg hover:brightness-110 active:scale-98 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Step Inside ✨</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-5 text-[10px] text-purple-300/60 font-mono">
            Made with love for Mae 💜✨
          </p>
        </motion.div>
      </div>
    );
  }

  // Stage 2: Install Screen
  if (gateVerified && !gateInstalled && !isStandalone) {
    return (
      <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-start sm:justify-center p-4 py-8 bg-gradient-to-b from-[#0D0417] via-[#1A0A2E] to-[#2E1065] text-white selection:bg-purple-500/30 overflow-y-auto">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-purple-500/10 filter blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 w-full max-w-lg p-6 sm:p-8 rounded-3xl bg-[#150727]/90 border border-purple-400/40 shadow-2xl backdrop-blur-xl flex flex-col items-center text-center space-y-4"
        >
          {/* App Icon Preview */}
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#2E1065] to-[#7E22CE] border-2 border-purple-300 flex items-center justify-center text-4xl shadow-[0_0_25px_rgba(192,132,252,0.4)] animate-bounce">
              💜
            </div>
            <div className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-purple-400 text-purple-950 font-black text-[9px] uppercase tracking-wider">
              APP
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs uppercase font-bold tracking-widest text-purple-300 flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Identity Verified • Welcome {gateUserName || 'Mae'}! 💜</span>
            </span>
            <h2 className="font-cursive text-3xl sm:text-4xl text-[#FAF5FF]">
              One quick thing before we enter! 💜
            </h2>
            <p className="text-xs sm:text-sm text-purple-200/90 font-cozy max-w-md mx-auto leading-relaxed">
              This was built as a dedicated mobile web app just for you! Installing it gives you a full-screen view without browser bars, smooth music that never cuts off, and cozy games! 📱✨
            </p>
          </div>

          {/* Android Native Install Trigger Button */}
          <div className="w-full flex flex-col gap-2.5 pt-1">
            <button
              onClick={handleTriggerInstall}
              className="w-full py-3 rounded-2xl bg-purple-900/60 border border-purple-400/40 text-purple-100 font-semibold text-xs shadow-md hover:bg-purple-800/70 active:scale-98 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-purple-300" />
              <span>📲 Tap here to trigger Android/Tablet Install</span>
            </button>
          </div>

          {/* Device Instructions */}
          <div className="w-full text-left p-4 rounded-2xl bg-[#0D0417]/95 border border-purple-400/30 space-y-3 text-xs">
            {/* iPad / iPhone Safari Guide */}
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-purple-300 flex items-center gap-1.5">
                <Tablet className="w-3.5 h-3.5" />
                <span>iPad & iPhone (Safari):</span>
              </div>
              <ol className="list-decimal list-inside text-purple-200/90 space-y-0.5 text-[11px]">
                <li>Tap the <b>Share icon</b> (⎋) at the bottom or top of Safari</li>
                <li>Scroll down and tap <b>"Add to Home Screen"</b> (⊞)</li>
                <li>Tap <b>"Add"</b> in the top right corner</li>
              </ol>
            </div>

            {/* Android / Chrome Guide */}
            <div className="space-y-1 pt-2 border-t border-purple-400/20">
              <div className="text-[11px] font-semibold text-purple-300 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Samsung Galaxy Tab / Android (Chrome):</span>
              </div>
              <ol className="list-decimal list-inside text-purple-200/90 space-y-0.5 text-[11px]">
                <li>Tap the button above, or tap the three dots (⠇) menu</li>
                <li>Select <b>"Install app"</b> or <b>"Add to Home Screen"</b></li>
              </ol>
            </div>
          </div>

          {/* Main Proceed Button */}
          <div className="w-full pt-2">
            <button
              onClick={confirmGateInstallation}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 via-purple-600 to-pink-500 text-white font-bold text-sm shadow-xl hover:brightness-110 active:scale-98 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>✨ I've Added the App! Continue to Countdown</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="mt-2 text-[10px] text-purple-300/60">
              Tap above once you've saved the icon to your home screen!
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // Stage 3: 20-Minute Holding Lock on Webpage
  return (
    <div className="relative min-h-[100dvh] w-full flex flex-col items-center justify-start sm:justify-center p-4 py-8 bg-gradient-to-b from-[#0D0417] via-[#1A0A2E] to-[#2E1065] text-white selection:bg-purple-500/30 overflow-y-auto">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full bg-purple-500/10 filter blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-md p-6 sm:p-8 rounded-3xl bg-[#150727]/90 border-2 border-purple-400/40 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl flex flex-col items-center text-center space-y-4"
      >
        <div className="flex items-center gap-2 text-3xl">
          <span className="animate-bounce">💜</span>
          <span className="text-xl">✨</span>
          <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🌸</span>
        </div>

        <div className="space-y-2">
          <h2 className="font-cursive text-3xl sm:text-4xl text-[#FAF5FF]">
            Have you checked the app first, {gateUserName || 'Mae'}? 💜
          </h2>
          <p className="text-xs sm:text-sm text-purple-200/90 font-cozy leading-relaxed">
            Go check the installed app on your home screen first! You'll spoil all the sweet surprises if you peek at the website too early 😜
          </p>
        </div>

        {/* Live Lock Countdown Display */}
        <div className="w-full p-4 rounded-2xl bg-[#0D0417]/80 border border-purple-400/30 flex flex-col items-center justify-center gap-1 shadow-inner">
          <span className="text-[10px] uppercase font-bold text-purple-300 tracking-widest flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Website Unlocks In</span>
          </span>
          <span className="font-mono text-3xl font-black text-[#FAF5FF] tracking-wider drop-shadow-sm">
            {formatLockTime(gateRemainingSeconds)}
          </span>
          <span className="text-[10px] text-purple-300/60">
            {gateRemainingSeconds === 0 ? '✨ Welcome! Automatically opening your special corner...' : 'Take your time exploring the app on your phone or tablet!'}
          </span>
        </div>

        <div className="pt-2 text-[11px] text-purple-300/70 font-cozy">
          📱 <i>Open the "Mae 💜" icon from your device's home screen to see everything right now!</i>
        </div>
      </motion.div>
    </div>
  );
};