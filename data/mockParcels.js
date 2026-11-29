// data/mockParcels.js
// Realistic mock parcel data used until backend is integrated.

export const mockParcels = [
  {
    id: 'PKG-001',
    sender: 'Amazon',
    description: 'Wireless Headphones',
    status: 'Out for Delivery',
    estimatedDelivery: '2026-11-30',
    trackingNumber: 'AMZ1234567890',
    weight: '0.8 kg',
    address: '42 Maple Street, Mumbai, MH 400001',
    timeline: [
      { label: 'Order Placed', date: '2026-11-27', done: true },
      { label: 'Dispatched', date: '2026-11-28', done: true },
      { label: 'In Transit', date: '2026-11-29', done: true },
      { label: 'Out for Delivery', date: '2026-11-30', done: true },
      { label: 'Delivered', date: null, done: false },
    ],
  },
  {
    id: 'PKG-002',
    sender: 'Flipkart',
    description: 'Running Shoes',
    status: 'In Transit',
    estimatedDelivery: '2026-12-01',
    trackingNumber: 'FK9876543210',
    weight: '1.2 kg',
    address: '42 Maple Street, Mumbai, MH 400001',
    timeline: [
      { label: 'Order Placed', date: '2026-11-27', done: true },
      { label: 'Dispatched', date: '2026-11-29', done: true },
      { label: 'In Transit', date: '2026-11-29', done: true },
      { label: 'Out for Delivery', date: null, done: false },
      { label: 'Delivered', date: null, done: false },
    ],
  },
  {
    id: 'PKG-003',
    sender: 'Myntra',
    description: 'Formal Shirt (2 items)',
    status: 'Pending Slot',
    estimatedDelivery: '2026-12-02',
    trackingNumber: 'MYN5432167890',
    weight: '0.5 kg',
    address: '42 Maple Street, Mumbai, MH 400001',
    timeline: [
      { label: 'Order Placed', date: '2026-11-28', done: true },
      { label: 'Dispatched', date: null, done: false },
      { label: 'In Transit', date: null, done: false },
      { label: 'Out for Delivery', date: null, done: false },
      { label: 'Delivered', date: null, done: false },
    ],
  },
];

export const mockTimeSlots = [
  { id: 'slot-1', label: 'Morning', time: '9:00 AM – 12:00 PM', available: true },
  { id: 'slot-2', label: 'Afternoon', time: '12:00 PM – 3:00 PM', available: true },
  { id: 'slot-3', label: 'Evening', time: '3:00 PM – 6:00 PM', available: false },
  { id: 'slot-4', label: 'Night', time: '6:00 PM – 9:00 PM', available: true },
];
