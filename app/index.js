// app/index.js
// Welcome / splash screen — entry point of the app.

import { View, Text, StyleSheet } from 'react-native';
import { Package, MapPin, Bell } from 'lucide-react-native';
import ScreenContainer from '../components/ScreenContainer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../constants/theme';

// Feature highlight data — keeps the JSX clean
const FEATURES = [
  { Icon: MapPin, label: 'Real-time tracking' },
  { Icon: Package, label: 'Flexible delivery slots' },
  { Icon: Bell, label: 'Instant notifications' },
];

export default function WelcomeScreen() {
  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Top emerald accent strip */}
      <View style={styles.accentStrip} />

      <View style={styles.content}>
        {/* Logo badge */}
        <View style={styles.logoBadge}>
          <Package size={40} color={Colors.primary} />
        </View>

        {/* Brand */}
        <Text style={styles.brandName}>DeliverEase</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Deliveries on your terms.{'\n'}Fast, flexible and stress-free.
        </Text>

        {/* Green divider */}
        <View style={styles.divider} />

        {/* Feature pills */}
        <View style={styles.pillsContainer}>
          {FEATURES.map(({ Icon, label }) => (
            <View key={label} style={styles.pill}>
              <Icon size={15} color={Colors.primary} />
              <Text style={styles.pillText}>{label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Bottom page indicator */}
      <View style={styles.pageIndicator}>
        <View style={styles.dot} />
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.background,
  },
  accentStrip: {
    height: 3,
    width: '28%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    alignSelf: 'center',
    marginTop: Spacing.sm,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  logoBadge: {
    width: 92,
    height: 92,
    borderRadius: Radius.xxl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
    shadowColor: Colors.primary,
    shadowOpacity: 0.18,
  },
  brandName: {
    fontSize: Typography.fontSizeHero,
    fontWeight: Typography.fontWeightExtraBold,
    color: Colors.textPrimary,
    letterSpacing: -1,
    marginBottom: Spacing.sm,
  },
  tagline: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightRelaxed,
    marginBottom: Spacing.xl,
    fontWeight: Typography.fontWeightRegular,
  },
  divider: {
    width: 36,
    height: 2.5,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    marginBottom: Spacing.xl,
  },
  pillsContainer: {
    gap: Spacing.sm,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  pillText: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textPrimary,
  },
  pageIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingBottom: Spacing.xl,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 22,
    backgroundColor: Colors.primary,
  },
});
