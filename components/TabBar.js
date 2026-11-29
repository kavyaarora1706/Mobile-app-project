// components/TabBar.js
// Custom bottom tab bar — emerald active state, muted inactive icons.

import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

export default function TabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : Spacing.md },
      ]}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;

        // Pull label and icon from tab screen options
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const IconComponent = options.tabBarIcon;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={onPress}
            style={styles.tab}
            activeOpacity={0.75}
          >
            {/* Active indicator pill behind icon */}
            {isFocused && <View style={styles.activePill} />}

            {/* Icon */}
            <View style={styles.iconWrapper}>
              {IconComponent &&
                IconComponent({
                  color: isFocused ? Colors.primary : Colors.textMuted,
                  size: 22,
                  focused: isFocused,
                })}
            </View>

            {/* Label */}
            <Text
              style={[
                styles.label,
                isFocused ? styles.labelActive : styles.labelInactive,
              ]}
              numberOfLines={1}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    ...Shadows.md,
    // shadow only shows above the bar
    shadowOffset: { width: 0, height: -3 },
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xs,
    position: 'relative',
  },
  activePill: {
    position: 'absolute',
    top: -Spacing.sm,
    width: 36,
    height: 3,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
  },
  iconWrapper: {
    marginBottom: 3,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 10,
    fontWeight: Typography.fontWeightSemiBold,
    letterSpacing: 0.1,
  },
  labelActive: {
    color: Colors.primary,
  },
  labelInactive: {
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightRegular,
  },
});
