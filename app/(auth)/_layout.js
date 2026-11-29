// app/(auth)/_layout.js
// Stack navigator for the authentication flow (welcome → login ↔ signup).

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
  );
}
