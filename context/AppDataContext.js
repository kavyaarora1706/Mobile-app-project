// context/AppDataContext.js
// Manages notifications, saved delivery addresses, and notification preferences
// with AsyncStorage persistence.

import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTIF_KEY = '@deliverease_notifications_v1';
const ADDR_KEY  = '@deliverease_addresses_v1';
const PREFS_KEY = '@deliverease_prefs_v1';

// Indian 6-digit PIN code: first digit 1-9, followed by 5 digits
export function validateIndianPinCode(pin) {
  return /^[1-9][0-9]{5}$/.test(String(pin ?? '').trim());
}

const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    type: 'out_for_delivery',
    title: 'Out for Delivery',
    message: 'Wireless Headphones (AMZ1234567890) is out for delivery today.',
    parcelId: 'PKG-001',
    timestamp: 'Just now',
    read: false,
  },
  {
    id: 'n2',
    type: 'booking_confirmed',
    title: 'Delivery Slot Confirmed',
    message: 'Your Morning slot (9:00 AM – 12:00 PM) for Wireless Headphones is confirmed.',
    parcelId: 'PKG-001',
    timestamp: '2 hrs ago',
    read: false,
  },
  {
    id: 'n3',
    type: 'in_transit',
    title: 'Parcel In Transit',
    message: 'Skincare Kit (AJO3390128746) departed Bhiwandi Hub towards Mumbai.',
    parcelId: 'PKG-005',
    timestamp: 'Yesterday, 4:15 PM',
    read: false,
  },
  {
    id: 'n4',
    type: 'picked_up',
    title: 'Parcel Picked Up',
    message: 'Running Shoes (FK9876543210) has been picked up by the courier partner.',
    parcelId: 'PKG-002',
    timestamp: 'Yesterday, 11:00 AM',
    read: true,
  },
  {
    id: 'n5',
    type: 'booking_rescheduled',
    title: 'Delivery Rescheduled',
    message: 'Formal Shirt (MYN5432167890) delivery window is awaiting your new slot.',
    parcelId: 'PKG-003',
    timestamp: '2 days ago',
    read: true,
  },
  {
    id: 'n6',
    type: 'delivered',
    title: 'Parcel Delivered',
    message: 'Office Chair (NKA8821093456) was delivered successfully.',
    parcelId: 'PKG-004',
    timestamp: 'Nov 25, 2026',
    read: true,
  },
];

const INITIAL_ADDRESSES = [
  {
    id: 'addr_1',
    fullName: 'Kavya Arora',
    phone: '9876543210',
    houseNumber: '42',
    street: 'Maple Street',
    locality: 'Andheri West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode: '400053',
    isDefault: true,
  },
  {
    id: 'addr_2',
    fullName: 'Kavya Arora',
    phone: '9876543210',
    houseNumber: '18B',
    street: 'Linking Road',
    locality: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pinCode: '400050',
    isDefault: false,
  },
];

const DEFAULT_PREFS = {
  parcelUpdates: true,
  bookingAlerts: true,
  deliveryReminders: true,
  promotions: false,
};

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [addresses, setAddresses]         = useState(INITIAL_ADDRESSES);
  const [preferences, setPreferences]     = useState(DEFAULT_PREFS);
  const [hydrated, setHydrated]           = useState(false);

  // Hydrate from AsyncStorage
  useEffect(() => {
    (async () => {
      try {
        const [nRaw, aRaw, pRaw] = await Promise.all([
          AsyncStorage.getItem(NOTIF_KEY),
          AsyncStorage.getItem(ADDR_KEY),
          AsyncStorage.getItem(PREFS_KEY),
        ]);
        if (nRaw) setNotifications(JSON.parse(nRaw));
        if (aRaw) setAddresses(JSON.parse(aRaw));
        if (pRaw) setPreferences(JSON.parse(pRaw));
      } catch {
        // fallback to defaults
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  // Persist changes
  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(notifications)).catch(() => {});
  }, [notifications, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(ADDR_KEY, JSON.stringify(addresses)).catch(() => {});
  }, [addresses, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(PREFS_KEY, JSON.stringify(preferences)).catch(() => {});
  }, [preferences, hydrated]);

  // ── Notifications ──────────────────────────────────────────────────────────
  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const addNotification = useCallback(({ type, title, message, parcelId = null }) => {
    const item = {
      id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      message,
      parcelId,
      timestamp: 'Just now',
      read: false,
    };
    setNotifications((prev) => [item, ...prev]);
  }, []);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // ── Addresses ──────────────────────────────────────────────────────────────
  const defaultAddress = useMemo(
    () => addresses.find((a) => a.isDefault) ?? addresses[0] ?? null,
    [addresses]
  );

  const addAddress = useCallback((addr) => {
    const newAddr = {
      ...addr,
      id: `addr_${Date.now()}`,
      isDefault: Boolean(addr.isDefault) || addresses.length === 0,
    };
    setAddresses((prev) => {
      const base = newAddr.isDefault
        ? prev.map((a) => ({ ...a, isDefault: false }))
        : prev;
      return [newAddr, ...base];
    });
    return newAddr;
  }, [addresses.length]);

  const updateAddress = useCallback((id, patch) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === id) return { ...a, ...patch };
        if (patch.isDefault) return { ...a, isDefault: false };
        return a;
      })
    );
  }, []);

  const deleteAddress = useCallback((id) => {
    setAddresses((prev) => {
      const filtered = prev.filter((a) => a.id !== id);
      if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });
  }, []);

  const setDefaultAddress = useCallback((id) => {
    setAddresses((prev) =>
      prev.map((a) => ({ ...a, isDefault: a.id === id }))
    );
  }, []);

  // ── Preferences ────────────────────────────────────────────────────────────
  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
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
