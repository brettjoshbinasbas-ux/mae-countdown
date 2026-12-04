# 💜 Mae's Birthday Countdown — Asset & Customization Guide

Welcome to **Mae's Birthday Countdown & Digital Scrapbook**! This guide details where each piece of media lives so you can drop in photos, songs, and videos whenever you have them ready.

---

## 📁 Asset Folder Structure

All media files are stored in `public/assets/`:

```
public/assets/
├── audio/
│   ├── countdown/
│   │   └── countdown.mp3             # Background song playing during the countdown
│   ├── birthday/
│   │   └── reveal.mp3                # Celebratory song playing during the birthday reveal
│   └── playlist/
│       └── *.mp3                     # All playlist songs for the vinyl record player
│
├── images/
│   ├── gallery/
│   │   └── *.jpg / *.png / *.webp    # Photos & screenshots for the scrapbook gallery & puzzles
│   ├── profile/
│   │   └── *.jpg / *.png             # Images featured inside the "About You" detail cards
│   ├── memories/
│   │   └── *.jpg / *.png             # Timeline & milestone photos
│   └── decorations/
│       └── *.svg / *.png             # Ribbons, stickers, and decorative elements
│
└── video/
    └── birthday-message.mp4          # The special surprise video in the "Little Surprises" hub
```

---

## 🎵 1. Songs & Audio

### Where to put files:
- **Countdown Ambient Track**: Place your favorite cozy chill track at `public/assets/audio/countdown/countdown.mp3`.
- **Reveal Track**: Place the celebratory song at `public/assets/audio/birthday/reveal.mp3`.
- **Playlist Tracks**: Drop any number of `.mp3` files into `public/assets/audio/playlist/`.

### Registering new songs in the playlist:
Open `src/content/playlist.ts` and add an entry to `playlistTracks`:
```typescript
{
  id: 'song-id',
  title: 'Song Title',
  artist: 'Artist Name',
  duration: 180, // Duration in seconds (e.g. 3 mins = 180)
  src: '/assets/audio/playlist/YourSong.mp3',
  cover: '/assets/images/gallery/your_cover.jpg',
  tag: 'Mae\'s Favorite 💜'
}
```
*Note: If no custom MP3s are provided, the app automatically falls back to the built-in Web Audio ambient music-box synthesizer, ensuring smooth audio with zero missing file errors.*

---

## 📸 2. Pictures & Photos

### Where to put files:
- Drop pictures into `public/assets/images/gallery/`.
- Recommended formats: `.jpg`, `.png`, `.webp`.

### Adding pictures to the Polaroid Gallery:
Open `src/content/gallery.ts` and add an entry:
```typescript
{
  id: 'gal-custom-1',
  title: 'Memory Title',
  category: 'You', // Options: 'All' | 'You' | 'Friends' | 'Singing' | 'Roblox' | 'Drawings' | 'Others'
  date: 'Month Year',
  caption: 'Your personal caption or joke here...',
  image: '/assets/images/gallery/my_photo.jpg',
  aspectRatio: 'square', // Options: 'square' | 'portrait' | 'landscape'
  tags: ['Fun', 'Memories', 'Mae']
}
```

### Photo Slider Puzzle:
The puzzle game automatically uses images defined in `src/components/hub/games/ImagePuzzleGame.tsx`. To use your own photo as a puzzle, update the `PUZZLE_IMAGES` list with your file path.

---

## 🎬 3. Special Surprise Video

### Where to put files:
- Drop your video file at `public/assets/video/birthday-message.mp4`.
- The video player modal in the "Little Surprises" view will automatically load this file. When played, it smoothly pauses background music and resumes when closed!

---

## ⚙️ 4. Birthday Date & Configuration

To adjust Mae's birthday date, greeting headers, or handles:
Open `src/content/birthdayConfig.ts`:
```typescript
export const birthdayConfig: BirthdayConfig = {
  recipientName: "Mae",
  username: "Mae 💜",
  handle: "mae_pookie",
  birthdayMonth: 5,
  birthdayDay: 20,
  revealDate: "2027-05-20T00:00:00+08:00", // Change to Mae's exact birthday timestamp
  timezone: "Asia/Manila",
  ...
};
```

---

## 🕹️ 5. Mini-Games Summary

1. **Femboy Hype Clash 🐾**:
   - High-energy tap-clash game against the cute Chibi Femboy challenger.
   - Spacebar or tap to build combos, charge the Ultimate Headpat Barrage, and unlock the **Femboy Champion Key**!
2. **Purple Synth Harmony 🎵**:
   - **Rhythm Beats Mode**: Catch falling purple crystal notes to play melodies (Happy Birthday, Starlight) with accuracy scoring and combos.
   - **Free Piano Mode**: Interactive 8-key neon synth piano.
   - Reaching a 12x combo unlocks the **Harmonic Maestro Key**!
3. **Photo Slider Puzzle 🧩**:
   - 3x3, 4x4, and 5x5 sliding tile puzzle with preview blueprint and shuffle controls.
   - Solving 5x5 unlocks the **Master Architect Key**!
4. **Cosmic Purple Stars ⭐**:
   - Catch twinkling stars and spot 3 secret purple blossoms to unlock the **Cosmic Blossom Key**!

---

## 🪄 6. Developer Preview Mode

Visit `http://localhost:5173/?dev=true` or press `Ctrl + Shift + D`:
- Fast-forward the countdown to 5 seconds to test the confetti reveal sequence.
- Jump straight to any page in the Birthday Hub.
- Test unlock keys, audio switcher, and simulation controls.
