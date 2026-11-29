// context/AppDataContext.js
// Manages Supabase-backed notifications, saved delivery addresses, and preferences.

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { useAuth } from './AuthContext';

export function validateIndianPinCode(pin) {
  return /^[1-9][0-9]{5}$/.test(String(pin ?? '').trim());
}

const DEFAULT_PREFS = {
  parcelUpdates: true,
  bookingAlerts: true,
  deliveryReminders: true,
  promotions: false,
};

function formatNotifTimestamp(iso) {
  if (!iso) return 'Just now';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr${hrs > 1 ? 's' : ''} ago`;
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function mapAddressRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    houseNumber: row.house_number,
    street: row.street,
    locality: row.locality,
    city: row.city,
    state: row.state,
    pinCode: row.pin_code,
    isDefault: row.is_default,
  };
}

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [addresses, setAddresses]         = useState([]);
  const [preferences, setPreferences]     = useState(DEFAULT_PREFS);
  const [loading, setLoading]             = useState(false);

  const refreshNotifications = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setNotifications([]);
      return;
    }
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setNotifications(
        data.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message,
          parcelId: n.parcel_id,
          timestamp: formatNotifTimestamp(n.created_at),
          read: n.read,
        }))
      );
    }
  }, [user?.id]);

  const refreshAddresses = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setAddresses([]);
      return;
    }
    const { data, error } = await supabase
      .from('addresses')
      .select('*')
      .eq('user_id', user.id)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAddresses(data.map(mapAddressRow));
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.notificationPreferences) {
      setPreferences({ ...DEFAULT_PREFS, ...user.notificationPreferences });
    } else {
      setPreferences(DEFAULT_PREFS);
    }
  }, [user?.notificationPreferences]);

  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured) {
      setNotifications([]);
      setAddresses([]);
      return;
    }
    setLoading(true);
    Promise.all([refreshNotifications(), refreshAddresses()]).finally(() =>
      setLoading(false)
    );
  }, [user?.id, refreshNotifications, refreshAddresses]);

  // ── Notifications ──────────────────────────────────────────────────────────
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAsRead = useCallback(
    async (id) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      if (!user?.id || !isSupabaseConfigured) return;
      await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
        .eq('user_id', user.id);
    },
    [user?.id]
  );

  const markAllAsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (!user?.id || !isSupabaseConfigured) return;
    await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', user.id)
      .eq('read', false);
  }, [user?.id]);

  // ── Addresses ──────────────────────────────────────────────────────────────
  const defaultAddress = useMemo(
    () => addresses.find((a) => a.isDefault) ?? addresses[0] ?? null,
    [addresses]
  );

  const addAddress = useCallback(
    async (addr) => {
      if (!user?.id || !isSupabaseConfigured) return null;
      const shouldBeDefault = Boolean(addr.isDefault) || addresses.length === 0;

      if (shouldBeDefault) {
        await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { data, error } = await supabase
        .from('addresses')
        .insert({
          user_id: user.id,
          full_name: addr.fullName,
          phone: addr.phone,
          house_number: addr.houseNumber,
          street: addr.street,
          locality: addr.locality,
          city: addr.city,
          state: addr.state,
          pin_code: addr.pinCode,
          is_default: shouldBeDefault,
        })
        .select()
        .single();

      if (error) throw new Error(error.message);
      await refreshAddresses();
      return mapAddressRow(data);
    },
    [user?.id, addresses.length, refreshAddresses]
  );

  const updateAddress = useCallback(
    async (id, patch) => {
      if (!user?.id || !isSupabaseConfigured) return;
      if (patch.isDefault) {
        await supabase
          .from('addresses')
          .update({ is_default: false })
          .eq('user_id', user.id);
      }

      const { error } = await supabase
        .from('addresses')
        .update({
          full_name: patch.fullName,
          phone: patch.phone,
          house_number: patch.houseNumber,
          street: patch.street,
          locality: patch.locality,
          city: patch.city,
          state: patch.state,
          pin_code: patch.pinCode,
          is_default: patch.isDefault,
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw new Error(error.message);
      await refreshAddresses();
    },
    [user?.id, refreshAddresses]
  );

  const deleteAddress = useCallback(
    async (id) => {
      if (!user?.id || !isSupabaseConfigured) return;
      const { error } = await supabase
        .from('addresses')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw new Error(error.message);
      await refreshAddresses();
    },
    [user?.id, refreshAddresses]
  );

  const setDefaultAddress = useCallback(
    async (id) => {
      if (!user?.id || !isSupabaseConfigured) return;
      await supabase
        .from('addresses')
        .update({ is_default: false })
        .eq('user_id', user.id);
      await supabase
        .from('addresses')
        .update({ is_default: true })
        .eq('id', id)
        .eq('user_id', user.id);
      await refreshAddresses();
    },
    [user?.id, refreshAddresses]
  );

  // ── Preferences ────────────────────────────────────────────────────────────
  const updatePreferences = useCallback(
    async (patch) => {
      const next = { ...preferences, ...patch };
      setPreferences(next);
      if (!user?.id || !isSupabaseConfigured) return;
      await supabase
        .from('profiles')
        .update({ notification_preferences: next })
        .eq('id', user.id);
    },
    [preferences, user?.id]
  );

  return (
    <AppDataContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        addresses,
        defaultAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
        preferences,
        updatePreferences,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside <AppDataProvider>');
  return ctx;
}
