// fastices/bookingService.js
// AsyncStorage-backed persistence for delivery slot bookings.

import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@deliverease_bookings_v1';

export async function loadBookings() {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveBookings(bookings) {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(bookings));
  } catch (e) {
    console.warn('[bookingService] save failed:', e);
  }
}

/** Generates a reference like BK-A3F9X2 */
export function generateRef() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let ref = 'BK-';
  for (let i = 0; i < 6; i++) {
    ref += chars[Math.floor(Math.random() * chars.length)];
  }
  return ref;
}
