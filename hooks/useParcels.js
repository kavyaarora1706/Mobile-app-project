// hooks/useParcels.js
// Custom hook to manage parcel data.
// Currently returns mock data; will call services/api.js when backend is ready.

import { useState, useEffect } from 'react';
import { mockParcels } from '../data/mockParcels';

export function useParcels() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Simulate a network delay with mock data
    const timer = setTimeout(() => {
      setParcels(mockParcels);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return { parcels, loading, error };
}
