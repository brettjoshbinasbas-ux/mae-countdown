import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAudio } from '../../audio/AudioContext';
import type { PageTab } from '../../types';
import {
  Sparkles,
  Eye,
  Clock,
  FastForward,
  Music,
  X,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Smartphone,
  ShieldAlert
} from 'lucide-react';

export const DevPreviewBar: React.FC = () => {
  const {
    experienceState,
    activeTab,
    isDevMode,
    gateVerified,
    gateInstalled,
    gateInstallTime,
    isStandalone,
    simulateStandalone,
    resetGateAuth,
    fastForwardGateLock,
    setGateLockCountdown,
    toggleSimulateStandalone,
    setActiveTab,
    setExperienceState,
    triggerReveal,
    skipReveal,
    simulateCountdown,
    resetToLiveTime,
    toggleDevMode
  } = useApp();

  const { playTrackByType } = useAudio();
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!isDevMode) return null;

  const tabs: { id: PageTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'letters', label: 'Letters' },
    { id: 'memories', label: 'Memories' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'about', label: 'About You' },
    { id: 'surprises', label: 'Surprises' },
    { id: 'playlist', label: 'Playlist' },
    { id: 'games', label: 'Games' },
    { id: 'special', label: 'Special Message' }
  ];

  return (
    <aside
      aria-label="Developer Preview Panel"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[95vw] max-w-4xl bg-[#130722]/95 backdrop-blur-xl border border-purple-400/40 rounded-2xl shadow-2xl text-xs text-[#FAF5FF] transition-all overflow-hidden"
    >
      {/* Dev Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-gradient-to-r from-purple-900/80 to-[#130722]/90 border-b border-purple-400/25">
        <div className="flex items-center gap-2 flex-wrap">
          <Sparkles className="w-4 h-4 text-purple-300 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="font-semibold tracking-wider text-purple-200 uppercase text-[11px]">
            Developer Preview Mode
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 border border-purple-400/30 text-purple-200">
            State: <b className="text-white uppercase">{experienceState}</b>
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/40 border border-purple-400/20 text-purple-200">
            Gate: {gateVerified ? 'Auth ✓' : 'Name Prompt'} | {gateInstalled ? 'Install ✓' : 'Install Needed'} | {isStandalone ? 'App Mode 📱' : 'Web Tab 🌐'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 hover:text-purple-300 transition cursor-pointer"
            title={isCollapsed ? 'Expand Panel' : 'Collapse Panel'}
          >
            {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleDevMode}
            className="p-1 hover:text-red-400 transition cursor-pointer"
            title="Exit Developer Preview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-3.5 flex flex-col gap-2.5">
          {/* Row 0: Gate & Auth Testing Tools */}
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-black/30 border border-purple-400/20">
            <span className="text-purple-300 font-bold text-[11px] flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
              <span>Gate Testing:</span>
            </span>

            <button
              onClick={resetGateAuth}
              className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-200 hover:bg-rose-900/70 transition flex items-center gap-1 cursor-pointer font-medium"
              title="Clean submitted Name, Friend and Install info to test the gateway from scratch"
            >
              <RotateCcw className="w-3 h-3 text-rose-300" />
              <span>🧹 Reset Auth & Install Info</span>
            </button>

            <button
              onClick={fastForwardGateLock}
              className="px-2.5 py-1 rounded-lg bg-purple-950/70 border border-purple-400/40 text-purple-200 hover:bg-purple-900/80 transition flex items-center gap-1 cursor-pointer font-medium"
              title="Fast-forward 20 minutes so website unlocks immediately"
            >
              <FastForward className="w-3 h-3 text-purple-300" />
              <span>⏩ Fast-Forward 20m Lock</span>
            </button>

            <button
              onClick={() => setGateLockCountdown(10)}
              className="px-2.5 py-1 rounded-lg bg-indigo-950/60 border border-indigo-400/40 text-indigo-200 hover:bg-indigo-900/70 transition flex items-center gap-1 cursor-pointer font-medium"
              title="Set lock timer to 10 seconds to watch it count down and auto-unlock live"
            >
              <Clock className="w-3 h-3 text-indigo-300" />
              <span>⏳ 10s Gate Lock</span>
            </button>

            <button
              onClick={toggleSimulateStandalone}
              className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1 cursor-pointer font-medium ${
                simulateStandalone
                  ? 'bg-emerald-900/70 border-emerald-400 text-emerald-200'
                  : 'bg-white/5 border-purple-400/30 text-purple-200 hover:bg-white/10'
              }`}
              title="Toggle simulated standalone PWA app mode"
            >
              <Smartphone className="w-3 h-3" />
              <span>Simulate App: {simulateStandalone ? 'ON (PWA)' : 'OFF (Web)'}</span>
            </button>
          </div>

          {/* Row 1: Main State Switchers & Simulation */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-purple-200/70 font-medium">Flow Simulation:</span>
            
            <button
              onClick={() => {
                resetToLiveTime();
                setExperienceState('countdown');
              }}
              className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                experienceState === 'countdown'
                  ? 'bg-purple-700 border-purple-300 text-white font-semibold shadow'
                  : 'bg-[#190A2E] border-purple-400/30 text-purple-200 hover:border-purple-300'
              }`}
            >
              <Clock className="w-3 h-3 text-purple-300" />
              Countdown Screen
            </button>

            <button
              onClick={() => simulateCountdown(60)}
              className="px-2.5 py-1 rounded-lg border border-purple-400/60 bg-purple-500/20 text-[#FAF5FF] hover:bg-purple-500/30 transition flex items-center gap-1.5 cursor-pointer font-medium"
              title="Set countdown to 60 seconds (1 min) to watch final minute and auto-transition to Reveal"
            >
              <Clock className="w-3 h-3 text-purple-300" />
              <span>⏱️ 1 Min to Reveal</span>
            </button>

            <button
              onClick={() => simulateCountdown(5)}
              className="px-2.5 py-1 rounded-lg border border-pink-400/60 bg-pink-500/20 text-[#FAF5FF] hover:bg-pink-500/30 transition flex items-center gap-1.5 cursor-pointer"
              title="Set countdown to 5 seconds to test real-time transition to Reveal"
            >
              <FastForward className="w-3 h-3 text-pink-300" />
              <span>Simulate 5s to Reveal</span>
            </button>

            <button
              onClick={triggerReveal}
              className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                experienceState === 'reveal'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold border-white'
                  : 'bg-[#190A2E] border-purple-400/30 text-purple-200 hover:border-purple-300'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              Trigger Birthday Reveal
            </button>

            <button
              onClick={skipReveal}
              className={`px-2.5 py-1 rounded-lg border transition flex items-center gap-1.5 cursor-pointer ${
                experienceState === 'hub'
                  ? 'bg-purple-600 border-white text-white font-bold'
                  : 'bg-[#190A2E] border-purple-400/30 text-purple-200 hover:border-purple-300'
              }`}
            >
              <Eye className="w-3 h-3" />
              Birthday Hub (Unlock All)
            </button>

            <button
              onClick={resetToLiveTime}
              className="ml-auto px-2 py-1 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 hover:bg-red-900/50 transition cursor-pointer"
              title="Reset back to accurate real-time countdown"
            >
              Reset to Live Time
            </button>
          </div>

          {/* Row 2: Direct Page Jump (when exploring Hub) */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-purple-400/15">
            <span className="text-purple-200/70 font-medium mr-1">Direct Page Jump:</span>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setExperienceState('hub');
                  setActiveTab(tab.id);
                }}
                className={`px-2 py-0.5 rounded text-[11px] transition cursor-pointer ${
                  experienceState === 'hub' && activeTab === tab.id
                    ? 'bg-purple-300 text-purple-950 font-bold shadow'
                    : 'bg-purple-900/50 text-purple-200 hover:text-white hover:bg-purple-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Row 3: Quick Audio Switch */}
          <div className="flex items-center gap-2 pt-1 border-t border-purple-400/15 text-[11px]">
            <Music className="w-3 h-3 text-purple-400" />
            <span className="text-purple-300/60">Music Test:</span>
            <button
              onClick={() => playTrackByType('countdown')}
              className="hover:underline text-purple-200 cursor-pointer"
            >
              Play Countdown BGM
            </button>
            <span className="text-purple-300/30">•</span>
            <button
              onClick={() => playTrackByType('birthday')}
              className="hover:underline text-purple-200 cursor-pointer"
            >
              Play Birthday BGM
            </button>
            <span className="text-purple-300/30">•</span>
            <button
              onClick={() => playTrackByType('playlist')}
              className="hover:underline text-purple-200 cursor-pointer"
            >
              Play Playlist Track
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};