// app/history/index.js
// Delivery History — displays delivered parcels and cancelled bookings with filters.

import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Package, Calendar, ChevronRight, History } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockParcels, findParcelById } from '../../data/mockParcels';
import { useBooking } from '../../context/BookingContext';
import { formatDate } from '../../utils/formatters';

const FILTERS = ['All', 'Delivered', 'Cancelled'];

export default function DeliveryHistoryScreen() {
  const { bookings } = useBooking();
  const [filter, setFilter] = useState('All');

  const historyItems = useMemo(() => {
    const delivered = mockParcels
      .filter((p) => p.status === 'Delivered')
      .map((p) => ({
        key: `del_${p.id}`,
        parcelId: p.id,
        description: p.description,
        trackingNumber: p.trackingNumber,
        date: p.estimatedDelivery,
        status: 'Delivered',
        subtitle: p.scheduledSlot
          ? `${p.scheduledSlot.label} · ${p.scheduledSlot.time}`
          : 'Delivered',
      }));

    const cancelled = bookings
      .filter((b) => b.status === 'cancelled')
      .map((b) => {
        const parcel = findParcelById(b.parcelId);
        return {
          key: `can_${b.id}`,
          parcelId: b.parcelId,
          description: parcel?.description ?? b.parcelId,
          trackingNumber: parcel?.trackingNumber ?? b.id,
          date: b.date,
          status: 'Cancelled',
          subtitle: `Booking ${b.id} · ${b.slot?.label ?? ''}`,
        };
      });

    const combined = [...delivered, ...cancelled];
    if (filter === 'All') return combined;
    return combined.filter((item) => item.status === filter);
  }, [bookings, filter]);

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Delivery History</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Filter chips */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = f === filter;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(f)}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={historyItems}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => {
          const isCancelled = item.status === 'Cancelled';
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/parcel/${item.parcelId}`)}
              activeOpacity={0.84}
            >
              <View style={[styles.iconBox, isCancelled && styles.iconBoxCancelled]}>
                <Package size={20} color={isCancelled ? Colors.error : Colors.primary} />
              </View>
              <View style={styles.info}>
                <View style={styles.topRow}>
                  <Text style={styles.desc} numberOfLines={1}>{item.description}</Text>
                  <ChevronRight size={16} color={Colors.textMuted} />
                </View>
                <Text style={styles.tracking}>{item.trackingNumber}</Text>
                <Text style={styles.sub}>{item.subtitle}</Text>
                <View style={styles.bottomRow}>
                  <View style={styles.dateRow}>
                    <Calendar size={12} color={Colors.textMuted} />
                    <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                  </View>
                  <View style={[styles.badge, isCancelled ? styles.badgeCancelled : styles.badgeDelivered]}>
                    <Text style={[styles.badgeText, isCancelled ? styles.badgeTextCancelled : styles.badgeTextDelivered]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={[
          styles.list,
          historyItems.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <History size={32} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No history yet</Text>
            <Text style={styles.emptySub}>
              {filter === 'All'
                ? 'Delivered parcels and cancelled bookings will appear here.'
                : `No ${filter.toLowerCase()} records found.`}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  title: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  chip: {
    flex: 1,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textSecondary,
  },
  chipTextActive: { color: Colors.white },

  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxxl },
  listEmpty: { flexGrow: 1 },

  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    ...Shadows.sm,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxCancelled: { backgroundColor: Colors.errorLight },
  info: { flex: 1, gap: 3 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  desc: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginRight: Spacing.xs,
  },
  tracking: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textSecondary,
    letterSpacing: 0.4,
  },
  sub: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: Typography.fontSizeXS, color: Colors.textMuted },
  badge: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  badgeDelivered: { backgroundColor: Colors.primaryLight },
  badgeCancelled: { backgroundColor: Colors.errorLight },
  badgeText: { fontSize: Typography.fontSizeXS, fontWeight: Typography.fontWeightSemiBold },
  badgeTextDelivered: { color: Colors.primaryDark },
  badgeTextCancelled: { color: Colors.error },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySub: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 250,
  },
});
