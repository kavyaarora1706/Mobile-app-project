// app/(auth)/welcome.js
// Onboarding / welcome screen — introduces the app's core features.

import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { Package, CalendarClock, RefreshCw, Bell } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import PrimaryButton from '../../components/PrimaryButton';
import SecondaryButton from '../../components/SecondaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';

const { width } = Dimensions.get('window');

const FEATURES = [
  {
    Icon: Package,
    title: 'Track your parcels',
    description: 'Get real-time updates on every parcel, from dispatch to doorstep.',
  },
  {
    Icon: CalendarClock,
    title: 'Choose your slot',
    description: 'Pick a delivery time that fits your schedule — morning, afternoon or evening.',
  },
  {
    Icon: RefreshCw,
    title: 'Reschedule easily',
    description: "Plans changed? Reschedule a delivery in seconds, no fuss.",
  },
];

export default function WelcomeScreen() {
  return (
    <ScreenContainer padded={false} scroll style={styles.screen}>
      {/* Top accent bar */}
      <View style={styles.accentBar} />

      {/* Hero section */}
      <View style={styles.hero}>
        <View style={styles.logoBadge}>
          <Package size={42} color={Colors.primary} />
        </View>
        <Text style={styles.brandName}>DeliverEase</Text>
        <Text style={styles.tagline}>
          Deliveries on your terms.{'\n'}Fast, flexible and stress-free.
        </Text>
      </View>

      {/* Feature cards */}
      <View style={styles.featuresContainer}>
        {FEATURES.map(({ Icon, title, description }, index) => (
          <View key={title} style={styles.featureCard}>
            <View style={styles.featureIconBox}>
              <Icon size={22} color={Colors.primary} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{title}</Text>
              <Text style={styles.featureDescription}>{description}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* CTA buttons */}
      <View style={styles.actions}>
        <PrimaryButton
          label="Create an account"
          onPress={() => router.push('/(auth)/signup')}
        />
        <SecondaryButton
          label="I already have an account"
          variant="ghost"
          onPress={() => router.push('/(auth)/login')}
          style={styles.secondaryBtn}
        />
      </View>

      {/* Footer note */}
      <Text style={styles.footerNote}>
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.background,
  },

  accentBar: {
    height: 3,
    width: '28%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    alignSelf: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.lg,
  },

  // ── Hero ───────────────────────────────────────────────────────────────────
  hero: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  logoBadge: {
    width: 88,
    height: 88,
    borderRadius: Radius.xxl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
    shadowColor: Colors.primary,
    shadowOpacity: 0.2,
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
    fontWeight: Typography.fontWeightRegular,
  },

  // ── Feature cards ──────────────────────────────────────────────────────────
  featuresContainer: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  featureCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    ...Shadows.xs,
  },
  featureIconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  featureText: {
    flex: 1,
    paddingTop: 2,
  },
  featureTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightNormal,
  },

  // ── Actions ────────────────────────────────────────────────────────────────
  actions: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  secondaryBtn: {
    // ghost button — no extra overrides needed
  },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footerNote: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    lineHeight: 18,
  },
});
