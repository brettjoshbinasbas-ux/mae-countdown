import type { ProfileCardItem } from '../types';

export const profileCards: ProfileCardItem[] = [
  {
    id: 'sweet-drinks',
    title: 'Cozy Drinks & Boba 🥤',
    icon: 'Coffee',
    shortDesc: 'Sweet, creamy iced beverages, boba, and soothing comfort drinks.',
    fullDesc: [
      "Whether it is an iced caramel drink, sweet milk tea with boba, or a chilled lavender latte, a delicious sweet beverage is the supreme comfort fuel for creative evenings and gaming nights.",
      "Always sweet, always refreshing, and best enjoyed while listening to cozy music."
    ],
    details: [
      { label: 'Favorite Style', value: 'Creamy & Sweet (Extra Ice)' },
      { label: 'Best Time', value: 'Late afternoon & evening hangouts' },
      { label: 'Vibe', value: 'Cozy purple bedroom aesthetic' }
    ],
    tagColor: '#A855F7'
  },
  {
    id: 'sweets',
    title: 'Sweets & Treats 🍰',
    icon: 'Cake',
    shortDesc: 'Pastries, macarons, fluffy cakes, and delightful sugary delights.',
    fullDesc: [
      "A sweet tooth with an eye for adorable aesthetics. From delicate strawberry pastries to macarons and honey-glazed treats, life is simply too short to skip dessert.",
      "Happiness is a cute dessert paired with good company and laughter."
    ],
    details: [
      { label: 'Top Cravings', value: 'Cakes, pastries, soft milk breads' },
      { label: 'Sweetness Level', value: '100% Delightful' },
      { label: 'Sharing Policy', value: 'Better when shared with friends' }
    ],
    tagColor: '#C084FC'
  },
  {
    id: 'music-vibes',
    title: 'Music & Playlists 🎵',
    icon: 'Mic',
    shortDesc: 'Tuning in to emotional melodies, indie beats, and heartfelt tunes.',
    fullDesc: [
      "Music is where emotions find rhythm. Whether quietly listening with headphones on late into the night or humming along to favorite tracks, good music brings warmth to any moment.",
      "Always finding songs that resonate with feeling and comfort."
    ],
    details: [
      { label: 'Genre', value: 'Indie, Lo-fi, Pop, R&B' },
      { label: 'Equipment', value: 'Headphones on, world tuned out' },
      { label: 'Encore Wish', value: 'More tracks on repeat!' }
    ],
    tagColor: '#8B5CF6'
  },
  {
    id: 'gaming',
    title: 'Gaming & Fun Hangouts 🎮',
    icon: 'Gamepad2',
    shortDesc: 'Late night game lobbies, funny banter, co-op adventures, and chaos.',
    fullDesc: [
      "Endless gaming fun with friends! From hilarious fails to epic clutch moments, gaming sessions are guaranteed to produce laughs, chaotic voice calls, and memorable quotes.",
      "The ultimate virtual hangout spot for Mae 💜."
    ],
    details: [
      { label: 'Handle / Alias', value: 'mae_pookie / Mae 💜' },
      { label: 'Play Style', value: 'Fun-first & chaotic laughter' },
      { label: 'Team Role', value: 'Chief of Chaos & Morale Booster' }
    ],
    tagColor: '#9333EA',
    galleryImages: [
      '/assets/images/placeholders/gaming-night.svg',
      '/assets/images/placeholders/cozy-boba.svg'
    ]
  },
  {
    id: 'aesthetic',
    title: 'Creativity & Aesthetics ✨',
    icon: 'Palette',
    shortDesc: 'A wonderful eye for cute styles, cozy colors, and fun vibes.',
    fullDesc: [
      "An artistic and expressive soul. From color harmony to creative inspiration, Mae brings a uniquely colorful flair to everything she enjoys.",
      "Turning everyday moments into memorable stories with her unique spark."
    ],
    details: [
      { label: 'Vibe', value: 'Dreamy purple aesthetic & cozy energy' },
      { label: 'Superpower', value: 'Making everyone laugh effortlessly' },
      { label: 'Signature Mood', value: 'Playful & Adorable' }
    ],
    tagColor: '#E9D5FF',
    galleryImages: [
      '/assets/images/placeholders/starlight-art.svg',
      '/assets/images/placeholders/lavender-garden.svg'
    ]
  },
  {
    id: 'milestone',
    title: 'Your Birthday Milestone 👑',
    icon: 'Crown',
    shortDesc: 'A magnificent turning point and a celebration of your journey.',
    fullDesc: [
      "A magical milestone celebrating all the growth, fun memories, and brilliance of Mae.",
      "Here is to celebrating every year after, with even more happiness, confidence, and radiant dreams!"
    ],
    details: [
      { label: 'Milestone Year', value: 'Special Birthday Season' },
      { label: 'Theme', value: 'Velvet purple, starlight & warmth' },
      { label: 'Future Horizon', value: 'Boundless adventures ahead' }
    ],
    tagColor: '#FDE047',
    galleryImages: [
      '/assets/images/placeholders/birthday-crown.svg'
    ]
  }
];
