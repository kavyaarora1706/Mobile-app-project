// app/parcel/[id].js
// Parcel Details — full info, sender, address, specs, timeline preview, slot info.

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  Package,
  MapPin,
  User,
  Phone,
  Calendar,
  Weight,
  Ruler,
  Tag,
  Clock,
  ChevronRight,
} from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import StatusBadge from '../../components/StatusBadge';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { findParcelById } from '../../data/mockParcels';
import { useBooking } from '../../context/BookingContext';
import { useAppData } from '../../context/AppDataContext';
import { formatDate } from '../../utils/formatters';

// ─── Info row helper ──────────────────────────────────────────────────────────
function InfoRow({ icon: Icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Icon size={15} color={Colors.textSecondary} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

// ─── Section card ─────────────────────────────────────────────────────────────
function Card({ title, children, style }) {
  return (
    <View style={[styles.card, style]}>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

export default function ParcelDetailScreen() {
  const { id } = useLocalSearchParams();
  const { getMergedParcel, getBookingForParcel, cancelBooking } = useBooking();
  const { addNotification } = useAppData();
  const rawParcel = findParcelById(id);
  const parcel = getMergedParcel(rawParcel);
  const booking = getBookingForParcel(id);

  if (!parcel) {
    return (
      <ScreenContainer padded style={styles.screen}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Package size={48} color={Colors.textMuted} />
          <Text style={styles.notFoundTitle}>Parcel not found</Text>
          <Text style={styles.notFoundSub}>
            We couldn't find a parcel with this ID.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const hasSlot     = !!parcel.scheduledSlot;
  const isDelivered = parcel.status === 'Delivered';

  function handleSchedule() {
    if (isDelivered) return;
    router.push(`/booking/${parcel.id}`);
  }

  function handleReschedule() {
    if (isDelivered) return;
    router.push(`/booking/${parcel.id}?mode=reschedule`);
  }

  function handleCancelBooking() {
    if (isDelivered || !booking) return;
    Alert.alert(
      'Cancel Delivery Slot',
      `Are you sure you want to cancel booking ${booking.id} for ${formatDate(booking.date)} (${booking.slot.label})?`,
      [
        { text: 'Keep Booking', style: 'cancel' },
        {
          text: 'Cancel Booking',
          style: 'destructive',
          onPress: () => {
            const res = cancelBooking(parcel.id);
            if (res.success) {
              addNotification({
                type: 'booking_cancelled',
                title: 'Booking Cancelled',
                message: `Delivery slot ${res.bookingRef} for ${parcel.description} (${parcel.trackingNumber}) was cancelled.`,
                parcelId: parcel.id,
              });
              Alert.alert(
                'Booking Cancelled',
                `Booking ${res.bookingRef} has been cancelled and your reserved slot has been released.`
              );
            } else {
              Alert.alert('Unable to Cancel', res.error);
            }
          },
        },
      ]
    );
  }

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

        {/* ── Top bar ───────────────────────────────────── */}
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <ArrowLeft size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>Parcel Details</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* ── Hero card ────────────────────────────────── */}
        <View style={styles.heroCard}>
          <View style={styles.heroLeft}>
            <View style={styles.heroIconBox}>
              <Package size={28} color={Colors.primary} />
            </View>
            <View style={styles.heroText}>
              <Text style={styles.heroDescription} numberOfLines={2}>
                {parcel.description}
              </Text>
              <Text style={styles.heroTracking}>{parcel.trackingNumber}</Text>
            </View>
          </View>
          <StatusBadge status={parcel.status} size="lg" />
        </View>

        {/* ── Sender info ───────────────────────────────── */}
        <Card title="Sender" style={styles.cardSpaced}>
          <InfoRow icon={User}  label="From"    value={parcel.sender.name}    />
          <View style={styles.divider} />
          <InfoRow icon={MapPin} label="Address" value={parcel.sender.address} />
          <View style={styles.divider} />
          <InfoRow icon={Phone}  label="Phone"   value={parcel.sender.phone}   />
        </Card>

        {/* ── Receiver & Address ────────────────────────── */}
        <Card title="Delivery" style={styles.cardSpaced}>
          <InfoRow icon={User}   label="To"             value={parcel.receiver.name}  />
          <View style={styles.divider} />
          <InfoRow icon={Phone}  label="Phone"          value={parcel.receiver.phone} />
          <View style={styles.divider} />
          <InfoRow icon={MapPin} label="Address"        value={parcel.deliveryAddress}/>
          <View style={styles.divider} />
          <InfoRow icon={Calendar} label="Expected by"  value={formatDate(parcel.estimatedDelivery)} />
        </Card>

        {/* ── Parcel specs ──────────────────────────────── */}
        <Card title="Parcel Specs" style={styles.cardSpaced}>
          <InfoRow icon={Tag}    label="Type"       value={parcel.type}       />
          <View style={styles.divider} />
          <InfoRow icon={Weight} label="Weight"     value={parcel.weight}     />
          <View style={styles.divider} />
          <InfoRow icon={Ruler}  label="Dimensions" value={parcel.dimensions} />
        </Card>

        {/* ── Scheduled slot ────────────────────────────── */}
        {!isDelivered && (
          <Card style={styles.cardSpaced}>
            <View style={styles.slotRow}>
              <View style={styles.slotLeft}>
                <Clock size={18} color={hasSlot ? Colors.primary : Colors.textMuted} />
                <View>
                  <Text style={styles.slotLabel}>Delivery Slot</Text>
                  <Text style={[styles.slotValue, !hasSlot && styles.slotValueEmpty]}>
                    {hasSlot
                      ? `${parcel.scheduledSlot.label} · ${parcel.scheduledSlot.time}${
                          parcel.scheduledSlot.date ? ` (${formatDate(parcel.scheduledSlot.date)})` : ''
                        }`
                      : 'No slot booked yet'}
                  </Text>
                  {booking && (
                    <Text style={styles.slotRef}>Ref: {booking.id}</Text>
                  )}
                </View>
              </View>
              {hasSlot && (
                <TouchableOpacity onPress={handleReschedule} activeOpacity={0.7}>
                  <ChevronRight size={16} color={Colors.primary} />
                </TouchableOpacity>
              )}
            </View>
          </Card>
        )}

        {/* ── Action buttons ────────────────────────────── */}
        {!isDelivered && (
          <View style={styles.actions}>
            {hasSlot ? (
              <>
                <SecondaryButton
                  label="Reschedule Delivery"
                  onPress={handleReschedule}
                  variant="outline"
                />
                {booking && (
                  <TouchableOpacity
                    style={styles.cancelBookingBtn}
                    onPress={handleCancelBooking}
                    activeOpacity={0.75}
                  >
                    <Text style={styles.cancelBookingText}>Cancel Booking</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <PrimaryButton
                label="Book Delivery Slot"
                onPress={handleSchedule}
                icon={Calendar}
              />
            )}
          </View>
        )}

        {/* ── Tracking timeline ─────────────────────────── */}
        <Card title="Delivery Timeline" style={styles.cardSpaced}>
          <DeliveryTimeline timeline={parcel.timeline} />
        </Card>

      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },
  scroll: { paddingBottom: Spacing.xxxl },

  // ── Top bar ────────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  topBarTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },

  // ── Hero card ──────────────────────────────────────────────────────────────
  heroCard: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  heroLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    flex: 1,
  },
  heroIconBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  heroText: { flex: 1 },
  heroDescription: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  heroTracking: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
    letterSpacing: 0.5,
  },

  // ── Cards ──────────────────────────────────────────────────────────────────
  card: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.xs,
  },
  cardSpaced: { marginBottom: Spacing.md },
  cardTitle: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: Spacing.sm,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.divider,
    marginVertical: Spacing.sm,
  },

  // ── Info rows ─────────────────────────────────────────────────────────────
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  infoIcon: {
    width: 28,
    height: 28,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    flexShrink: 0,
  },
  infoText: { flex: 1 },
  infoLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightRegular,
    lineHeight: Typography.lineHeightNormal,
  },

  // ── Slot row ───────────────────────────────────────────────────────────────
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  slotLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  slotLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: 2,
  },
  slotValue: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightSemiBold,
  },
  slotValueEmpty: {
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightRegular,
  },
  slotRef: {
    fontSize: Typography.fontSizeXS,
    color: Colors.primaryDark,
    fontWeight: Typography.fontWeightSemiBold,
    marginTop: 2,
  },

  // ── Actions ────────────────────────────────────────────────────────────────
  actions: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  cancelBookingBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm + 4,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.error,
    backgroundColor: Colors.errorLight,
  },
  cancelBookingText: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.error,
  },

  // ── Not found ──────────────────────────────────────────────────────────────
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  notFoundTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  notFoundSub: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
