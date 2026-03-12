import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const passwordMatch = confirm.length > 0 && password === confirm;
  const passwordMismatch = confirm.length > 0 && password !== confirm;

  const handleRegister = () => {
    router.push('/(auth)/otp');
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Logo */}
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* Titre */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez Chronix gratuitement</Text>
        </View>

        {/* Formulaire */}
        <View style={styles.form}>

          {/* Nom complet */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>NOM COMPLET</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={18} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Franck "
                placeholderTextColor="#4B5563"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>EMAIL</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={18} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="votre@email.com"
                placeholderTextColor="#4B5563"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          {/* Mot de passe */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>MOT DE PASSE</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={18} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Min. 8 caractères"
                placeholderTextColor="#4B5563"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Confirmation */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>CONFIRMATION</Text>
            <View style={[
              styles.inputWrapper,
              passwordMatch && styles.inputWrapperSuccess,
              passwordMismatch && styles.inputWrapperError,
            ]}>
              {passwordMatch ? (
                <Ionicons name="checkmark-circle" size={18} color="#10B981" style={styles.inputIcon} />
              ) : (
                <Ionicons name="lock-closed-outline" size={18} color="#6B7280" style={styles.inputIcon} />
              )}
              <TextInput
                style={[
                  styles.input,
                  passwordMatch && { color: '#10B981' },
                  passwordMismatch && { color: '#EF4444' },
                ]}
                placeholder="Répétez le mot de passe"
                placeholderTextColor="#4B5563"
                value={confirm}
                onChangeText={setConfirm}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
              />
              <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
                <Ionicons
                  name={showConfirm ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color="#6B7280"
                />
              </TouchableOpacity>
            </View>
            {passwordMatch && (
              <Text style={styles.successText}>✓ Mots de passe identiques</Text>
            )}
            {passwordMismatch && (
              <Text style={styles.errorText}>✗ Les mots de passe ne correspondent pas</Text>
            )}
          </View>
        </View>

        {/* CGU */}
        <Text style={styles.cguText}>
          En créant un compte vous acceptez nos{' '}
          <Text style={styles.cguLink}>CGU</Text>
          {' '}et notre{'\n'}
          <Text style={styles.cguLink}>Politique de confidentialité</Text>
        </Text>

        {/* Bouton principal */}
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleRegister}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryText}>Créer mon compte</Text>
        </TouchableOpacity>

        {/* Lien connexion */}
        <TouchableOpacity
          onPress={() => router.push('/(auth)/login')}
          activeOpacity={0.7}
        >
          <Text style={styles.loginText}>
            Déjà un compte ?{' '}
            <Text style={styles.loginLink}>Se connecter</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    gap: 20,
  },

  // Logo
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
  },

  // Titre
  titleBlock: {
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },

  // Formulaire
  form: {
    gap: 16,
  },
  fieldGroup: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1.2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF12',
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapperSuccess: {
    borderColor: '#10B981',
    backgroundColor: '#10B98112',
  },
  inputWrapperError: {
    borderColor: '#EF4444',
    backgroundColor: '#EF444412',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '400',
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 6,
  },
  successText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
    marginTop: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
    marginTop: 2,
  },

  // CGU
  cguText: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  cguLink: {
    color: '#6366F1',
    fontWeight: '600',
  },

  // Bouton
  btnPrimary: {
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Lien connexion
  loginText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6B7280',
  },
  loginLink: {
    color: '#6366F1',
    fontWeight: '600',
  },
});