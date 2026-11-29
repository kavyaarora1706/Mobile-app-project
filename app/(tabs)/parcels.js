// app/(tabs)/parcels.js
// My Parcels — full parcel list with search and status filters.

import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { router } from 'expo-router';
import { Package, History } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import ParcelCard from '../../components/ParcelCard';
import SearchBar from '../../components/SearchBar';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { mockParcels } from '../../data/mockParcels';
import { useBooking } from '../../context/BookingContext';

const FILTERS = ['All', 'In Transit', 'Out for Delivery', 'Delivered'];

function EmptyState({ query, filter }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Package size={32} color={Colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>No parcels found</Text>
      <Text style={styles.emptySubtitle}>
        {query
          ? `No results for "${query}"`
          : filter !== 'All'
          ? `You have no ${filter} parcels right now.`
          : 'Your parcel list is empty.'}
      </Text>
    </View>
  );
}

export default function ParcelsScreen() {
  const { getMergedParcel } = useBooking();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const mergedParcels = useMemo(
    () => mockParcels.map(getMergedParcel),
    [getMergedParcel]
  );

  const filtered = useMemo(() => {
    let list = mergedParcels;

    if (activeFilter !== 'All') {
      list = list.filter((p) => p.status === activeFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.description.toLowerCase().includes(q) ||
          p.trackingNumber.toLowerCase().includes(q) ||
          p.sender.name.toLowerCase().includes(q) ||
          p.status.toLowerCase().includes(q)
      );
    }

    return list;
  }, [search, activeFilter, mergedParcels]);

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>My Parcels</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{mockParcels.length}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => router.push('/history')}
          activeOpacity={0.75}
        >
          <History size={15} color={Colors.primaryDark} />
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name, ID or sender…"
        />
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const isActive = f === activeFilter;
          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, isActive && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
              activeOpacity={0.75}
            >
              <Text
                style={[styles.filterText, isActive && styles.filterTextActive]}
                numberOfLines={1}
              >
                {f}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Results count */}
      <View style={styles.resultRow}>
        <Text style={styles.resultText}>
          {filtered.length} {filtered.length === 1 ? 'parcel' : 'parcels'}
        </Text>
      </View>

      {/* Parcel list */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ParcelCard
            parcel={item}
            onPress={() => router.push(`/parcel/${item.id}`)}
          />
        )}
        contentContainerStyle={[
          styles.list,
          filtered.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={<EmptyState query={search} filter={activeFilter} />}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  historyText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primaryDark,
  },
  title: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  countBadge: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  countText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primaryDark,
  },

  // ── Search ─────────────────────────────────────────────────────────────────
  searchWrap: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },

  // ── Filters ────────────────────────────────────────────────────────────────
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  filterChip: {
    flex: 1,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.full,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textSecondary,
  },
  filterTextActive: {
    color: Colors.white,
  },

  // ── Results row ────────────────────────────────────────────────────────────
  resultRow: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  resultText: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
  },

  // ── List ───────────────────────────────────────────────────────────────────
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  listEmpty: {
    flexGrow: 1,
  },

  // ── Empty state ────────────────────────────────────────────────────────────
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
    ...Shadows.sm,
    shadowColor: Colors.primary,
    shadowOpacity: 0.14,
  },
  emptyTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: Typography.lineHeightNormal,
  },
});
