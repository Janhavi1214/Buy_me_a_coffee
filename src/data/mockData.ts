export interface SocialLink {
  platform: string;
  url: string;
  label: string;
}

export interface ProfileData {
  name: string;
  bio: string;
  avatarUrl: string;
  socialLinks: SocialLink[];
}

export interface Supporter {
  id: string;
  name: string;
  amount: number;
  message: string;
  timestamp: string;
}

export const COFFEE_PRICE = 5;

export const profileData: ProfileData = {
  name: 'Alex Rivera',
  bio: 'Building open-source tools & writing about web development ☕',
  avatarUrl:
    'https://ui-avatars.com/api/?name=Alex+Rivera&background=FFDD57&color=3D2C1E&size=128&bold=true&font-size=0.4',
  socialLinks: [
    {
      platform: 'GitHub',
      url: 'https://github.com',
      label: 'GitHub',
    },
    {
      platform: 'LinkedIn',
      url: 'https://linkedin.com',
      label: 'LinkedIn',
    },
    {
      platform: 'Twitter',
      url: 'https://x.com',
      label: 'X/Twitter',
    },
  ],
};

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export const initialSupporters: Supporter[] = [
  {
    id: 's1',
    name: 'Sarah Chen',
    amount: 5,
    message: 'Love your open-source tools! Keep up the amazing work 🚀',
    timestamp: new Date(Date.now() - 2 * HOUR).toISOString(),
  },
  {
    id: 's2',
    name: 'Marcus Vance',
    amount: 3,
    message: 'Thanks for the great Web3 tutorials.',
    timestamp: new Date(Date.now() - 5 * HOUR).toISOString(),
  },
  {
    id: 's3',
    name: 'Elena Rostova',
    amount: 10,
    message: 'Your TypeScript guides saved my project deadline! ☕☕☕☕☕',
    timestamp: new Date(Date.now() - 1 * DAY).toISOString(),
  },
  {
    id: 's4',
    name: 'David Kim',
    amount: 1,
    message: '',
    timestamp: new Date(Date.now() - 1.5 * DAY).toISOString(),
  },
  {
    id: 's5',
    name: 'Jessica Taylor',
    amount: 5,
    message: 'Enjoy a warm coffee on me! Thanks for all the helpful articles.',
    timestamp: new Date(Date.now() - 2 * DAY).toISOString(),
  },
  {
    id: 's6',
    name: 'Anonymous',
    amount: 2,
    message: 'Keep building awesome stuff!',
    timestamp: new Date(Date.now() - 3 * DAY).toISOString(),
  },
  {
    id: 's7',
    name: 'Liam O\'Connor',
    amount: 8,
    message: 'Huge fan of your work on GitHub. Cheers!',
    timestamp: new Date(Date.now() - 4 * DAY).toISOString(),
  },
  {
    id: 's8',
    name: 'Priya Sharma',
    amount: 5,
    message: '',
    timestamp: new Date(Date.now() - 5 * DAY).toISOString(),
  },
  {
    id: 's9',
    name: 'Alexandre Dubois',
    amount: 4,
    message: 'Great content, really appreciating your tech breakdown posts.',
    timestamp: new Date(Date.now() - 6 * DAY).toISOString(),
  },
  {
    id: 's10',
    name: 'Emily Watson',
    amount: 10,
    message: 'Here are 2 coffees for being such an inspirational creator!',
    timestamp: new Date(Date.now() - 6.8 * DAY).toISOString(),
  },
];
