import type { SurpriseItem } from '../types';

export const surpriseItems: SurpriseItem[] = [
  {
    id: 'surprise-gift',
    title: 'Open a Gift',
    type: 'gift',
    icon: 'Gift',
    description: 'A special wrapped present tied with a delicate purple silk ribbon.',
    badge: 'Tap to Unwrap'
  },
  {
    id: 'surprise-video',
    title: 'A Special Video',
    type: 'video',
    icon: 'Video',
    description: 'A dedicated video message recorded with love and cheers.',
    badge: 'Video Player'
  },
  {
    id: 'surprise-game',
    title: 'Catch the Stars',
    type: 'game',
    icon: 'Sparkles',
    description: 'Collect twinkling stars falling from the midnight sky to fill the birthday meter.',
    badge: 'Mini-Game'
  },
  {
    id: 'surprise-timeline',
    title: 'Memory Timeline',
    type: 'timeline',
    icon: 'Clock',
    description: 'Step through the memorable milestones of friendship and growth.',
    badge: 'Scrapbook Path'
  }
];

export const surpriseConfig = {
  giftSurprise: {
    title: "Happy Birthday, Mae! 🎁",
    message: "Dearest Mae, you deserve all the love, happiness, sweet treats, and peaceful melodies in the universe!",
    subtext: "May all your wishes and quiet hopes turn into reality this year.",
    itemPreview: "A virtual bundle of warm hugs, sweet treats, and lifetime friendship vouchers 💜"
  },
  videoSurprise: {
    title: "Birthday Video for Mae 🎬",
    src: "/assets/video/birthday-message.mp4",
    poster: "/assets/images/placeholders/birthday-crown.svg",
    note: "A special video message dedicated to Mae! (Drop your birthday-message.mp4 into public/assets/video/ when ready)"
  },
  gameSurprise: {
    targetStars: 15,
    congratsMessage: "You caught all the birthday stars! ✨ May your wishes shine as brightly as each star you gathered today, Mae! 💜"
  }
};
