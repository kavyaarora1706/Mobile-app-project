// app/booking/success.js
// Booking confirmation screen — displays booking reference and slot details.

import { View, Text, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { CheckCircle2, Calendar, Clock, Package, Hash } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useBooking } from '../../context/BookingContext';
import { formatDate } from '../../utils/formatters';

export default function BookingSuccessScreen() {
  const { bookingRef, parcelId, date, slotLabel, slotCategory, isReschedule } =
    useLocalSearchParams();

  const { findParcelById } = useBooking();
  const parcel = findParcelById(parcelId);
  const rescheduled = isReschedule === '1';

  return (
    <ScreenContainer padded style={styles.screen}>
      <View style={styles.content}>
        {/* Success icon */}
        <View style={styles.iconCircle}>
          <CheckCircle2 size={52} color={Colors.primary} />
        </View>

        <Text style={styles.title}>
          {rescheduled ? 'Delivery Rescheduled!' : 'Delivery Slot Booked!'}
        </Text>
        <Text style={styles.subtitle}>
          Your delivery time slot has been confirmed and saved to your schedule.
        </Text>

        {/* Reference pill */}
        <View style={styles.refCard}>
          <Hash size={16} color={Colors.primaryDark} />
          <Text style={styles.refLabel}>Booking Reference:</Text>
          <Text style={styles.refCode}>{bookingRef}</Text>
        </View>

        {/* Details card */}
        <View style={styles.detailsCard}>
          {parcel && (
            <DetailRow
              icon={Package}
              label="Parcel"
              value={`${parcel.description} (${parcel.trackingNumber})`}
            />
          )}
          <DetailRow
            icon={Calendar}
            label="Delivery Date"
            value={formatDate(date)}
          />
          <DetailRow
            icon={Clock}
            label="Time Slot"
            value={`${slotLabel} · ${slotCategory}`}
            last
          />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <PrimaryButton
          label="View Parcel Details"
          onPress={() => router.replace(`/parcel/${parcelId}`)}
        />
        <SecondaryButton
          label="Back to Home"
          onPress={() => router.replace('/(tabs)')}
        />
      </View>
    </ScreenContainer>
  );
}

function DetailRow({ icon: Icon, label, value, last }) {
  return (
    <View style={[styles.detailRow, last && styles.detailRowLast]}>
      <View style={styles.detailIcon}>
        <Icon size={16} color={Colors.primary} />
      </View>
      <View style={styles.detailText}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.background,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
  },
  iconCircle: {
    width: 96,
    height: 96,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.sm,
    shadowColor: Colors.primary,
    shadowOpacity: 0.15,
  },
  title: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: Typography.lineHeightNormal,
    marginBottom: Spacing.lg,
  },
  refCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  refLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.primaryDark,
    fontWeight: Typography.fontWeightMedium,
  },
  refCode: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primaryDark,
    fontWeight: Typography.fontWeightBold,
    letterSpacing: 0.6,
  },
  detailsCard: {
    width: '100%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  detailRowLast: {
    borderBottomWidth: 0,
  },
  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  detailText: {
    flex: 1,
  },
  detailLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
  },
  actions: {
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
});
