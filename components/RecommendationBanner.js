// components/RecommendationBanner.js
// Displays the rule-based recommended slot, explanation, and select button.

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Sparkles, CheckCircle2, Clock } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

export default function RecommendationBanner({
  recommendation,
  isSelected,
  onSelect,
}) {
  if (!recommendation) return null;

  const { slot, remainingCapacity, reason } = recommendation;

  return (
    <View style={[styles.card, isSelected && styles.cardSelected]}>
      {/* Top badge */}
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Sparkles size={13} color={Colors.primaryDark} />
          <Text style={styles.badgeText}>Suggested Slot · Rule-Based</Text>
        </View>
        <Text style={styles.capacityText}>{remainingCapacity} left</Text>
      </View>

      {/* Slot info */}
      <View style={styles.slotRow}>
        <View style={styles.iconBox}>
          <Clock size={18} color={Colors.primary} />
        </View>
        <View style={styles.slotText}>
          <Text style={styles.slotLabel}>{slot.label}</Text>
          <Text style={styles.slotCategory}>{slot.category} Delivery</Text>
        </View>
      </View>

      {/* Explanation */}
      <Text style={styles.reason}>{reason}</Text>

      {/* Select button */}
      <TouchableOpacity
        style={[styles.selectBtn, isSelected && styles.selectBtnActive]}
        onPress={() => onSelect(slot)}
        activeOpacity={0.8}
      >
        {isSelected && <CheckCircle2 size={16} color={Colors.white} />}
        <Text style={[styles.selectText, isSelected && styles.selectTextActive]}>
          {isSelected ? 'Recommendation Selected' : 'Select Recommendation'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  cardSelected: {
    backgroundColor: Colors.primaryLight,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  badgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primaryDark,
  },
  capacityText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primaryDark,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotText: {
    flex: 1,
  },
  slotLabel: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  slotCategory: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
  },
  reason: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightTight,
    marginBottom: Spacing.md,
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm + 2,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.surface,
  },
  selectBtnActive: {
    backgroundColor: Colors.primary,
  },
  selectText: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primary,
  },
  selectTextActive: {
    color: Colors.white,
  },
});
