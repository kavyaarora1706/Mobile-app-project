// app/addresses/index.js
// Saved Delivery Addresses — list, add, edit, delete, set default, PIN validation.

import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, Alert, Switch, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import {
  ArrowLeft, MapPin, Plus, Pencil, Trash2, CheckCircle2, X,
} from 'lucide-react-native';
import ScreenContainer from '../../components/ScreenContainer';
import CustomTextInput from '../../components/CustomTextInput';
import PrimaryButton from '../../components/PrimaryButton';
import { Colors, Typography, Spacing, Radius, Shadows } from '../../constants/theme';
import { useAppData, validateIndianPinCode } from '../../context/AppDataContext';
import { validatePhone } from '../../context/AuthContext';

const EMPTY_FORM = {
  fullName: '',
  phone: '',
  houseNumber: '',
  street: '',
  locality: '',
  city: '',
  state: '',
  pinCode: '',
  isDefault: false,
};

export default function AddressesScreen() {
  const { addresses, addAddress, updateAddress, deleteAddress, setDefaultAddress } =
    useAppData();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId]       = useState(null);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [errors, setErrors]             = useState({});

  function openAdd() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, isDefault: addresses.length === 0 });
    setErrors({});
    setModalVisible(true);
  }

  function openEdit(addr) {
    setEditingId(addr.id);
    setForm({
      fullName:    addr.fullName,
      phone:       addr.phone,
      houseNumber: addr.houseNumber,
      street:      addr.street,
      locality:    addr.locality,
      city:        addr.city,
      state:       addr.state,
      pinCode:     addr.pinCode,
      isDefault:   addr.isDefault,
    });
    setErrors({});
    setModalVisible(true);
  }

  function validate() {
    const e = {};
    if (!form.fullName.trim())    e.fullName    = 'Full name is required';
    if (!validatePhone(form.phone)) e.phone     = 'Enter a valid 10-digit phone number';
    if (!form.houseNumber.trim()) e.houseNumber = 'House / flat number is required';
    if (!form.street.trim())      e.street      = 'Street is required';
    if (!form.locality.trim())    e.locality    = 'Locality is required';
    if (!form.city.trim())        e.city        = 'City is required';
    if (!form.state.trim())       e.state       = 'State is required';
    if (!validateIndianPinCode(form.pinCode)) {
      e.pinCode = 'Enter a valid 6-digit Indian PIN code';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    const payload = {
      fullName:    form.fullName.trim(),
      phone:       form.phone.trim(),
      houseNumber: form.houseNumber.trim(),
      street:      form.street.trim(),
      locality:    form.locality.trim(),
      city:        form.city.trim(),
      state:       form.state.trim(),
      pinCode:     form.pinCode.trim(),
      isDefault:   form.isDefault,
    };

    try {
      if (editingId) {
        await updateAddress(editingId, payload);
      } else {
        await addAddress(payload);
      }
      setModalVisible(false);
    } catch (e) {
      Alert.alert('Save Failed', e.message || 'Could not save address.');
    }
  }

  function handleDelete(addr) {
    Alert.alert(
      'Delete Address',
      `Remove ${addr.houseNumber}, ${addr.street}, ${addr.city}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAddress(addr.id),
        },
      ]
    );
  }

  function setField(key, val) {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: null }));
  }

  return (
    <ScreenContainer padded={false} style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.title}>Saved Addresses</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.8}>
          <Plus size={18} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {addresses.length === 0 ? (
          <View style={styles.empty}>
            <MapPin size={36} color={Colors.primary} />
            <Text style={styles.emptyTitle}>No saved addresses</Text>
            <Text style={styles.emptySub}>Add a delivery address to speed up future bookings.</Text>
            <PrimaryButton label="Add Address" onPress={openAdd} style={{ marginTop: Spacing.md }} />
          </View>
        ) : (
          addresses.map((addr) => (
            <View key={addr.id} style={[styles.card, addr.isDefault && styles.cardDefault]}>
              <View style={styles.cardTop}>
                <View style={styles.nameRow}>
                  <Text style={styles.name}>{addr.fullName}</Text>
                  {addr.isDefault && (
                    <View style={styles.defaultBadge}>
                      <CheckCircle2 size={12} color={Colors.primaryDark} />
                      <Text style={styles.defaultBadgeText}>Default</Text>
                    </View>
                  )}
                </View>
                <View style={styles.cardActions}>
                  <TouchableOpacity onPress={() => openEdit(addr)} hitSlop={8}>
                    <Pencil size={16} color={Colors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(addr)} hitSlop={8}>
                    <Trash2 size={16} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.line}>
                {addr.houseNumber}, {addr.street}, {addr.locality}
              </Text>
              <Text style={styles.line}>
                {addr.city}, {addr.state} - {addr.pinCode}
              </Text>
              <Text style={styles.phone}>Phone: {addr.phone}</Text>

              {!addr.isDefault && (
                <TouchableOpacity
                  style={styles.setDefaultBtn}
                  onPress={() => setDefaultAddress(addr.id)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.setDefaultText}>Set as Default</Text>
                </TouchableOpacity>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Add / Edit Address Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalWrap}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Address' : 'Add New Address'}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)} hitSlop={8}>
              <X size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.modalScroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <CustomTextInput
              label="Full Name"
              value={form.fullName}
              onChangeText={(v) => setField('fullName', v)}
              placeholder="e.g. Kavya Arora"
              error={errors.fullName}
            />
            <CustomTextInput
              label="Phone Number"
              value={form.phone}
              onChangeText={(v) => setField('phone', v)}
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.phone}
            />
            <CustomTextInput
              label="House / Flat Number"
              value={form.houseNumber}
              onChangeText={(v) => setField('houseNumber', v)}
              placeholder="e.g. 42, Wing B"
              error={errors.houseNumber}
            />
            <CustomTextInput
              label="Street"
              value={form.street}
              onChangeText={(v) => setField('street', v)}
              placeholder="e.g. Maple Street"
              error={errors.street}
            />
            <CustomTextInput
              label="Locality / Area"
              value={form.locality}
              onChangeText={(v) => setField('locality', v)}
              placeholder="e.g. Andheri West"
              error={errors.locality}
            />
            <CustomTextInput
              label="City"
              value={form.city}
              onChangeText={(v) => setField('city', v)}
              placeholder="e.g. Mumbai"
              error={errors.city}
            />
            <CustomTextInput
              label="State"
              value={form.state}
              onChangeText={(v) => setField('state', v)}
              placeholder="e.g. Maharashtra"
              error={errors.state}
            />
            <CustomTextInput
              label="PIN Code"
              value={form.pinCode}
              onChangeText={(v) => setField('pinCode', v)}
              placeholder="6-digit Indian PIN code (e.g. 400053)"
              keyboardType="number-pad"
              maxLength={6}
              error={errors.pinCode}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>Set as default delivery address</Text>
              <Switch
                value={form.isDefault}
                onValueChange={(v) => setField('isDefault', v)}
                trackColor={{ false: Colors.border, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>

            <PrimaryButton
              label={editingId ? 'Save Changes' : 'Save Address'}
              onPress={handleSave}
              style={{ marginTop: Spacing.sm }}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.xs,
  },
  title: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  addBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.xs,
  },
  scroll: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxxl },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.xs,
  },
  cardDefault: { borderColor: Colors.primary, borderWidth: 1.5 },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  name: {
    fontSize: Typography.fontSizeMD,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  defaultBadgeText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightBold,
    color: Colors.primaryDark,
  },
  cardActions: { flexDirection: 'row', gap: Spacing.md },
  line: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    lineHeight: Typography.lineHeightTight,
  },
  phone: {
    fontSize: Typography.fontSizeXS,
    color: Colors.textMuted,
    marginTop: 4,
  },
  setDefaultBtn: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    alignItems: 'flex-start',
  },
  setDefaultText: {
    fontSize: Typography.fontSizeXS,
    fontWeight: Typography.fontWeightSemiBold,
    color: Colors.primary,
  },

  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
  },
  emptyTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptySub: {
    fontSize: Typography.fontSizeSM,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },

  modalWrap: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalTitle: {
    fontSize: Typography.fontSizeLG,
    fontWeight: Typography.fontWeightBold,
    color: Colors.textPrimary,
  },
  modalScroll: { padding: Spacing.md, paddingBottom: Spacing.xxxl },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  switchLabel: {
    fontSize: Typography.fontSizeSM,
    fontWeight: Typography.fontWeightMedium,
    color: Colors.textPrimary,
  },
});
