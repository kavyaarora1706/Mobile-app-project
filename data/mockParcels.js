// data/mockParcels.js
// Rich mock parcel data — shared across all screens.

export const mockParcels = [
  {
    id: 'PKG-001',
    trackingNumber: 'AMZ1234567890',
    description: 'Wireless Headphones',
    type: 'Electronics',
    sender: {
      name: 'Amazon India',
      address: 'Amazon Fulfillment Centre, Bhiwandi, MH 421302',
      phone: '1800-419-7355',
    },
    receiver: {
      name: 'Kavya Arora',
      phone: '9876543210',
    },
    deliveryAddress: '42 Maple Street, Andheri West, Mumbai, MH 400053',
    weight: '0.8 kg',
    dimensions: '25 × 20 × 10 cm',
    status: 'Out for Delivery',
    estimatedDelivery: '2026-11-30',
    scheduledSlot: { label: 'Morning', time: '9:00 AM – 12:00 PM' },
    timeline: [
      {
        stage: 'Order Confirmed',
        completed: true,
        timestamp: 'Nov 27, 2026 · 10:32 AM',
        location: 'Mumbai, MH',
        description: 'Your order has been placed and confirmed.',
      },
      {
        stage: 'Picked Up',
        completed: true,
        timestamp: 'Nov 28, 2026 · 8:15 AM',
        location: 'Bhiwandi Fulfilment Centre, MH',
        description: 'Package picked up from seller.',
      },
      {
        stage: 'Sorting Facility',
        completed: true,
        timestamp: 'Nov 28, 2026 · 3:40 PM',
        location: 'Bhiwandi Hub, MH',
        description: 'Package sorted and dispatched for delivery.',
      },
      {
        stage: 'In Transit',
        completed: true,
        timestamp: 'Nov 29, 2026 · 7:00 AM',
        location: 'Mumbai Central Hub, MH',
        description: 'Package is on its way to your city.',
      },
      {
        stage: 'Out for Delivery',
        completed: true,
        timestamp: 'Nov 30, 2026 · 8:50 AM',
        location: 'Andheri West, Mumbai',
        description: 'Delivery agent is on the way to your address.',
      },
      {
        stage: 'Delivered',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package delivered successfully.',
      },
    ],
  },
  {
    id: 'PKG-002',
    trackingNumber: 'FK9876543210',
    description: 'Running Shoes',
    type: 'Footwear',
    sender: {
      name: 'Flipkart',
      address: 'Flipkart Warehouse, Verna, Goa 403722',
      phone: '1800-202-9898',
    },
    receiver: {
      name: 'Kavya Arora',
      phone: '9876543210',
    },
    deliveryAddress: '42 Maple Street, Andheri West, Mumbai, MH 400053',
    weight: '1.2 kg',
    dimensions: '33 × 22 × 14 cm',
    status: 'In Transit',
    estimatedDelivery: '2026-12-01',
    scheduledSlot: null,
    timeline: [
      {
        stage: 'Order Confirmed',
        completed: true,
        timestamp: 'Nov 27, 2026 · 2:18 PM',
        location: 'Mumbai, MH',
        description: 'Your order has been placed and confirmed.',
      },
      {
        stage: 'Picked Up',
        completed: true,
        timestamp: 'Nov 29, 2026 · 9:00 AM',
        location: 'Verna Warehouse, Goa',
        description: 'Package picked up from seller.',
      },
      {
        stage: 'Sorting Facility',
        completed: true,
        timestamp: 'Nov 29, 2026 · 4:30 PM',
        location: 'Verna Hub, Goa',
        description: 'Package sorted and in transit.',
      },
      {
        stage: 'In Transit',
        completed: true,
        timestamp: 'Nov 30, 2026 · 6:00 AM',
        location: 'En route to Mumbai',
        description: 'Package is on its way.',
      },
      {
        stage: 'Out for Delivery',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Delivery agent will pick up for final delivery.',
      },
      {
        stage: 'Delivered',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package delivered successfully.',
      },
    ],
  },
  {
    id: 'PKG-003',
    trackingNumber: 'MYN5432167890',
    description: 'Formal Shirt (2 items)',
    type: 'Clothing',
    sender: {
      name: 'Myntra',
      address: 'Myntra Designs, Bangalore, KA 560103',
      phone: '1800-102-3344',
    },
    receiver: {
      name: 'Kavya Arora',
      phone: '9876543210',
    },
    deliveryAddress: '42 Maple Street, Andheri West, Mumbai, MH 400053',
    weight: '0.5 kg',
    dimensions: '40 × 30 × 5 cm',
    status: 'Pending Slot',
    estimatedDelivery: '2026-12-02',
    scheduledSlot: null,
    timeline: [
      {
        stage: 'Order Confirmed',
        completed: true,
        timestamp: 'Nov 28, 2026 · 11:05 AM',
        location: 'Mumbai, MH',
        description: 'Your order has been placed and confirmed.',
      },
      {
        stage: 'Picked Up',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package will be picked up from seller.',
      },
      {
        stage: 'Sorting Facility',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package will be sorted at the facility.',
      },
      {
        stage: 'In Transit',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package will be shipped to your city.',
      },
      {
        stage: 'Out for Delivery',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Delivery agent will be assigned.',
      },
      {
        stage: 'Delivered',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package delivered successfully.',
      },
    ],
  },
  {
    id: 'PKG-004',
    trackingNumber: 'NKA8821093456',
    description: 'Office Chair',
    type: 'Furniture',
    sender: {
      name: 'Nykaa Fashion',
      address: 'Nykaa Warehouse, Bhiwandi, MH 421302',
      phone: '1800-267-1032',
    },
    receiver: {
      name: 'Kavya Arora',
      phone: '9876543210',
    },
    deliveryAddress: '42 Maple Street, Andheri West, Mumbai, MH 400053',
    weight: '12.5 kg',
    dimensions: '65 × 60 × 40 cm',
    status: 'Delivered',
    estimatedDelivery: '2026-11-25',
    scheduledSlot: { label: 'Afternoon', time: '12:00 PM – 3:00 PM' },
    timeline: [
      {
        stage: 'Order Confirmed',
        completed: true,
        timestamp: 'Nov 20, 2026 · 9:00 AM',
        location: 'Mumbai, MH',
        description: 'Your order has been placed and confirmed.',
      },
      {
        stage: 'Picked Up',
        completed: true,
        timestamp: 'Nov 21, 2026 · 10:30 AM',
        location: 'Bhiwandi Warehouse, MH',
        description: 'Package picked up from seller.',
      },
      {
        stage: 'Sorting Facility',
        completed: true,
        timestamp: 'Nov 22, 2026 · 2:00 PM',
        location: 'Bhiwandi Hub, MH',
        description: 'Package sorted and dispatched.',
      },
      {
        stage: 'In Transit',
        completed: true,
        timestamp: 'Nov 23, 2026 · 7:30 AM',
        location: 'Mumbai Central Hub',
        description: 'Package reached local hub.',
      },
      {
        stage: 'Out for Delivery',
        completed: true,
        timestamp: 'Nov 25, 2026 · 9:15 AM',
        location: 'Andheri West, Mumbai',
        description: 'Package out for delivery.',
      },
      {
        stage: 'Delivered',
        completed: true,
        timestamp: 'Nov 25, 2026 · 1:48 PM',
        location: '42 Maple Street, Mumbai',
        description: 'Package delivered and signed for.',
      },
    ],
  },
  {
    id: 'PKG-005',
    trackingNumber: 'AJO3390128746',
    description: 'Skincare Kit',
    type: 'Health & Beauty',
    sender: {
      name: 'Ajio',
      address: 'Ajio Fulfillment, Gurgaon, HR 122001',
      phone: '1800-889-9991',
    },
    receiver: {
      name: 'Kavya Arora',
      phone: '9876543210',
    },
    deliveryAddress: '42 Maple Street, Andheri West, Mumbai, MH 400053',
    weight: '0.4 kg',
    dimensions: '20 × 15 × 8 cm',
    status: 'In Transit',
    estimatedDelivery: '2026-12-03',
    scheduledSlot: null,
    timeline: [
      {
        stage: 'Order Confirmed',
        completed: true,
        timestamp: 'Nov 29, 2026 · 4:22 PM',
        location: 'Mumbai, MH',
        description: 'Your order has been placed and confirmed.',
      },
      {
        stage: 'Picked Up',
        completed: true,
        timestamp: 'Nov 30, 2026 · 7:00 AM',
        location: 'Gurgaon Warehouse, HR',
        description: 'Package picked up from seller.',
      },
      {
        stage: 'Sorting Facility',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package will be sorted at the facility.',
      },
      {
        stage: 'In Transit',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package will be shipped to your city.',
      },
      {
        stage: 'Out for Delivery',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Delivery agent will be assigned.',
      },
      {
        stage: 'Delivered',
        completed: false,
        timestamp: null,
        location: null,
        description: 'Package delivered successfully.',
      },
    ],
  },
];

// ─── Time slots ───────────────────────────────────────────────────────────────
export const mockTimeSlots = [
  { id: 'slot-1', label: 'Morning',   time: '9:00 AM – 12:00 PM', available: true  },
  { id: 'slot-2', label: 'Afternoon', time: '12:00 PM – 3:00 PM', available: true  },
  { id: 'slot-3', label: 'Evening',   time: '3:00 PM – 6:00 PM',  available: false },
  { id: 'slot-4', label: 'Night',     time: '6:00 PM – 9:00 PM',  available: true  },
];

// ─── Helper: find parcel by ID or tracking number ─────────────────────────────
export function findParcelById(id) {
  return mockParcels.find((p) => p.id === id) ?? null;
}

export function findParcelByTracking(trackingNumber) {
  return (
    mockParcels.find(
      (p) => p.trackingNumber.toLowerCase() === trackingNumber.trim().toLowerCase()
    ) ?? null
  );
}

// ─── Computed stats ───────────────────────────────────────────────────────────
export function getParcelStats() {
  const total     = mockParcels.length;
  const active    = mockParcels.filter((p) => ['In Transit', 'Out for Delivery', 'Pending Slot'].includes(p.status)).length;
  const today     = mockParcels.filter((p) => p.status === 'Out for Delivery').length;
  const delivered = mockParcels.filter((p) => p.status === 'Delivered').length;
  return { total, active, today, delivered };
}
