import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { playlistTracks } from '../content/playlist';
import type { TrackItem } from '../types';
import { ambientMusicSynth } from './soundSynth';

interface AudioContextType {
  currentTrack: TrackItem | null;
  isPlaying: boolean;
  isMuted: boolean;
  isShuffle: boolean;
  volume: number;
  progress: number;
  duration: number;
  autoplayBlocked: boolean;
  isUsingSynth: boolean;
  trackList: TrackItem[];
  playTrack: (track: TrackItem) => void;
  playTrackByType: (type: 'countdown' | 'birthday' | 'playlist') => void;
  playRandomTrack: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  setVolume: (val: number) => void;
  seek: (seconds: number) => void;
  nextTrack: () => void;
  prevTrack: () => void;
  pauseForVideo: () => void;
  resumeAfterVideo: () => void;
  enableAudio: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

const LS_VOLUME_KEY = 'mae_bd_volume';
const LS_MUTED_KEY = 'mae_bd_muted';
const LS_SHUFFLE_KEY = 'mae_bd_shuffle';

export const AudioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [trackList] = useState<TrackItem[]>(playlistTracks);
  
  // Pick an initial random track from playlist
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(() => {
    if (!playlistTracks || playlistTracks.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * playlistTracks.length);
    return playlistTracks[randomIndex];
  });

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isShuffle, setIsShuffle] = useState<boolean>(() => {
    const saved = localStorage.getItem(LS_SHUFFLE_KEY);
    return saved !== null ? saved === 'true' : true; // Default shuffle ON!
  });
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    return localStorage.getItem(LS_MUTED_KEY) === 'true';
  });
  const [volume, setVolumeState] = useState<number>(() => {
    const saved = localStorage.getItem(LS_VOLUME_KEY);
    return saved !== null ? parseFloat(saved) : 0.7;
  });
  const [progress, setProgress] = useState<number>(0);
  const [duration, setDuration] = useState<number>(180);
  const [autoplayBlocked, setAutoplayBlocked] = useState<boolean>(false);
  const [isUsingSynth, setIsUsingSynth] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wasPlayingBeforeVideo = useRef<boolean>(false);
  const playHistoryRef = useRef<string[]>([]);
  const playedCycleIdsRef = useRef<Set<string>>(new Set());
  const nextTrackRef = useRef<() => void>(() => {});
  const isPlayingRef = useRef<boolean>(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Web Audio Gain pipeline for iOS volume control support (iOS ignores audio.volume)
  const webAudioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);

  const initWebAudio = () => {
    if (typeof window === 'undefined' || !audioRef.current) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!webAudioCtxRef.current) {
      try {
        const ctx = new AudioCtx();
        const gain = ctx.createGain();
        const effectiveVol = isMuted ? 0 : volume;
        gain.gain.setValueAtTime(effectiveVol, ctx.currentTime);

        if (!sourceNodeRef.current) {
          const source = ctx.createMediaElementSource(audioRef.current);
          source.connect(gain);
          gain.connect(ctx.destination);
          sourceNodeRef.current = source;
        }

        webAudioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      } catch (e) {
        console.warn('WebAudio gain routing notice:', e);
      }
    }

    if (webAudioCtxRef.current && webAudioCtxRef.current.state === 'suspended') {
      webAudioCtxRef.current.resume().catch(() => {});
    }
  };

  // Initialize HTML5 Audio element
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => {
      setProgress(audio.currentTime);
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const onEnded = () => {
      if (nextTrackRef.current) {
        nextTrackRef.current();
      }
    };

    const onError = () => {
      if (!audio.getAttribute('src')) return;
      // Audio file not found or unsupported -> switch seamlessly to ambient synth fallback!
      setIsUsingSynth(true);
      if (isPlayingRef.current) {
        ambientMusicSynth.start();
      }
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
      audio.pause();
      ambientMusicSynth.stop();
    };
  }, []);

  // Update volume & mute states (both HTML5 and Web Audio Gain for iOS)
  useEffect(() => {
    const effectiveVol = isMuted ? 0 : volume;
    if (audioRef.current) {
      try {
        audioRef.current.volume = effectiveVol;
      } catch {}
    }
    if (gainNodeRef.current && webAudioCtxRef.current) {
      try {
        gainNodeRef.current.gain.setTargetAtTime(effectiveVol, webAudioCtxRef.current.currentTime, 0.04);
      } catch {
        gainNodeRef.current.gain.value = effectiveVol;
      }
    }
    ambientMusicSynth.setVolume(effectiveVol * 0.4);
    localStorage.setItem(LS_VOLUME_KEY, volume.toString());
    localStorage.setItem(LS_MUTED_KEY, isMuted ? 'true' : 'false');
  }, [volume, isMuted]);

  // Handle Play / Pause
  const playTrack = (track: TrackItem, recordHistory: boolean = true) => {
    initWebAudio();
    if (currentTrack && recordHistory && currentTrack.id !== track.id) {
      playHistoryRef.current.push(currentTrack.id);
      // Keep history bounded to 30 tracks
      if (playHistoryRef.current.length > 30) {
        playHistoryRef.current.shift();
      }
    }

    setCurrentTrack(track);
    setIsUsingSynth(false);
    ambientMusicSynth.stop();

    if (!audioRef.current) return;

    const audio = audioRef.current;
    const targetVolume = isMuted ? 0 : volume;

    // 1. Instantly silence and drain any residual OS / hardware audio buffer
    try {
      audio.volume = 0;
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
    } catch {
      // ignore
    }

    // 2. Assign new track and start with muted volume while decoding initial frames
    isPlayingRef.current = true;
    audio.src = track.src;
    audio.load();
    audio.volume = 0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlaying(true);
          setAutoplayBlocked(false);

          // 3. Smooth micro-fade in over 60ms to completely prevent audible buffer artifacts
          let step = 0;
          const totalSteps = 6;
          const fadeTimer = setInterval(() => {
            step++;
            if (!audioRef.current) {
              clearInterval(fadeTimer);
              return;
            }
            audioRef.current.volume = (targetVolume * step) / totalSteps;
            if (step >= totalSteps) {
              clearInterval(fadeTimer);
              audioRef.current.volume = targetVolume;
            }
          }, 10);
        })
        .catch((err) => {
          if (err?.name === 'NotAllowedError') {
            isPlayingRef.current = false;
            setIsPlaying(false);
            setAutoplayBlocked(true);
          } else {
            // Audio file not found or unsupported -> switch seamlessly to ambient synth fallback!
            setIsUsingSynth(true);
            ambientMusicSynth.start();
            setIsPlaying(true);
            setAutoplayBlocked(false);
          }
        });
    }
  };

  // Smart Non-Repeating Shuffle: guarantees every unplayed song gets a turn before repeating
  const pickNextShuffleTrack = (pool: TrackItem[]): TrackItem => {
    if (pool.length <= 1) return pool[0];

    // Filter candidate songs that have NOT yet been played in the current cycle
    let unplayed = pool.filter(t => !playedCycleIdsRef.current.has(t.id));
    if (currentTrack) {
      unplayed = unplayed.filter(t => t.id !== currentTrack.id);
    }

    // If all songs in the pool have been played, reset the cycle
    if (unplayed.length === 0) {
      playedCycleIdsRef.current.clear();
      if (currentTrack) {
        playedCycleIdsRef.current.add(currentTrack.id);
      }
      unplayed = pool.filter(t => !currentTrack || t.id !== currentTrack.id);
      if (unplayed.length === 0) unplayed = pool;
    }

    const chosen = unplayed[Math.floor(Math.random() * unplayed.length)];
    playedCycleIdsRef.current.add(chosen.id);
    return chosen;
  };

  const playRandomTrack = () => {
    if (trackList.length === 0) return;
    const nextOne = pickNextShuffleTrack(trackList);
    playTrack(nextOne);
  };

  const playTrackByType = (type: 'countdown' | 'birthday' | 'playlist') => {
    // Instead of locking countdown/reveal to only 2 tracks, pick from the full diverse playlist
    // prioritizing tracks that haven't played recently!
    if (trackList.length === 0) return;
    const nextOne = pickNextShuffleTrack(trackList);
    playTrack(nextOne);
  };

  const toggleShuffle = () => {
    setIsShuffle(prev => {
      const next = !prev;
      localStorage.setItem(LS_SHUFFLE_KEY, next ? 'true' : 'false');
      return next;
    });
  };

  const togglePlay = () => {
    initWebAudio();
    if (isPlaying) {
      if (audioRef.current && !isUsingSynth) {
        audioRef.current.pause();
      }
      ambientMusicSynth.stop();
      setIsPlaying(false);
    } else {
      if (isUsingSynth) {
        ambientMusicSynth.start();
        setIsPlaying(true);
      } else if (audioRef.current && currentTrack) {
        isPlayingRef.current = true;
        if (!audioRef.current.getAttribute('src')) {
          audioRef.current.src = currentTrack.src;
        }
        audioRef.current.volume = isMuted ? 0 : volume;
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
              setAutoplayBlocked(false);
            })
            .catch((err) => {
              if (err?.name === 'NotAllowedError') {
                isPlayingRef.current = false;
                setIsPlaying(false);
                setAutoplayBlocked(true);
              } else {
                setIsUsingSynth(true);
                ambientMusicSynth.start();
                setIsPlaying(true);
                setAutoplayBlocked(false);
              }
            });
        }
      }
    }
  };

  const enableAudio = () => {
    initWebAudio();
    setAutoplayBlocked(false);
    togglePlay();
  };

  const toggleMute = () => {
    initWebAudio();
    setIsMuted(prev => !prev);
  };

  const setVolume = (val: number) => {
    initWebAudio();
    setVolumeState(Math.max(0, Math.min(1, val)));
    if (isMuted && val > 0) {
      setIsMuted(false);
    }
  };

  const seek = (seconds: number) => {
    if (audioRef.current && !isUsingSynth) {
      audioRef.current.currentTime = seconds;
      setProgress(seconds);
    }
  };

  const nextTrack = () => {
    if (!currentTrack || trackList.length === 0) return;

    if (isShuffle) {
      const nextOne = pickNextShuffleTrack(trackList);
      playTrack(nextOne);
    } else {
      const currentIndex = trackList.findIndex(t => t.id === currentTrack.id);
      const nextIndex = (currentIndex + 1) % trackList.length;
      playTrack(trackList[nextIndex]);
    }
  };

  // Keep ref synchronized so audio 'ended' event always executes latest nextTrack
  nextTrackRef.current = nextTrack;

  const prevTrack = () => {
    if (!currentTrack || trackList.length === 0) return;

    // If we have history, pop the previous track
    if (playHistoryRef.current.length > 0) {
      const prevId = playHistoryRef.current.pop();
      const prevItem = trackList.find(t => t.id === prevId);
      if (prevItem) {
        playTrack(prevItem, false);
        return;
      }
    }

    // Otherwise go to previous sequential track
    const currentIndex = trackList.findIndex(t => t.id === currentTrack.id);
    const prevIndex = (currentIndex - 1 + trackList.length) % trackList.length;
    playTrack(trackList[prevIndex], false);
  };

  const pauseForVideo = () => {
    wasPlayingBeforeVideo.current = isPlaying;
    if (isPlaying) {
      if (audioRef.current && !isUsingSynth) {
        audioRef.current.pause();
      }
      ambientMusicSynth.stop();
      setIsPlaying(false);
    }
  };

  const resumeAfterVideo = () => {
    if (wasPlayingBeforeVideo.current) {
      if (isUsingSynth) {
        ambientMusicSynth.start();
        setIsPlaying(true);
      } else if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  return (
    <AudioContext.Provider
      value={{
        currentTrack,
        isPlaying,
        isMuted,
        isShuffle,
        volume,
        progress,
        duration,
        autoplayBlocked,
        isUsingSynth,
        trackList,
        playTrack,
        playTrackByType,
        playRandomTrack,
        togglePlay,
        toggleMute,
        toggleShuffle,
        setVolume,
        seek,
        nextTrack,
        prevTrack,
        pauseForVideo,
        resumeAfterVideo,
        enableAudio
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = (): AudioContextType => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};
