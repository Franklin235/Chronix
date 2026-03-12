import { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const STEPS = 3;
const OTP_LENGTH = 6;
const OTP_DURATION = 120; // 2 minutes

// ─── Barre de progression ─────────────────────────────────
function ProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <View style={styles.progressRow}>
      {Array(STEPS).fill(0).map((_, i) => (
        <View
          key={i}
          style={[
            styles.progressSegment,
            i < currentStep
              ? styles.progressDone
              : i === currentStep
              ? styles.progressActive
              : styles.progressPending,
          ]}
        />
      ))}
    </View>
  );
}

// ─── Slide 1 : Email ──────────────────────────────────────
function SlideEmail({
  email,
  setEmail,
  onNext,
}: {
  email: string;
  setEmail: (v: string) => void;
  onNext: () => void;
}) {
  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.slideContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Étape */}
        <Text style={styles.stepLabel}>ÉTAPE 01 / 03</Text>

        {/* Titre */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>Mot de passe{'\n'}
            <Text style={styles.titleAccent}>oublié ?</Text>
          </Text>
          <Text style={styles.subtitle}>
            Entrez votre adresse email. Nous vous enverrons un
            code de vérification pour réinitialiser votre mot de passe.
          </Text>
        </View>

        {/* Champ email */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>ADRESSE EMAIL</Text>
          <View style={[
            styles.inputWrapper,
            isValid && styles.inputWrapperSuccess,
          ]}>
            <Ionicons
              name="mail-outline"
              size={18}
              color={isValid ? '#10B981' : '#6B7280'}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="votre@email.com"
              placeholderTextColor="#4B5563"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {isValid && (
              <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            )}
          </View>
        </View>

        {/* Hint OTP */}
        <View style={styles.hintBanner}>
          <Text style={styles.hintEmoji}>💡</Text>
          <Text style={styles.hintText}>
            Un code OTP à 6 chiffres valable{' '}
            <Text style={styles.hintBold}>2 minutes</Text>
            {' '}sera envoyé à cette adresse.
          </Text>
        </View>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* Bouton */}
        <TouchableOpacity
          style={[styles.btnPrimary, !isValid && styles.btnDisabled]}
          onPress={onNext}
          disabled={!isValid}
          activeOpacity={0.85}
        >
          <Ionicons name="send-outline" size={18} color="#fff" />
          <Text style={styles.btnPrimaryText}>Envoyer le code</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Slide 2 : OTP ────────────────────────────────────────
function SlideOtp({
  email,
  otp,
  setOtp,
  onNext,
}: {
  email: string;
  otp: string[];
  setOtp: (v: string[]) => void;
  onNext: () => void;
}) {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(OTP_DURATION);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const handleChange = (text: string, i: number) => {
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const next = [...otp];
    next[i] = digit;
    setOtp(next);
    if (digit && i < OTP_LENGTH - 1) {
      inputRefs.current[i + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, i: number) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (otp[i]) {
        const next = [...otp];
        next[i] = '';
        setOtp(next);
      } else if (i > 0) {
        inputRefs.current[i - 1]?.focus();
        const next = [...otp];
        next[i - 1] = '';
        setOtp(next);
      }
    }
  };

  const handleResend = () => {
    setTimeLeft(OTP_DURATION);
    setOtp(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
  };

  const isComplete = otp.every(d => d !== '');

  return (
    <View style={styles.slideContent}>
      {/* Étape */}
      <Text style={styles.stepLabel}>ÉTAPE 02 / 03</Text>

      {/* Titre */}
      <View style={styles.titleBlock}>
        <Text style={styles.title}>
          Vérification{'\n'}
          <Text style={styles.titleAccent}>du code</Text>
        </Text>
        <Text style={styles.subtitle}>
          Entrez le code à 6 chiffres envoyé à votre adresse email.
        </Text>
      </View>

      {/* Carte email */}
      <View style={styles.emailCard}>
        <View style={styles.emailCardIcon}>
          <Ionicons name="mail-outline" size={16} color="#10B981" />
        </View>
        <View>
          <Text style={styles.emailCardTitle}>Code envoyé avec succès</Text>
          <Text style={styles.emailCardAddress}>{email || 'duval@gmail.com'}</Text>
        </View>
      </View>

      {/* Cases OTP */}
      <View style={styles.otpRow}>
        {Array(OTP_LENGTH).fill(0).map((_, i) => {
          const isFilled = otp[i] !== '';
          return (
            <TextInput
              key={i}
              ref={ref => { inputRefs.current[i] = ref; }}
              style={[
                styles.otpBox,
                isFilled && styles.otpBoxFilled,
              ]}
              value={otp[i]}
              onChangeText={t => handleChange(t, i)}
              onKeyPress={e => handleKeyPress(e, i)}
              keyboardType="number-pad"
              maxLength={1}
              caretHidden
              selectTextOnFocus
            />
          );
        })}
      </View>

      {/* Timer + Renvoyer */}
      <View style={styles.timerRow}>
        <View style={styles.timerLeft}>
          <Ionicons name="time-outline" size={14} color="#6B7280" />
          <Text style={styles.timerText}>
            Expire dans{' '}
            <Text style={[
              styles.timerBold,
              timeLeft < 30 && { color: '#EF4444' },
            ]}>
              {formatTime(timeLeft)}
            </Text>
          </Text>
        </View>
        <TouchableOpacity onPress={handleResend} activeOpacity={0.7}>
          <Text style={styles.resendLink}>Renvoyer le code</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }} />

      {/* Bouton */}
      <TouchableOpacity
        style={[styles.btnGold, !isComplete && styles.btnDisabled]}
        onPress={onNext}
        disabled={!isComplete}
        activeOpacity={0.85}
      >
        <Ionicons name="checkmark" size={18} color="#000" />
        <Text style={styles.btnGoldText}>Vérifier le code</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Slide 3 : Nouveau mot de passe ───────────────────────
function SlideNewPassword({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Critères
  const criteria = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const score = Object.values(criteria).filter(Boolean).length;
  const passwordMatch = confirm.length > 0 && password === confirm;
  const passwordMismatch = confirm.length > 0 && password !== confirm;

  const strengthLabels = ['', 'Faible', 'Moyen', 'Fort', 'Très fort'];
  const strengthColors = ['#EF4444', '#EF4444', '#F59E0B', '#10B981', '#10B981'];

  const canSubmit = score >= 2 && passwordMatch;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.slideContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Étape */}
        <Text style={styles.stepLabel}>ÉTAPE 03 / 03</Text>

        {/* Titre */}
        <View style={styles.titleBlock}>
          <Text style={styles.title}>
            Nouveau{'\n'}
            <Text style={styles.titleAccent}>mot de passe</Text>
          </Text>
          <Text style={styles.subtitle}>
            Choisissez un mot de passe fort et sécurisé pour votre compte.
          </Text>
        </View>

        {/* Nouveau mot de passe */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>NOUVEAU MOT DE PASSE</Text>
          <View style={[styles.inputWrapper, password.length > 0 && styles.inputWrapperActive]}>
            <Ionicons name="lock-closed-outline" size={18} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="••••••••••"
              placeholderTextColor="#4B5563"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPwd}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowPwd(!showPwd)} style={styles.eyeBtn}>
              <Ionicons name={showPwd ? 'eye-outline' : 'eye-off-outline'} size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Force du mot de passe */}
        {password.length > 0 && (
          <View style={styles.strengthBlock}>
            <View style={styles.strengthHeader}>
              <Text style={styles.strengthTitle}>FORCE DU MOT DE PASSE</Text>
              <Text style={[styles.strengthLabel, { color: strengthColors[score] }]}>
                {strengthLabels[score]}
              </Text>
            </View>
            <View style={styles.strengthBarRow}>
              {[0, 1, 2, 3].map(i => (
                <View
                  key={i}
                  style={[
                    styles.strengthSegment,
                    i < score
                      ? { backgroundColor: strengthColors[score] }
                      : { backgroundColor: '#FFFFFF15' },
                  ]}
                />
              ))}
            </View>

            {/* Critères */}
            <View style={styles.criteriaGrid}>
              {[
                { key: 'length', label: '8 caractères min.' },
                { key: 'uppercase', label: 'Majuscule (A-Z)' },
                { key: 'number', label: 'Chiffre (0-9)' },
                { key: 'special', label: 'Caractère spécial' },
              ].map(c => (
                <View key={c.key} style={styles.criteriaItem}>
                  <Ionicons
                    name={criteria[c.key as keyof typeof criteria] ? 'checkmark-circle' : 'ellipse-outline'}
                    size={14}
                    color={criteria[c.key as keyof typeof criteria] ? '#10B981' : '#4B5563'}
                  />
                  <Text style={[
                    styles.criteriaText,
                    criteria[c.key as keyof typeof criteria] && styles.criteriaTextDone,
                  ]}>
                    {c.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Confirmation */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>CONFIRMER LE MOT DE PASSE</Text>
          <View style={[
            styles.inputWrapper,
            passwordMatch && styles.inputWrapperSuccess,
            passwordMismatch && styles.inputWrapperError,
          ]}>
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color={passwordMatch ? '#10B981' : '#6B7280'}
              style={styles.inputIcon}
            />
            <TextInput
              style={[
                styles.input,
                passwordMatch && { color: '#10B981' },
                passwordMismatch && { color: '#EF4444' },
              ]}
              placeholder="••••••••••"
              placeholderTextColor="#4B5563"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!showConfirm}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)} style={styles.eyeBtn}>
              <Ionicons name={showConfirm ? 'eye-outline' : 'eye-off-outline'} size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
          {passwordMatch && (
            <Text style={styles.matchSuccess}>✓ Les mots de passe correspondent</Text>
          )}
          {passwordMismatch && (
            <Text style={styles.matchError}>✗ Les mots de passe ne correspondent pas</Text>
          )}
        </View>

        <View style={{ flex: 1, minHeight: 16 }} />

        {/* Bouton */}
        <TouchableOpacity
          style={[styles.btnGreen, !canSubmit && styles.btnDisabled]}
          onPress={onDone}
          disabled={!canSubmit}
          activeOpacity={0.85}
        >
          <Ionicons name="checkmark" size={18} color="#fff" />
          <Text style={styles.btnGreenText}>Réinitialiser le mot de passe</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Composant principal ──────────────────────────────────
export default function ForgotPassword() {
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const scrollRef = useRef<ScrollView>(null);

  const goToStep = (s: number) => {
    setStep(s);
    scrollRef.current?.scrollTo({ x: s * width, animated: true });
  };

  const handleBack = () => {
    if (step === 0) {
      router.back();
    } else {
      goToStep(step - 1);
    }
  };

  const handleDone = () => {
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Header fixe */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={20} color="#E5E7EB" />
        </TouchableOpacity>
        <ProgressBar currentStep={step} />
      </View>

      {/* Slides non swipables */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {/* Slide 1 */}
        <View style={{ width }}>
          <SlideEmail
            email={email}
            setEmail={setEmail}
            onNext={() => goToStep(1)}
          />
        </View>

        {/* Slide 2 */}
        <View style={{ width }}>
          <SlideOtp
            email={email}
            otp={otp}
            setOtp={setOtp}
            onNext={() => goToStep(2)}
          />
        </View>

        {/* Slide 3 */}
        <View style={{ width }}>
          <SlideNewPassword onDone={handleDone} />
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#14133A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
  },

  // Barre de progression
  progressRow: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  progressDone: {
    backgroundColor: '#10B981',
  },
  progressActive: {
    backgroundColor: '#4F46E5',
  },
  progressPending: {
    backgroundColor: '#FFFFFF15',
  },

  // Slide layout
  slideContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 36,
    gap: 20,
  },

  // Étape
  stepLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4F46E5',
    letterSpacing: 1.5,
  },

  // Titre
  titleBlock: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 36,
  },
  titleAccent: {
    color: '#F59E0B',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 22,
  },

  // Champs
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
    borderWidth: 1.5,
    borderColor: '#FFFFFF12',
    paddingHorizontal: 14,
    height: 52,
  },
  inputWrapperActive: {
    borderColor: '#4F46E5',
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
  },
  eyeBtn: {
    padding: 4,
    marginLeft: 6,
  },

  // Hint
  hintBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#F59E0B12',
    borderWidth: 1,
    borderColor: '#F59E0B30',
    borderRadius: 12,
    padding: 14,
  },
  hintEmoji: {
    fontSize: 16,
    marginTop: 1,
  },
  hintText: {
    flex: 1,
    fontSize: 13,
    color: '#F59E0B',
    lineHeight: 19,
  },
  hintBold: {
    fontWeight: '700',
  },

  // Carte email OTP
  emailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#10B98115',
    borderWidth: 1,
    borderColor: '#10B98130',
    borderRadius: 12,
    padding: 14,
  },
  emailCardIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#10B98125',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#10B981',
  },
  emailCardAddress: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },

  // OTP
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-start',
  },
  otpBox: {
    width: 46,
    height: 54,
    borderRadius: 12,
    backgroundColor: '#14133A',
    borderWidth: 1.5,
    borderColor: '#FFFFFF15',
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  otpBoxFilled: {
    borderColor: '#4F46E5',
    backgroundColor: '#4F46E515',
    color: '#FFFFFF',
  },

  // Timer
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerText: {
    fontSize: 13,
    color: '#6B7280',
  },
  timerBold: {
    color: '#F59E0B',
    fontWeight: '700',
  },
  resendLink: {
    fontSize: 13,
    color: '#6366F1',
    fontWeight: '600',
  },

  // Force mot de passe
  strengthBlock: {
    gap: 10,
    marginTop: -4,
  },
  strengthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  strengthTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1.2,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  strengthBarRow: {
    flexDirection: 'row',
    gap: 6,
  },
  strengthSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  criteriaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  criteriaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    width: '47%',
  },
  criteriaText: {
    fontSize: 12,
    color: '#4B5563',
  },
  criteriaTextDone: {
    color: '#10B981',
  },

  // Match confirmation
  matchSuccess: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500',
    marginTop: 2,
  },
  matchError: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '500',
    marginTop: 2,
  },

  // Boutons
  btnPrimary: {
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
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  btnGold: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#F59E0B',
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  btnGoldText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
  btnGreen: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#10B981',
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  btnGreenText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  btnDisabled: {
    opacity: 0.4,
  },
});