// components/CustomTextInput.js
// Styled text input with optional Lucide icon, label, and error state.

import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

export default function CustomTextInput({
  label,
  placeholder,
  value,
  onChangeText,
  icon: Icon = null,          // Lucide icon shown on the left
  rightIcon: RightIcon = null,// Lucide icon shown on the right (e.g. eye toggle)
  onRightIconPress,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  editable = true,
  style,
  inputStyle,
  ...rest
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, style]}>
      {/* Label */}
      {label ? (
        <Text style={styles.label}>{label}</Text>
      ) : null}

      {/* Input row */}
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          error && styles.inputRowError,
          !editable && styles.inputRowDisabled,
        ]}
      >
        {Icon && (
          <Icon
            size={18}
            color={focused ? Colors.primary : Colors.textMuted}
            style={styles.leftIcon}
          />
        )}

        <TextInput
          style={[styles.input, inputStyle]}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />

        {RightIcon && (
          <TouchableOpacity onPress={onRightIconPress} activeOpacity={0.7} style={styles.rightIcon}>
            <RightIcon size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Error message */}
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    letterSpacing: 0.1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    minHeight: 52,
  },
  inputRowFocused: {
    borderColor: Colors.borderFocus,
    backgroundColor: Colors.white,
  },
  inputRowError: {
    borderColor: Colors.error,
  },
  inputRowDisabled: {
    backgroundColor: Colors.surfaceAlt,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightRegular,
    paddingVertical: 0, // avoids Android extra padding
  },
  errorText: {
    marginTop: Spacing.xs,
    fontSize: Typography.fontSizeXS,
    color: Colors.error,
    fontWeight: Typography.fontWeightMedium,
  },
});
