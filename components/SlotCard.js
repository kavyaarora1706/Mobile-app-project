// components/SlotCard.js
// Time slot selection card — shows capacity, booked state, selected state.

import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Clock, CheckCircle, XCircle } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

export default function SlotCard({ slot, remainingCapacity, isSelected, onSelect }) {
  const isFull     = remainingCapacity === 0;
  const isDisabled = isFull;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isSelected && styles.cardSelected,
        isFull     && styles.cardFull,
      ]}
      onPress={() => !isDisabled && onSelect(slot)}
      activeOpacity={isDisabled ? 1 : 0.8}
      disabled={isDisabled}
    >
      {/* Icon */}
      <View style={[styles.iconBox, isSelected && styles.iconBoxSelected]}>
        {isFull ? (
          <XCircle size={20} color={Colors.textMuted} />
        ) : isSelected ? (
          <CheckCircle size={20} color={Colors.white} />
        ) : (
          <Clock size={20} color={Colors.primary} />
        )}
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={[
          styles.time,
          isFull     && styles.timeFull,
          isSelected && styles.timeSelected,
        ]}>
          {slot.label}
        </Text>
        <Text style={[styles.category, isSelected && styles.categorySelected]}>
          {slot.category}
        </Text>
      </View>

      {/* Capacity badge */}
      <View style={[
        styles.badge,
        isFull     && styles.badgeFull,
        isSelected && styles.badgeSelected,
      ]}>
        <Text style={[
          styles.badgeText,
          isFull     && styles.badgeTextFull,
          isSelected && styles.badgeTextSelected,
        ]}>
          {isFull ? 'Full' : `${remainingCapacity} left`}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5, borderColor: Colors.border,
    padding: Spacing.md, marginBottom: Spacing.sm,
    gap: Spacing.md, ...Shadows.xs,
  },
  cardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  cardFull:     { opacity: 0.5, backgroundColor: Colors.surfaceAlt },

  iconBox: {
    width: 40, height: 40, borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  iconBoxSelected: { backgroundColor: Colors.primary },

  info:             { flex: 1 },
  time:             { fontSize: Typography.fontSizeMD, fontWeight: Typography.fontWeightSemiBold, color: Colors.textPrimary, marginBottom: 2 },
  timeFull:         { color: Colors.textMuted },
  timeSelected:     { color: Colors.primaryDark },
  category:         { fontSize: Typography.fontSizeXS, color: Colors.textSecondary, fontWeight: Typography.fontWeightMedium },
  categorySelected: { color: Colors.primary },

  badge:            { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.full, backgroundColor: Colors.primaryLight },
  badgeFull:        { backgroundColor: Colors.surfaceAlt },
  badgeSelected:    { backgroundColor: Colors.primary },
  badgeText:        { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightBold, color: Colors.primaryDark },
  badgeTextFull:    { color: Colors.textMuted },
  badgeTextSelected:{ color: Colors.white },
});
