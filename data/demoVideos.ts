import { Asset } from 'expo-asset';
import { Video } from '../types/database';

/**
 * Local demo videos (assets/temp) used while the server videos aren't ready.
 *
 * - Shown first in the feed when SHOW_DEMO_VIDEOS is true.
 * - Used as the whole feed when loading from the server fails or returns nothing.
 *
 * Remove this file (and its use in the feeds) once real videos are uploaded.
 */
export const SHOW_DEMO_VIDEOS = true;

type DemoVideo = Video & { uri: string };

const assetUri = (mod: number) => Asset.fromModule(mod).uri;

const PARIS_URI = assetUri(require('../assets/temp/demo-trip-1.mp4'));
const MADRID_URI = assetUri(require('../assets/temp/demo-trip-2.mp4'));

const CREATED_AT = '2026-12-25T00:00:00.000Z';

export const DEMO_VIDEOS: DemoVideo[] = [
  {
    id: 'demo-paris',
    user_id: 'demo-noa',
    title: '5 דברים שחייבים לעשות בפריז 🇫🇷',
    description: 'מגדל אייפל בלילה, הסמטאות של מונמרטר והליכה ברחוב האוניברסיטה עם נוף למגדל. כל מה שצריך לסופ״ש רומנטי בפריז.',
    video_url: PARIS_URI,
    uri: PARIS_URI,
    thumbnail_url: null,
    category: 'Trips',
    location: 'Paris, France',
    price: '₪4,200',
    days: 4,
    itinerary: [
      { day: 1, activities: [{ time: '10:00', activity: 'נחיתה בפריז' }, { time: '15:00', activity: 'צ׳ק-אין במלון' }, { time: '20:00', activity: 'מגדל אייפל בלילה' }] },
      { day: 2, activities: [{ time: '09:00', activity: 'סיור במונמרטר' }, { time: '13:00', activity: 'ארוחת צהריים בבית קפה' }, { time: '17:00', activity: 'הליכה ברחוב האוניברסיטה' }] },
      { day: 3, activities: [{ time: '10:00', activity: 'מוזיאון הלובר' }, { time: '16:00', activity: 'שייט על הסן' }] },
      { day: 4, activities: [{ time: '10:00', activity: 'קניות אחרונות' }, { time: '15:00', activity: 'טיסה חזרה' }] },
    ],
    tags: ['פריז', 'זוגות', 'סופ״ש', 'עיר'],
    likes_count: 15200,
    comments_count: 0,
    shares_count: 312,
    views_count: 0,
    created_at: CREATED_AT,
    profile: {
      id: 'demo-noa',
      username: 'noa.travels',
      full_name: 'נועה לוי',
      avatar_url: '👩',
      bio: null,
      verified: true,
      created_at: CREATED_AT,
    },
  },
  {
    id: 'demo-madrid',
    user_id: 'demo-maya',
    title: '7 מקומות שחובה לראות במדריד 🇪🇸',
    description: 'מהפלאסה מאיור ועד רחוב רומפלנסאס. מסלול של יומיים במדריד עם כל המקומות הכי יפים בעיר.',
    video_url: MADRID_URI,
    uri: MADRID_URI,
    thumbnail_url: null,
    category: 'Trips',
    location: 'Madrid, Spain',
    price: '₪3,100',
    days: 3,
    itinerary: [
      { day: 1, activities: [{ time: '11:00', activity: 'נחיתה במדריד' }, { time: '16:00', activity: 'הפלאסה מאיור' }, { time: '20:00', activity: 'טאפאס בשוק סן מיגל' }] },
      { day: 2, activities: [{ time: '10:00', activity: 'הארמון המלכותי' }, { time: '14:00', activity: 'פארק רטירו' }, { time: '18:00', activity: 'רחוב רומפלנסאס' }] },
      { day: 3, activities: [{ time: '10:00', activity: 'ארוחת בוקר מאוחרת' }, { time: '14:00', activity: 'טיסה חזרה' }] },
    ],
    tags: ['מדריד', 'ספרד', 'חברות', 'עיר'],
    likes_count: 9800,
    comments_count: 0,
    shares_count: 147,
    views_count: 0,
    created_at: CREATED_AT,
    profile: {
      id: 'demo-maya',
      username: 'maya.on.the.go',
      full_name: 'מאיה כהן',
      avatar_url: '👩',
      bio: null,
      verified: true,
      created_at: CREATED_AT,
    },
  },
];

/** Demo videos that belong in the given feed filter. */
export const demoVideosFor = (filter?: string): Video[] =>
  !filter || filter === 'All' ? DEMO_VIDEOS : DEMO_VIDEOS.filter((v) => v.category === filter);

/**
 * Builds the feed list: demo videos first (when enabled), then server videos.
 * Falls back to demo videos only when the server gave nothing.
 */
export const withDemoVideos = (serverVideos: Video[], filter?: string): Video[] => {
  const demos = demoVideosFor(filter);
  if (serverVideos.length === 0) return demos;
  return SHOW_DEMO_VIDEOS ? [...demos, ...serverVideos] : serverVideos;
};
