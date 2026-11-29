// app/booking/[parcelId].js
// Delivery slot booking screen — step 1: date, step 2: time slot, step 3: confirm.

import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, CalendarDays, Clock } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CalendarPicker from '../../components/CalendarPicker';
import SlotCard from '../../components/SlotCard';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { findParcelById } from '../../data/mockParcels';
import { TIME_SLOTS, getSlotAvailability } from '../../data/mockAvailability';
import { useBooking } from '../../context/BookingContext';
import { formatDate } from '../../utils/formatters';

export default function BookingScreen() {
  const { parcelId, mode } = useLocalSearchParams();
  const isReschedule = mode === 'reschedule';

  const parcel = findParcelById(parcelId);
  const { bookSlot, rescheduleSlot, getBookingForParcel } = useBooking();
  const existing = getBookingForParcel(parcelId);

  const [selectedDate, setSelectedDate] = useState(isReschedule ? (existing?.date ?? null) : null);
  const [selectedSlot, setSelectedSlot] = useState(
    isReschedule && existing
      ? TIME_SLOTS.find((s) => s.id === existing.slot.id) ?? null
      : null
  );
  const [loading, setLoading] = useState(false);

  const slotAvail = useMemo(
    () => (selectedDate ? getSlotAvailability(selectedDate) : null),
    [selectedDate]
  );

  if (!parcel) {
    return (
      <ScreenContainer padded>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={{ color: Colors.textSecondary, marginTop: 32, textAlign: 'center' }}>
          Parcel not found.
        </Text>
      </ScreenContainer>
    );
  }

  function handleDateSelect(dateKey) {
    setSelectedDate(dateKey);
    setSelectedSlot(null); // reset slot when date changes
  }

  async function handleConfirm() {
    if (!selectedDate || !selectedSlot) {
      Alert.alert('Incomplete', 'Please select a date and a time slot.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 500)); // brief UX delay

    const slotPayload = {
      id:       selectedSlot.id,
      label:    selectedSlot.label,
      category: selectedSlot.category,
    };

    const result = isReschedule
      ? rescheduleSlot(parcelId, selectedDate, slotPayload)
      : bookSlot(parcelId, selectedDate, slotPayload);

    setLoading(false);

    if (!result.success) {
      Alert.alert('Booking Error', result.error);
      return;
    }

    router.replace({
      pathname: '/booking/success',
      params: {
        bookingRef:   result.booking.id,
        parcelId,
        date:         selectedDate,
        slotLabel:    selectedSlot.label,
        slotCategory: selectedSlot.category,
        isReschedule: isReschedule ? '1' : '0',
      },
    });
  }

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerMid}>
          <Text style={styles.headerTitle}>
            {isReschedule ? 'Reschedule Delivery' : 'Book Delivery Slot'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>{parcel.description}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Tracking ID strip */}
        <View style={styles.strip}>
          <Text style={styles.stripLabel}>Tracking ID</Text>
          <Text style={styles.stripValue}>{parcel.trackingNumber}</Text>
        </View>

        {/* ── STEP 1: Date ── */}
        <View style={styles.section}>
          <View style={styles.stepHead}>
            <View style={styles.stepBadge}><Text style={styles.stepNum}>1</Text></View>
            <CalendarDays size={16} color={Colors.primary} />
            <Text style={styles.stepTitle}>Select Delivery Date</Text>
          </View>
          <CalendarPicker selectedDate={selectedDate} onSelectDate={handleDateSelect} />
        </View>

        {/* ── STEP 2: Time slot ── */}
        <View style={styles.section}>
          <View style={styles.stepHead}>
            <View style={[styles.stepBadge, !selectedDate && styles.stepBadgeDim]}>
              <Text style={styles.stepNum}>2</Text>
            </View>
            <Clock size={16} color={selectedDate ? Colors.primary : Colors.textMuted} />
            <Text style={[styles.stepTitle, !selectedDate && styles.stepTitleDim]}>
              Select Time Slot
            </Text>
          </View>

          {!selectedDate ? (
            <View style={styles.slotPlaceholder}>
              <Text style={styles.slotPlaceholderText}>
                Select a date above to see available slots
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.slotsForLabel}>Slots for {formatDate(selectedDate)}</Text>
              {TIME_SLOTS.map((slot) => (
                <SlotCard
                  key={slot.id}
                  slot={slot}
                  remainingCapacity={slotAvail?.[slot.id] ?? slot.capacity}
                  isSelected={selectedSlot?.id === slot.id}
                  onSelect={setSelectedSlot}
                />
              ))}
            </>
          )}
        </View>

        {/* ── Booking summary ── */}
        {selectedDate && selectedSlot && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <SummaryRow label="Parcel"    value={parcel.description} />
            <SummaryRow label="Date"      value={formatDate(selectedDate)} />
            <SummaryRow label="Time"      value={selectedSlot.label} />
            <SummaryRow label="Category"  value={selectedSlot.category} last />
          </View>
        )}

        {/* ── Confirm ── */}
        <View style={styles.confirmWrap}>
          <PrimaryButton
            label={isReschedule ? 'Confirm Reschedule' : 'Confirm Booking'}
            onPress={handleConfirm}
            loading={loading}
            disabled={!selectedDate || !selectedSlot}
          />
          <TouchableOpacity style={styles.cancelLink} onPress={() => router.back()}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function SummaryRow({ label, value, last }) {
  return (
    <View style={[styles.sumRow, last && styles.sumRowLast]}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={styles.sumValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },

  header: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingHorizontal: Spacing.md, paddingTop: Spacing.md, paddingBottom: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: Radius.full,
    backgroundColor: Colors.background,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: Colors.border, flexShrink: 0,
  },
  headerMid: { flex: 1 },
  headerTitle: { fontSize: Typography.fontSizeLG, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary },
  headerSub:   { fontSize: Typography.fontSizeXS, color: Colors.textSecondary, marginTop: 2 },

  scroll: { paddingBottom: Spacing.xxxl },

  strip: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  stripLabel: { fontSize: Typography.fontSizeXS, color: Colors.primaryDark, fontWeight: Typography.fontWeightMedium },
  stripValue: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold, color: Colors.primaryDark, letterSpacing: 0.5 },

  section:    { paddingHorizontal: Spacing.md, marginBottom: Spacing.lg },
  stepHead:   { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  stepBadge:  { width: 24, height: 24, borderRadius: Radius.full, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepBadgeDim: { backgroundColor: Colors.border },
  stepNum:    { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold, color: Colors.white },
  stepTitle:  { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemiBold, color: Colors.textPrimary },
  stepTitleDim: { color: Colors.textMuted },

  slotPlaceholder: {
    backgroundColor: Colors.surfaceAlt, borderRadius: Radius.md,
    padding: Spacing.lg, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  slotPlaceholderText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, textAlign: 'center' },
  slotsForLabel: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium, marginBottom: Spacing.sm },

  summaryCard: {
    marginHorizontal: Spacing.md, marginBottom: Spacing.md,
    backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.md, ...Shadows.sm,
  },
  summaryTitle: { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightBold, color: Colors.textPrimary, marginBottom: Spacing.sm },
  sumRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  sumRowLast: { borderBottomWidth: 0 },
  sumLabel:   { fontSize: Typography.fontSizeSM, color: Colors.textSecondary },
  sumValue:   { fontSize: Typography.fontSizeSM, fontWeight: Typography.fontWeightSemiBold, color: Colors.textPrimary, maxWidth: '60%', textAlign: 'right' },

  confirmWrap: { paddingHorizontal: Spacing.md, gap: Spacing.sm },
  cancelLink:  { alignItems: 'center', paddingVertical: Spacing.sm },
  cancelText:  { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
});
