import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function EditProfile() {
  const insets = useSafeAreaInsets();

  const [name, setName] = useState('Jean Dupont');
  const [email, setEmail] = useState('jean.dupont@gmail.com');
  const [phone, setPhone] = useState('+33 6 12 34 56 78');
  const [bio, setBio] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      router.back();
    }, 1200);
  };

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSave = name.trim().length > 0 && isEmailValid;

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />

      {/* Header fixe */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#E5E7EB" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Modifier le profil</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── AVATAR ÉDITABLE ── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {name.trim().charAt(0).toUpperCase() || 'J'}
              </Text>
            </View>
            <TouchableOpacity style={styles.avatarCameraBtn} activeOpacity={0.8}>
              <Ionicons name="camera" size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.avatarHint}>Appuyez pour changer la photo</Text>
        </View>

        {/* ── FORMULAIRE ── */}
        <View style={styles.form}>

          {/* Nom complet */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>NOM COMPLET</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="person-outline"
                size={18}
                color="#6B7280"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Votre nom complet"
                placeholderTextColor="#4B5563"
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>ADRESSE EMAIL</Text>
            <View style={[
              styles.inputWrapper,
              isEmailValid && styles.inputSuccess,
            ]}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={isEmailValid ? '#10B981' : '#6B7280'}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="votre@email.com"
                placeholderTextColor="#4B5563"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              {isEmailValid && (
                <Ionicons name="checkmark-circle" size={18} color="#10B981" />
              )}
            </View>
          </View>

          {/* Téléphone */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>TÉLÉPHONE</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="call-outline"
                size={18}
                color="#6B7280"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="+33 6 00 00 00 00"
                placeholderTextColor="#4B5563"
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Bio */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>BIO <Text style={styles.fieldOptional}>(optionnel)</Text></Text>
            <View style={[styles.inputWrapper, styles.inputMultiline]}>
              <TextInput
                style={[styles.input, styles.inputBio]}
                value={bio}
                onChangeText={setBio}
                placeholder="Une courte description..."
                placeholderTextColor="#4B5563"
                multiline
                numberOfLines={3}
                maxLength={120}
              />
            </View>
            <Text style={styles.charCount}>{bio.length}/120</Text>
          </View>
        </View>

        {/* ── ZONE DANGER ── */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>Zone de danger</Text>
          <TouchableOpacity style={styles.dangerBtn} activeOpacity={0.8}>
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
            <Text style={styles.dangerBtnText}>Supprimer mon compte</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── BOUTON SAUVEGARDER ── */}
      <View style={[styles.saveWrapper, { paddingBottom: insets.bottom + 16 }]}>
        {showSuccess && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color="#10B981" />
            <Text style={styles.successText}>Profil mis à jour ✓</Text>
          </View>
        )}
        <TouchableOpacity
          style={[styles.saveBtn, !canSave && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={!canSave}
          activeOpacity={0.85}
        >
          <Ionicons name="save-outline" size={18} color="#FFFFFF" />
          <Text style={styles.saveBtnText}>Sauvegarder les modifications</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#07071A',
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF0A',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 20,
  },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    gap: 10,
    paddingBottom: 4,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatar: {
    width: 86,
    height: 86,
    borderRadius: 24,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  avatarText: {
    fontSize: 34,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  avatarCameraBtn: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#6366F1',
    borderWidth: 2,
    borderColor: '#07071A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarHint: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Formulaire
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1.2,
  },
  fieldOptional: {
    color: '#4B5563',
    fontWeight: '400',
    letterSpacing: 0,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FFFFFF12',
    paddingHorizontal: 14,
    height: 52,
  },
  inputMultiline: {
    height: 'auto',
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  inputSuccess: {
    borderColor: '#10B981',
    backgroundColor: '#10B98110',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  inputBio: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 11,
    color: '#4B5563',
    alignSelf: 'flex-end',
  },

  // Zone danger
  dangerZone: {
    gap: 10,
    paddingTop: 8,
  },
  dangerTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#EF444460',
    letterSpacing: 1.2,
  },
  dangerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF444410',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EF444425',
    paddingVertical: 14,
  },
  dangerBtnText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },

  // Bouton sauvegarder
  saveWrapper: {
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 10,
    backgroundColor: '#07071A',
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF0A',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  saveBtnDisabled: {
    opacity: 0.4,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B98115',
    borderWidth: 1,
    borderColor: '#10B98130',
    borderRadius: 12,
    paddingVertical: 10,
  },
  successText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
});