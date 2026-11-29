// utils/recommendations.js
// Rule-based delivery slot recommendation engine.
// Uses deterministic scoring based on user preference, slot capacity,
// selected date, and existing bookings.

import { TIME_SLOTS } from '../data/mockAvailability';

/**
 * Generates a rule-based slot recommendation and ranked alternatives.
 *
 * @param {Object} params
 * @param {string} params.dateKey - Selected date (YYYY-MM-DD)
 * @param {string} params.preferredCategory - 'Morning' | 'Afternoon' | 'Evening'
 * @param {Object} params.slotAvailability - Map of slotId -> remaining capacity
 * @param {Array}  params.existingBookings - Active confirmed bookings
 * @param {string} [params.currentParcelId] - Parcel currently being booked/rescheduled
 * @returns {{ recommended: Object|null, alternatives: Array }}
 */
export function getSlotRecommendations({
  dateKey,
  preferredCategory = 'Morning',
  slotAvailability = {},
  existingBookings = [],
  currentParcelId = null,
  slots = TIME_SLOTS,
}) {
  if (!dateKey || !slots.length) {
    return { recommended: null, alternatives: [] };
  }

  // Active bookings on the selected date for *other* parcels
  const sameDayBookings = existingBookings.filter(
    (b) =>
      b.status === 'confirmed' &&
      b.date === dateKey &&
      b.parcelId !== currentParcelId
  );
  const bookedSlotIdsOnDate = new Set(sameDayBookings.map((b) => b.slot?.id));

  const scored = [];

  for (const slot of slots) {
    const remaining = slotAvailability[slot.id] ?? slot.capacity;
    if (remaining <= 0) continue; // skip full/unavailable slots

    let score = 0;
    const reasons = [];

    // Rule 1: User's preferred time of day
    if (slot.category === preferredCategory) {
      score += 40;
      reasons.push(`matches your ${preferredCategory} preference`);
    }

    // Rule 2: Capacity availability (favour slots with comfortable capacity)
    if (remaining >= 5) {
      score += 20;
      reasons.push(`high availability (${remaining} slots left)`);
    } else if (remaining >= 2) {
      score += 10;
      reasons.push(`${remaining} slots left`);
    } else {
      score += 2;
      reasons.push('only 1 slot left');
    }

    // Rule 3: Existing bookings on the same date (avoid overlapping windows)
    if (sameDayBookings.length > 0) {
      if (bookedSlotIdsOnDate.has(slot.id)) {
        score -= 10;
        reasons.push('you already have another delivery in this window');
      } else {
        score += 15;
        reasons.push('avoids overlap with your other booking on this date');
      }
    } else {
      score += 10;
    }

    // Rule 4: Slight preference for earlier slots on tie
    const indexBonus = (slots.length - slots.indexOf(slot)) * 2;
    score += indexBonus;

    const reasonText =
      reasons.length > 0
        ? `Recommended because it ${reasons.join(' and ')}.`
        : 'Best available slot for the selected date.';

    scored.push({
      slot,
      remainingCapacity: remaining,
      score,
      reason: reasonText,
    });
  }

  // Sort highest score first
  scored.sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return { recommended: null, alternatives: [] };
  }

  const [recommended, ...alternatives] = scored;
  return { recommended, alternatives };
}
