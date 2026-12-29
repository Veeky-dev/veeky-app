/**
 * Trip items (flights, hotel, activities, transfers) for the trip sheet.
 * Prototype only: built from the video's own price / days / itinerary.
 * Real per-item prices come later from the Booking Service (P13).
 */
import type { Ionicons } from '@expo/vector-icons';

export type TripItem = {
  id: 'flights' | 'hotel' | 'activities' | 'transfers';
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  detail: string;
  price: number | null;
};

type VideoLike = {
  category?: string | null;
  location?: string | null;
  price?: string | number | null;
  days?: number | null;
  itinerary?: any;
};

export function parsePrice(price: VideoLike['price']): number | null {
  if (price == null) return null;
  const n = Number(String(price).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatPrice(n: number): string {
  return `₪${Math.round(n).toLocaleString('en-US')}`;
}

function countActivities(itinerary: any): number {
  if (!Array.isArray(itinerary)) return 0;
  return itinerary.reduce(
    (sum: number, day: any) => sum + (day?.isFree || !Array.isArray(day?.activities) ? 0 : day.activities.length),
    0
  );
}

export function buildTripItems(video: VideoLike): TripItem[] {
  const days = video.days && video.days > 0 ? video.days : Array.isArray(video.itinerary) ? video.itinerary.length : 0;
  const nights = Math.max(1, days - 1);
  const activities = countActivities(video.itinerary);
  const place = video.location?.split(',')[0]?.trim();

  const all: Record<TripItem['id'], Omit<TripItem, 'price'>> = {
    flights: { id: 'flights', icon: 'airplane-outline', title: 'טיסות הלוך-חזור', detail: place ? `תל אביב ⇄ ${place}` : 'הלוך ושוב' },
    hotel: { id: 'hotel', icon: 'bed-outline', title: 'מלון', detail: nights === 1 ? 'לילה אחד' : `${nights} לילות` },
    activities: {
      id: 'activities',
      icon: 'ticket-outline',
      title: 'אטרקציות וסיורים',
      detail: activities > 0 ? `${activities} פעילויות לפי המסלול` : 'לפי המסלול',
    },
    transfers: { id: 'transfers', icon: 'car-outline', title: 'העברות', detail: 'משדה התעופה ובחזרה' },
  };

  // Share of the trip price per item (mock split until real prices exist)
  const split: [TripItem['id'], number][] =
    video.category === 'Lodging'
      ? [['hotel', 0.85], ['transfers', 0.15]]
      : video.category === 'Entertainment'
        ? [['activities', 0.8], ['transfers', 0.2]]
        : [['flights', 0.35], ['hotel', 0.4], ['activities', 0.15], ['transfers', 0.1]];

  const total = parsePrice(video.price);
  let assigned = 0;
  return split.map(([id, share], i) => {
    let price: number | null = null;
    if (total != null) {
      // Round to tens; the last item takes the remainder so items add up to the trip price
      price = i === split.length - 1 ? total - assigned : Math.round((total * share) / 10) * 10;
      assigned += price;
    }
    return { ...all[id], price };
  });
}
