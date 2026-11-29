// app/(tabs)/track.js
// Track tab — search by tracking ID, show parcel info and full delivery timeline.

import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { MapPin, Package, ChevronRight, SearchX } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import SearchBar from '../../components/SearchBar';
import StatusBadge from '../../components/StatusBadge';
import DeliveryTimeline from '../../components/DeliveryTimeline';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { findParcelByTracking } from '../../data/mockParcels';
import { useBooking } from '../../context/BookingContext';
import { formatDate } from '../../utils/formatters';

// ── Quick suggestions (shown before first search) ─────────────────────────────
const SUGGESTIONS = [
  'AMZ1234567890',
  'FK9876543210',
  'MYN5432167890',
  'NKA8821093456',
  'AJO3390128746',
];

export default function TrackScreen() {
  const { q } = useLocalSearchParams();           // passed from home search bar
  const { getMergedParcel } = useBooking();
  const [query, setQuery]       = useState(q ?? '');
  const [result, setResult]     = useState(null);  // found parcel
  const [notFound, setNotFound] = useState(false);
  const [searched, setSearched] = useState(false);

  // Pre-fill from home search bar param
  useEffect(() => {
    if (q) {
      setQuery(q);
      doSearch(q);
    }
  }, [q]);

  function doSearch(value) {
    const term = (value ?? query).trim();
    if (!term) return;

    Keyboard.dismiss();
    setSearched(true);

    const found = findParcelByTracking(term);
    if (found) {
      setResult(getMergedParcel(found));
      setNotFound(false);
    } else {
      setResult(null);
      setNotFound(true);
    }
  }

  function handleClear() {
    setQuery('');
    setResult(null);
    setNotFound(false);
    setSearched(false);
  }

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Track Parcel</Text>
          <Text style={styles.subtitle}>Enter your tracking ID to see live status</Text>
        </View>

        {/* Search bar + button */}
        <View style={styles.searchRow}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="e.g. AMZ1234567890"
            onSubmit={() => doSearch()}
            style={styles.searchBar}
          />
          <TouchableOpacity
            style={styles.searchBtn}
            onPress={() => doSearch()}
            activeOpacity={0.85}
          >
            <MapPin size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* Quick suggestions (pre-search only) */}
        {!searched && (
          <View style={styles.suggestions}>
            <Text style={styles.suggestionsLabel}>Try a demo ID:</Text>
            <View style={styles.suggestionsRow}>
              {SUGGESTIONS.map((id) => (
                <TouchableOpacity
                  key={id}
                  style={styles.suggestionChip}
                  onPress={() => { setQuery(id); doSearch(id); }}
                  activeOpacity={0.75}
                >
                  <Text style={styles.suggestionText}>{id}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Not found */}
        {notFound && (
          <View style={styles.notFound}>
            <View style={styles.notFoundIcon}>
              <SearchX size={32} color={Colors.textMuted} />
            </View>
            <Text style={styles.notFoundTitle}>Tracking ID not found</Text>
            <Text style={styles.notFoundSub}>
              We couldn't find a parcel for "{query}".{'\n'}
              Please double-check the ID and try again.
            </Text>
            <TouchableOpacity onPress={handleClear} activeOpacity={0.7}>
              <Text style={styles.clearLink}>Clear and try again</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Result */}
        {result && (
          <View style={styles.result}>
            {/* Parcel summary card */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View style={styles.summaryIconBox}>
                  <Package size={24} color={Colors.primary} />
                </View>
                <View style={styles.summaryText}>
                  <Text style={styles.summaryDescription} numberOfLines={1}>
                    {result.description}
                  </Text>
                  <Text style={styles.summaryTracking}>{result.trackingNumber}</Text>
                  <Text style={styles.summarySender}>From {result.sender.name}</Text>
                </View>
                <StatusBadge status={result.status} />
              </View>

              {/* ETA row */}
              <View style={styles.etaRow}>
                <View style={styles.etaItem}>
                  <Text style={styles.etaLabel}>Expected by</Text>
                  <Text style={styles.etaValue}>{formatDate(result.estimatedDelivery)}</Text>
                </View>
                {result.scheduledSlot && (
                  <View style={styles.etaItem}>
                    <Text style={styles.etaLabel}>Slot</Text>
                    <Text style={styles.etaValue}>{result.scheduledSlot.time}</Text>
                  </View>
                )}
              </View>

              {/* View details link */}
              <TouchableOpacity
                style={styles.detailsLink}
                onPress={() => router.push(`/parcel/${result.id}`)}
                activeOpacity={0.75}
              >
                <Text style={styles.detailsLinkText}>View full details</Text>
                <ChevronRight size={15} color={Colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Full timeline */}
            <View style={styles.timelineCard}>
              <Text style={styles.timelineTitle}>Delivery Timeline</Text>
              <DeliveryTimeline timeline={result.timeline} />
            </View>

            {/* Search another */}
            <TouchableOpacity onPress={handleClear} style={styles.searchAnotherBtn} activeOpacity={0.7}>
              <Text style={styles.searchAnotherText}>Track another parcel</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },
  scroll: { paddingBottom: Spacing.xxxl },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
  },

  // ── Search ─────────────────────────────────────────────────────────────────
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  searchBar: { flex: 1 },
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

  // ── Suggestions ────────────────────────────────────────────────────────────
  suggestions: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.lg,
  },
  suggestionsLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: Spacing.sm,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  suggestionChip: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.full,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  suggestionText: {
    fontSize: Typography.fontSizeXS,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
    letterSpacing: 0.3,
  },

  // ── Not found ──────────────────────────────────────────────────────────────
  notFound: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.xs,
  },
  notFoundIcon: {
    width: 68,
    height: 68,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  notFoundTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  notFoundSub: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: Typography.lineHeightNormal,
    marginBottom: Spacing.md,
  },
  clearLink: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },

  // ── Result ─────────────────────────────────────────────────────────────────
  result: { gap: Spacing.md },

  summaryCard: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  summaryIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  summaryText: { flex: 1 },
  summaryDescription: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  summaryTracking: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  summarySender: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
  },

  etaRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    marginBottom: Spacing.sm,
  },
  etaItem: { gap: 2 },
  etaLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
  },
  etaValue: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightSemiBold,
  },

  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  detailsLinkText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },

  timelineCard: {
    marginHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.xs,
  },
  timelineTitle: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: Spacing.md,
  },

  searchAnotherBtn: {
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  searchAnotherText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },
});
