import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { Colors, Typography, Spacing, Radius } from '../constants/theme';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Top decorative accent */}
      <View style={styles.accentBar} />

      <View style={styles.content}>
        {/* Logo badge */}
        <View style={styles.logoBadge}>
          <Text style={styles.logoIcon}>📦</Text>
        </View>

        {/* Brand name */}
        <Text style={styles.brandName}>DeliverEase</Text>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Deliveries on your terms.{'\n'}Fast, flexible and stress-free.
        </Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Feature pills */}
        <View style={styles.pillRow}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>📍 Real-time tracking</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>🗓 Flexible slots</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>🔔 Instant updates</Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerDot} />
        <View style={[styles.footerDot, styles.footerDotActive]} />
        <View style={styles.footerDot} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  accentBar: {
    height: 4,
    backgroundColor: Colors.primary,
    width: '30%',
    alignSelf: 'center',
    borderRadius: Radius.full,
    marginTop: Spacing.sm,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },

  logoBadge: {
    width: 96,
    height: 96,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },

  logoIcon: {
    fontSize: 44,
  },

  brandName: {
    fontSize: Typography.fontSizeDisplay,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: Spacing.sm,
  },

  tagline: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightRegular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: Spacing.xl,
  },

  divider: {
    width: 40,
    height: 2,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    marginBottom: Spacing.xl,
  },

  pillRow: {
    gap: Spacing.sm,
    alignItems: 'center',
  },

  pill: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingVertical: Spacing.xs + 2,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  pillText: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textPrimary,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingBottom: Spacing.xl,
  },

  footerDot: {
    width: 6,
    height: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
  },

  footerDotActive: {
    width: 20,
    backgroundColor: Colors.primary,
  },
});
