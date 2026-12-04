import React from 'react';
import { useApp } from '../../../context/AppContext';
import { Mail, Image, Gift, HeartHandshake, Sparkles, ArrowRight, Gamepad2, Music2 } from 'lucide-react';
import { motion } from 'framer-motion';

export const HomeView: React.FC = () => {
  const { setActiveTab, theme } = useApp();

  const featureCards = [
    {
      tab: 'letters' as const,
      title: 'Letters for You ♡',
      desc: 'Beautifully sealed envelopes filled with warm words & cherished notes.',
      icon: <Mail className="w-6 h-6 text-[#C084FC]" />,
      badge: 'Interactive Envelopes',
      gradient: 'from-[#2D124D] to-[#1C0A36]'
    },
    {
      tab: 'games' as const,
      title: 'Games Corner 🎮',
      desc: 'Femboy Hype Clash, Purple Synth Harmony, Photo Puzzle & Cosmic Stars!',
      icon: <Gamepad2 className="w-6 h-6 text-[#FDE047]" />,
      badge: '4 Interactive Games',
      gradient: 'from-[#3B1566] to-[#1C0A36]'
    },
    {
      tab: 'gallery' as const,
      title: 'Our Memories ♡',
      desc: 'Polaroid snapshots, fun hangouts, music clips & favorite moments.',
      icon: <Image className="w-6 h-6 text-[#F472B6]" />,
      badge: 'Photo Lightbox',
      gradient: 'from-[#2D124D] to-[#1C0A36]'
    },
    {
      tab: 'surprises' as const,
      title: 'Little Surprises ♡',
      desc: 'Unwrap your gift present, watch the video & discover secret milestones.',
      icon: <Gift className="w-6 h-6 text-[#A855F7]" />,
      badge: 'Surprises & Gifts',
      gradient: 'from-[#3B1566] to-[#1C0A36]'
    },
    {
      tab: 'playlist' as const,
      title: 'Birthday Playlist 🎵',
      desc: 'Spinning vinyl record player with cozy songs & hidden secret tracks.',
      icon: <Music2 className="w-6 h-6 text-[#C084FC]" />,
      badge: 'Vinyl Player',
      gradient: 'from-[#2D124D] to-[#1C0A36]'
    },
    {
      tab: 'special' as const,
      title: 'Special Message ♡',
      desc: 'The emotional finale letter created with all our heart just for Mae.',
      icon: <HeartHandshake className="w-6 h-6 text-[#F472B6]" />,
      badge: 'Grand Finale',
      gradient: 'from-[#3B1566] to-[#1C0A36]'
    }
  ];

  return (
    <div className="space-y-8 pb-10 font-cozy">
      
      {/* 1. Main Birthday Scrapbook Welcome Banner */}
      <div className={`relative rounded-3xl border p-6 sm:p-10 shadow-[0_15px_35px_rgba(139,92,246,0.15)] overflow-hidden transition-colors ${
        theme === 'dark'
          ? 'bg-gradient-to-r from-[#17082A] via-[#2A104E] to-[#130624] border-[#8B5CF6]/40 text-white'
          : 'bg-gradient-to-r from-[#FAF5FF] via-[#F3E8FF] to-[#FAF5FF] border-[#8B5CF6]/30 text-[#1D0B38]'
      }`}>
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#C084FC]/25 to-transparent rounded-full pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-gradient-to-tr from-[#9333EA]/20 to-transparent rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          
          {/* Left Text / Greeting */}
          <div className="text-center md:text-left space-y-3 max-w-xl">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
              theme === 'dark' ? 'bg-purple-900/40 text-[#E9D5FF] border border-[#8B5CF6]/30' : 'bg-purple-100 text-[#6B21A8]'
            }`}>
              <Sparkles className="w-3.5 h-3.5 text-[#FDE047]" />
              <span>Welcome to your digital scrapbook</span>
            </div>

            <h1 className={`font-cursive text-5xl sm:text-7xl leading-tight ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-[#2D124D]'
            }`}>
              Happy Birthday, Mae ♡
            </h1>

            <p className={`text-sm sm:text-base leading-relaxed ${
              theme === 'dark' ? 'text-[#E9D5FF]/90' : 'text-[#4C1D95]'
            }`}>
              A handcrafted collection of letters, memories, and little surprises for someone truly wonderful. Take your time, wander through each corner, and enjoy everything prepared with love. 💜
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                onClick={() => setActiveTab('letters')}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#9333EA] to-[#C084FC] hover:brightness-110 text-white text-xs sm:text-sm font-semibold shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <span>Read Your Letters</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTab('games')}
                className="px-5 py-2.5 rounded-full bg-[#2D124D] hover:bg-[#3D1868] border border-[#C084FC]/40 text-white text-xs sm:text-sm font-semibold shadow-md transition flex items-center gap-2 cursor-pointer"
              >
                <span>Play Games 🐾</span>
              </button>

              <button
                onClick={() => setActiveTab('about')}
                className={`px-5 py-2.5 rounded-full border text-xs sm:text-sm font-medium transition cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                    : 'bg-white border-[#8B5CF6]/40 text-[#2D124D] hover:bg-[#FDF4FF]'
                }`}
              >
                About You ✨
              </button>
            </div>
          </div>

          {/* Right Scrapbook Graphic (Polaroid & Bow cluster) */}
          <div className="relative flex items-center justify-center">
            <div className="absolute -top-6 -left-6 text-3xl animate-float">💜✨</div>
            
            <div className="polaroid-card p-3 rounded-xl rotate-3 max-w-[210px] border border-purple-100 shadow-xl bg-white text-[#1D0B38]">
              <div className="w-full h-36 rounded-lg bg-gradient-to-tr from-[#6B21A8] via-[#9333EA] to-[#C084FC] flex flex-col items-center justify-center text-white text-center p-3 shadow-inner">
                <span className="text-4xl mb-1">👑</span>
                <span className="font-semibold text-xs tracking-wide">Birthday Queen</span>
                <span className="text-[10px] text-[#FAF5FF]">Mae's Special Day 💜</span>
              </div>
              <p className="font-handwriting text-sm text-[#2D124D] text-center mt-2 font-bold">
                For our sweetest Mae 💜
              </p>
            </div>

            <div className="absolute -bottom-3 -right-3 text-2xl">🎀</div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Feature Navigation Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className={`text-lg font-bold font-sans ${
              theme === 'dark' ? 'text-[#FAF5FF]' : 'text-[#2D124D]'
            }`}>
              Explore Your Gifts
            </h2>
            <p className={`text-xs ${
              theme === 'dark' ? 'text-[#E9D5FF]/70' : 'text-[#6B21A8]'
            }`}>
              Click any section below to jump directly into your scrapbook.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featureCards.map((card) => (
            <motion.div
              key={card.tab}
              whileHover={{ y: -4, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setActiveTab(card.tab)}
              className={`p-5 rounded-3xl border transition-all cursor-pointer shadow-sm relative overflow-hidden group ${
                theme === 'dark'
                  ? `bg-gradient-to-br ${card.gradient} border-[#8B5CF6]/30 hover:border-[#C084FC]`
                  : 'bg-white hover:bg-[#FAF5FF] border-[#8B5CF6]/20 hover:border-[#8B5CF6]'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 rounded-2xl bg-purple-900/30 border border-purple-400/20 shadow-xs">
                  {card.icon}
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-purple-500/20 text-[#E9D5FF] border border-purple-400/30">
                  {card.badge}
                </span>
              </div>

              <h3 className={`font-bold text-base mb-1 transition-colors ${
                theme === 'dark' ? 'text-white group-hover:text-[#C084FC]' : 'text-[#2D124D] group-hover:text-[#7C3AED]'
              }`}>
                {card.title}
              </h3>
              <p className={`text-xs line-clamp-2 ${
                theme === 'dark' ? 'text-[#E9D5FF]/80' : 'text-[#581C87]'
              }`}>
                {card.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
