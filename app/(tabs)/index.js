// app/(tabs)/index.js
// Home dashboard — greeting, stats, active delivery, quick actions, recent parcels.

import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Bell, Package, MapPin, CalendarClock, RefreshCw } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import SectionHeader from '../../components/SectionHeader';
import ParcelCard from '../../components/ParcelCard';
import SearchBar from '../../components/SearchBar';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockParcels, getParcelStats } from '../../data/mockParcels';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useAppData } from '../../context/AppDataContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

// Quick action config
const QUICK_ACTIONS = [
  { label: 'Track',       Icon: MapPin,        route: '/(tabs)/track'         },
  { label: 'My Parcels',  Icon: Package,       route: '/(tabs)/parcels'       },
  { label: 'Schedule',    Icon: CalendarClock, route: '/(tabs)/parcels'       },
  { label: 'Reschedule',  Icon: RefreshCw,     route: '/(tabs)/parcels'       },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const { getMergedParcel } = useBooking();
  const { unreadCount } = useAppData();
  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const mergedParcels = mockParcels.map(getMergedParcel);
  const stats = getParcelStats();
  const [trackQuery, setTrackQuery] = useState('');

  const outForDelivery = mergedParcels.find((p) => p.status === 'Out for Delivery');
  const recentParcels  = mergedParcels.slice(0, 3);

  function handleTrackSearch() {
    if (trackQuery.trim()) {
      router.push({ pathname: '/(tabs)/track', params: { q: trackQuery.trim() } });
    }
  }

  return (
    <ScreenContainer padded={false}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>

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
            {unreadCount > 0 && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        </View>

        {/* ── Tracking search bar ───────────────────────── */}
        <View style={styles.searchRow}>
          <SearchBar
            value={trackQuery}
            onChangeText={setTrackQuery}
            placeholder="Enter tracking ID…"
            onSubmit={handleTrackSearch}
            style={styles.searchBar}
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={handleTrackSearch}
            activeOpacity={0.85}
          >
            <MapPin size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* ── Stats row ─────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatCard label="Active" value={stats.active} accent />
          <StatCard label="Arriving" value={stats.today} />
          <StatCard label="Delivered" value={stats.delivered} />
          <StatCard label="Total" value={stats.total} />
        </View>

        {/* ── Active delivery card ──────────────────────── */}
        {outForDelivery && (
          <TouchableOpacity
            style={styles.activeBanner}
            activeOpacity={0.88}
            onPress={() => router.push(`/parcel/${outForDelivery.id}`)}
          >
            <View style={styles.activeBannerLeft}>
              <Package size={22} color={Colors.white} />
            </View>
            <View style={styles.activeBannerText}>
              <Text style={styles.activeBannerLabel}>Out for delivery today</Text>
              <Text style={styles.activeBannerTitle} numberOfLines={1}>
                {outForDelivery.description}
              </Text>
              <Text style={styles.activeBannerSub}>
                {outForDelivery.trackingNumber}
                {outForDelivery.scheduledSlot
                  ? ` · ${outForDelivery.scheduledSlot.time}`
                  : ''}
              </Text>
            </View>
            <View style={styles.activeBadge}>
              <Text style={styles.activeBadgeText}>Track →</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* ── Quick actions ─────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader title="Quick Actions" />
          <View style={styles.actionsGrid}>
            {QUICK_ACTIONS.map(({ label, Icon, route }) => (
              <TouchableOpacity
                key={label}
                style={styles.actionCard}
                onPress={() => router.push(route)}
                activeOpacity={0.82}
              >
                <View style={styles.actionIconBox}>
                  <Icon size={20} color={Colors.primary} />
                </View>
                <Text style={styles.actionLabel}>{label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Recent parcels ────────────────────────────── */}
        <View style={styles.section}>
          <SectionHeader
            title="Recent Parcels"
            actionLabel="See all"
            onActionPress={() => router.push('/(tabs)/parcels')}
          />
          {recentParcels.map((parcel) => (
            <ParcelCard
              key={parcel.id}
              parcel={parcel}
              onPress={() => router.push(`/parcel/${parcel.id}`)}
            />
          ))}
        </View>

      </ScrollView>
    </ScreenContainer>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <View style={[styles.statCard, accent && styles.statCardAccent]}>
      <Text style={[styles.statValue, accent && styles.statValueAccent]}>{value}</Text>
      <Text style={[styles.statLabel, accent && styles.statLabelAccent]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: Spacing.xxxl },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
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

  // ── Search ─────────────────────────────────────────────────────────────────
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  searchBar: {
    flex: 1,
  },
  searchBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.sm,
    shadowColor: Colors.primary,
    shadowOpacity: 0.3,
  },

  // ── Stats ──────────────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  statCardAccent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  statValue: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  statValueAccent: { color: Colors.white },
  statLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
    marginTop: 2,
  },
  statLabelAccent: { color: 'rgba(255,255,255,0.8)' },

  // ── Active banner ──────────────────────────────────────────────────────────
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
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  activeBannerText: { flex: 1 },
  activeBannerLabel: {
    fontSize: Typography.fontSizeXS,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: Typography.fontWeightMedium,
    marginBottom: 2,
  },
  activeBannerTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.white,
    marginBottom: 2,
  },
  activeBannerSub: {
    fontSize: Typography.fontSizeXS,
    color: 'rgba(255,255,255,0.65)',
  },
  activeBadge: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radius.full,
    paddingVertical: 5,
    paddingHorizontal: Spacing.sm,
  },
  activeBadgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.white,
  },

  // ── Sections ───────────────────────────────────────────────────────────────
  section: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },

  // ── Quick actions ──────────────────────────────────────────────────────────
  actionsGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  actionCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
});
