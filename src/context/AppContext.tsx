import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { birthdayConfig } from '../content/birthdayConfig';
import type { PageTab } from '../types';
import { calculateTimeRemaining, type TimeRemaining } from '../utils/timeUtils';
import { useAudio } from '../audio/AudioContext';

export type ExperienceState = 'countdown' | 'reveal' | 'hub';
export type AppTheme = 'dark' | 'light';

export type SecretKeyId =
  | 'puzzle_5x5'
  | 'femboy_clash'
  | 'musical_master'
  | 'stars_cosmic'
  | 'music'
  | 'sidepanel'
  | 'special_message';

export interface SecretKeyDef {
  id: SecretKeyId;
  title: string;
  subtitle: string;
  icon: string;
  clue: string;
}

export const SECRET_KEYS_METADATA: Record<SecretKeyId, SecretKeyDef> = {
  puzzle_5x5: {
    id: 'puzzle_5x5',
    title: 'Master Architect Key',
    subtitle: 'Geometry of Memories',
    icon: '🧩',
    clue: 'Patience weaves a shattered portrait back into one on the 5x5 photo puzzle.'
  },
  femboy_clash: {
    id: 'femboy_clash',
    title: 'Femboy Champion Key',
    subtitle: 'Supreme Tap Master',
    icon: '🐾',
    clue: 'Survive the battle of taps and cute banter—defeat the Chibi Femboy Boss!'
  },
  musical_master: {
    id: 'musical_master',
    title: 'Harmonic Maestro Key',
    subtitle: 'Rhythm of the Stars',
    icon: '🎵',
    clue: 'Hit the musical purple synth notes on beat and reach a 12x combo in the Musical Game!'
  },
  stars_cosmic: {
    id: 'stars_cosmic',
    title: 'Cosmic Blossom Key',
    subtitle: 'Fleeting Purple Blooms',
    icon: '💜',
    clue: 'Three elusive purple blossoms conceal themselves among falling starlight. Catch them before they vanish!'
  },
  music: {
    id: 'music',
    title: 'Hidden Track Key',
    subtitle: 'The Secret Melody',
    icon: '🎧',
    clue: 'Beyond the playlist tracks on repeat, a secret song sleeps at the bottom of the playlist... scroll down to play it.'
  },
  sidepanel: {
    id: 'sidepanel',
    title: 'Curious Peeker Key',
    subtitle: 'The Secret Beneath',
    icon: '🗝️',
    clue: 'A floating polaroid holds a sweet memory... give it a gentle nudge to peek at what is hidden underneath!'
  },
  special_message: {
    id: 'special_message',
    title: 'Heartfelt Wish Key',
    subtitle: 'The Blessing of Warmth',
    icon: '💌',
    clue: 'In the final letter written from the heart, a tiny key rests quietly at the end of Mae\'s birthday blessing...'
  }
};

export type SecretKeysState = Record<SecretKeyId, boolean>;

export interface KeyFlashNotification {
  id: SecretKeyId;
  title: string;
  icon: string;
  isAllCompleted?: boolean;
}

interface AppContextType {
  experienceState: ExperienceState;
  activeTab: PageTab;
  timeRemaining: TimeRemaining;
  isDevMode: boolean;
  isSimulatedZero: boolean;
  hasEnteredSplash: boolean;
  hasRevealedBirthday: boolean;
  theme: AppTheme;
  secretKeys: SecretKeysState;
  isAllSecretsUnlocked: boolean;
  unlockedKeyCount: number;
  hasDiscoveredAnyKey: boolean;
  recentKeyFlash: KeyFlashNotification | null;
  summonJoshBall: boolean;
  // Gate & Web Lock states
  gateVerified: boolean;
  gateInstalled: boolean;
  gateInstallTime: number | null;
  gateUserName: string;
  gateFriendName: string;
  isStandalone: boolean;
  isWebGateActive: boolean;
  gateRemainingSeconds: number;
  simulateStandalone: boolean;
  verifyGateCredentials: (user: string, friend: string) => boolean;
  confirmGateInstallation: () => void;
  resetGateAuth: () => void;
  fastForwardGateLock: () => void;
  setGateLockCountdown: (seconds: number) => void;
  toggleSimulateStandalone: () => void;
  // Core Actions
  setHasEnteredSplash: (val: boolean) => void;
  setActiveTab: (tab: PageTab) => void;
  setExperienceState: (state: ExperienceState) => void;
  triggerReveal: () => void;
  skipReveal: () => void;
  enterHub: () => void;
  toggleDevMode: () => void;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
  unlockSecretKey: (key: SecretKeyId) => void;
  clearKeyFlash: () => void;
  setSummonJoshBall: (val: boolean) => void;
  toggleJoshBall: () => void;
  simulateCountdown: (seconds: number) => void;
  resetToLiveTime: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LS_DEV_MODE_KEY = 'mae_bd_dev_mode';
const LS_LAST_TAB_KEY = 'mae_bd_last_tab';
const LS_THEME_KEY = 'mae_bd_theme';
const LS_KEYS_KEY = 'mae_bd_secret_keys_v2';
const LS_REVEALED_KEY = 'mae_bd_revealed';

const LS_GATE_VERIFIED_KEY = 'mae_gate_verified';
const LS_GATE_NAME_KEY = 'mae_gate_name';
const LS_GATE_FRIEND_KEY = 'mae_gate_friend';
const LS_GATE_INSTALLED_KEY = 'mae_gate_installed';
const LS_GATE_INSTALL_TIME_KEY = 'mae_gate_install_time';
const GATE_LOCK_MINUTES = 20;

export const VALID_USER_NAMES = ['mae', 'maey', 'maepookie', 'pookie', 'flower', 'abby', 'flowertest', 'maetest', 'test'];
export const VALID_FRIEND_NAMES = ['brett', 'josh', 'tawag', 'friend', 'bestie', 'heybrett', 'bretttest'];

// Global capture for PWA install prompt to ensure it's never missed on Android/Chrome
let globalDeferredPrompt: any = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    globalDeferredPrompt = e;
    (window as any).__deferredPwaPrompt = e;
  });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { playTrackByType } = useAudio();

  // Initial calculation of time remaining
  const initialTime = calculateTimeRemaining(birthdayConfig.revealDate);

  // Dev mode determination: ALWAYS disabled on page load/reload UNLESS explicitly present in URL query
  const [isDevMode, setIsDevMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      // Clean any legacy persisted flag so dev mode NEVER persists on reload
      localStorage.removeItem(LS_DEV_MODE_KEY);

      const search = window.location.search;
      const urlParams = new URLSearchParams(search);
      const devParam = urlParams.get('dev');
      if (devParam === 'false') {
        return false;
      }
      if (
        devParam === 'true' ||
        devParam === '=true' ||
        search.includes('dev=true') ||
        search.includes('dev==true')
      ) {
        return true;
      }
      // Always disabled by default every time the page opens/reloads!
      return false;
    }
    return false;
  });

  // PWA Standalone Mode Detection + Dev Simulation
  const [simulateStandalone, setSimulateStandalone] = useState<boolean>(false);

  const isStandalone = useMemo(() => {
    if (simulateStandalone) return true;
    if (typeof window === 'undefined') return false;
    const isStandaloneMedia = window.matchMedia('(display-mode: standalone)').matches;
    const isIOSStandalone = (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    const urlParams = new URLSearchParams(window.location.search);
    const isSourcePWA = urlParams.get('source') === 'pwa' || urlParams.get('mode') === 'standalone';
    return isStandaloneMedia || isIOSStandalone || isSourcePWA;
  }, [simulateStandalone]);

  // Web Access Gate & One-Time Verification States
  const [gateVerified, setGateVerified] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('auth') === 'verified') return true;
      return localStorage.getItem(LS_GATE_VERIFIED_KEY) === 'true';
    }
    return false;
  });

  const [gateUserName, setGateUserName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const u = urlParams.get('u');
      if (u) return u;
      return localStorage.getItem(LS_GATE_NAME_KEY) || '';
    }
    return '';
  });

  const [gateFriendName, setGateFriendName] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(LS_GATE_FRIEND_KEY) || '';
    }
    return '';
  });

  const [gateInstalled, setGateInstalled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(LS_GATE_INSTALLED_KEY) === 'true';
    }
    return false;
  });

  const [gateInstallTime, setGateInstallTime] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      const raw = localStorage.getItem(LS_GATE_INSTALL_TIME_KEY);
      return raw ? Number(raw) : null;
    }
    return null;
  });

  const verifyGateCredentials = useCallback((user: string, friend: string): boolean => {
    const normUser = user.trim().toLowerCase();
    const normFriend = friend.trim().toLowerCase();

    const isUserValid = VALID_USER_NAMES.includes(normUser);
    const isFriendValid = VALID_FRIEND_NAMES.includes(normFriend);

    if (isUserValid && isFriendValid) {
      setGateVerified(true);
      setGateUserName(user.trim());
      setGateFriendName(friend.trim());
      if (typeof window !== 'undefined') {
        localStorage.setItem(LS_GATE_VERIFIED_KEY, 'true');
        localStorage.setItem(LS_GATE_NAME_KEY, user.trim());
        localStorage.setItem(LS_GATE_FRIEND_KEY, friend.trim());

        // Update URL so when added to Home Screen in iOS Safari, the PWA shortcut retains verification!
        try {
          const url = new URL(window.location.href);
          url.searchParams.set('auth', 'verified');
          url.searchParams.set('u', user.trim());
          window.history.replaceState(null, '', url.toString());
        } catch {}
      }
      return true;
    }
    return false;
  }, []);

  const confirmGateInstallation = useCallback(() => {
    const now = Date.now();
    setGateInstalled(true);
    setGateInstallTime(now);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_GATE_INSTALLED_KEY, 'true');
      localStorage.setItem(LS_GATE_INSTALL_TIME_KEY, now.toString());
    }
  }, []);

  const resetGateAuth = useCallback(() => {
    setGateVerified(false);
    setGateInstalled(false);
    setGateInstallTime(null);
    setGateUserName('');
    setGateFriendName('');
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LS_DEV_MODE_KEY);
      localStorage.removeItem(LS_GATE_VERIFIED_KEY);
      localStorage.removeItem(LS_GATE_NAME_KEY);
      localStorage.removeItem(LS_GATE_FRIEND_KEY);
      localStorage.removeItem(LS_GATE_INSTALLED_KEY);
      localStorage.removeItem(LS_GATE_INSTALL_TIME_KEY);
    }
  }, []);

  const fastForwardGateLock = useCallback(() => {
    const past = Date.now() - (GATE_LOCK_MINUTES + 1) * 60 * 1000;
    setGateInstallTime(past);
    setGateRemainingSeconds(0);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_GATE_INSTALL_TIME_KEY, past.toString());
    }
  }, []);

  // Developer tool to set exact seconds left on gate lock (e.g. 10s left to preview unlock)
  const setGateLockCountdown = useCallback((seconds: number) => {
    const desiredElapsed = (GATE_LOCK_MINUTES * 60 - seconds) * 1000;
    const simulatedStartTime = Date.now() - desiredElapsed;
    setGateInstallTime(simulatedStartTime);
    setGateInstalled(true);
    setGateVerified(true);
    setGateRemainingSeconds(seconds);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_GATE_INSTALLED_KEY, 'true');
      localStorage.setItem(LS_GATE_VERIFIED_KEY, 'true');
      localStorage.setItem(LS_GATE_INSTALL_TIME_KEY, simulatedStartTime.toString());
    }
  }, []);

  // Live countdown state for the 20-minute holding gate
  const [gateRemainingSeconds, setGateRemainingSeconds] = useState<number>(() => {
    if (!gateInstallTime) return GATE_LOCK_MINUTES * 60;
    const elapsed = Math.floor((Date.now() - gateInstallTime) / 1000);
    return Math.max(0, GATE_LOCK_MINUTES * 60 - elapsed);
  });

  // Tick the gate holding countdown every second so it unlocks automatically with ZERO page reload!
  useEffect(() => {
    if (!gateInstallTime) return;
    const updateGateRemaining = () => {
      const elapsed = Math.floor((Date.now() - gateInstallTime) / 1000);
      const remaining = Math.max(0, GATE_LOCK_MINUTES * 60 - elapsed);
      setGateRemainingSeconds(remaining);
    };
    updateGateRemaining();
    const interval = setInterval(updateGateRemaining, 1000);
    return () => clearInterval(interval);
  }, [gateInstallTime]);

  const toggleSimulateStandalone = useCallback(() => {
    setSimulateStandalone(prev => !prev);
  }, []);

  // Is Web Gate Active (holding screen / auth / install)?
  // Live reactive evaluation — auto-unlocks as soon as gateRemainingSeconds reaches 0!
  const isWebGateActive = useMemo(() => {
    // If inside the installed standalone PWA app:
    if (isStandalone) {
      return !gateVerified;
    }

    // On the regular website:
    if (!gateVerified) return true;
    if (!gateInstalled) return true;
    if (gateInstallTime) {
      return gateRemainingSeconds > 0;
    }
    return false;
  }, [isStandalone, gateVerified, gateInstalled, gateInstallTime, gateRemainingSeconds]);

  const [hasRevealedBirthday, setHasRevealedBirthday] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(LS_REVEALED_KEY) === 'true';
    }
    return false;
  });

  // If countdown is complete or if birthday was already unlocked, start in hub; otherwise countdown!
  const [experienceState, setExperienceState] = useState<ExperienceState>(() => {
    if (initialTime.isComplete || (typeof window !== 'undefined' && localStorage.getItem(LS_REVEALED_KEY) === 'true')) {
      return 'hub';
    }
    return 'countdown';
  });

  // Restore latest page on Birthday Hub from localStorage
  const [activeTab, setActiveTabState] = useState<PageTab>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LS_LAST_TAB_KEY) as PageTab;
      if (
        saved &&
        ['home', 'letters', 'gallery', 'about', 'surprises', 'playlist', 'games', 'special'].includes(saved)
      ) {
        return saved;
      }
    }
    return 'home';
  });

  const setActiveTab = useCallback((tab: PageTab) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_LAST_TAB_KEY, tab);
    }
  }, []);

  // Splash screen state (always starts at splash on page reload so user click unlocks autoplay)
  const [hasEnteredSplash, setHasEnteredSplash] = useState<boolean>(false);

  // Listen for secret Ctrl+Shift+D shortcut to toggle developer mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        toggleDevMode();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Simulated target timestamp override for testing (e.g. 60s or 5s)
  const [simulatedTargetTime, setSimulatedTargetTime] = useState<number | null>(null);
  const [isSimulatedZero, setIsSimulatedZero] = useState<boolean>(false);

  // Time remaining state
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>(() =>
    calculateTimeRemaining(birthdayConfig.revealDate)
  );

  const markBirthdayRevealed = useCallback(() => {
    setHasRevealedBirthday(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_REVEALED_KEY, 'true');
    }
  }, []);

  const triggerReveal = useCallback(() => {
    markBirthdayRevealed();
    setExperienceState('reveal');
    playTrackByType('birthday');
  }, [markBirthdayRevealed, playTrackByType]);

  const skipReveal = useCallback(() => {
    markBirthdayRevealed();
    setExperienceState('hub');
    setActiveTab('home');
    playTrackByType('birthday');
  }, [markBirthdayRevealed, playTrackByType]);

  const enterHub = useCallback(() => {
    markBirthdayRevealed();
    setExperienceState('hub');
    setActiveTab('home');
  }, [markBirthdayRevealed, setActiveTab]);

  // Countdown timer tick once per second in true real-time seconds (no speedup or render loops)
  useEffect(() => {
    const updateTimer = () => {
      if (simulatedTargetTime !== null) {
        const diffMs = simulatedTargetTime - Date.now();
        const totalSecs = Math.max(0, Math.ceil(diffMs / 1000));
        const days = Math.floor(totalSecs / 86400);
        const hours = Math.floor((totalSecs % 86400) / 3600);
        const minutes = Math.floor((totalSecs % 3600) / 60);
        const seconds = totalSecs % 60;
        const isComplete = totalSecs <= 0;

        setTimeRemaining({ totalMs: Math.max(0, diffMs), days, hours, minutes, seconds, isComplete });

        if (isComplete) {
          setSimulatedTargetTime(null);
          setIsSimulatedZero(true);
          if (experienceState === 'countdown') {
            triggerReveal();
          }
        }
        return;
      }

      const remaining = calculateTimeRemaining(birthdayConfig.revealDate);
      setTimeRemaining(remaining);

      // Check if countdown hits 0 while on countdown page
      if (remaining.isComplete) {
        markBirthdayRevealed();
        if (experienceState === 'countdown') {
          triggerReveal();
        }
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [experienceState, simulatedTargetTime, triggerReveal, markBirthdayRevealed]);

  const toggleDevMode = useCallback(() => {
    setIsDevMode(prev => !prev);
  }, []);

  // Theme state ('dark' | 'light')
  const [theme, setThemeState] = useState<AppTheme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LS_THEME_KEY) as AppTheme;
      if (saved === 'light' || saved === 'dark') return saved;
    }
    return 'dark';
  });

  const setTheme = useCallback((newTheme: AppTheme) => {
    setThemeState(newTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LS_THEME_KEY, newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      if (newTheme === 'light') {
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      }
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setTheme]);

  // Sync theme to DOM on mount and change
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    }
  }, [theme]);

  // 6 Secret Keys state
  const [secretKeys, setSecretKeys] = useState<SecretKeysState>(() => {
    const defaultKeys: SecretKeysState = {
      puzzle_5x5: false,
      femboy_clash: false,
      musical_master: false,
      stars_cosmic: false,
      music: false,
      sidepanel: false,
      special_message: false
    };

    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(LS_KEYS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          return {
            ...defaultKeys,
            ...parsed
          };
        }
      } catch {
        // ignore
      }
    }
    return defaultKeys;
  });

  const [recentKeyFlash, setRecentKeyFlash] = useState<KeyFlashNotification | null>(null);

  const clearKeyFlash = useCallback(() => {
    setRecentKeyFlash(null);
  }, []);

  const unlockSecretKey = useCallback((keyId: SecretKeyId) => {
    setSecretKeys(prev => {
      // Do NOT repeat if already unlocked!
      if (prev[keyId]) return prev;

      const updated = { ...prev, [keyId]: true };
      if (typeof window !== 'undefined') {
        localStorage.setItem(LS_KEYS_KEY, JSON.stringify(updated));
      }

      const meta = SECRET_KEYS_METADATA[keyId];
      const allDone = Object.values(updated).every(Boolean);

      setRecentKeyFlash({
        id: keyId,
        title: meta.title,
        icon: meta.icon,
        isAllCompleted: allDone
      });

      return updated;
    });
  }, []);

  const unlockedKeyCount = Object.values(secretKeys).filter(Boolean).length;
  const isAllSecretsUnlocked = Object.values(secretKeys).every(Boolean);
  const hasDiscoveredAnyKey = unlockedKeyCount > 0;

  // Draggable Josh Ball Profile (default active on desk)
  const [summonJoshBall, setSummonJoshBall] = useState<boolean>(true);
  const toggleJoshBall = useCallback(() => {
    setSummonJoshBall(prev => !prev);
  }, []);

  // Simulate countdown reaching 0 in X seconds (ticks at real-world 1s interval like 10s gate lock)
  const simulateCountdown = useCallback((seconds: number) => {
    if (seconds <= 0) {
      setSimulatedTargetTime(null);
      setIsSimulatedZero(true);
      triggerReveal();
    } else {
      setIsSimulatedZero(false);
      setSimulatedTargetTime(Date.now() + seconds * 1000);
      setExperienceState('countdown');
    }
  }, [triggerReveal]);

  const resetToLiveTime = useCallback(() => {
    setSimulatedTargetTime(null);
    setIsSimulatedZero(false);
    setHasRevealedBirthday(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LS_REVEALED_KEY);
      localStorage.removeItem(LS_KEYS_KEY);
    }
    const liveRemaining = calculateTimeRemaining(birthdayConfig.revealDate);
    setTimeRemaining(liveRemaining);

    // Reset secret keys on live time reset so developer can test achievement unlocks again
    const resetKeys: SecretKeysState = {
      puzzle_5x5: false,
      femboy_clash: false,
      musical_master: false,
      stars_cosmic: false,
      music: false,
      sidepanel: false,
      special_message: false
    };
    setSecretKeys(resetKeys);
    setRecentKeyFlash(null);

    if (!liveRemaining.isComplete) {
      setExperienceState('countdown');
      playTrackByType('countdown');
    }
  }, [playTrackByType]);

  return (
    <AppContext.Provider
      value={{
        experienceState,
        activeTab,
        timeRemaining,
        isDevMode,
        isSimulatedZero,
        hasEnteredSplash,
        hasRevealedBirthday,
        theme,
        secretKeys,
        isAllSecretsUnlocked,
        unlockedKeyCount,
        hasDiscoveredAnyKey,
        recentKeyFlash,
        summonJoshBall,
        gateVerified,
        gateInstalled,
        gateInstallTime,
        gateUserName,
        gateFriendName,
        isStandalone,
        isWebGateActive,
        gateRemainingSeconds,
        simulateStandalone,
        verifyGateCredentials,
        confirmGateInstallation,
        resetGateAuth,
        fastForwardGateLock,
        setGateLockCountdown,
        toggleSimulateStandalone,
        setHasEnteredSplash,
        setActiveTab,
        setExperienceState,
        triggerReveal,
        skipReveal,
        enterHub,
        toggleDevMode,
        toggleTheme,
        setTheme,
        unlockSecretKey,
        clearKeyFlash,
        setSummonJoshBall,
        toggleJoshBall,
        simulateCountdown,
        resetToLiveTime
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
