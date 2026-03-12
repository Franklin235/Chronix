import { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const OTP_LENGTH = 6;
const RESEND_DELAY = 48; // secondes

export default function OtpScreen() {
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [countdown, setCountdown] = useState(RESEND_DELAY);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  // Countdown renvoyer
  useEffect(() => {
    if (countdown <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleChange = (text: string, index: number) => {
    // Accepte seulement les chiffres
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Avance automatiquement
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (otp[index]) {
        // Efface la case courante
        const newOtp = [...otp];
        newOtp[index] = '';
        setOtp(newOtp);
      } else if (index > 0) {
        // Recule à la case précédente
        inputRefs.current[index - 1]?.focus();
        const newOtp = [...otp];
        newOtp[index - 1] = '';
        setOtp(newOtp);
      }
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    setCountdown(RESEND_DELAY);
    setCanResend(false);
    setOtp(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
  };

  const handleVerify = () => {
    router.replace('/login');
  };

  const isComplete = otp.every(d => d !== '');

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
        {/* Bouton retour */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={20} color="#E5E7EB" />
        </TouchableOpacity>

        {/* Illustration */}
        <View style={styles.illustrationWrapper}>
          <View style={styles.illustrationBox}>
            <Ionicons name="phone-portrait-outline" size={36} color="#6366F1" />
            <View style={styles.illustrationArrow}>
              <Ionicons name="arrow-forward" size={14} color="#EF4444" />
            </View>
            <View style={styles.illustrationMsgDot} />
          </View>
        </View>

        {/* Titre */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Vérification</Text>
          <Text style={styles.subtitle}>Code envoyé à</Text>
          <Text style={styles.email}>j···@gmail.com</Text>
        </View>

        {/* Cases OTP */}
        <View style={styles.otpRow}>
          {Array(OTP_LENGTH).fill(0).map((_, i) => {
            const isFocused = focusedIndex === i;
            const isFilled = otp[i] !== '';
            const isActive = isFocused && !isFilled;

            return (
              <TextInput
                key={i}
                ref={ref => { inputRefs.current[i] = ref; }}
                style={[
                  styles.otpBox,
                  isFilled && styles.otpBoxFilled,
                  isFocused && styles.otpBoxFocused,
                  isActive && styles.otpBoxActive,
                ]}
                value={otp[i]}
                onChangeText={text => handleChange(text, i)}
                onKeyPress={e => handleKeyPress(e, i)}
                onFocus={() => setFocusedIndex(i)}
                keyboardType="number-pad"
                maxLength={1}
                caretHidden
                selectTextOnFocus
              />
            );
          })}
        </View>

        {/* Bouton vérifier */}
        <TouchableOpacity
          style={[styles.btnPrimary, !isComplete && styles.btnPrimaryDisabled]}
          onPress={handleVerify}
          activeOpacity={0.85}
          disabled={!isComplete}
        >
          <Text style={styles.btnPrimaryText}>Vérifier le code</Text>
        </TouchableOpacity>

        {/* Renvoyer */}
        <View style={styles.resendBlock}>
          <Text style={styles.resendLabel}>Code non reçu ?</Text>
          <TouchableOpacity
            style={[styles.resendBtn, canResend && styles.resendBtnActive]}
            onPress={handleResend}
            activeOpacity={canResend ? 0.8 : 1}
          >
            <Ionicons
              name="time-outline"
              size={14}
              color={canResend ? '#FFFFFF' : '#9CA3AF'}
            />
            <Text style={[styles.resendText, canResend && styles.resendTextActive]}>
              {canResend ? 'Renvoyer le code' : `Renvoyer dans ${formatTime(countdown)}`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Bandeau info */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle-outline" size={18} color="#6366F1" />
          <Text style={styles.infoText}>
            Le code expire dans{' '}
            <Text style={styles.infoBold}>10 minutes</Text>
            . Vérifiez vos spams.
          </Text>
        </View>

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
    paddingTop: 56,
    paddingBottom: 40,
    gap: 28,
  },

  // Retour
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#14133A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
  },

  // Illustration
  illustrationWrapper: {
    alignItems: 'center',
    marginTop: 8,
  },
  illustrationBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#4F46E530',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  illustrationArrow: {
    position: 'absolute',
    right: -10,
    top: '35%',
    backgroundColor: '#07071A',
    borderRadius: 8,
    padding: 2,
  },
  illustrationMsgDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#EF4444',
  },

  // Titre
  titleBlock: {
    alignItems: 'center',
    gap: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  email: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // OTP
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#14133A',
    borderWidth: 1.5,
    borderColor: '#FFFFFF12',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  otpBoxFilled: {
    borderColor: '#4F46E5',
    backgroundColor: '#4F46E515',
  },
  otpBoxFocused: {
    borderColor: '#10B981',
    backgroundColor: '#10B98112',
  },
  otpBoxActive: {
    borderColor: '#10B981',
  },

  // Bouton vérifier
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
  btnPrimaryDisabled: {
    opacity: 0.5,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Renvoyer
  resendBlock: {
    alignItems: 'center',
    gap: 10,
  },
  resendLabel: {
    color: '#6B7280',
    fontSize: 13,
  },
  resendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#14133A',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF12',
  },
  resendBtnActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  resendText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '500',
  },
  resendTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Bandeau info
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#4F46E512',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4F46E530',
    padding: 14,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 19,
  },
  infoBold: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});