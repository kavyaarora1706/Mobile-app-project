// context/AuthContext.js
// Supabase Authentication — signup, login, logout, persistent session & profile retrieval.

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';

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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAndSetProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null);
      return null;
    }

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.warn('[AuthContext] profile fetch error:', error.message);
    }

    // Ensure profile exists if trigger didn't run or user was created earlier
    let resolved = profile;
    if (!resolved) {
      const fallback = {
        id: authUser.id,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
        email: authUser.email || '',
        phone: authUser.user_metadata?.phone || '9876543210',
      };
      const { data: inserted } = await supabase
        .from('profiles')
        .upsert(fallback, { onConflict: 'id' })
        .select()
        .maybeSingle();
      resolved = inserted || fallback;
    }

    // Seed demo parcels/addresses/notifications if user has 0 parcels
    await supabase.rpc('seed_demo_data_for_user').catch(() => {});

    const mergedUser = {
      id: authUser.id,
      name: resolved.full_name,
      email: resolved.email || authUser.email,
      phone: resolved.phone,
      preferredSlotCategory: resolved.preferred_slot_category || 'Morning',
      notificationPreferences: resolved.notification_preferences || null,
    };

    setUser(mergedUser);
    return mergedUser;
  }, []);

  // Restore session & subscribe to auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (!mounted) return;
        if (session?.user) {
          await fetchAndSetProfile(session.user);
        } else {
          setUser(null);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        if (session?.user) {
          await fetchAndSetProfile(session.user);
        } else {
          setUser(null);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchAndSetProfile]);

  // ── login ─────────────────────────────────────────────────────────────────
  async function login(email, password) {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.',
      };
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!password) {
      return { success: false, error: 'Please enter your password.' };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data?.user) {
      await fetchAndSetProfile(data.user);
    }

    return { success: true };
  }

  // ── signup ────────────────────────────────────────────────────────────────
  async function signup(fullName, email, phone, password, confirmPassword) {
    if (!isSupabaseConfigured) {
      return {
        success: false,
        error: 'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env.',
      };
    }

    const trimmedName  = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      return { success: false, error: 'Full name is required.' };
    }
    if (!validateEmail(trimmedEmail)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!validatePhone(trimmedPhone)) {
      return { success: false, error: 'Phone number must be 10 digits.' };
    }
    if (!validatePassword(password)) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    if (password !== confirmPassword) {
      return { success: false, error: 'Passwords do not match.' };
    }

    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
          phone: trimmedPhone,
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data?.user && data?.session) {
      await fetchAndSetProfile(data.user);
      return { success: true };
    }

    // If email confirmation is enabled in Supabase project settings
    return {
      success: true,
      requiresConfirmation: true,
      message: 'Account created! Please check your email to confirm your account, then log in.',
    };
  }

  // ── updateProfile ─────────────────────────────────────────────────────────
  async function updateProfile({ name, email, phone }) {
    if (!user) return { success: false, error: 'Not authenticated.' };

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

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
      })
      .eq('id', user.id);

    if (error) {
      return { success: false, error: error.message };
    }

    const updated = {
      ...user,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    };
    setUser(updated);
    return { success: true, user: updated };
  }

  // ── logout ────────────────────────────────────────────────────────────────
  async function logout() {
    await supabase.auth.signOut();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
