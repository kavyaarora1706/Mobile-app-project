// data/mockAvailability.js
// Mock slot capacity data. Generated relative to today so it's always current.

export const TIME_SLOTS = [
  { id: 'slot_1', label: '8 AM – 11 AM',  category: 'Morning',   capacity: 8 },
  { id: 'slot_2', label: '11 AM – 2 PM',  category: 'Afternoon', capacity: 8 },
  { id: 'slot_3', label: '2 PM – 5 PM',   category: 'Afternoon', capacity: 8 },
  { id: 'slot_4', label: '5 PM – 8 PM',   category: 'Evening',   capacity: 8 },
];

function toKey(date) {
  return date.toISOString().split('T')[0];
}

function addDays(base, n) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d;
}

function generateAvailability() {
  const avail = {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i <= 30; i++) {
    const d = addDays(today, i);
    const key = toKey(d);
    const dow = d.getDay(); // 0=Sun

    if (dow === 0) {
      // Sundays: fully booked
      avail[key] = { slot_1: 0, slot_2: 0, slot_3: 0, slot_4: 0 };
    } else if (i === 0) {
      // Today: morning gone, limited afternoon
      avail[key] = { slot_1: 0, slot_2: 1, slot_3: 3, slot_4: 6 };
    } else if (i === 1) {
      avail[key] = { slot_1: 2, slot_2: 0, slot_3: 5, slot_4: 8 };
    } else if (i === 4) {
      avail[key] = { slot_1: 8, slot_2: 3, slot_3: 0, slot_4: 2 };
    } else if (i === 7) {
      avail[key] = { slot_1: 0, slot_2: 0, slot_3: 1, slot_4: 4 };
    } else {
      avail[key] = { slot_1: 8, slot_2: 8, slot_3: 8, slot_4: 8 };
    }
  }
  return avail;
}

export const MOCK_AVAILABILITY = generateAvailability();

/** Remaining capacity per slot for a given date key (YYYY-MM-DD). */
export function getSlotAvailability(dateKey) {
  return MOCK_AVAILABILITY[dateKey] ?? { slot_1: 8, slot_2: 8, slot_3: 8, slot_4: 8 };
}

/** True if at least one slot is available on that date. */
export function isDateAvailable(dateKey) {
  const avail = getSlotAvailability(dateKey);
  return Object.values(avail).some((cap) => cap > 0);
}
