import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Key, Lock, Sparkles, ChevronLeft, ChevronRight, X, Heart } from 'lucide-react';
import { useApp, SECRET_KEYS_METADATA, type SecretKeyId } from '../../context/AppContext';

export const SecretKeysShelf: React.FC = () => {
  const {
    secretKeys,
    hasDiscoveredAnyKey,
    unlockedKeyCount,
    isAllSecretsUnlocked,
    setActiveTab,
    setExperienceState
  } = useApp();

  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [activeClueKey, setActiveClueKey] = useState<SecretKeyId | null>(null);

  if (!hasDiscoveredAnyKey) return null;

  const keyList: SecretKeyId[] = [
    'puzzle_5x5',
    'femboy_clash',
    'musical_master',
    'stars_cosmic',
    'music',
    'sidepanel',
    'special_message'
  ];

  const handleOpenSecretLetter = () => {
    setExperienceState('hub');
    setActiveTab('letters');
  };

  return (
    <>
      {/* Floating Collectibles Key Rack on Right Side */}
      <div className="fixed right-2 sm:right-3 top-1/2 -translate-y-1/2 z-40 flex items-center select-none font-cozy">
        
        {/* Toggle Collapse Button for Mobile / Clean View */}
        <button
          onClick={() => setIsExpanded(prev => !prev)}
          className="p-1 sm:p-1.5 rounded-l-xl bg-[#130728]/90 border-l border-y border-[#8B5CF6]/40 text-[#C084FC] hover:text-white transition shadow-lg cursor-pointer backdrop-blur-md"
          title={isExpanded ? "Collapse Key Shelf" : "Expand Key Shelf"}
        >
          {isExpanded ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, x: 20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className="p-2 sm:p-2.5 rounded-2xl bg-[#100520]/95 border-2 border-[#8B5CF6]/60 shadow-[0_10px_35px_rgba(139,92,246,0.35)] backdrop-blur-md flex flex-col items-center gap-2 max-w-[56px] sm:max-w-[62px]"
            >
              {/* Header Badge */}
              <div
                onClick={() => {
                  if (isAllSecretsUnlocked) handleOpenSecretLetter();
                }}
                className={`flex flex-col items-center text-center cursor-pointer ${
                  isAllSecretsUnlocked ? 'animate-bounce' : ''
                }`}
                title={isAllSecretsUnlocked ? "Click to open the Secret Letter!" : "Secret Keys Collected"}
              >
                <div className="w-7 h-7 rounded-xl bg-[#8B5CF6]/25 border border-[#C084FC] flex items-center justify-center text-xs shadow-xs">
                  {isAllSecretsUnlocked ? '💌' : '🗝️'}
                </div>
                <span className="text-[10px] font-mono font-bold text-[#FDE047] mt-0.5">
                  {unlockedKeyCount}/7
                </span>
              </div>

              {/* Divider */}
              <div className="w-full h-px bg-gradient-to-r from-transparent via-[#C084FC]/40 to-transparent" />

              {/* 7 Secret Keys Slot */}
              <div className="flex flex-col gap-1.5">
                {keyList.map((keyId) => {
                  const meta = SECRET_KEYS_METADATA[keyId];
                  const isUnlocked = secretKeys[keyId];

                  return (
                    <motion.button
                      key={keyId}
                      whileHover={{ scale: isUnlocked ? 1.15 : 1.05 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setActiveClueKey(keyId)}
                      className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-lg transition-all cursor-pointer ${
                        isUnlocked
                          ? 'bg-gradient-to-tr from-[#9333EA]/40 to-[#C084FC]/30 border-2 border-[#C084FC] text-white shadow-[0_0_15px_rgba(192,132,252,0.6)]'
                          : 'bg-[#090312] border border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] opacity-40 hover:opacity-75'
                      }`}
                      title={
                        isUnlocked
                          ? `Unlocked: ${meta.title}`
                          : `Secret Key (Locked) — Tap for Mystery Clue`
                      }
                    >
                      {isUnlocked ? (
                        <span>{meta.icon}</span>
                      ) : (
                        <Key className="w-4 h-4 text-purple-400/60 -rotate-45" />
                      )}

                      {/* Small Status Pip */}
                      {isUnlocked && (
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white text-white flex items-center justify-center text-[8px] font-bold shadow">
                          ✓
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* All Unlocked Quick Button */}
              {isAllSecretsUnlocked && (
                <button
                  onClick={handleOpenSecretLetter}
                  className="mt-1 w-full py-1 rounded-lg bg-gradient-to-r from-[#FDE047] to-pink-400 text-purple-950 font-black text-[9px] shadow hover:scale-105 transition cursor-pointer"
                  title="Read Secret Letter"
                >
                  READ 💌
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Clue / Achievement Info Modal on Key Tap */}
      <AnimatePresence>
        {activeClueKey && (() => {
          const meta = SECRET_KEYS_METADATA[activeClueKey];
          const isUnlocked = secretKeys[activeClueKey];

          return (
            <div
              onClick={() => setActiveClueKey(null)}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs font-cozy"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="max-w-sm w-full p-5 rounded-3xl bg-[#16072A] border-2 border-[#C084FC] shadow-2xl text-white space-y-3 relative"
              >
                <button
                  onClick={() => setActiveClueKey(null)}
                  className="absolute top-3 right-3 p-1 rounded-full text-purple-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-md ${
                      isUnlocked
                        ? 'bg-gradient-to-tr from-[#9333EA] to-[#C084FC] text-white border-2 border-white'
                        : 'bg-[#090312] border border-white/10 text-zinc-600 grayscale'
                    }`}
                  >
                    {isUnlocked ? meta.icon : '🔒'}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-sm text-[#FAF5FF]">
                        {isUnlocked ? meta.title : 'Secret Mystery Key'}
                      </h4>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          isUnlocked
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-purple-950 text-purple-300 border border-purple-800'
                        }`}
                      >
                        {isUnlocked ? 'Unlocked ✓' : 'Secret Clue 🔒'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#E9D5FF]/70">
                      {isUnlocked ? meta.subtitle : 'Achievement Hidden'}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                  <p className="text-xs text-[#FAF5FF] leading-relaxed">
                    {isUnlocked ? (
                      <span className="text-emerald-300 font-semibold">
                        ✨ You've collected this key! One step closer to the secret letter.
                      </span>
                    ) : (
                      <span>
                        <strong className="text-[#FDE047]">Mystery Hint:</strong> {meta.clue}
                      </span>
                    )}
                  </p>
                </div>

                {isAllSecretsUnlocked && (
                  <button
                    onClick={() => {
                      setActiveClueKey(null);
                      handleOpenSecretLetter();
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white font-bold text-xs shadow hover:brightness-110 transition cursor-pointer"
                  >
                    Open Secret Letter 💌
                  </button>
                )}
              </motion.div>
            </div>
          );
        })()}
      </AnimatePresence>
    </>
  );
};
