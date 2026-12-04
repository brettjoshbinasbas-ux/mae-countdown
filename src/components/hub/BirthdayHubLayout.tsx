import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../audio/AudioContext';
import type { PageTab } from '../../types';
import {
  Home,
  Mail,
  Image,
  User,
  Gift,
  Music2,
  Gamepad2,
  HeartHandshake,
  Menu,
  X,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Sparkles,
  Crown,
  MoreHorizontal
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Page Views
import { HomeView } from './views/HomeView';
import { LettersView } from './views/LettersView';
import { GalleryView } from './views/GalleryView';
import { AboutYouView } from './views/AboutYouView';
import { SurprisesView } from './views/SurprisesView';
import { PlaylistView } from './views/PlaylistView';
import { GamesCornerView } from './views/GamesCornerView';
import { SpecialMessageView } from './views/SpecialMessageView';
import { FloatingPoofBubbles } from '../common/FloatingPoofBubbles';
import { PageFloaties } from '../common/PageFloaties';

export const BirthdayHubLayout: React.FC = () => {
  const { activeTab, setActiveTab, theme, isAllSecretsUnlocked } = useApp();
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    nextTrack,
    prevTrack
  } = useAudio();

  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  const navItems: { id: PageTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-4 h-4" /> },
    { id: 'letters', label: 'Letters', icon: <Mail className="w-4 h-4 text-pink-400" />, badge: isAllSecretsUnlocked ? '⭐' : '6' },
    { id: 'games', label: 'Games 🐾', icon: <Gamepad2 className="w-4 h-4 text-amber-400" />, badge: '4' },
    { id: 'gallery', label: 'Memories', icon: <Image className="w-4 h-4 text-purple-400" /> },
    { id: 'about', label: 'About You', icon: <User className="w-4 h-4 text-emerald-400" /> },
    { id: 'surprises', label: 'Surprises', icon: <Gift className="w-4 h-4 text-fuchsia-400" /> },
    { id: 'playlist', label: 'Playlist', icon: <Music2 className="w-4 h-4 text-violet-400" /> },
    { id: 'special', label: 'Special Letter', icon: <HeartHandshake className="w-4 h-4 text-rose-400" />, badge: 'Final' }
  ];

  const handleNavClick = (tabId: PageTab) => {
    setActiveTab(tabId);
    setMoreMenuOpen(false);
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'home':
        return <HomeView />;
      case 'letters':
        return <LettersView />;
      case 'memories':
      case 'gallery':
        return <GalleryView />;
      case 'about':
        return <AboutYouView />;
      case 'surprises':
        return <SurprisesView />;
      case 'playlist':
        return <PlaylistView />;
      case 'games':
        return <GamesCornerView />;
      case 'special':
        return <SpecialMessageView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className={`flex-1 w-full flex flex-col h-[calc(100dvh-57px)] overflow-hidden transition-colors font-cozy relative ${
      theme === 'dark' ? 'bg-[#130728] text-white' : 'bg-[#FAF5FF] text-[#260A3E]'
    }`}>
      
      {/* 1. Desktop & Tablet Floating Island Dock Navigation (Top Center) */}
      <nav className="hidden md:flex justify-center pt-3 pb-1 z-30 px-4 flex-shrink-0">
        <div className={`p-1.5 rounded-full border shadow-lg backdrop-blur-2xl flex items-center gap-1 max-w-full overflow-x-auto ${
          theme === 'dark'
            ? 'bg-[#1F0A38]/90 border-[#8B5CF6]/40 shadow-purple-950/40'
            : 'bg-white/90 border-[#D8B4FE] shadow-purple-300/25'
        }`}>
          {navItems.map((item) => {
            const isActive = activeTab === item.id || (activeTab === 'memories' && item.id === 'gallery');
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer select-none whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-md shadow-purple-600/30 scale-105'
                    : theme === 'dark'
                    ? 'text-[#E9D5FF]/80 hover:text-white hover:bg-white/10'
                    : 'text-[#6B21A8]/80 hover:text-[#3B0764] hover:bg-[#F3E8FF]'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive
                      ? 'bg-white text-purple-900'
                      : 'bg-[#9333EA]/20 text-[#9333EA] dark:text-[#E9D5FF]'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* 2. Main Content Canvas */}
      <main className="flex-1 w-full overflow-y-auto px-4 sm:px-8 md:px-12 pt-2 pb-24 md:pb-8 relative overscroll-none">
        <FloatingPoofBubbles />
        <PageFloaties />
        <div className="max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 3. Mobile Floating Bottom Navigation Dock */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-40">
        <div className={`p-1.5 rounded-3xl border shadow-2xl backdrop-blur-2xl flex items-center justify-around gap-1 ${
          theme === 'dark'
            ? 'bg-[#1C0A36]/95 border-[#8B5CF6]/50 shadow-purple-950/60'
            : 'bg-white/95 border-[#D8B4FE] shadow-purple-400/30'
        }`}>
          {/* Main 4 Quick Tabs */}
          {[
            navItems[0], // Home
            navItems[1], // Letters
            navItems[2], // Games
            navItems[3]  // Memories
          ].map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex-1 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
                    : 'text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label.split(' ')[0]}</span>
              </button>
            );
          })}

          {/* More Popover Button */}
          <button
            onClick={() => setMoreMenuOpen(!moreMenuOpen)}
            className={`flex-1 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-all cursor-pointer ${
              moreMenuOpen
                ? 'bg-purple-200 dark:bg-purple-900 text-purple-900 dark:text-white'
                : 'text-purple-700 dark:text-purple-300'
            }`}
          >
            <MoreHorizontal className="w-4 h-4" />
            <span>More</span>
          </button>
        </div>

        {/* Mobile "More" Drawer Popover */}
        <AnimatePresence>
          {moreMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15, scale: 0.95 }}
              className={`absolute bottom-full mb-2 inset-x-0 p-3 rounded-3xl border shadow-2xl backdrop-blur-2xl grid grid-cols-2 gap-2 ${
                theme === 'dark'
                  ? 'bg-[#1C0A36]/95 border-[#8B5CF6]/50 shadow-purple-950/60'
                  : 'bg-white/95 border-[#D8B4FE] shadow-purple-400/30'
              }`}
            >
              {[
                navItems[4], // About You
                navItems[5], // Surprises
                navItems[6], // Playlist
                navItems[7]  // Special
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`p-2.5 rounded-2xl flex items-center gap-2 text-xs font-bold transition cursor-pointer ${
                    activeTab === item.id
                      ? 'bg-gradient-to-r from-[#9333EA] to-[#C084FC] text-white shadow-sm'
                      : 'text-purple-900 dark:text-purple-200 bg-purple-50 dark:bg-purple-950/50 hover:bg-purple-100'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
