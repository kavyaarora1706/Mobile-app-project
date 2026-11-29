// components/SecondaryButton.js
// Outlined / ghost button — secondary actions across the app.

import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

export default function SecondaryButton({
  label,
  onPress,
  disabled = false,
  icon: Icon = null,
  variant = 'outline',   // 'outline' | 'ghost'
  style,
  textStyle,
}) {
  const isOutline = variant === 'outline';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isOutline ? styles.outline : styles.ghost,
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
    >
      <View style={styles.inner}>
        {Icon && (
          <Icon
            size={18}
            color={disabled ? Colors.textMuted : Colors.primary}
          />
        )}
        <Text
          style={[
            styles.label,
            disabled && styles.labelDisabled,
            textStyle,
          ]}
        >
          {label}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  outline: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  ghost: {
    borderWidth: 0,
    backgroundColor: Colors.primaryLight,
  },
  disabled: {
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceAlt,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  label: {
    color: Colors.primary,
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    letterSpacing: 0.1,
  },
  labelDisabled: {
    color: Colors.textMuted,
  },
});
