// services/parcelService.js
// Fetches user parcels and their tracking events from Supabase.

import { supabase } from './supabase';

/**
 * Maps a Supabase parcel row + nested tracking events into the app's parcel shape
 * so all existing UI components continue working without changes.
 */
function mapParcelRow(row) {
  const events = Array.isArray(row.parcel_tracking_events)
    ? [...row.parcel_tracking_events].sort((a, b) => a.stage_order - b.stage_order)
    : [];

  return {
    id: row.id,
    parcelCode: row.parcel_code,
    trackingNumber: row.tracking_number,
    description: row.description,
    type: row.parcel_type,
    sender: {
      name: row.sender_name,
      address: row.sender_address,
      phone: row.sender_phone,
    },
    receiver: {
      name: row.receiver_name,
      phone: row.receiver_phone,
    },
    deliveryAddress: row.delivery_address,
    weight: row.weight,
    dimensions: row.dimensions,
    status: row.status,
    estimatedDelivery: row.estimated_delivery,
    scheduledSlot: row.scheduled_slot_time
      ? {
          label: row.scheduled_slot_label || 'Delivery Slot',
          time: row.scheduled_slot_time,
          date: row.scheduled_date,
        }
      : null,
    timeline: events.map((ev) => ({
      stage: ev.stage,
      completed: ev.completed,
      timestamp: ev.event_timestamp,
      location: ev.location,
      description: ev.description,
    })),
  };
}

export async function fetchUserParcels(userId) {
  const { data, error } = await supabase
    .from('parcels')
    .select('*, parcel_tracking_events(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);
  return (data || []).map(mapParcelRow);
}
