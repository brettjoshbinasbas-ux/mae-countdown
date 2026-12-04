import React, { useState } from 'react';
import { profileCards } from '../../../content/profile';
import type { ProfileCardItem } from '../../../types';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coffee,
  Cake,
  Mic,
  Gamepad2,
  Palette,
  Crown,
  Sparkles,
  X,
  Heart,
  ChevronRight
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AboutYouView: React.FC = () => {
  const { theme } = useApp();
  const [selectedCard, setSelectedCard] = useState<ProfileCardItem | null>(null);

  const getCardIcon = (iconName: string) => {
    switch (iconName) {
      case 'Coffee':
        return <Coffee className="w-6 h-6 text-amber-500" />;
      case 'Cake':
        return <Cake className="w-6 h-6 text-pink-500" />;
      case 'Mic':
        return <Mic className="w-6 h-6 text-purple-500" />;
      case 'Gamepad2':
        return <Gamepad2 className="w-6 h-6 text-purple-600" />;
      case 'Palette':
        return <Palette className="w-6 h-6 text-pink-400" />;
      case 'Crown':
        return <Crown className="w-6 h-6 text-amber-400" />;
      default:
        return <Sparkles className="w-6 h-6 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Heading Section */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Mae's Little World 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>
        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          About You ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          A little collection of the traits, quirks, and gems that make Mae uniquely wonderful.
        </p>
      </div>

      {/* 2. Interactive Profile Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-4">
        {profileCards.map((card) => (
          <motion.div
            key={card.id}
            whileHover={{ y: -5, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedCard(card)}
            className={`p-5 rounded-2xl border transition cursor-pointer flex flex-col justify-between group relative overflow-hidden ${
              theme === 'dark'
                ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white shadow-sm hover:border-purple-400/70'
                : 'bg-white/85 border-purple-200 text-purple-950 shadow-sm hover:shadow-md hover:border-purple-300'
            }`}
          >
            {/* Soft accent bar on hover */}
            <div
              className="absolute top-0 inset-x-0 h-1 transition-opacity opacity-0 group-hover:opacity-100"
              style={{ backgroundColor: card.tagColor || '#C084FC' }}
            />

            <div>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform ${
                  theme === 'dark'
                    ? 'bg-purple-900/50 border-purple-400/40'
                    : 'bg-purple-50 border-purple-200'
                }`}>
                  {getCardIcon(card.icon)}
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                  theme === 'dark'
                    ? 'bg-purple-500/20 text-purple-200'
                    : 'bg-purple-100 text-purple-800'
                }`}>
                  Tap to explore
                </span>
              </div>

              <h3 className={`font-serif-display font-bold text-base mb-1.5 ${
                theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
              }`}>
                {card.title}
              </h3>
              <p className={`text-xs font-cozy leading-relaxed ${
                theme === 'dark' ? 'text-purple-200/70' : 'text-purple-900/70'
              }`}>
                {card.shortDesc}
              </p>
            </div>

            <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
              theme === 'dark'
                ? 'border-purple-400/20 text-purple-300'
                : 'border-purple-100 text-purple-700'
            }`}>
              <span>Learn More</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* 3. Detail Information Panel Modal */}
      <AnimatePresence>
        {selectedCard && (
          <div
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl bg-[#FFFDF9] rounded-3xl border-2 border-purple-300 shadow-2xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto paper-texture text-purple-950"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedCard(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-purple-100 hover:bg-purple-600 hover:text-white transition text-purple-700 cursor-pointer shadow-xs"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Panel Header */}
              <div className="flex items-center gap-4 border-b border-purple-200 pb-4 mb-5">
                <div className="w-14 h-14 rounded-2xl bg-purple-50 border border-purple-200 flex items-center justify-center shadow-md">
                  {getCardIcon(selectedCard.icon)}
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 font-mono">
                    Mae's Profile Spotlight
                  </span>
                  <h2 className="font-serif-display text-2xl font-bold text-purple-950">
                    {selectedCard.title}
                  </h2>
                </div>
              </div>

              {/* Attributes / Details Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5">
                {selectedCard.details.map((d) => (
                  <div
                    key={d.label}
                    className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200 shadow-xs"
                  >
                    <span className="block text-[9px] uppercase tracking-wider font-bold text-purple-600">
                      {d.label}
                    </span>
                    <span className="block text-xs font-semibold text-purple-950 mt-0.5">
                      {d.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Multi-line Description / Notes */}
              <div className="space-y-3 text-sm text-purple-950/80 font-cozy leading-relaxed mb-6">
                {selectedCard.fullDesc.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      para.startsWith('[Creator Note')
                        ? 'p-2.5 rounded-lg bg-purple-100 border border-purple-300 text-xs font-mono text-purple-900'
                        : ''
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-purple-200 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs text-purple-700 font-handwriting text-base">
                  <Heart className="w-4 h-4 fill-current text-pink-400" />
                  <span>The little things that make Mae irreplaceable 💜</span>
                </div>
                <button
                  onClick={() => setSelectedCard(null)}
                  className="px-5 py-2 rounded-full bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700 transition shadow cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};