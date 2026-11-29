// services/bookingService.js
// Supabase-backed delivery slot & booking operations using transactional RPCs.

import { supabase } from './supabase';

function mapBookingRow(row, slotMap = {}) {
  const slotInfo = slotMap[row.slot_id] || row.delivery_slots || {};
  return {
    id: row.booking_ref || row.id,
    dbId: row.id,
    parcelId: row.parcel_id,
    date: row.delivery_date,
    slot: {
      id: row.slot_id,
      label: slotInfo.label || '',
      category: slotInfo.category || '',
    },
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    cancelledAt: row.cancelled_at,
  };
}

export async function fetchDeliverySlots() {
  const { data, error } = await supabase
    .from('delivery_slots')
    .select('*')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map((s) => ({
    id: s.id,
    label: s.label,
    category: s.category,
    capacity: s.max_capacity,
  }));
}

export async function fetchUserBookings(userId) {
  const { data, error } = await supabase
    .from('delivery_bookings')
    .select('*, delivery_slots(id, label, category)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []).map((row) => mapBookingRow(row));
}

export async function fetchSlotAvailabilityForDate(dateKey, excludeParcelId = null) {
  const { data, error } = await supabase.rpc('get_slot_availability_for_date', {
    p_date: dateKey,
    p_exclude_parcel_id: excludeParcelId,
  });

  if (error) throw new Error(error.message);
  const avail = {};
  for (const row of data || []) {
    avail[row.slot_id] = row.remaining_capacity;
  }
  return avail;
}

export async function bookDeliverySlotRpc(parcelId, slotId, deliveryDate, slotMeta) {
  const { data, error } = await supabase.rpc('book_delivery_slot', {
    p_parcel_id: parcelId,
    p_slot_id: slotId,
    p_delivery_date: deliveryDate,
  });

  if (error) throw new Error(error.message);
  return mapBookingRow(data, { [slotId]: slotMeta });
}

export async function rescheduleDeliverySlotRpc(parcelId, slotId, deliveryDate, slotMeta) {
  const { data, error } = await supabase.rpc('reschedule_delivery_slot', {
    p_parcel_id: parcelId,
    p_slot_id: slotId,
    p_delivery_date: deliveryDate,
  });

  if (error) throw new Error(error.message);
  return mapBookingRow(data, { [slotId]: slotMeta });
}

export async function cancelDeliveryBookingRpc(parcelId) {
  const { data, error } = await supabase.rpc('cancel_delivery_booking', {
    p_parcel_id: parcelId,
  });

  if (error) throw new Error(error.message);
  return mapBookingRow(data);
}
