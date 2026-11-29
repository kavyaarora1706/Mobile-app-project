// app/(tabs)/index.js
// Home tab — main dashboard screen.

import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Bell, Package } from 'lucide-react-native';
import { router } from 'expo-router';
import ScreenContainer from '../../components/ScreenContainer';
import SectionHeader from '../../components/SectionHeader';
import ParcelCard from '../../components/ParcelCard';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockParcels } from '../../data/mockParcels';
import { useAuth } from '../../context/AuthContext';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const recentParcels = mockParcels.slice(0, 2);

  const outForDelivery = mockParcels.find((p) => p.status === 'Out for Delivery');

  return (
    <ScreenContainer padded={false}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Header ───────────────────────────────────── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()} 👋</Text>
            <Text style={styles.name}>{firstName}</Text>
          </View>
          <TouchableOpacity
            style={styles.bellButton}
            activeOpacity={0.8}
            onPress={() => router.push('/(tabs)/notifications')}
          >
            <Bell size={20} color={Colors.textPrimary} />
            <View style={styles.unreadDot} />
          </TouchableOpacity>
        </View>

        {/* ── Summary card ─────────────────────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{mockParcels.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>1</Text>
            <Text style={styles.summaryLabel}>Arriving Today</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>1</Text>
            <Text style={styles.summaryLabel}>Pending Slot</Text>
          </View>
        </View>

        {/* ── Active delivery banner ────────────────────── */}
        {outForDelivery && (
          <TouchableOpacity
            style={styles.activeBanner}
            activeOpacity={0.88}
            onPress={() => router.push('/(tabs)/track')}
          >
            <View style={styles.activeBannerLeft}>
              <Package size={20} color={Colors.white} />
            </View>
            <View style={styles.activeBannerText}>
              <Text style={styles.activeBannerTitle}>Out for delivery</Text>
              <Text style={styles.activeBannerSub} numberOfLines={1}>
                {outForDelivery.description} · {outForDelivery.trackingNumber}
              </Text>
            </View>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Today</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* ── Recent parcels ────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Parcels"
            actionLabel="See all"
            onActionPress={() => router.push('/(tabs)/parcels')}
          />
          {recentParcels.map((parcel) => (
            <ParcelCard key={parcel.id} parcel={parcel} onPress={() => {}} />
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: Spacing.xxl },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  greeting: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightRegular,
    marginBottom: 2,
  },
  name: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  bellButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.error,
    borderWidth: 1.5,
    borderColor: Colors.surface,
  },

  summaryCard: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryValue: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  summaryLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
    marginTop: 2,
    textAlign: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },

  activeBanner: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    ...Shadows.md,
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
  },
  activeBannerLeft: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  activeBannerText: { flex: 1 },
  activeBannerTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.white,
    marginBottom: 2,
  },
  activeBannerSub: {
    fontSize: Typography.fontSizeXS,
    color: 'rgba(255,255,255,0.75)',
  },
  activeBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radius.full,
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
  },
  activeBadgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.white,
  },

  section: { paddingHorizontal: Spacing.md },
});
