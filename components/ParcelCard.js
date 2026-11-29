// components/ParcelCard.js
// Displays a single parcel summary — used in list screens.

import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Package, ChevronRight, MapPin, Clock } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';
import { formatDate, getStatusColor } from '../utils/formatters';

// Status badge colour map
const STATUS_STYLES = {
  primary: {
    bg: Colors.primaryLight,
    text: Colors.primaryDark,
  },
  success: {
    bg: Colors.primaryLight,
    text: Colors.primaryDark,
  },
  warning: {
    bg: Colors.warningLight,
    text: Colors.warning,
  },
  muted: {
    bg: Colors.surfaceAlt,
    text: Colors.textSecondary,
  },
};

export default function ParcelCard({ parcel, onPress }) {
  const colorKey = getStatusColor(parcel.status);
  const badgeStyle = STATUS_STYLES[colorKey] || STATUS_STYLES.muted;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Left icon */}
      <View style={styles.iconBox}>
        <Package size={22} color={Colors.primary} />
      </View>

      {/* Main info */}
      <View style={styles.info}>
        {/* Row 1: description + chevron */}
        <View style={styles.topRow}>
          <Text style={styles.description} numberOfLines={1}>
            {parcel.description}
          </Text>
          <ChevronRight size={16} color={Colors.textMuted} />
        </View>

        {/* Row 2: sender */}
        <Text style={styles.sender}>
          {typeof parcel.sender === 'string' ? parcel.sender : parcel.sender?.name}
        </Text>

        {/* Row 3: ETA + status badge */}
        <View style={styles.bottomRow}>
          <View style={styles.etaRow}>
            <MapPin size={12} color={Colors.textMuted} />
            <Text style={styles.eta}>
              {formatDate(parcel.scheduledSlot?.date || parcel.estimatedDelivery)}
            </Text>
          </View>
          <View
            style={[styles.badge, { backgroundColor: badgeStyle.bg }]}
          >
            <Text style={[styles.badgeText, { color: badgeStyle.text }]}>
              {parcel.status}
            </Text>
          </View>
        </View>

        {/* Row 4: Scheduled slot (if booked) */}
        {parcel.scheduledSlot && (
          <View style={styles.slotRow}>
            <Clock size={11} color={Colors.primaryDark} />
            <Text style={styles.slotText}>
              {parcel.scheduledSlot.label} · {parcel.scheduledSlot.time}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  description: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginRight: Spacing.xs,
  },
  sender: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightRegular,
    color: Colors.textSecondary,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  etaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eta: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
  },
  badge: {
    borderRadius: Radius.full,
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
  },
  badgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
    backgroundColor: Colors.primaryLight,
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  slotText: {
    fontSize: Typography.fontSizeXS,
    color: Colors.primaryDark,
    fontWeight: Typography.fontWeightMedium,
  },
});
