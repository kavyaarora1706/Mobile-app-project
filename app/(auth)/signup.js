// app/(auth)/signup.js
// Signup screen — name, email, phone, password, confirm password with validation.

import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { User, Mail, Phone, Lock, Eye, EyeOff } from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CustomTextInput from '../../components/CustomTextInput';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius } from '../../constants/theme';
import { useAuth } from '../../context/AuthContext';

export default function SignupScreen() {
  const { signup } = useAuth();

  const [name, setName]                   = useState('');
  const [email, setEmail]                 = useState('');
  const [phone, setPhone]                 = useState('');
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirmPass] = useState('');
  const [showPassword, setShowPassword]   = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [loading, setLoading]             = useState(false);
  const [errors, setErrors]               = useState({});

  // Clear a specific field error when the user edits it
  function clearError(field) {
    setErrors((prev) => ({ ...prev, [field]: null, general: null }));
  }

  // ── Inline validation ────────────────────────────────────────────────────
  function validate() {
    const newErrors = {};

    if (name.trim().length < 2) {
      newErrors.name = 'Full name must be at least 2 characters.';
    }
    if (!email.trim()) {
      newErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    } else if (!/^[0-9]{10}$/.test(phone.trim())) {
      newErrors.phone = 'Enter a valid 10-digit phone number.';
    }
    if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // ── Submit ───────────────────────────────────────────────────────────────
  async function handleSignup() {
    if (!validate()) return;

    setLoading(true);
    const result = await signup(name, email, phone, password, confirmPassword);
    setLoading(false);

    if (!result.success) {
      setErrors({ general: result.error });
    } else if (result.requiresConfirmation) {
      router.replace('/(auth)/login');
    }
    // On success the navigation guard redirects automatically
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
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>
          Join DeliverEase — it only takes a minute.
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
          label="Full name"
          placeholder="Kavya Arora"
          value={name}
          onChangeText={(t) => { setName(t); clearError('name'); }}
          icon={User}
          autoCapitalize="words"
          error={errors.name}
        />

        <CustomTextInput
          label="Email address"
          placeholder="you@example.com"
          value={email}
          onChangeText={(t) => { setEmail(t); clearError('email'); }}
          icon={Mail}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />

        <CustomTextInput
          label="Phone number"
          placeholder="10-digit mobile number"
          value={phone}
          onChangeText={(t) => { setPhone(t.replace(/[^0-9]/g, '')); clearError('phone'); }}
          icon={Phone}
          keyboardType="phone-pad"
          error={errors.phone}
        />

        <CustomTextInput
          label="Password"
          placeholder="At least 6 characters"
          value={password}
          onChangeText={(t) => { setPassword(t); clearError('password'); }}
          icon={Lock}
          secureTextEntry={!showPassword}
          rightIcon={showPassword ? EyeOff : Eye}
          onRightIconPress={() => setShowPassword((v) => !v)}
          error={errors.password}
        />

        <CustomTextInput
          label="Confirm password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChangeText={(t) => { setConfirmPass(t); clearError('confirmPassword'); }}
          icon={Lock}
          secureTextEntry={!showConfirm}
          rightIcon={showConfirm ? EyeOff : Eye}
          onRightIconPress={() => setShowConfirm((v) => !v)}
          error={errors.confirmPassword}
        />

        <PrimaryButton
          label="Create account"
          onPress={handleSignup}
          loading={loading}
          style={styles.signupBtn}
        />
      </View>

      {/* Login link */}
      <View style={styles.loginRow}>
        <Text style={styles.loginPrompt}>Already have an account? </Text>
        <TouchableOpacity onPress={() => router.replace('/(auth)/login')} activeOpacity={0.7}>
          <Text style={styles.loginLink}>Log in</Text>
        </TouchableOpacity>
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
  signupBtn: {
    marginTop: Spacing.sm,
  },

  // ── Login row ──────────────────────────────────────────────────────────────
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: Spacing.xl,
  },
  loginPrompt: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
  },
  loginLink: {
    fontSize: Typography.fontSizeSM,
    color: Colors.primary,
    fontWeight: Typography.fontWeightSemiBold,
  },
});
