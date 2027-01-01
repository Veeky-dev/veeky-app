/**
 * ./components/ItineraryModal.tsx
 *
 * This modal displays the full itinerary (trip plan) for a selected video.
 * It is used when the user taps the "Itinerary / Description" section from the video feed.
 *
 * What this component does:
 * ------------------------------------------------------------
 * • Shows a bottom-sheet style modal (80% height, sliding from bottom)
 * • Displays trip title, number of days, and the location
 * • Lists each day of the trip in a scrollable view
 * • Each day can have:
 *      - A “day badge”
 *      - A "free day" flag (day.isFree)
 *      - A list of activity items with time + description
 * • Footer includes a "Book now" button showing the trip price
 * • Modal closes when tapping the backdrop or the close icon
 *
 * Notes:
 * • This is a read-only component (no editing for now)
 * • Layout is fully RTL-friendly (Hebrew)
 * • Uses only local video data (VideoData type)
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// VideoData type is imported from VideoFeed – describes the trip info
import { VideoData } from './VideoFeed';
import { buildTripItems, formatPrice, parsePrice, TripItem } from '../utils/tripItems';
import { colors } from '../theme/colors';
import TripSummaryModal from './TripSummaryModal';

type Props = {
  visible: boolean;     // Whether modal is displayed
  video: VideoData;     // The selected video's data (includes itinerary)
  onClose: () => void;  // Callback to close modal
};

export default function ItineraryModal({ visible, video, onClose }: Props) {
  useEffect(() => {
    if (visible && typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    } else if (typeof document !== 'undefined') {
      document.body.style.overflow = 'auto';
    }
    return () => {
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'auto';
      }
    };
  }, [visible]);

  const handleWheel = (e: any) => {
    e.stopPropagation();
  };

  // Trip items the user can include or leave out; price follows the selection
  const items = useMemo(() => buildTripItems(video as any), [video]);
  const [selected, setSelected] = useState<Set<TripItem['id']>>(() => new Set(items.map((i) => i.id)));
  useEffect(() => {
    // Every time the sheet opens, start with everything included
    if (visible) setSelected(new Set(items.map((i) => i.id)));
  }, [visible, items]);

  const toggleItem = (id: TripItem['id']) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasPrices = parsePrice((video as any).price) != null;
  const total = items.reduce((sum, i) => sum + (selected.has(i.id) && i.price ? i.price : 0), 0);
  const nothingSelected = selected.size === 0;
  const [summaryVisible, setSummaryVisible] = useState(false);
  const days = (video as any).days as number | null | undefined;
  const description = ((video as any).description as string | null | undefined)?.trim();

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container} onStartShouldSetResponder={() => true} onWheel={handleWheel}>
        {/* Header section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{video.title}</Text>
            <Text style={styles.subtitle}>
              {[days ? `${days} ימים` : null, video.location].filter(Boolean).join(' • ')}
            </Text>
          </View>

          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* Scrollable content: short text, trip items, then the day-by-day itinerary */}
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {!!description && (
            <Text style={styles.description} numberOfLines={3}>
              {description}
            </Text>
          )}

          <Text style={styles.sectionTitle}>מה כלול בטיול</Text>
          <Text style={styles.sectionHint}>מסמנים מה רוצים, והמחיר מתעדכן</Text>
          <View style={styles.itemsCard}>
            {items.map((item, idx) => {
              const on = selected.has(item.id);
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.itemRow, idx > 0 && styles.itemRowDivider]}
                  onPress={() => toggleItem(item.id)}
                  activeOpacity={0.7}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                >
                  <Ionicons
                    name={on ? 'checkbox' : 'square-outline'}
                    size={24}
                    color={on ? colors.sea : colors.textMuted}
                  />
                  <Ionicons name={item.icon} size={22} color={on ? '#fff' : colors.textMuted} />
                  <View style={styles.itemTexts}>
                    <Text style={[styles.itemTitle, !on && styles.itemOff]}>{item.title}</Text>
                    <Text style={styles.itemDetail}>{item.detail}</Text>
                  </View>
                  {item.price != null && (
                    <Text style={[styles.itemPrice, !on && styles.itemOff]}>{formatPrice(item.price)}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {Array.isArray(video.itinerary) && video.itinerary.length > 0 && (
            <Text style={styles.sectionTitle}>המסלול יום אחרי יום</Text>
          )}
          {video.itinerary && Array.isArray(video.itinerary) && video.itinerary.map((day) => (
              <View key={day.day} style={styles.dayCard}>

                {/* Day header with number + optional "free day" */}
                <View style={styles.dayHeader}>
                  <View
                    style={[
                      styles.dayBadge,
                      day.isFree && styles.dayBadgeFree
                    ]}
                  >
                    <Text style={styles.dayNumber}>יום {day.day}</Text>
                  </View>

                  {/* Free day label */}
                  {day.isFree && (
                    <Text style={styles.freeTag}>יום חופשי 🏖️</Text>
                  )}
                </View>

                {/* Activities for this day */}
                <View style={styles.activities}>
                  {day.activities.map((activity, idx) => (
                    <View key={idx} style={styles.activityRow}>

                      {/* Time (optional) */}
                      {activity.time && (
                        <Text style={styles.activityTime}>{activity.time}</Text>
                      )}

                      {/* Checkmark icon */}
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color="#00D5FF"
                      />

                      {/* Activity description */}
                      <Text style={styles.activityText}>
                        {activity.activity}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
          ))}
        </ScrollView>

        {/* Footer section – Booking button */}
        <View style={styles.footer}>
          {hasPrices && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>
                {nothingSelected ? 'לא נבחרו פריטים' : `סה״כ ל-${selected.size} פריטים`}
              </Text>
              <Text style={styles.totalValue}>{formatPrice(total)}</Text>
            </View>
          )}
          <TouchableOpacity
            style={[styles.bookBtn, nothingSelected && styles.bookBtnDisabled]}
            onPress={() => setSummaryVisible(true)}
            disabled={nothingSelected}
          >
            <Text style={styles.bookBtnText}>
              {nothingSelected
                ? 'בחרו לפחות פריט אחד'
                : hasPrices
                  ? `הזמן עכשיו • ${formatPrice(total)}`
                  : 'הזמן עכשיו'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Reserve → trip summary with the items picked above */}
      <TripSummaryModal
        visible={visible && summaryVisible}
        video={video}
        selectedIds={items.filter((i) => selected.has(i.id)).map((i) => i.id)}
        onClose={() => setSummaryVisible(false)}
      />
    </Modal>
  );
}

/**
 * Style definitions for bottom-sheet modal layout.
 * Dark theme consistent with Veeky UI.
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.night,
  },

  // Header area
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardLine,
  },

  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },

  subtitle: {
    color: colors.textSoft,
    fontSize: 14,
  },

  // Scrollable content
  scrollView: {
    flex: 1,
    padding: 16,
  },

  scrollContent: {
    paddingBottom: 32,
  },

  description: {
    color: '#ccc',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },

  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },

  sectionHint: {
    color: colors.textSoft,
    fontSize: 13,
    marginBottom: 10,
  },

  // Trip items (checkbox list)
  itemsCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 24,
  },

  // Hebrew order: checkbox on the right, price on the left
  itemRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },

  itemRowDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.cardLine,
  },

  itemTexts: {
    flex: 1,
  },

  itemTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },

  itemDetail: {
    color: colors.textSoft,
    fontSize: 12,
    marginTop: 2,
  },

  itemPrice: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },

  itemOff: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },

  totalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  totalLabel: {
    color: colors.textSoft,
    fontSize: 14,
  },

  totalValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  bookBtnDisabled: {
    backgroundColor: colors.cardLine,
  },

  // Each day card
  dayCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },

  dayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },

  // Blue day badge (or gold for free day)
  dayBadge: {
    backgroundColor: colors.sea,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  dayBadgeFree: {
    backgroundColor: colors.sun,
  },

  dayNumber: {
    color: colors.night,
    fontSize: 14,
    fontWeight: '700',
  },

  freeTag: {
    color: colors.sun,
    fontSize: 12,
    fontWeight: '600',
  },

  // Activity list per day
  activities: {
    gap: 8,
  },

  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  activityTime: {
    color: colors.sea,
    fontSize: 13,
    fontWeight: '600',
    minWidth: 50, // aligns times in a column
  },

  activityText: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
  },

  // Footer booking area
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.cardLine,
  },

  // Book now button
  bookBtn: {
    backgroundColor: colors.sunset,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },

  bookBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
