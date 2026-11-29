// components/PlaceholderScreen.js
// Reusable "coming soon" screen used for tabs not yet implemented.

import { View, Text, StyleSheet } from 'react-native';
import ScreenContainer from './ScreenContainer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

export default function PlaceholderScreen({ title, subtitle, icon: Icon }) {
  return (
    <ScreenContainer padded style={styles.screen}>
      {/* Screen header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{title}</Text>
      </View>

      {/* Centered placeholder */}
      <View style={styles.body}>
        <View style={styles.iconBox}>
          {Icon && <Icon size={36} color={Colors.primary} />}
        </View>
        <Text style={styles.comingSoon}>Coming soon</Text>
        <Text style={styles.subtitle}>
          {subtitle || `The ${title} screen is under construction.`}
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerTitle: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Spacing.xxl,
  },
  iconBox: {
    width: 80,
    height: 80,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.sm,
    shadowColor: Colors.primary,
    shadowOpacity: 0.14,
  },
  comingSoon: {
    fontSize: Typography.fontSizeXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightRelaxed,
    maxWidth: 260,
  },
});
