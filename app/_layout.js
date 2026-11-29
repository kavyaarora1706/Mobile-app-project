// app/_layout.js
// Root layout — wraps the entire app in AuthProvider and handles auth routing.

import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '../context/AuthContext';

// ─── Inner component that runs the navigation guard ───────────────────────────
function NavigationGuard() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return; // wait until session is restored

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!user && !inAuthGroup) {
      // Not logged in — send to welcome screen
      router.replace('/(auth)/welcome');
    } else if (user && inAuthGroup) {
      // Already logged in — send straight to home tab
      router.replace('/(tabs)');
    }
  }, [user, loading, segments]);

  return null;
}

// ─── Root layout ─────────────────────────────────────────────────────────────
export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <NavigationGuard />
      <Stack screenOptions={{ headerShown: false }}>
        {/* Auth flow */}
        <Stack.Screen name="(auth)" />
        {/* Main app */}
        <Stack.Screen name="(tabs)" />
        {/* Index redirect */}
        <Stack.Screen name="index" />
      </Stack>
    </AuthProvider>
  );
}
