// context/BookingContext.js
// Global parcels, delivery slots & booking state backed by Supabase.

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { fetchUserParcels } from '../services/parcelService';
import {
  fetchDeliverySlots,
  fetchUserBookings,
  fetchSlotAvailabilityForDate,
  bookDeliverySlotRpc,
  rescheduleDeliverySlotRpc,
  cancelDeliveryBookingRpc,
} from '../services/bookingService';
import { isSupabaseConfigured } from '../services/supabase';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const { user } = useAuth();

  const [parcels, setParcels]   = useState([]);
  const [slots, setSlots]       = useState([]);
  const [bookings, setBookings] = useState([]);
  const [preferredCategory, setPreferredCategory] = useState('Morning');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const refreshData = useCallback(async () => {
    if (!user?.id || !isSupabaseConfigured) {
      setParcels([]);
      setBookings([]);
      setSlots([]);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [fetchedParcels, fetchedSlots, fetchedBookings] = await Promise.all([
        fetchUserParcels(user.id),
        fetchDeliverySlots(),
        fetchUserBookings(user.id),
      ]);
      setParcels(fetchedParcels);
      setSlots(fetchedSlots);
      setBookings(fetchedBookings);
    } catch (e) {
      setError(e.message || 'Failed to load parcels and bookings.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (user?.preferredSlotCategory) {
      setPreferredCategory(user.preferredSlotCategory);
    }
  }, [user?.preferredSlotCategory]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const findParcelById = useCallback(
    (id) => parcels.find((p) => p.id === id || p.parcelCode === id),
    [parcels]
  );

  const findParcelByTracking = useCallback(
    (trackingNumber) => {
      if (!trackingNumber) return undefined;
      const clean = trackingNumber.trim().toLowerCase();
      return parcels.find((p) => p.trackingNumber.toLowerCase() === clean);
    },
    [parcels]
  );

  const getParcelStats = useCallback(() => {
    const todayKey = new Date().toISOString().split('T')[0];
    return {
      total: parcels.length,
      active: parcels.filter((p) => p.status !== 'Delivered').length,
      today: parcels.filter(
        (p) => p.estimatedDelivery === todayKey && p.status !== 'Delivered'
      ).length,
      delivered: parcels.filter((p) => p.status === 'Delivered').length,
    };
  }, [parcels]);

  const getBookingForParcel = useCallback(
    (parcelId) => bookings.find((b) => b.parcelId === parcelId && b.status === 'confirmed'),
    [bookings]
  );

  const loadSlotAvailability = useCallback(async (dateKey, excludeParcelId = null) => {
    if (!dateKey || !isSupabaseConfigured) return {};
    return fetchSlotAvailabilityForDate(dateKey, excludeParcelId);
  }, []);

  const bookSlot = useCallback(
    async (parcelId, date, slot) => {
      try {
        const booking = await bookDeliverySlotRpc(parcelId, slot.id, date, slot);
        await refreshData();
        return { success: true, booking };
      } catch (e) {
        return { success: false, error: e.message || 'Failed to book delivery slot.' };
      }
    },
    [refreshData]
  );

  const rescheduleSlot = useCallback(
    async (parcelId, date, slot) => {
      try {
        const booking = await rescheduleDeliverySlotRpc(parcelId, slot.id, date, slot);
        await refreshData();
        return { success: true, booking };
      } catch (e) {
        return { success: false, error: e.message || 'Failed to reschedule delivery slot.' };
      }
    },
    [refreshData]
  );

  const cancelBooking = useCallback(
    async (parcelId) => {
      try {
        const booking = await cancelDeliveryBookingRpc(parcelId);
        await refreshData();
        return { success: true, bookingRef: booking.id };
      } catch (e) {
        return { success: false, error: e.message || 'Failed to cancel booking.' };
      }
    },
    [refreshData]
  );

  const getMergedParcel = useCallback(
    (parcel) => {
      if (!parcel) return parcel;
      const booking = bookings.find(
        (b) => b.parcelId === parcel.id && b.status === 'confirmed'
      );
      if (!booking) return parcel;
      return {
        ...parcel,
        scheduledSlot: {
          label: booking.slot.category ? `${booking.slot.category} Slot` : parcel.scheduledSlot?.label || 'Delivery Slot',
          time: booking.slot.label || parcel.scheduledSlot?.time,
          date: booking.date,
        },
        status: parcel.status === 'Pending Slot' ? 'In Transit' : parcel.status,
      };
    },
    [bookings]
  );

  return (
    <BookingContext.Provider
      value={{
        parcels,
        slots,
        bookings,
        loading,
        error,
        preferredCategory,
        setPreferredCategory,
        refreshData,
        findParcelById,
        findParcelByTracking,
        getParcelStats,
        loadSlotAvailability,
        bookSlot,
        rescheduleSlot,
        cancelBooking,
        getBookingForParcel,
        getMergedParcel,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider');
  return ctx;
}
