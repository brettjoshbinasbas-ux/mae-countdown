import React, { useEffect, useState } from 'react';
import { Download, X, Share, Sparkles, Smartphone, Tablet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(false);
  const [showIOSGuide, setShowIOSGuide] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // Detect iOS / iPadOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isAppleDevice = /iphone|ipad|ipod/.test(userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // iPadOS

    setIsIOS(isAppleDevice);

    if (typeof window !== 'undefined' && (window as any).__deferredPwaPrompt) {
      setDeferredPrompt((window as any).__deferredPwaPrompt);
    }

    // Listen for BeforeInstallPromptEvent (Chrome, Android, Tablet, Edge)
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      (window as any).__deferredPwaPrompt = e;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') {
        (window as any).__deferredPwaPrompt = null;
      }
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    const prompt = deferredPrompt || (typeof window !== 'undefined' && (window as any).__deferredPwaPrompt);
    if (prompt) {
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
        }
      } catch (err) {
        console.warn('Install prompt error:', err);
      }
      setDeferredPrompt(null);
      if (typeof window !== 'undefined') {
        (window as any).__deferredPwaPrompt = null;
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowIOSGuide(true);
    }
  };

  if (isInstalled) return null;

  return (
    <>
      {/* Install Button in TopBar or Header */}
      <button
        onClick={handleInstallClick}
        className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/30 border border-purple-400/50 text-purple-200 text-xs font-medium hover:brightness-110 active:scale-95 transition shadow-sm cursor-pointer"
        title="Install as Tablet / Phone App"
      >
        <Download className="w-3.5 h-3.5 text-purple-300" />
        <span className="hidden xs:inline">Install App</span>
        <span className="xs:hidden">App</span>
      </button>

      {/* iOS / iPad / Mobile Installation Guide Modal */}
      <AnimatePresence>
        {showIOSGuide && (
          <div
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl bg-[#150727] border border-purple-400/30 shadow-2xl p-6 text-white text-center space-y-4"
            >
              <button
                onClick={() => setShowIOSGuide(false)}
                className="absolute top-4 right-4 p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-[#3B0764] to-[#7E22CE] border border-purple-300/40 flex items-center justify-center text-3xl shadow-lg">
                💜
              </div>

              <div>
                <h3 className="font-bold text-base text-[#FAF5FF]">
                  Install Dedicated Standalone App
                </h3>
                <p className="text-xs text-purple-200/80 mt-1 font-cozy">
                  Runs full-screen with offline caching, smooth games, and zero browser cutoffs!
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-purple-950/50 border border-purple-400/30 text-left text-xs space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-purple-300 text-purple-950 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                    1
                  </span>
                  <span className="text-purple-100">
                    Tap <b>Share</b> <Share className="w-3.5 h-3.5 inline mx-0.5 text-purple-300" /> in Safari or browser menu <b>(⋮)</b>.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-purple-300 text-purple-950 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                    2
                  </span>
                  <span className="text-purple-100">
                    Select <b>"Add to Home Screen"</b> or <b>"Install app"</b>.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-purple-300 text-purple-950 flex items-center justify-center font-bold text-[11px] flex-shrink-0">
                    3
                  </span>
                  <span className="text-purple-100">
                    Close the browser and launch directly from the <b>Mae 💜</b> app icon!
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-purple-700 text-white text-xs font-semibold hover:brightness-110 transition shadow-md"
              >
                Got it! 💜
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};