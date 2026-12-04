export type PageTab =
  | 'home'
  | 'letters'
  | 'memories'
  | 'gallery'
  | 'about'
  | 'surprises'
  | 'playlist'
  | 'games'
  | 'special';

export interface BirthdayConfig {
  recipientName: string;
  username: string;
  handle: string;
  birthdayMonth: number;
  birthdayDay: number;
  revealDate: string; // ISO 8601 with offset, e.g. "2027-06-11T00:00:00+08:00"
  timezone: string; // "Asia/Manila"
  countdownMusic: string;
  birthdayMusic: string;
  debutYear: number;
  greetingHeader: string;
  greetingSubheader: string;
  personalNote: string;
}

export interface LetterItem {
  id: string;
  title: string;
  sender: string;
  preview: string;
  content: string[];
  themeColor: 'lavender' | 'lilac' | 'amethyst' | 'cream' | 'gold' | 'blue' | 'navy' | 'powder';
  stampIcon?: string;
  sealType?: 'heart' | 'star' | 'flower' | 'wax';
  image?: string;
  date?: string;
}

export type GalleryCategory =
  | 'All'
  | 'You'
  | 'Friends'
  | 'Singing'
  | 'Roblox'
  | 'Drawings'
  | 'Others';

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  date?: string;
  caption: string;
  image: string;
  placeholderColor?: string;
  aspectRatio?: 'square' | 'portrait' | 'landscape';
  tags?: string[];
}

export interface TimelineItem {
  id: string;
  date: string;
  title: string;
  description: string;
  image?: string;
  badge?: string;
}

export interface ProfileCardItem {
  id: string;
  title: string;
  icon: string;
  shortDesc: string;
  fullDesc: string[];
  details: { label: string; value: string }[];
  tagColor: string;
  galleryImages?: string[];
}

export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  duration: string;
  src: string;
  coverImage?: string;
  type?: 'countdown' | 'birthday' | 'playlist';
}

export interface SurpriseItem {
  id: string;
  title: string;
  type: 'gift' | 'video' | 'game' | 'timeline';
  icon: string;
  description: string;
  badge?: string;
}
