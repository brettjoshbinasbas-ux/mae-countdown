import React, { useState, useEffect, useRef } from 'react';
import { initialGallery } from '../../../content/gallery';
import { timelineMemories } from '../../../content/memories';
import type { GalleryCategory, GalleryItem } from '../../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '../../../audio/AudioContext';
import { useApp } from '../../../context/AppContext';
import {
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Video,
  Play,
  Sparkles,
  Clock,
  Film,
  Camera
} from 'lucide-react';

interface GalleryViewProps {
  defaultCategory?: GalleryCategory;
}

const LS_FAVORITES_KEY = 'mae_bd_gallery_favorites';

export const GalleryView: React.FC<GalleryViewProps> = ({ defaultCategory = 'All' }) => {
  const { pauseForVideo, resumeAfterVideo } = useAudio();
  const { theme } = useApp();
  const [activeTabFilter, setActiveTabFilter] = useState<string>('all');
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState<GalleryCategory>(defaultCategory);
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LS_FAVORITES_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});

  // Video clips list
  const videoClips = [
    {
      id: 'video-main',
      title: 'A Little Birthday Message & Video Clip 🎬',
      caption: 'A heartfelt surprise recording with laughter, sweet wishes, and genuine birthday memories for Mae.',
      src: '/assets/video/birthday-message.mp4',
      date: 'Birthday Milestone',
      tag: 'Special Video'
    },
    {
      id: 'video-slot-2',
      title: 'Fun Moments & Bloopers 💜',
      caption: '[Slot available] Easily drop your funny moments, voice clips, or video snippets into public/assets/video/!',
      src: '/assets/video/birthday-message.mp4',
      date: 'Moments',
      tag: 'Bloopers'
    }
  ];

  const photoCategories: GalleryCategory[] = [
    'All',
    'You',
    'Friends',
    'Singing',
    'Roblox',
    'Drawings',
    'Others'
  ];

  const filteredPhotos = initialGallery.filter(
    (item) => selectedPhotoCategory === 'All' || item.category === selectedPhotoCategory
  );

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavorites((prev) => {
      const updated = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      localStorage.setItem(LS_FAVORITES_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeItem) return;
      if (e.key === 'Escape') setActiveItem(null);
      if (e.key === 'ArrowRight') navigateLightbox('next');
      if (e.key === 'ArrowLeft') navigateLightbox('prev');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeItem]);

  const navigateLightbox = (dir: 'next' | 'prev') => {
    if (!activeItem) return;
    const currentIndex = filteredPhotos.findIndex((it) => it.id === activeItem.id);
    if (currentIndex === -1) return;
    const nextIndex =
      dir === 'next'
        ? (currentIndex + 1) % filteredPhotos.length
        : (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setActiveItem(filteredPhotos[nextIndex]);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Heading Section */}
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-xs font-semibold text-purple-700 dark:text-purple-200 shadow-xs border border-purple-300/30">
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
          <span>Memories, Photos & Video Clips 💜</span>
          <Sparkles className="w-3.5 h-3.5 text-purple-500" />
        </div>
        <h1 className={`font-cursive text-5xl sm:text-6xl ${
          theme === 'dark' ? 'text-[#FAF5FF] drop-shadow-[0_2px_15px_rgba(216,180,254,0.3)]' : 'text-[#2E1065]'
        }`}>
          Our Memories & Gallery ♡
        </h1>
        <p className={`text-xs sm:text-sm font-cozy ${
          theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
        }`}>
          Photos, drawings, goofy videos, and milestone moments.
        </p>
      </div>

      {/* 2. Top Unified Section Switchers */}
      <div className="flex items-center justify-center flex-wrap gap-2 pt-1">
        {[
          { id: 'all', label: 'All Memories', icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'videos', label: 'Goofy Videos 🎬', icon: <Film className="w-3.5 h-3.5" /> },
          { id: 'photos', label: 'Photos & Art 📸', icon: <Camera className="w-3.5 h-3.5" /> },
          { id: 'timeline', label: 'Timeline & Milestones 📖', icon: <Clock className="w-3.5 h-3.5" /> }
        ].map((tab) => {
          const isSelected = activeTabFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTabFilter(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-purple-600 text-white shadow-md scale-105 border border-purple-300/40'
                  : theme === 'dark'
                    ? 'bg-[#1C0B36]/80 border border-purple-400/30 text-purple-200 hover:bg-purple-900/50'
                    : 'bg-white border border-purple-200 text-purple-900 hover:bg-purple-50'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. GOOFY VIDEOS & CLIPS SECTION */}
      {(activeTabFilter === 'all' || activeTabFilter === 'videos') && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-purple-200 pb-2">
            <div className="flex items-center gap-2">
              <Film className="w-4 h-4 text-purple-600 dark:text-purple-300" />
              <h2 className={`font-serif-display font-bold text-lg ${
                theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
              }`}>
                Goofy Videos & Special Clips 🎬
              </h2>
            </div>
            <span className={`text-xs font-cozy ${theme === 'dark' ? 'text-purple-300/70' : 'text-purple-700'}`}>
              {videoClips.length} clips to smile about
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {videoClips.map((clip) => (
              <motion.div
                key={clip.id}
                whileHover={{ y: -4 }}
                className={`rounded-3xl border shadow-md p-4 sm:p-5 flex flex-col justify-between overflow-hidden transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white'
                    : 'bg-white border-purple-200 text-purple-950'
                }`}
              >
                <div>
                  {/* Video Player Box with Placeholder Fallback */}
                  <div className="w-full aspect-video rounded-2xl bg-[#190933] border border-purple-400/20 overflow-hidden relative shadow-inner mb-4 flex items-center justify-center">
                    {!failedVideos[clip.id] ? (
                      <video
                        controls
                        playsInline
                        preload="metadata"
                        poster="/assets/images/placeholders/birthday-crown.svg"
                        src={clip.src}
                        onPlay={pauseForVideo}
                        onPause={resumeAfterVideo}
                        onEnded={resumeAfterVideo}
                        onError={() => setFailedVideos((prev) => ({ ...prev, [clip.id]: true }))}
                        className="w-full h-full object-contain"
                      >
                        Your browser does not support video playback.
                      </video>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#1E0B36] text-white">
                        <div className="w-12 h-12 rounded-2xl bg-purple-500/30 border border-purple-300/40 flex items-center justify-center mb-2.5 shadow-md">
                          <Video className="w-6 h-6 text-purple-200" />
                        </div>
                        <span className="font-bold text-sm text-[#FAF5FF]">
                          Ready for Mae's Video 💜
                        </span>
                        <p className="text-[11px] text-purple-200/75 font-mono mt-1 max-w-xs">
                          Drop your clip into <span className="text-purple-100 underline">public/assets/video/birthday-message.mp4</span> when ready!
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Header & Tag */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full ${
                      theme === 'dark' ? 'bg-purple-500/25 text-purple-200' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {clip.tag}
                    </span>
                    <span className={`text-xs font-mono ${theme === 'dark' ? 'text-purple-300/70' : 'text-purple-600'}`}>
                      {clip.date}
                    </span>
                  </div>

                  <h3 className={`font-serif-display font-bold text-base ${
                    theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
                  }`}>
                    {clip.title}
                  </h3>
                  <p className={`text-xs font-cozy mt-1 leading-relaxed ${
                    theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
                  }`}>
                    {clip.caption}
                  </p>
                </div>

                <div className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] ${
                  theme === 'dark' ? 'border-purple-400/20 text-purple-300/60' : 'border-purple-100 text-purple-600'
                }`}>
                  <span>✨ Playback automatically pauses background music</span>
                  <span>Mae 💜</span>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* 4. MILESTONE TIMELINE SECTION */}
      {(activeTabFilter === 'all' || activeTabFilter === 'timeline') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b border-purple-200 pb-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600 dark:text-purple-300" />
              <h2 className={`font-serif-display font-bold text-lg ${
                theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
              }`}>
                Milestones & Memory Timeline 📖
              </h2>
            </div>
            <span className={`text-xs font-cozy ${theme === 'dark' ? 'text-purple-300/70' : 'text-purple-700'}`}>
              Chapters of joy
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {timelineMemories.map((milestone) => (
              <motion.div
                key={milestone.id}
                whileHover={{ y: -4 }}
                className={`p-5 rounded-2xl border shadow-sm flex flex-col justify-between transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#1C0B36]/80 border-purple-400/30 text-white'
                    : 'bg-white border-purple-200 text-purple-950'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      theme === 'dark' ? 'bg-purple-500/25 text-purple-200' : 'bg-purple-100 text-purple-800'
                    }`}>
                      {milestone.badge}
                    </span>
                    <span className={`text-xs font-mono ${theme === 'dark' ? 'text-purple-300/70' : 'text-purple-600'}`}>
                      {milestone.date}
                    </span>
                  </div>
                  <h3 className={`font-serif-display font-bold text-base ${
                    theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
                  }`}>
                    {milestone.title}
                  </h3>
                  <p className={`text-xs font-cozy mt-2 leading-relaxed ${
                    theme === 'dark' ? 'text-purple-200/80' : 'text-purple-900/80'
                  }`}>
                    {milestone.description}
                  </p>
                </div>
                <div className={`mt-4 pt-2 border-t text-[10px] font-handwriting ${
                  theme === 'dark' ? 'border-purple-400/20 text-purple-300/60' : 'border-purple-100 text-purple-700'
                }`}>
                  Cherished forever 💜
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* 5. PHOTO & ART GALLERY SECTION */}
      {(activeTabFilter === 'all' || activeTabFilter === 'photos') && (
        <section className="space-y-4 pt-4">
          <div className="flex items-center justify-between border-b border-purple-200 pb-2">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-purple-600 dark:text-purple-300" />
              <h2 className={`font-serif-display font-bold text-lg ${
                theme === 'dark' ? 'text-[#FAF5FF]' : 'text-purple-950'
              }`}>
                Art, Drawings & Photo Polaroids 📸
              </h2>
            </div>
            <span className="text-xs text-purple-600 dark:text-purple-300 font-cozy">
              {filteredPhotos.length} moments captured
            </span>
          </div>

          {/* Subcategory Pills for Photos */}
          <div className="flex items-center justify-center flex-wrap gap-2 pt-1">
            {photoCategories.map((cat) => {
              const isSelected = selectedPhotoCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedPhotoCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-600 text-white shadow-xs'
                      : 'bg-white border border-purple-200 text-purple-800 hover:bg-purple-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Polaroid Photo Cards Grid with Real Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
            {filteredPhotos.map((item) => {
              const isFav = favorites.includes(item.id);
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -6, rotate: 1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveItem(item)}
                  className="polaroid-card p-3 rounded-xl border border-purple-100 flex flex-col justify-between cursor-pointer group relative bg-white shadow-sm"
                >
                  {/* Photo Area */}
                  <div className="w-full aspect-square rounded-lg bg-[#2E1065] overflow-hidden relative shadow-inner flex items-center justify-center">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    )}

                    {/* Subtle Hover overlay */}
                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[11px] text-white font-mono bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-xs">
                        View Memory 🔍
                      </span>
                    </div>
                  </div>

                  {/* Polaroid Caption & Details */}
                  <div className="pt-2.5 px-1 flex items-center justify-between">
                    <div className="min-w-0 flex-1 pr-2">
                      <h3 className="font-handwriting text-base font-bold text-purple-950 leading-tight truncate">
                        {item.title}
                      </h3>
                      <p className="text-[10px] text-purple-600 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-2.5 h-2.5 flex-shrink-0" />
                        <span className="truncate">{item.date || 'Special Memory'}</span>
                      </p>
                    </div>

                    {/* Favorite Heart Button */}
                    <button
                      onClick={(e) => toggleFavorite(item.id, e)}
                      className="p-1.5 rounded-full hover:bg-pink-50 transition cursor-pointer flex-shrink-0"
                      title={isFav ? 'Liked' : 'Favorite'}
                      aria-label="Favorite memory"
                    >
                      <Heart
                        className={`w-4 h-4 transition ${
                          isFav
                            ? 'fill-rose-500 text-rose-500 scale-110'
                            : 'text-gray-300 hover:text-rose-400'
                        }`}
                      />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      )}

      {/* 6. Lightbox Expanded View Modal */}
      <AnimatePresence>
        {activeItem && (
          <div
            onClick={() => setActiveItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-white rounded-3xl overflow-y-auto md:overflow-hidden shadow-2xl border border-purple-200 flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveItem(null)}
                className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition cursor-pointer"
                aria-label="Close Lightbox"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left: High-Res Photo Canvas */}
              <div className="w-full md:w-3/5 min-h-[220px] sm:min-h-[300px] md:min-h-[460px] bg-black p-4 flex items-center justify-center relative flex-shrink-0 overflow-hidden">
                {activeItem.image ? (
                  <img
                    src={activeItem.image}
                    alt={activeItem.title}
                    className="max-w-full max-h-[440px] object-contain rounded-lg shadow-lg"
                  />
                ) : (
                  <div className="text-white text-center">
                    <span className="text-4xl">📸</span>
                    <p className="mt-2 text-sm">{activeItem.title}</p>
                  </div>
                )}

                {/* Left & Right Lightbox Arrows */}
                <button
                  onClick={() => navigateLightbox('prev')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white transition cursor-pointer"
                  aria-label="Previous Photo"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => navigateLightbox('next')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white transition cursor-pointer"
                  aria-label="Next Photo"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              {/* Right: Photo Details & Caption */}
              <div className="w-full md:w-2/5 p-6 sm:p-8 flex flex-col justify-between bg-[#FFFDF9] overflow-y-auto">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 uppercase tracking-wider font-mono">
                      {activeItem.category}
                    </span>
                    <span className="text-xs text-purple-600 font-cozy">
                      {activeItem.date || 'May 20'}
                    </span>
                  </div>

                  <h2 className="font-serif-display text-2xl text-purple-950 font-bold mb-3">
                    {activeItem.title}
                  </h2>

                  <p className="text-sm text-purple-900/80 font-cozy leading-relaxed mb-4">
                    {activeItem.caption}
                  </p>

                  {/* Tags */}
                  {activeItem.tags && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {activeItem.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[11px] px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 font-mono"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Action Bar */}
                <div className="pt-4 border-t border-purple-100 flex items-center justify-between">
                  <button
                    onClick={() => toggleFavorite(activeItem.id)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-purple-700 hover:text-rose-500 transition cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        favorites.includes(activeItem.id)
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-gray-400'
                      }`}
                    />
                    <span>
                      {favorites.includes(activeItem.id) ? 'Favorited' : 'Add to Favorites'}
                    </span>
                  </button>

                  <span className="text-[11px] text-purple-400 font-cozy">
                    {filteredPhotos.findIndex((it) => it.id === activeItem.id) + 1} of{' '}
                    {filteredPhotos.length}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};