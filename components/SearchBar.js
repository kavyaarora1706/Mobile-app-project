// components/SearchBar.js
// Reusable search input with Lucide search icon.

import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search…',
  onSubmit,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <Search size={17} color={Colors.textMuted} style={styles.icon} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="never"
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} activeOpacity={0.7} hitSlop={8}>
          <X size={16} color={Colors.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    height: 48,
    gap: Spacing.sm,
    ...Shadows.xs,
  },
  icon: {
    flexShrink: 0,
  },
  input: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightRegular,
    paddingVertical: 0,
  },
});
