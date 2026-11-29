// context/BookingContext.js
// Global booking state — persists to AsyncStorage, manages capacity & lifecycle.

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadBookings, saveBookings, generateRef } from '../services/bookingService';
import { getSlotAvailability } from '../data/mockAvailability';
import { findParcelById } from '../data/mockParcels';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);
  const [preferredCategory, setPreferredCategory] = useState('Morning');
  const [hydrated, setHydrated] = useState(false);

  // Load from storage once on mount
  useEffect(() => {
    loadBookings().then((stored) => {
      setBookings(stored);
      setHydrated(true);
    });
  }, []);

  // Persist on every change (after first load)
  useEffect(() => {
    if (hydrated) saveBookings(bookings);
  }, [bookings, hydrated]);

  /** Find active confirmed booking for a parcelId. */
  const getBookingForParcel = useCallback(
    (parcelId) => bookings.find((b) => b.parcelId === parcelId && b.status === 'confirmed'),
    [bookings]
  );

  /**
   * Compute remaining capacity for each slot on a date, accounting for
   * active confirmed bookings. Pass excludeParcelId when rescheduling so
   * the user's currently held slot is released for re-selection.
   */
  const getEffectiveSlotAvailability = useCallback(
    (dateKey, excludeParcelId = null) => {
      const base = { ...getSlotAvailability(dateKey) };
      for (const b of bookings) {
        if (
          b.status === 'confirmed' &&
          b.date === dateKey &&
          b.parcelId !== excludeParcelId &&
          b.slot?.id &&
          typeof base[b.slot.id] === 'number'
        ) {
          base[b.slot.id] = Math.max(0, base[b.slot.id] - 1);
        }
      }
      return base;
    },
    [bookings]
  );

  /**
   * Book a new slot. Validates capacity & prevents duplicate active bookings.
   */
  const bookSlot = useCallback(
    (parcelId, date, slot) => {
      const parcel = findParcelById(parcelId);
      if (parcel?.status === 'Delivered') {
        return { success: false, error: 'Cannot book a slot for an already delivered parcel.' };
      }

      const existing = bookings.find(
        (b) => b.parcelId === parcelId && b.status === 'confirmed'
      );
      if (existing) {
        return {
          success: false,
          error: 'A slot is already booked for this parcel. Use Reschedule instead.',
        };
      }

      const avail = getEffectiveSlotAvailability(date);
      if ((avail[slot.id] ?? 0) <= 0) {
        return { success: false, error: 'This time slot is no longer available.' };
      }

      const booking = {
        id: generateRef(),
        parcelId,
        date,
        slot,
        createdAt: new Date().toISOString(),
        status: 'confirmed',
      };
      setBookings((prev) => [...prev, booking]);
      return { success: true, booking };
    },
    [bookings, getEffectiveSlotAvailability]
  );

  /**
   * Update existing active booking in-place (releases previous slot,
   * prevents duplicate bookings, and blocks delivered parcels).
   */
  const rescheduleSlot = useCallback(
    (parcelId, date, slot) => {
      const parcel = findParcelById(parcelId);
      if (parcel?.status === 'Delivered') {
        return { success: false, error: 'Delivered parcels cannot be rescheduled.' };
      }

      const avail = getEffectiveSlotAvailability(date, parcelId);
      if ((avail[slot.id] ?? 0) <= 0) {
        return { success: false, error: 'Selected time slot is full. Please choose another.' };
      }

      const existing = bookings.find(
        (b) => b.parcelId === parcelId && b.status === 'confirmed'
      );

      const updatedBooking = {
        id: existing ? existing.id : generateRef(),
        parcelId,
        date,
        slot,
        createdAt: existing ? existing.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'confirmed',
      };

      setBookings((prev) => {
        if (existing) {
          return prev.map((b) =>
            b.id === existing.id ? updatedBooking : b
          );
        }
        return [...prev, updatedBooking];
      });

      return { success: true, booking: updatedBooking };
    },
    [bookings, getEffectiveSlotAvailability]
  );

  /**
   * Cancel active booking: updates status to 'cancelled' and releases the slot.
   */
  const cancelBooking = useCallback(
    (parcelId) => {
      const parcel = findParcelById(parcelId);
      if (parcel?.status === 'Delivered') {
        return { success: false, error: 'Delivered parcels cannot be cancelled.' };
      }

      const existing = bookings.find(
        (b) => b.parcelId === parcelId && b.status === 'confirmed'
      );
      if (!existing) {
        return { success: false, error: 'No active booking found for this parcel.' };
      }

      setBookings((prev) =>
        prev.map((b) =>
          b.id === existing.id
            ? { ...b, status: 'cancelled', cancelledAt: new Date().toISOString() }
            : b
        )
      );

      return { success: true, bookingRef: existing.id };
    },
    [bookings]
  );

  /**
   * Merge active booking's slot data into a parcel object.
   * Cancelled bookings are ignored so the parcel reverts cleanly.
   */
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
          label: booking.slot.category + ' Slot',
          time: booking.slot.label,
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
        bookings,
        hydrated,
        preferredCategory,
        setPreferredCategory,
        bookSlot,
        rescheduleSlot,
        cancelBooking,
        getBookingForParcel,
        getEffectiveSlotAvailability,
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
