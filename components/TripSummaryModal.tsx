/**
 * Trip summary + select dates (prototype, P05).
 * Opens from "הזמנה מהירה" on the feed, or from "הזמן עכשיו" in the trip sheet.
 * Shows the chosen trip items, travelers, start date (the end date follows the
 * trip length) and the total. Local state only: confirming books nothing.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buildTripItems, formatPrice, parsePrice, TripItem } from '../utils/tripItems';
import { colors } from '../theme/colors';

type Props = {
  visible: boolean;
  video: any;
  /** Items picked in the trip sheet; all items when omitted (quick order) */
  selectedIds?: TripItem['id'][];
  onClose: () => void;
};

const WEEKDAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
const MAX_TRAVELERS = 9;
const DATE_OPTIONS = 30;

const formatDate = (d: Date) => `${d.getDate()}.${d.getMonth() + 1}`;

export default function TripSummaryModal({ visible, video, selectedIds, onClose }: Props) {
  const allItems = useMemo(() => buildTripItems(video), [video]);
  const items = selectedIds ? allItems.filter((i) => selectedIds.includes(i.id)) : allItems;
  const hasPrices = parsePrice(video?.price) != null;
  const perPerson = items.reduce((sum, i) => sum + (i.price ?? 0), 0);

  const tripDays = Math.max(1, video?.days || (Array.isArray(video?.itinerary) ? video.itinerary.length : 1));
  const dates = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: DATE_OPTIONS }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + 7 + i); // earliest departure: a week from today
      return d;
    });
  }, [visible]);

  const [travelers, setTravelers] = useState(2);
  const [startIdx, setStartIdx] = useState<number | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  // Fresh form every time the screen opens
  useEffect(() => {
    if (visible) {
      setTravelers(2);
      setStartIdx(null);
      setConfirmed(false);
    }
  }, [visible]);

  const startDate = startIdx != null ? dates[startIdx] : null;
  const endDate = startDate ? new Date(startDate.getTime() + (tripDays - 1) * 86400000) : null;
  const total = perPerson * travelers;

  return (
    <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
      <View style={styles.container} onStartShouldSetResponder={() => true}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} accessibilityLabel="חזרה">
            <Ionicons name="close" size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>סיכום הזמנה</Text>
          <View style={{ width: 28 }} />
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.tripTitle}>{video?.title}</Text>
          <Text style={styles.tripMeta}>
            {[`${tripDays} ימים`, video?.location].filter(Boolean).join(' • ')}
          </Text>

          {/* Chosen items */}
          <Text style={styles.sectionTitle}>מה בהזמנה</Text>
          <View style={styles.card}>
            {items.map((item, idx) => (
              <View key={item.id} style={[styles.row, idx > 0 && styles.rowDivider]}>
                <Ionicons name={item.icon} size={20} color="#00D5FF" />
                <View style={styles.rowTexts}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  <Text style={styles.rowDetail}>{item.detail}</Text>
                </View>
                {item.price != null && <Text style={styles.rowPrice}>{formatPrice(item.price)}</Text>}
              </View>
            ))}
          </View>

          {/* Travelers */}
          <Text style={styles.sectionTitle}>כמה נוסעים?</Text>
          <View style={[styles.card, styles.stepperCard]}>
            <Text style={styles.rowTitle}>{travelers === 1 ? 'נוסע אחד' : `${travelers} נוסעים`}</Text>
            <View style={styles.stepper}>
              <TouchableOpacity
                style={[styles.stepBtn, travelers >= MAX_TRAVELERS && styles.stepBtnOff]}
                onPress={() => setTravelers((t) => Math.min(MAX_TRAVELERS, t + 1))}
                disabled={travelers >= MAX_TRAVELERS}
                accessibilityLabel="הוספת נוסע"
              >
                <Ionicons name="add" size={20} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.stepValue}>{travelers}</Text>
              <TouchableOpacity
                style={[styles.stepBtn, travelers <= 1 && styles.stepBtnOff]}
                onPress={() => setTravelers((t) => Math.max(1, t - 1))}
                disabled={travelers <= 1}
                accessibilityLabel="הורדת נוסע"
              >
                <Ionicons name="remove" size={20} color={colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Dates */}
          <Text style={styles.sectionTitle}>מתי יוצאים?</Text>
          <Text style={styles.sectionHint}>
            {startDate && endDate
              ? `${formatDate(startDate)} – ${formatDate(endDate)} (${tripDays} ימים)`
              : `בוחרים יום יציאה, החזרה אחרי ${tripDays} ימים`}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dates}>
            {dates.map((d, i) => {
              const inRange = startIdx != null && i >= startIdx && i < startIdx + tripDays;
              const isStart = i === startIdx;
              return (
                <TouchableOpacity
                  key={d.toISOString()}
                  style={[styles.dateChip, inRange && styles.dateChipRange, isStart && styles.dateChipStart]}
                  onPress={() => setStartIdx(i)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dateWeekday, isStart && styles.dateTextStart]}>{WEEKDAYS[d.getDay()]}</Text>
                  <Text style={[styles.dateDay, isStart && styles.dateTextStart]}>{formatDate(d)}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </ScrollView>

        <View style={styles.footer}>
          {confirmed ? (
            <View style={styles.doneBox}>
              <Ionicons name="checkmark-circle" size={22} color="#00D5FF" />
              <Text style={styles.doneText}>ההזמנה נקלטה! (הדגמה, לא חויבתם)</Text>
            </View>
          ) : (
            <>
              {hasPrices && (
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>
                    {formatPrice(perPerson)} × {travelers === 1 ? 'נוסע אחד' : `${travelers} נוסעים`}
                  </Text>
                  <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                </View>
              )}
              <TouchableOpacity
                style={[styles.confirmBtn, !startDate && styles.confirmBtnOff]}
                onPress={() => setConfirmed(true)}
                disabled={!startDate}
              >
                <Text style={styles.confirmText}>{startDate ? 'אישור הזמנה' : 'בחרו תאריך יציאה'}</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Rows use row-reverse so Hebrew reads right to left (the app layout is LTR)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.night },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.cardLine,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  tripTitle: { color: '#fff', fontSize: 20, fontWeight: '700', textAlign: 'right' },
  tripMeta: { color: colors.textSoft, fontSize: 14, marginTop: 4, marginBottom: 20, textAlign: 'right' },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 8, textAlign: 'right' },
  sectionHint: { color: colors.textSoft, fontSize: 13, marginTop: -4, marginBottom: 10, textAlign: 'right' },
  card: { backgroundColor: colors.card, borderRadius: 12, paddingHorizontal: 16, marginBottom: 24 },
  row: { flexDirection: 'row-reverse', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.cardLine },
  rowTexts: { flex: 1 },
  rowTitle: { color: '#fff', fontSize: 15, fontWeight: '600', textAlign: 'right' },
  rowDetail: { color: colors.textSoft, fontSize: 12, marginTop: 2, textAlign: 'right' },
  rowPrice: { color: '#fff', fontSize: 14, fontWeight: '700' },
  stepperCard: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  stepper: { flexDirection: 'row-reverse', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.cardLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnOff: { opacity: 0.35 },
  stepValue: { color: '#fff', fontSize: 17, fontWeight: '700', minWidth: 18, textAlign: 'center' },
  dates: { flexDirection: 'row-reverse', gap: 8, paddingBottom: 4 },
  dateChip: {
    width: 56,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.card,
    alignItems: 'center',
  },
  dateChipRange: { backgroundColor: 'rgba(20,195,201,0.25)' },
  dateChipStart: { backgroundColor: colors.sea },
  dateWeekday: { color: colors.textSoft, fontSize: 12 },
  dateDay: { color: '#fff', fontSize: 15, fontWeight: '700', marginTop: 2 },
  dateTextStart: { color: colors.night },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.cardLine },
  totalRow: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  totalLabel: { color: colors.textSoft, fontSize: 14 },
  totalValue: { color: '#fff', fontSize: 18, fontWeight: '700' },
  confirmBtn: { backgroundColor: colors.sunset, paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  confirmBtnOff: { backgroundColor: colors.cardLine },
  confirmText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  doneBox: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  doneText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
