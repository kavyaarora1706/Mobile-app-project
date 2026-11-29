// app/(tabs)/profile.js
// Profile tab — displays user info and logout option.

import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import {
  User,
  Mail,
  Phone,
  LogOut,
  ChevronRight,
  Shield,
  HelpCircle,
  FileText,
} from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

// ── Menu row helper ──────────────────────────────────────────────────────────
function MenuRow({ icon: Icon, label, onPress, destructive = false }) {
  return (
    <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.menuIcon, destructive && styles.menuIconDestructive]}>
        <Icon size={18} color={destructive ? Colors.error : Colors.textSecondary} />
      </View>
      <Text style={[styles.menuLabel, destructive && styles.menuLabelDestructive]}>
        {label}
      </Text>
      {!destructive && <ChevronRight size={16} color={Colors.textMuted} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  function handleLogout() {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out of DeliverEase?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: logout,
          // Navigation guard in _layout.js handles redirect to welcome
        },
      ]
    );
  }

  function handleComingSoon(feature) {
    Alert.alert(feature, 'This feature will be available in a future update.', [
      { text: 'OK' },
    ]);
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <ScreenContainer scroll style={styles.screen}>
      {/* Screen title */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* Avatar + name card */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{user?.name ?? '—'}</Text>
          <View style={styles.badgeRow}>
            <View style={styles.memberBadge}>
              <Text style={styles.memberBadgeText}>Member</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Info rows */}
      <View style={styles.infoCard}>
        <View style={styles.infoRow}>
          <Mail size={16} color={Colors.textMuted} />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email ?? '—'}</Text>
          </View>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoRow}>
          <Phone size={16} color={Colors.textMuted} />
          <View style={styles.infoText}>
            <Text style={styles.infoLabel}>Phone</Text>
            <Text style={styles.infoValue}>{user?.phone ?? '—'}</Text>
          </View>
        </View>
      </View>

      {/* Settings menu */}
      <View style={styles.menuCard}>
        <MenuRow
          icon={User}
          label="Edit profile"
          onPress={() => handleComingSoon('Edit profile')}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={Shield}
          label="Privacy & security"
          onPress={() => handleComingSoon('Privacy & security')}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={HelpCircle}
          label="Help & support"
          onPress={() => handleComingSoon('Help & support')}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={FileText}
          label="Terms of service"
          onPress={() => handleComingSoon('Terms of service')}
        />
      </View>

      {/* Logout */}
      <View style={styles.menuCard}>
        <MenuRow
          icon={LogOut}
          label="Log out"
          onPress={handleLogout}
          destructive
        />
      </View>

      {/* App version */}
      <Text style={styles.version}>DeliverEase v1.0.0</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },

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

  // ── Profile card ──────────────────────────────────────────────────────────
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.sm,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    fontSize: Typography.fontSizeXL,
    fontWeight: Typography.fontWeightBold,
    color: Colors.white,
    letterSpacing: 0.5,
  },
  profileInfo: { flex: 1 },
  profileName: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  badgeRow: { flexDirection: 'row' },
  memberBadge: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
  },
  memberBadgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primaryDark,
  },

  // ── Info card ─────────────────────────────────────────────────────────────
  infoCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  infoText: { flex: 1 },
  infoLabel: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    fontWeight: Typography.fontWeightMedium,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightRegular,
  },
  infoDivider: { height: 1, backgroundColor: Colors.divider },

  // ── Menu card ─────────────────────────────────────────────────────────────
  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuIconDestructive: { backgroundColor: Colors.errorLight },
  menuLabel: {
    flex: 1,
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightMedium,
  },
  menuLabelDestructive: { color: Colors.error },
  menuDivider: { height: 1, backgroundColor: Colors.divider, marginLeft: 48 },

  // ── Version ───────────────────────────────────────────────────────────────
  version: {
    textAlign: 'center',
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    paddingBottom: Spacing.lg,
    fontWeight: Typography.fontWeightRegular,
  },
});
