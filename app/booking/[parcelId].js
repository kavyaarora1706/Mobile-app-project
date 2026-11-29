// app/booking/[parcelId].js
// Delivery slot booking screen — date, rule-based smart recommendation, time slot, confirm.

import { useState, useMemo, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, CalendarDays, Clock, Info } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CalendarPicker from '../../components/CalendarPicker';
import SlotCard from '../../components/SlotCard';
import RecommendationBanner from '../../components/RecommendationBanner';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useBooking } from '../../context/BookingContext';
import { useAppData } from '../../context/AppDataContext';
import { getSlotRecommendations } from '../../utils/recommendations';
import { formatDate } from '../../utils/formatters';

const PREFERENCES = ['Morning', 'Afternoon', 'Evening'];

export default function BookingScreen() {
  const { parcelId, mode } = useLocalSearchParams();
  const isReschedule = mode === 'reschedule';

  const {
    slots,
    bookings,
    preferredCategory,
    setPreferredCategory,
    findParcelById,
    loadSlotAvailability,
    bookSlot,
    rescheduleSlot,
    getBookingForParcel,
  } = useBooking();
  const { refreshNotifications } = useAppData();
  const parcel = findParcelById(parcelId);
  const existing = getBookingForParcel(parcelId);

  const [selectedDate, setSelectedDate] = useState(isReschedule ? (existing?.date ?? null) : null);
  const [selectedSlot, setSelectedSlot] = useState(
    isReschedule && existing
      ? slots.find((s) => s.id === existing.slot.id) ?? null
      : null
  );
  const [slotAvail, setSlotAvail]       = useState({});
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loading, setLoading]           = useState(false);

  useEffect(() => {
    let active = true;
    if (!selectedDate) {
      setSlotAvail({});
      return;
    }
    setLoadingSlots(true);
    loadSlotAvailability(selectedDate, isReschedule ? parcelId : null)
      .then((avail) => {
        if (active) setSlotAvail(avail || {});
      })
      .catch(() => {
        if (active) setSlotAvail({});
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate, isReschedule, parcelId, loadSlotAvailability]);

  const { recommended } = useMemo(
    () =>
      getSlotRecommendations({
        dateKey: selectedDate,
        preferredCategory,
        slotAvailability: slotAvail,
        existingBookings: bookings,
        currentParcelId: parcelId,
        slots,
      }),
    [selectedDate, preferredCategory, slotAvail, bookings, parcelId, slots]
  );

  if (!parcel || parcel.status === 'Delivered') {
    return (
      <ScreenContainer padded>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft size={22} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.blockedText}>
          {!parcel
            ? 'Parcel not found.'
            : 'This parcel has already been delivered and cannot be scheduled or rescheduled.'}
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

    const slotPayload = {
      id:       selectedSlot.id,
      label:    selectedSlot.label,
      category: selectedSlot.category,
    };

    const result = isReschedule
      ? await rescheduleSlot(parcelId, selectedDate, slotPayload)
      : await bookSlot(parcelId, selectedDate, slotPayload);

    if (result.success) {
      await refreshNotifications();
    }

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

        {/* Current booking banner when rescheduling */}
        {isReschedule && existing && (
          <View style={styles.currentBookingCard}>
            <View style={styles.currentHead}>
              <Info size={15} color={Colors.primaryDark} />
              <Text style={styles.currentTitle}>Current Booking ({existing.id})</Text>
            </View>
            <Text style={styles.currentValue}>
              {formatDate(existing.date)} · {existing.slot.label}
            </Text>
          </View>
        )}

        {/* ── STEP 1: Date ── */}
        <View style={styles.section}>
          <View style={styles.stepHead}>
            <View style={styles.stepBadge}><Text style={styles.stepNum}>1</Text></View>
            <CalendarDays size={16} color={Colors.primary} />
            <Text style={styles.stepTitle}>Select Delivery Date</Text>
          </View>
          <CalendarPicker selectedDate={selectedDate} onSelectDate={handleDateSelect} />
        </View>

        {/* ── STEP 2: Time slot + Smart Recommendation ── */}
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

          {/* Preferred time-of-day selector */}
          <Text style={styles.prefLabel}>Preferred delivery time</Text>
          <View style={styles.prefRow}>
            {PREFERENCES.map((pref) => {
              const active = preferredCategory === pref;
              return (
                <TouchableOpacity
                  key={pref}
                  style={[styles.prefChip, active && styles.prefChipActive]}
                  onPress={() => setPreferredCategory(pref)}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.prefText, active && styles.prefTextActive]}>
                    {pref}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {!selectedDate ? (
            <View style={styles.slotPlaceholder}>
              <Text style={styles.slotPlaceholderText}>
                Select a date above to see smart recommendations & available slots
              </Text>
            </View>
          ) : (
            <>
              <Text style={styles.slotsForLabel}>Slots for {formatDate(selectedDate)}</Text>

              {/* Rule-based recommendation banner */}
              <RecommendationBanner
                recommendation={recommended}
                isSelected={selectedSlot?.id === recommended?.slot?.id}
                onSelect={setSelectedSlot}
              />

              {/* All slots */}
              <Text style={styles.allSlotsLabel}>All Time Slots</Text>
              {loadingSlots ? (
                <ActivityIndicator color={Colors.primary} style={{ marginVertical: Spacing.md }} />
              ) : (
                slots.map((slot) => (
                  <SlotCard
                    key={slot.id}
                    slot={slot}
                    remainingCapacity={slotAvail?.[slot.id] ?? slot.capacity}
                    isSelected={selectedSlot?.id === slot.id}
                    onSelect={setSelectedSlot}
                  />
                ))
              )}
            </>
          )}
        </View>

        {/* ── Booking summary ── */}
        {selectedDate && selectedSlot && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>
              {isReschedule ? 'Updated Booking Summary' : 'Booking Summary'}
            </Text>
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
  blockedText: {
    color: Colors.textSecondary,
    marginTop: 32,
    textAlign: 'center',
    fontSize: Typography.fontSizeMD,
    lineHeight: Typography.lineHeightNormal,
  },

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

  currentBookingCard: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.primary,
    padding: Spacing.md,
  },
  currentHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  currentTitle: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primaryDark,
  },
  currentValue: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
  },

  section:    { paddingHorizontal: Spacing.md, marginBottom: Spacing.lg },
  stepHead:   { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: Spacing.md },
  stepBadge:  { width: 24, height: 24, borderRadius: Radius.full, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  stepBadgeDim: { backgroundColor: Colors.border },
  stepNum:    { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold, color: Colors.white },
  stepTitle:  { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemiBold, color: Colors.textPrimary },
  stepTitleDim: { color: Colors.textMuted },

  prefLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: Spacing.xs,
  },
  prefRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  prefChip: {
    flex: 1,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  prefChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  prefText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textSecondary,
  },
  prefTextActive: {
    color: Colors.white,
  },

  slotPlaceholder: {
    backgroundColor: Colors.surfaceAlt, borderRadius: Radius.md,
    padding: Spacing.lg, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
  slotPlaceholderText: { fontSize: Typography.fontSizeSM, color: Colors.textMuted, textAlign: 'center' },
  slotsForLabel: { fontSize: Typography.fontSizeSM, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium, marginBottom: Spacing.sm },
  allSlotsLabel: { fontSize: Typography.fontSizeXS, color: Colors.textMuted, fontWeight: Typography.fontWeightSemiBold, marginBottom: Spacing.xs, textTransform: 'uppercase', letterSpacing: 0.5 },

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
