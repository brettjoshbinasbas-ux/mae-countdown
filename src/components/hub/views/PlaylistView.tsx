import React, { useState } from 'react';
import { useAudio } from '../../../audio/AudioContext';
import { useApp } from '../../../context/AppContext';
import type { TrackItem } from '../../../types';
import confetti from 'canvas-confetti';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Disc,
  Music2,
  Sparkles,
  Shuffle,
  Search,
  X,
  Key
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Web Audio API synthesizer for secret track discovery
const playSecretTrackChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const notes = [659.25, 880.0, 1046.5, 1318.51]; // E5, A5, C6, E6
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);
      gain.gain.setValueAtTime(0.1, ctx.currentTime + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.08);
      osc.stop(ctx.currentTime + idx * 0.08 + 0.55);
    });
  } catch {
    // Ignore
  }
};

export const PlaylistView: React.FC = () => {
  const { secretKeys, unlockSecretKey, theme } = useApp();
  const [fakeTrackToast, setFakeTrackToast] = useState<string | null>(null);

  const {
    currentTrack,
    trackList,
    isPlaying,
    isMuted,
    isShuffle,
    volume,
    progress,
    duration,
    isUsingSynth,
    playTrack,
    togglePlay,
    toggleMute,
    toggleShuffle,
    setVolume,
    seek,
    nextTrack,
    prevTrack
  } = useAudio();

  const handleTrackClick = (track: TrackItem) => {
    playTrack(track);
  };

  const handleFakeTrackClick = (e: React.MouseEvent) => {
    playSecretTrackChime();
    const clientX = e.clientX || window.innerWidth / 2;
    const clientY = e.clientY || window.innerHeight / 2;

    if (!secretKeys.music) {
      unlockSecretKey('music');
      confetti({
        particleCount: 50,
        spread: 75,
        origin: { x: clientX / window.innerWidth, y: clientY / window.innerHeight },
        colors: ['#C084FC', '#E9D5FF', '#FBBF24', '#FAF5FF']
      });
      setFakeTrackToast('🎵 Secret Hidden Track Found! Music Key Unlocked! 🗝️');
    } else {
      setFakeTrackToast('🎵 You already uncovered the Secret Hidden Track!');
    }
    setTimeout(() => setFakeTrackToast(null), 4000);
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArtist, setSelectedArtist] = useState('All');

  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // Extract unique artist names
  const artistList = ['All', ...Array.from(new Set(trackList.map((t) => t.artist)))];

  const filteredTracks = trackList.filter((t) => {
    const matchesArtist = selectedArtist === 'All' || t.artist === selectedArtist;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.artist.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesArtist && matchesSearch;
  });

  return (
    <div className="space-y-4 pb-8">
      {/* Toast Notification when fake secret track is clicked */}
      <AnimatePresence>
        {fakeTrackToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 via-purple-700 to-amber-500 border-2 border-amber-300 text-white text-xs sm:text-sm font-semibold shadow-[0_10px_30px_rgba(245,158,11,0.4)] backdrop-blur-md flex items-center gap-2 pointer-events-auto"
          >
            <Key className="w-4 h-4 text-amber-300 -rotate-45" />
            <span>{fakeTrackToast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. Heading Section */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Music2 className="w-3.5 h-3.5 text-purple-500" />
          <span>Mae's Cozy Melody Lounge 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>
        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          A Playlist for You ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          Songs curated for Mae's special birthday and beyond 💜
        </p>
      </div>

      {/* 2. Main Music Hub Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 max-w-5xl mx-auto pt-2">
        
        {/* Left Side: Featured Now Playing Card (lg:col-span-5) */}
        <div className={`lg:col-span-5 p-5 sm:p-6 rounded-3xl border shadow-md flex flex-col justify-between transition-colors ${
          theme === 'dark'
            ? 'bg-[#190A2E]/80 border-purple-400/30 text-white'
            : 'bg-gradient-to-b from-[#FFFDF9] via-[#FAF5FF] to-[#F3E8FF] border-purple-200 text-purple-950'
        }`}>
          <div>
            {/* Spinning Vinyl Album Art / Dreamy Night Cover */}
            <div className="relative w-full aspect-square max-w-[240px] sm:max-w-[260px] mx-auto rounded-2xl overflow-hidden shadow-xl mb-4 bg-gradient-to-tr from-[#1E0B36] via-[#3B0764] to-[#7E22CE] p-5 flex flex-col items-center justify-center text-center text-white border-2 border-purple-300/40">
              <div
                className={`w-28 h-28 rounded-full border-4 border-purple-200/30 bg-black/40 flex items-center justify-center text-4xl shadow-inner ${
                  isPlaying ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '8s' }}
              >
                <Disc className="w-14 h-14 text-purple-200/60" />
              </div>
              <div className="mt-3">
                <span className="font-cursive text-2xl text-[#FAF5FF] drop-shadow-sm">
                  Mae 💜
                </span>
                <p className="text-[10px] text-purple-200 font-mono mt-0.5">
                  Birthday Melodies Edition
                </p>
              </div>

              {/* Status Tag */}
              {isUsingSynth && (
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-purple-500/30 border border-purple-300 text-[9px] text-purple-100">
                  Lo-Fi Chimes
                </div>
              )}
            </div>

            {/* Track Info */}
            <div className="text-center mb-3">
              <h3 className={`font-serif-display font-bold text-lg sm:text-xl truncate ${
                theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
              }`}>
                {currentTrack?.title || 'A Song for You'}
              </h3>
              <p className="text-xs text-purple-600 dark:text-purple-300 font-semibold mt-0.5 truncate">
                {currentTrack?.artist || 'By Your Friends'}
              </p>
            </div>

            {/* Progress Scrubber */}
            <div className="space-y-1 px-2 mb-3">
              <input
                type="range"
                min="0"
                max={duration || 100}
                value={progress}
                onChange={(e) => seek(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-purple-200 dark:bg-purple-900/60 rounded-lg appearance-none cursor-pointer accent-purple-600"
                aria-label="Track progress slider"
              />
              <div className="flex justify-between text-[10px] font-mono text-purple-600 dark:text-purple-300">
                <span>{formatTime(progress)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex items-center justify-center gap-3 mb-2">
              {/* Shuffle */}
              <button
                onClick={toggleShuffle}
                className={`p-2.5 rounded-full border transition cursor-pointer ${
                  isShuffle
                    ? 'bg-purple-600 text-white border-transparent'
                    : theme === 'dark'
                      ? 'bg-white/10 border-white/20 text-purple-200 hover:bg-white/20'
                      : 'bg-white border-purple-200 text-purple-700 hover:bg-purple-50'
                }`}
                aria-label="Toggle Shuffle"
                title="Shuffle"
              >
                <Shuffle className="w-4 h-4" />
              </button>

              {/* Prev */}
              <button
                onClick={prevTrack}
                className={`p-2.5 rounded-full border transition cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    : 'bg-white border-purple-200 text-purple-700 hover:bg-purple-600 hover:text-white'
                }`}
                aria-label="Previous Track"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              {/* Play / Pause Primary Button */}
              <button
                onClick={togglePlay}
                className="p-4 rounded-full bg-purple-600 text-white hover:bg-purple-700 transition shadow-lg cursor-pointer transform active:scale-95 shadow-purple-500/30"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current" />}
              </button>

              {/* Next */}
              <button
                onClick={nextTrack}
                className={`p-2.5 rounded-full border transition cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    : 'bg-white border-purple-200 text-purple-700 hover:bg-purple-600 hover:text-white'
                }`}
                aria-label="Next Track"
              >
                <SkipForward className="w-4 h-4" />
              </button>
            </div>

            {/* Volume Control Row */}
            <div className={`flex items-center justify-center gap-3 px-3 pt-2.5 border-t ${
              theme === 'dark' ? 'border-purple-400/20' : 'border-purple-100'
            }`}>
              <button
                onClick={toggleMute}
                className="text-purple-600 dark:text-purple-300 hover:text-purple-900 dark:hover:text-white transition cursor-pointer"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-24 sm:w-28 h-1 bg-purple-200 dark:bg-purple-900/60 accent-purple-600 rounded-lg cursor-pointer"
                aria-label="Volume slider"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Track List with Scrollable Container & Search Filter (lg:col-span-7) */}
        <div className={`lg:col-span-7 p-4 sm:p-5 rounded-3xl border shadow-sm flex flex-col justify-between h-[480px] sm:h-[520px] transition-colors ${
          theme === 'dark'
            ? 'bg-[#190A2E]/80 border-purple-400/30 text-white'
            : 'bg-white/80 border-purple-200 text-purple-950'
        }`}>
          <div className="flex flex-col h-full min-h-0">
            {/* Header & Search Bar */}
            <div className={`pb-3 border-b mb-3 flex-shrink-0 ${
              theme === 'dark' ? 'border-purple-400/20' : 'border-purple-100'
            }`}>
              <div className="flex items-center justify-between mb-2.5">
                <h3 className={`font-serif-display font-bold text-base ${
                  theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
                }`}>
                  Track List
                </h3>
                <span className="text-xs text-purple-600 dark:text-purple-300 font-cozy">
                  {filteredTracks.length} of {trackList.length} Tracks
                </span>
              </div>

              {/* Search Filter Input */}
              <div className="relative w-full mb-2">
                <Search className="w-3.5 h-3.5 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search song or artist..."
                  className={`w-full pl-9 pr-8 py-1.5 rounded-xl border text-xs placeholder-purple-400/60 focus:outline-none transition ${
                    theme === 'dark'
                      ? 'bg-purple-950/50 border-purple-400/30 text-white focus:border-purple-400'
                      : 'bg-[#FAF5FF] border-purple-200 text-purple-950 focus:border-purple-500'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-gray-400 hover:text-purple-600 absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Horizontal Scrollable Artist Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                {artistList.map((artist) => {
                  const isSelected = selectedArtist === artist;
                  return (
                    <button
                      key={artist}
                      onClick={() => setSelectedArtist(artist)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition cursor-pointer ${
                        isSelected
                          ? 'bg-purple-600 text-white shadow-xs'
                          : theme === 'dark'
                            ? 'bg-purple-950/60 text-purple-200 border border-purple-400/30 hover:bg-purple-900/60'
                            : 'bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100'
                      }`}
                    >
                      {artist}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Track rows */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-2">
              {filteredTracks.length > 0 ? (
                filteredTracks.map((track, idx) => {
                  const isCurrent = currentTrack?.id === track.id;
                  return (
                    <motion.div
                      key={track.id}
                      whileHover={{ x: 3 }}
                      onClick={() => handleTrackClick(track)}
                      className={`p-2.5 sm:p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                        isCurrent
                          ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white border-transparent shadow-sm'
                          : theme === 'dark'
                            ? 'bg-purple-950/40 border-purple-400/20 hover:bg-purple-900/40 text-white'
                            : 'bg-[#FFFDF9] border-purple-100 hover:bg-purple-50/70 text-purple-950'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`text-xs font-mono font-bold w-5 text-center flex-shrink-0 ${
                            isCurrent ? 'text-purple-200' : 'text-purple-500'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-xs sm:text-sm truncate">
                            {track.title}
                          </p>
                          <p
                            className={`text-[11px] truncate ${
                              isCurrent
                                ? 'text-purple-100'
                                : theme === 'dark' ? 'text-purple-300/70' : 'text-purple-600/80'
                            }`}
                          >
                            {track.artist}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 flex-shrink-0">
                        {isCurrent && isPlaying && (
                          <div className="flex items-end gap-0.5 h-3">
                            <span className="w-0.5 h-3 bg-white animate-pulse" />
                            <span className="w-0.5 h-2 bg-white animate-pulse" style={{ animationDelay: '0.2s' }} />
                            <span className="w-0.5 h-3.5 bg-white animate-pulse" style={{ animationDelay: '0.4s' }} />
                          </div>
                        )}
                        <span
                          className={`text-[11px] font-mono ${
                            isCurrent ? 'text-white' : 'text-purple-400'
                          }`}
                        >
                          {track.duration}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-xs text-purple-400 font-cozy">
                  No songs matching "{searchQuery}"
                </div>
              )}

              {/* Secret Hidden Track — Hidden at the very end of the playlist */}
              {selectedArtist === 'All' && (!searchQuery || `the lost melody secret frequency ${trackList.length + 1} track unreleased mystery mae`.includes(searchQuery.toLowerCase())) && (
                <motion.div
                  key="secret-fake-track-hidden"
                  whileHover={{ x: 3 }}
                  onClick={handleFakeTrackClick}
                  className={`p-2.5 sm:p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    secretKeys.music
                      ? 'bg-gradient-to-r from-amber-500/20 via-purple-900/40 to-amber-500/20 border-amber-400/50 text-white shadow-xs'
                      : theme === 'dark'
                        ? 'bg-purple-950/40 border-purple-400/20 hover:bg-purple-900/40 text-white'
                        : 'bg-[#FFFDF9] border-purple-100 hover:bg-purple-50/70 text-purple-950'
                  }`}
                  title={secretKeys.music ? 'Secret Key Found!' : 'Click to inspect hidden track'}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`text-xs font-mono font-bold w-5 text-center flex-shrink-0 ${
                        secretKeys.music ? 'text-amber-300' : 'text-purple-400'
                      }`}
                    >
                      {trackList.length + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-xs sm:text-sm truncate flex items-center gap-1.5">
                        <span>The Lost Melody (Mae's Secret Frequency 💜)</span>
                        {secretKeys.music ? (
                          <span className="text-[9px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.2 rounded-full font-mono flex items-center gap-0.5">
                            <Key className="w-2.5 h-2.5 -rotate-45" />
                            <span>UNLOCKED</span>
                          </span>
                        ) : (
                          <span className="text-[9px] text-purple-400/70 font-mono bg-white/5 px-1.5 py-0.2 rounded-full border border-purple-300/30">
                            Unreleased
                          </span>
                        )}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          secretKeys.music
                            ? 'text-amber-200/80 font-medium'
                            : theme === 'dark' ? 'text-purple-300/70' : 'text-purple-600/80'
                        }`}
                      >
                        {secretKeys.music ? 'Mystery Track • Hidden Key Assembled!' : 'Mystery Artist • Acoustic Secret'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span
                      className={`text-[11px] font-mono ${
                        secretKeys.music ? 'text-amber-300 font-bold' : 'text-purple-400'
                      }`}
                    >
                      {secretKeys.music ? '✓ Found' : '5:20'}
                    </span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <div className={`mt-3 pt-2.5 border-t flex items-center justify-between text-[11px] font-cozy flex-shrink-0 ${
            theme === 'dark' ? 'border-purple-400/20 text-purple-300/60' : 'border-purple-100 text-purple-600'
          }`}>
            <span>✨ {trackList.length} curated melodies (synth fallback ready)</span>
            <span>Mae 💜</span>
          </div>
        </div>

      </div>
    </div>
  );
};