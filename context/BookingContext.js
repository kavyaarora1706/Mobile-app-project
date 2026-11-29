// context/BookingContext.js
// Global booking state — persists to AsyncStorage, merges into parcel objects.

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loadBookings, saveBookings, generateRef } from '../services/bookingService';

const BookingContext = createContext(null);

export function BookingProvider({ children }) {
  const [bookings, setBookings] = useState([]);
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

  /** Find booking for a parcelId. */
  const getBookingForParcel = useCallback(
    (parcelId) => bookings.find((b) => b.parcelId === parcelId),
    [bookings]
  );

  /**
   * Book a slot. Returns { success, booking } or { success, error }.
   */
  const bookSlot = useCallback(
    (parcelId, date, slot) => {
      const existing = bookings.find((b) => b.parcelId === parcelId);
      if (existing) {
        return { success: false, error: 'A slot is already booked for this parcel. Use Reschedule.' };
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
    [bookings]
  );

  /**
   * Cancel existing booking then create a new one (reschedule).
   */
  const rescheduleSlot = useCallback((parcelId, date, slot) => {
    const booking = {
      id: generateRef(),
      parcelId,
      date,
      slot,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
    };
    setBookings((prev) => [...prev.filter((b) => b.parcelId !== parcelId), booking]);
    return { success: true, booking };
  }, []);

  /** Delete a booking. */
  const cancelBooking = useCallback((parcelId) => {
    setBookings((prev) => prev.filter((b) => b.parcelId !== parcelId));
  }, []);

  /**
   * Merge a booking's slot data into a parcel object so components
   * that read parcel.scheduledSlot work without change.
   */
  const getMergedParcel = useCallback(
    (parcel) => {
      if (!parcel) return parcel;
      const booking = bookings.find((b) => b.parcelId === parcel.id);
      if (!booking) return parcel;
      return {
        ...parcel,
        scheduledSlot: {
          label: booking.slot.category + ' Slot',
          time:  booking.slot.label,
          date:  booking.date,
        },
        // Promote Pending Slot → In Transit once booked
        status: parcel.status === 'Pending Slot' ? 'In Transit' : parcel.status,
      };
    },
    [bookings]
  );

  return (
    <BookingContext.Provider
      value={{ bookings, hydrated, bookSlot, rescheduleSlot, cancelBooking, getBookingForParcel, getMergedParcel }}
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
