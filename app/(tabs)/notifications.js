// app/(tabs)/notifications.js
// Notifications tab — parcel updates, booking alerts, unread badges, mark read.

import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import {
  Bell,
  Package,
  Truck,
  MapPin,
  CalendarCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  CheckCheck,
} from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useAppData } from '../../context/AppDataContext';

const TYPE_META = {
  picked_up:           { Icon: Package,       bg: Colors.primaryLight, color: Colors.primaryDark },
  in_transit:          { Icon: Truck,         bg: Colors.warningLight, color: Colors.warning },
  out_for_delivery:    { Icon: MapPin,        bg: Colors.primaryLight, color: Colors.primary },
  booking_confirmed:   { Icon: CalendarCheck, bg: Colors.primaryLight, color: Colors.primaryDark },
  booking_rescheduled: { Icon: RefreshCw,     bg: Colors.infoLight,    color: Colors.info },
  booking_cancelled:   { Icon: XCircle,       bg: Colors.errorLight,   color: Colors.error },
  delivered:           { Icon: CheckCircle2,  bg: Colors.primaryLight, color: Colors.primaryDark },
};

function NotificationItem({ item, onPress }) {
  const meta = TYPE_META[item.type] || {
    Icon: Bell,
    bg: Colors.surfaceAlt,
    color: Colors.textSecondary,
  };
  const { Icon } = meta;

  return (
    <TouchableOpacity
      style={[styles.card, !item.read && styles.cardUnread]}
      onPress={onPress}
      activeOpacity={0.82}
    >
      <View style={[styles.iconBox, { backgroundColor: meta.bg }]}>
        <Icon size={19} color={meta.color} />
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.itemTitle, !item.read && styles.itemTitleUnread]} numberOfLines={1}>
            {item.title}
          </Text>
          {!item.read && <View style={styles.unreadDot} />}
        </View>
        <Text style={styles.message}>{item.message}</Text>
        <Text style={styles.timestamp}>{item.timestamp}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useAppData();

  function handlePress(item) {
    if (!item.read) markAsRead(item.id);
    if (item.parcelId) {
      router.push(`/parcel/${item.parcelId}`);
    }
  }

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Notifications</Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount} new</Text>
            </View>
          )}
        </View>

        {unreadCount > 0 && (
          <TouchableOpacity
            style={styles.markAllBtn}
            onPress={markAllAsRead}
            activeOpacity={0.75}
          >
            <CheckCheck size={15} color={Colors.primary} />
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NotificationItem item={item} onPress={() => handlePress(item)} />
        )}
        contentContainerStyle={[
          styles.list,
          notifications.length === 0 && styles.listEmpty,
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Bell size={32} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptySub}>
              Parcel updates and delivery slot alerts will appear here.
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
    paddingBottom: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: Typography.fontSizeXXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  badge: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.white,
  },
  markAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.primaryLight,
  },
  markAllText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primaryDark,
  },

  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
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
    ...Shadows.xs,
  },
  cardUnread: {
    borderColor: Colors.primary,
    backgroundColor: '#F4FBF7',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  body: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  itemTitle: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textPrimary,
    marginRight: Spacing.sm,
  },
  itemTitleUnread: {
    fontWeight: Typography.fontWeightBold,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  message: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightTight,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
  },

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
    maxWidth: 240,
  },
});
