import React from 'react';
import { AudioProvider } from './audio/AudioContext';
import { AppProvider, useApp } from './context/AppContext';
import { TopBar } from './components/common/TopBar';
import { WelcomeSplash } from './components/common/WelcomeSplash';
import { CountdownScene } from './components/countdown/CountdownScene';
import { BirthdayReveal } from './components/reveal/BirthdayReveal';
import { BirthdayHubLayout } from './components/hub/BirthdayHubLayout';
import { DevPreviewBar } from './components/dev/DevPreviewBar';
import { SecretKeysShelf } from './components/common/SecretKeysShelf';
import { WebAccessGate } from './components/gate/WebAccessGate';
import { motion, AnimatePresence } from 'framer-motion';

const MainExperience: React.FC = () => {
  const {
    experienceState,
    hasEnteredSplash,
    theme,
    recentKeyFlash,
    clearKeyFlash,
    isWebGateActive
  } = useApp();

  // Guard against mobile viewport displacement (e.g. touch bounce / URL bar collapse)
  React.useEffect(() => {
    const handleDisplacement = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
    };
    window.addEventListener('scroll', handleDisplacement, { passive: true });
    window.addEventListener('resize', handleDisplacement);
    return () => {
      window.removeEventListener('scroll', handleDisplacement);
      window.removeEventListener('resize', handleDisplacement);
    };
  }, []);

  // If on the web and credentials / installation / 20-min lock is active:
  if (isWebGateActive) {
    return (
      <div className={`fixed inset-0 w-full h-[100dvh] flex flex-col overflow-hidden overscroll-none transition-colors ${
        theme === 'dark' ? 'bg-[#150926] text-[#FAF5FF]' : 'bg-[#FAF5FF] text-[#260A3E]'
      }`}>
        <WebAccessGate />
        {/* Developer Preview Panel accessible on gate screen via ?dev=true or ?dev==true */}
        <DevPreviewBar />
      </div>
    );
  }

  return (
    <div className={`fixed inset-0 w-full h-[100dvh] flex flex-col overflow-hidden overscroll-none transition-colors ${
      theme === 'dark' ? 'bg-[#150926] text-[#FAF5FF]' : 'bg-[#FAF5FF] text-[#260A3E]'
    }`}>
      {/* Flash notification that a certain key was achieved (never repeated for already collected keys) */}
      <AnimatePresence>
        {recentKeyFlash && (
          <motion.div
            initial={{ opacity: 0, y: -45, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="fixed top-14 left-1/2 -translate-x-1/2 z-50 max-w-md w-[92%] px-4 py-3 rounded-2xl bg-gradient-to-r from-[#200E38] via-[#351458] to-[#200E38] border-2 border-[#C084FC] text-white shadow-[0_10px_35px_rgba(192,132,252,0.35)] flex items-center justify-between gap-3 text-xs sm:text-sm font-cozy"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl animate-bounce">{recentKeyFlash.icon}</span>
              <div>
                <span className="block font-bold text-[#FDE047] text-[11px] uppercase tracking-wider">
                  {recentKeyFlash.isAllCompleted ? '✨ All 7 Keys Assembled!' : '🗝️ Secret Key Discovered!'}
                </span>
                <p className="font-semibold text-white leading-snug">
                  {recentKeyFlash.isAllCompleted
                    ? 'All 7 keys collected! The Secret Golden Letter is unsealed! 💌'
                    : `Key unlocked: ${recentKeyFlash.title}`}
                </p>
              </div>
            </div>
            <button
              onClick={clearKeyFlash}
              className="text-[#E9D5FF] hover:text-white p-1 cursor-pointer text-xs"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-Side Persistent Collectibles Key Shelf (Appears when first key is unlocked) */}
      <SecretKeysShelf />
      {/* Welcome & Autoplay Splash Screen */}
      <AnimatePresence>
        {!hasEnteredSplash && (
          <WelcomeSplash key="welcome-splash" />
        )}
      </AnimatePresence>

      {/* Top Navigation & Audio Controller (Sticky at top, non-scrollable) */}
      <div className="flex-shrink-0 sticky top-0 z-40">
        <TopBar />
      </div>

      {/* Main Experience View Switcher with Dreamy Crossfade */}
      <div className="flex-1 w-full flex flex-col relative min-h-0 overflow-hidden">
        <AnimatePresence mode="wait">
          {experienceState === 'countdown' && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(8px)' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="w-full h-full flex flex-col overflow-hidden"
            >
              <CountdownScene />
            </motion.div>
          )}

          {experienceState === 'reveal' && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(8px)' }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="w-full h-full flex flex-col overflow-hidden"
            >
              <BirthdayReveal />
            </motion.div>
          )}

          {experienceState === 'hub' && (
            <motion.div
              key="hub"
              initial={{ opacity: 0, scale: 0.98, filter: 'blur(6px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="w-full h-full flex flex-col overflow-hidden"
            >
              <BirthdayHubLayout />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Developer Preview Panel for Testing & Simulating */}
      <DevPreviewBar />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AudioProvider>
      <AppProvider>
        <MainExperience />
      </AppProvider>
    </AudioProvider>
  );
};

export default App;
