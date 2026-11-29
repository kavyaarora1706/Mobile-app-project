// app/(tabs)/profile.js
// Profile & Settings — user info, edit profile, preferences, addresses, history, help, about, logout.

import { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert,
  Modal, Switch, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import {
  User,
  Mail,
  Phone,
  LogOut,
  ChevronRight,
  Bell,
  MapPin,
  History,
  HelpCircle,
  Info,
  X,
} from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CustomTextInput from '../../components/CustomTextInput';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';

function MenuRow({ icon: Icon, label, subtitle, onPress, destructive = false }) {
  return (
    <TouchableOpacity style={styles.menuRow} onPress={onPress} activeOpacity={0.75}>
      <View style={[styles.menuIcon, destructive && styles.menuIconDestructive]}>
        <Icon size={18} color={destructive ? Colors.error : Colors.textSecondary} />
      </View>
      <View style={styles.menuBody}>
        <Text style={[styles.menuLabel, destructive && styles.menuLabelDestructive]}>
          {label}
        </Text>
        {subtitle ? <Text style={styles.menuSub} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {!destructive && <ChevronRight size={16} color={Colors.textMuted} />}
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();
  const { defaultAddress, addresses, preferences, updatePreferences } = useAppData();

  const [editOpen, setEditOpen]   = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [helpOpen, setHelpOpen]   = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const [name, setName]   = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [editError, setEditError] = useState('');

  function openEditModal() {
    setName(user?.name ?? '');
    setEmail(user?.email ?? '');
    setPhone(user?.phone ?? '');
    setEditError('');
    setEditOpen(true);
  }

  async function handleSaveProfile() {
    const res = await updateProfile({ name, email, phone });
    if (!res.success) {
      setEditError(res.error);
      return;
    }
    setEditOpen(false);
    Alert.alert('Profile Updated', 'Your profile details have been saved.');
  }

  function handleLogout() {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out of DeliverEase?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out', style: 'destructive', onPress: logout },
      ]
    );
  }

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  const defaultAddrPreview = defaultAddress
    ? `${defaultAddress.houseNumber}, ${defaultAddress.locality}, ${defaultAddress.city}`
    : `${addresses.length} saved`;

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
        <TouchableOpacity style={styles.editPill} onPress={openEditModal} activeOpacity={0.75}>
          <Text style={styles.editPillText}>Edit</Text>
        </TouchableOpacity>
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

      {/* Account & Delivery menu */}
      <View style={styles.menuCard}>
        <MenuRow
          icon={User}
          label="Edit profile"
          subtitle="Update name, email and phone"
          onPress={openEditModal}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={MapPin}
          label="Saved addresses"
          subtitle={defaultAddrPreview}
          onPress={() => router.push('/addresses')}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={History}
          label="Delivery history"
          subtitle="Delivered parcels & cancelled bookings"
          onPress={() => router.push('/history')}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={Bell}
          label="Notification preferences"
          subtitle="Manage delivery & slot alerts"
          onPress={() => setPrefsOpen(true)}
        />
      </View>

      {/* Support & Info */}
      <View style={styles.menuCard}>
        <MenuRow
          icon={HelpCircle}
          label="Help & support"
          onPress={() => setHelpOpen(true)}
        />
        <View style={styles.menuDivider} />
        <MenuRow
          icon={Info}
          label="About DeliverEase"
          onPress={() => setAboutOpen(true)}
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

      <Text style={styles.version}>DeliverEase v1.0.0</Text>

      {/* ── Edit Profile Modal ── */}
      <Modal visible={editOpen} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalWrap}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity onPress={() => setEditOpen(false)} hitSlop={8}>
              <X size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalScroll} keyboardShouldPersistTaps="handled">
            {editError ? <Text style={styles.errorBanner}>{editError}</Text> : null}
            <CustomTextInput label="Full Name" value={name} onChangeText={setName} />
            <CustomTextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <CustomTextInput
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              maxLength={10}
            />
            <PrimaryButton label="Save Changes" onPress={handleSaveProfile} style={{ marginTop: Spacing.sm }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      {/* ── Notification Preferences Modal ── */}
      <Modal visible={prefsOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Notification Preferences</Text>
            <TouchableOpacity onPress={() => setPrefsOpen(false)} hitSlop={8}>
              <X size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <PrefSwitch
              label="Parcel status updates"
              sub="Picked up, in transit, out for delivery & delivered"
              value={preferences.parcelUpdates}
              onChange={(v) => updatePreferences({ parcelUpdates: v })}
            />
            <PrefSwitch
              label="Booking confirmations & changes"
              sub="Slot confirmed, rescheduled or cancelled"
              value={preferences.bookingAlerts}
              onChange={(v) => updatePreferences({ bookingAlerts: v })}
            />
            <PrefSwitch
              label="Delivery reminders"
              sub="Reminders 1 hour before your delivery window"
              value={preferences.deliveryReminders}
              onChange={(v) => updatePreferences({ deliveryReminders: v })}
            />
            <PrefSwitch
              label="Offers & announcements"
              sub="Occasional service updates from DeliverEase"
              value={preferences.promotions}
              onChange={(v) => updatePreferences({ promotions: v })}
              last
            />
          </ScrollView>
        </View>
      </Modal>

      {/* ── Help & Support Modal ── */}
      <Modal visible={helpOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Help & Support</Text>
            <TouchableOpacity onPress={() => setHelpOpen(false)} hitSlop={8}>
              <X size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>How do I book or reschedule a slot?</Text>
              <Text style={styles.infoBoxBody}>
                Open any active parcel from Home or My Parcels, then tap Book Delivery Slot or Reschedule Delivery.
              </Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>Can I cancel a delivery slot?</Text>
              <Text style={styles.infoBoxBody}>
                Yes, tap Cancel Booking on the parcel detail screen. Delivered parcels cannot be cancelled or rescheduled.
              </Text>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>Contact Support</Text>
              <Text style={styles.infoBoxBody}>
                Email: support@deliverease.app{'\n'}Helpline: 1800-123-4567 (Mon–Sat, 8 AM – 8 PM)
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* ── About Modal ── */}
      <Modal visible={aboutOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalWrap}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>About DeliverEase</Text>
            <TouchableOpacity onPress={() => setAboutOpen(false)} hitSlop={8}>
              <X size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={styles.infoBox}>
              <Text style={styles.infoBoxTitle}>DeliverEase v1.0.0</Text>
              <Text style={styles.infoBoxBody}>
                DeliverEase helps you track incoming parcels in real time, schedule flexible 3-hour delivery windows, get rule-based smart slot recommendations, and manage saved Indian delivery addresses.
              </Text>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScreenContainer>
  );
}

function PrefSwitch({ label, sub, value, onChange, last }) {
  return (
    <View style={[styles.prefRow, last && styles.prefRowLast]}>
      <View style={styles.prefText}>
        <Text style={styles.prefLabel}>{label}</Text>
        <Text style={styles.prefSub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.white}
      />
    </View>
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
  editPill: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editPillText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
  },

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
  menuBody: { flex: 1 },
  menuLabel: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textPrimary,
    fontWeight: Typography.fontWeightMedium,
  },
  menuSub: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    marginTop: 1,
  },
  menuLabelDestructive: { color: Colors.error },
  menuDivider: { height: 1, backgroundColor: Colors.divider, marginLeft: 48 },

  version: {
    textAlign: 'center',
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    paddingBottom: Spacing.lg,
  },

  modalWrap: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  modalScroll: { padding: Spacing.md, paddingBottom: Spacing.xxxl },
  errorBanner: {
    backgroundColor: Colors.errorLight,
    color: Colors.error,
    padding: Spacing.sm,
    borderRadius: Radius.md,
    fontSize: Typography.fontSizeSM,
    marginBottom: Spacing.md,
  },

  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  prefRowLast: { marginBottom: 0 },
  prefText: { flex: 1 },
  prefLabel: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  prefSub: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textSecondary,
  },

  infoBox: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  infoBoxTitle: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  infoBoxBody: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightNormal,
  },
});
