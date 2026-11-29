// app/(auth)/login.js
// Login screen with email, password, show/hide, forgot password and validation.

import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { router } from 'expo-router';
import { Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CustomTextInput from '../../components/CustomTextInput';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
  const { login } = useAuth();

  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [errors, setErrors]         = useState({});

  // ── Inline validation ────────────────────────────────────────────────────
  function validate() {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      newErrors.password = 'Password is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async function handleLogin() {
    if (!validate()) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error });
    }
    // On success the navigation guard in _layout.js redirects automatically
  }

  function handleForgotPassword() {
    Alert.alert(
      'Reset Password',
      'Password reset will be available once backend integration is complete.',
      [{ text: 'OK' }]
    );
  }

  return (
    <ScreenContainer scroll keyboardAvoiding style={styles.screen}>
      {/* Back link */}
      <TouchableOpacity
        style={styles.backRow}
        onPress={() => router.back()}
        activeOpacity={0.7}
      >
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Log in to your DeliverEase account
        </Text>
      </View>

      {/* General error */}
      {errors.general ? (
        <View style={styles.generalError}>
          <Text style={styles.generalErrorText}>{errors.general}</Text>
        </View>
      ) : null}

      {/* Form */}
      <View style={styles.form}>
        <CustomTextInput
          label="Email address"
          placeholder="you@example.com"
          value={email}
          onChangeText={(t) => { setEmail(t); setErrors((e) => ({ ...e, email: null, general: null })); }}
          icon={Mail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <CustomTextInput
          label="Password"
          placeholder="Enter your password"
          value={password}
          onChangeText={(t) => { setPassword(t); setErrors((e) => ({ ...e, password: null, general: null })); }}
          icon={Lock}
          secureTextEntry={!showPassword}
          error={errors.password}
          rightIcon={showPassword ? EyeOff : Eye}
          onRightIconPress={() => setShowPassword((v) => !v)}
        />

        {/* Forgot password */}
        <TouchableOpacity
          style={styles.forgotRow}
          onPress={handleForgotPassword}
          activeOpacity={0.7}
        >
          <Text style={styles.forgotText}>Forgot password?</Text>
        </TouchableOpacity>

        <PrimaryButton
          label="Log in"
          onPress={handleLogin}
          loading={loading}
          style={styles.loginBtn}
        />
      </View>

      {/* Sign up link */}
      <View style={styles.signupRow}>
        <Text style={styles.signupPrompt}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.replace('/(auth)/signup')} activeOpacity={0.7}>
          <Text style={styles.signupLink}>Sign up</Text>
        </TouchableOpacity>
      </View>

      {/* Demo credentials hint */}
      <View style={styles.demoCard}>
        <Text style={styles.demoTitle}>Demo credentials</Text>
        <Text style={styles.demoText}>Email: kavya@test.com</Text>
        <Text style={styles.demoText}>Password: password123</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: Colors.background,
  },

  backRow: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  backText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightMedium,
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: Typography.fontSizeDisplay,
    fontWeight: Typography.fontWeightExtraBold,
    color: Colors.textPrimary,
    letterSpacing: -0.8,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: Typography.fontSizeMD,
    color: Colors.textSecondary,
    fontWeight: Typography.fontWeightRegular,
  },

  // ── General error ──────────────────────────────────────────────────────────
  generalError: {
    backgroundColor: Colors.errorLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  generalErrorText: {
    color: Colors.error,
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightMedium,
  },

  // ── Form ───────────────────────────────────────────────────────────────────
  form: {
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  forgotRow: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.xs,
    marginBottom: Spacing.sm,
  },
  forgotText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },
  loginBtn: {
    marginTop: Spacing.xs,
  },

  // ── Sign up row ────────────────────────────────────────────────────────────
  signupRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  signupPrompt: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
  },
  signupLink: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },

  // ── Demo card ──────────────────────────────────────────────────────────────
  demoCard: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary + '33',
    marginBottom: Spacing.lg,
  },
  demoTitle: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primaryDark,
    marginBottom: Spacing.xs,
  },
  demoText: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primaryDark,
    fontWeight: Typography.fontWeightRegular,
    lineHeight: 20,
  },
});
