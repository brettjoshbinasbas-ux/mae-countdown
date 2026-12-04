# Mae's Birthday 💜 Countdown & Digital Scrapbook

A dreamy **light purple & pastel lavender** interactive birthday countdown, cozy music lounge, and digital scrapbook crafted exclusively for **Mae** (`Mae 💜` / `mae_pookie`). Built with React, TypeScript, Tailwind CSS v4, Framer Motion, and the HTML5 Web Audio API.

---

## ✨ Experience Overview

### 1. Starlit Lavender Terrace Countdown (Before May 20)
- **Open-Air Pastel Sky & Cloud Lounge**: Floating glass countdown capsules over a dreamy lavender evening horizon in the **Asia/Manila (PHT, UTC+8)** timezone.
- **Interactive Lounge Items**:
  - 🧋 **Taro Boba Milk** with cozy notes
  - 🔮 **Fortune Crystal Orb** for playful birthday fortunes
  - 🐱 **Catboy Plush** & 📼 **Neon Synth Cassette**
  - 🌿 **Lavender Terrarium**
- **Auto-Reveal**: Transitions smoothly into confetti, purple balloons, and the Birthday Reveal when the countdown hits zero.

### 2. Floating Island Navigation & Scrapbook Hub
- **Home 🏠**: Pastel welcome banner, quick-jump feature grid, and floating keepsake polaroids.
- **Letters 💌**: 6 interactive wax-sealed lavender envelopes with 3D unsealing animations, plus a hidden **Secret Golden Letter** unlocked by assembling all **7 Secret Keys**.
- **Memories & Gallery 📸**: Light purple polaroid grid with category filters, keyboard lightbox navigation, favorite hearts, milestone cards, and video slots (pre-loaded with lightweight SVG placeholders ready for Mae's photos & videos).
- **About You 💜**: 6 interactive profile spotlight cards exploring Mae's favorites.
- **Little Surprises 🎁**: Unwrap a lavender satin gift box, open the dedicated video player modal, play Catch the Stars, or browse the timeline.
- **Playlist 🎵**: Frosted lavender vinyl player with shuffle, scrubbable progress, volume control, built-in Web Audio ambient synth fallback, and a secret hidden track.
- **Games Corner 🎮**:
  1. **🐾 Femboy Hype Clash**: Chibi femboy clicker with funny banter, combo streaks, and *Ultimate Headpat Barrage*.
  2. **🎵 Purple Synth Harmony**: 4-lane *Rhythm Beats* note catcher + 8-key free-play synth piano.
  3. **🧩 Photo Slider Puzzle**: 3x3, 4x4, and 5x5 grids using custom purple vector art (ready for your own photos).
  4. **⭐ Cosmic Purple Stars**: Starlight catcher with hidden secret purple blossoms.
- **Special Message 💖**: A wax-sealed keepsake finale letter.

---

## 💻 Quick Start (Clone & Continue on Your Laptop)

### Prerequisites
- Node.js (v18+ recommended; verified on Node v24.14.0 / npm 11.9.0)

### Setup
```bash
git clone https://github.com/brettjoshbinasbas-ux/mae-countdown.git
cd mae-countdown
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### Developer Preview Mode
Append `?dev=true` to the URL (e.g. `http://localhost:5173/?dev=true`) or click the magic wand icon in the top bar to:
- Fast-forward or bypass the access gate timer for testing
- Simulate `5s` or `1m` countdown reveals live
- Jump directly to any tab in the Birthday Hub

---

## 📁 Adding Mae's Songs, Photos & Videos Later

Clean folder structures with `.gitkeep` markers and purple SVG placeholders are already set up under `public/assets/`. Built-in Web Audio synth fallbacks ensure the music player and mini-games work cleanly even before MP3s are added.

See [`MAE_ASSET_GUIDE.md`](./MAE_ASSET_GUIDE.md) for exact folder paths and step-by-step instructions on dropping in Mae's real MP3s, photos, and videos.

---

## 🏗️ Production Build
```bash
npm run build
```
Outputs the optimized static bundle into `dist/`.
