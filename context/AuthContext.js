// context/AuthContext.js
// Mock authentication — no backend yet.
// Stores the logged-in user in AsyncStorage so session persists across reloads.

import { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@deliverease_user';

// ─── Mock user database ──────────────────────────────────────────────────────
// Pre-seeded account for quick testing
const MOCK_USERS = [
  {
    id: 'u1',
    name: 'Kavya Arora',
    email: 'kavya@test.com',
    phone: '9876543210',
    password: 'password123',
  },
];

// ─── Validation helpers ───────────────────────────────────────────────────────
export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePhone(phone) {
  return /^[0-9]{10}$/.test(phone.trim());
}

export function validatePassword(password) {
  return password.length >= 6;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // null = not logged in
  const [loading, setLoading] = useState(true); // true while restoring session

  // Restore session on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (_) {
        // ignore read errors — user stays logged out
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── login ─────────────────────────────────────────────────────────────────
  async function login(email, password) {
    const trimmedEmail = email.trim().toLowerCase();

    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { success: false, error: 'Password is required.' };
    }

    const found = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );

    if (!found) {
      return { success: false, error: 'Incorrect email or password.' };
    }

    // Strip password before storing
    const { password: _pw, ...safeUser } = found;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
    setUser(safeUser);
    return { success: true };
  }

  // ── signup ────────────────────────────────────────────────────────────────
  async function signup(name, email, phone, password, confirmPassword) {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName  = name.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      return { success: false, error: 'Full name must be at least 2 characters.' };
    }
    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!validatePhone(trimmedPhone)) {
      return { success: false, error: 'Phone number must be exactly 10 digits.' };
    }
    if (!validatePassword(password)) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const exists = MOCK_USERS.find((u) => u.email.toLowerCase() === trimmedEmail);
    if (exists) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    const newUser = {
      id: `u${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };

    // Add to in-memory store (session only — resets on full app reload in mock)
    MOCK_USERS.push({ ...newUser, password });

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    setUser(newUser);
    return { success: true };
  }

  // ── updateProfile ─────────────────────────────────────────────────────────
  async function updateProfile({ name, email, phone }) {
    const trimmedName  = name?.trim() ?? '';
    const trimmedEmail = email?.trim().toLowerCase() ?? '';
    const trimmedPhone = phone?.trim() ?? '';

    if (!trimmedName) {
      return { success: false, error: 'Full name is required.' };
    }
    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!validatePhone(trimmedPhone)) {
      return { success: false, error: 'Phone number must be 10 digits.' };
    }

    const updated = {
      ...user,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };

    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setUser(updated);
    return { success: true, user: updated };
  }

  // ── logout ────────────────────────────────────────────────────────────────
  async function logout() {
    await AsyncStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
