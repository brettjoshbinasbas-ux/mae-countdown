import React, { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Music,
  Sparkles,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Sun,
  Moon
} from 'lucide-react';
import { useAudio } from '../../audio/AudioContext';
import { useApp } from '../../context/AppContext';
import { birthdayConfig } from '../../content/birthdayConfig';
import { PWAInstallPrompt } from './PWAInstallPrompt';

export const TopBar: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isMuted,
    isShuffle,
    volume,
    progress,
    duration,
    autoplayBlocked,
    togglePlay,
    toggleMute,
    toggleShuffle,
    nextTrack,
    prevTrack,
    setVolume,
    seek,
    enableAudio
  } = useAudio();

  const { isDevMode, toggleDevMode, setActiveTab, setExperienceState, theme, toggleTheme } = useApp();

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleReturnHome = () => {
    setActiveTab('home');
    setExperienceState('hub');
  };

  return (
    <header className={`relative z-40 w-full max-w-full px-3 sm:px-6 md:px-8 py-2.5 flex items-center justify-between text-sm backdrop-blur-xl border-b overflow-x-clip transition-colors font-cozy ${
      theme === 'light'
        ? 'bg-[#FAF5FF]/90 text-[#260A3E] border-[#E9D5FF] shadow-xs'
        : 'bg-[#150926]/90 text-[#FAF5FF] border-[#8B5CF6]/20'
    }`}>
      {/* Left: Brand Badge & Return Home */}
      <button
        onClick={handleReturnHome}
        className="flex items-center gap-2 group cursor-pointer text-left focus:outline-none flex-shrink-0 min-w-0"
        title="Return to Mae's Birthday Hub"
      >
        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-2xl overflow-hidden border-2 border-[#C084FC]/60 group-hover:border-[#9333EA] transition-all shadow-md flex-shrink-0 bg-gradient-to-tr from-[#9333EA] to-[#C084FC] p-0.5 relative">
          <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center text-sm">
            💜
          </div>
        </div>
        <div className="flex items-center gap-1.5 font-medium tracking-wide min-w-0">
          <span className={`font-bold text-xs sm:text-sm truncate transition-colors ${
            theme === 'light' ? 'text-[#3B0764] group-hover:text-[#9333EA]' : 'text-white group-hover:text-[#C084FC]'
          }`}>
            {birthdayConfig.username}
          </span>
          <span className="text-purple-400/50 hidden xs:inline">•</span>
          <span className={`text-xs sm:text-sm font-semibold hidden xs:inline ${
            theme === 'light' ? 'text-[#7C3AED]' : 'text-[#E9D5FF]'
          }`}>
            {birthdayConfig.recipientName}
          </span>
        </div>
      </button>

      {/* Right: Audio Player, PWA Install & Theme Switch */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-shrink-1 justify-end">
        {/* Light & Dark Theme Toggle */}
        <button
          onClick={toggleTheme}
          className={`p-1.5 rounded-xl border transition-all cursor-pointer shadow-xs flex-shrink-0 ${
            theme === 'dark'
              ? 'bg-[#2A104E] hover:bg-[#3D1868] border-[#8B5CF6]/40 text-[#FDE047]'
              : 'bg-[#F3E8FF] hover:bg-[#E9D5FF] border-[#D8B4FE] text-[#7C3AED]'
          }`}
          title={theme === 'dark' ? 'Switch to Light Lavender Mode ☀️' : 'Switch to Amethyst Night Mode 🌙'}
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5" />
          ) : (
            <Moon className="w-3.5 h-3.5" />
          )}
        </button>

        {/* PWA Install Button */}
        <PWAInstallPrompt />

        {/* Autoplay blocked prompt */}
        {autoplayBlocked && (
          <button
            onClick={enableAudio}
            className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-white bg-gradient-to-r from-[#9333EA] to-[#C084FC] rounded-full shadow-md animate-pulse hover:brightness-110 transition cursor-pointer flex-shrink-0"
            title="Click to enable music"
          >
            <Play className="w-3 h-3 fill-current" />
            <span className="hidden xs:inline">Enable Music</span>
          </button>
        )}

        {/* Music Player Container with Song Info & Controls */}
        <div className="flex flex-col items-end gap-0.5 min-w-0 max-w-full">
          <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 rounded-full text-xs shadow-xs border transition-colors max-w-full ${
            theme === 'light'
              ? 'bg-[#F5EDFD] border-[#D8B4FE] text-[#3B0764]'
              : 'bg-[#260D44]/80 border-[#8B5CF6]/30 text-[#E9D5FF]'
          }`}>
            
            {/* Song Title */}
            <div className="flex items-center gap-1.5 pr-1.5 border-r border-[#C084FC]/30 max-w-[65px] xs:max-w-[110px] sm:max-w-[190px] truncate">
              <Music className={`w-3.5 h-3.5 flex-shrink-0 ${isPlaying ? 'animate-bounce text-[#9333EA]' : 'text-[#C084FC]'}`} />
              <div className="truncate text-[10px] sm:text-xs">
                <span className={`font-semibold ${theme === 'light' ? 'text-[#2D0F48]' : 'text-white'}`}>
                  {currentTrack?.title || 'Lavender Dreams'}
                </span>
              </div>
            </div>

            {/* Play/Pause & Skip Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={prevTrack}
                className="p-1 hover:text-[#9333EA] transition cursor-pointer"
                title="Previous track"
                aria-label="Previous track"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={togglePlay}
                className={`p-1.5 rounded-full transition cursor-pointer ${
                  isPlaying
                    ? 'bg-[#9333EA] text-white shadow-xs'
                    : 'bg-[#E9D5FF] text-[#581C87] hover:bg-[#D8B4FE]'
                }`}
                title={isPlaying ? 'Pause' : 'Play'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
              </button>

              <button
                onClick={nextTrack}
                className="p-1 hover:text-[#9333EA] transition cursor-pointer"
                title="Next track"
                aria-label="Next track"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={toggleShuffle}
                className={`p-1 transition cursor-pointer ${
                  isShuffle ? 'text-[#9333EA] font-bold' : 'opacity-40 hover:opacity-100'
                }`}
                title={isShuffle ? 'Shuffle is ON' : 'Shuffle is OFF'}
                aria-label="Toggle shuffle"
              >
                <Shuffle className="w-3 h-3" />
              </button>

              <button
                onClick={toggleMute}
                className="p-1 hover:text-[#9333EA] transition cursor-pointer"
                title={isMuted ? 'Unmute' : 'Mute'}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
