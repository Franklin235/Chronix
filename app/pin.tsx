import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Vibration,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

const PIN_LENGTH = 6;

const KEYS = [
  { digit: '1', letters: '' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: null, letters: '' },   // vide
  { digit: '0', letters: '' },
  { digit: 'del', letters: '' },  // backspace
];

export default function PinScreen() {
  const [pin, setPin] = useState<string[]>([]);
  const [error, setError] = useState(false);

  // Animation shake en cas d'erreur
  const shakeX = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const triggerShake = () => {
    shakeX.value = withSequence(
      withTiming(-10, { duration: 60 }),
      withTiming(10, { duration: 60 }),
      withTiming(-8, { duration: 60 }),
      withTiming(8, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
    Vibration.vibrate([0, 60, 60, 60]);
  };

  const handleKey = (digit: string | null) => {
    if (!digit) return;

    if (digit === 'del') {
      setPin(prev => prev.slice(0, -1));
      setError(false);
      return;
    }

    if (pin.length >= PIN_LENGTH) return;

    const newPin = [...pin, digit];
    setPin(newPin);

    // PIN complet → vérification (fictive pour le moment)
    if (newPin.length === PIN_LENGTH) {
      setTimeout(() => {
        const CORRECT_PIN = '123456'; // fictif
        if (newPin.join('') === CORRECT_PIN) {
          router.replace('/(main)/dashboard');
        } else {
          setError(true);
          triggerShake();
          setTimeout(() => {
            setPin([]);
            setError(false);
          }, 600);
        }
      }, 150);
    }
  };

  const handleBiometric = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Déverrouillez Chronix',
      fallbackLabel: 'Utiliser le PIN',
    });
    if (result.success) {
      router.replace('/(main)/dashboard');
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Logo */}
      <View style={styles.logoWrapper}>
        <View style={styles.logoGlow} />
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      {/* Titre */}
      <View style={styles.titleBlock}>
        <Text style={styles.title}>Chronix verrouillé</Text>
        <Text style={styles.subtitle}>
          {error
            ? 'Code incorrect, réessayez'
            : 'Entrez votre code PIN à 6 chiffres'}
        </Text>
      </View>

      {/* Points indicateurs */}
      <Animated.View style={[styles.dotsRow, shakeStyle]}>
        {Array(PIN_LENGTH).fill(0).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i < pin.length
                ? error
                  ? styles.dotError
                  : styles.dotFilled
                : styles.dotEmpty,
            ]}
          />
        ))}
      </Animated.View>

      {/* Clavier */}
      <View style={styles.keypad}>
        {KEYS.map((key, i) => {
          if (key.digit === null) {
            return <View key={i} style={styles.keyEmpty} />;
          }

          if (key.digit === 'del') {
            return (
              <TouchableOpacity
                key={i}
                style={styles.keyDel}
                onPress={() => handleKey('del')}
                activeOpacity={0.6}
              >
                <Ionicons name="backspace-outline" size={24} color="#9CA3AF" />
              </TouchableOpacity>
            );
          }

          return (
            <TouchableOpacity
              key={i}
              style={styles.key}
              onPress={() => handleKey(key.digit)}
              activeOpacity={0.6}
            >
              <Text style={styles.keyDigit}>{key.digit}</Text>
              {key.letters !== '' && (
                <Text style={styles.keyLetters}>{key.letters}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Empreinte digitale */}
      <TouchableOpacity
        style={styles.biometricBtn}
        onPress={handleBiometric}
        activeOpacity={0.8}
      >
        <Text style={styles.biometricEmoji}>👆</Text>
        <Text style={styles.biometricText}>Utiliser l&rsquo;empreinte digitale</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
    alignItems: 'center',
    paddingTop: 64,
    paddingBottom: 36,
    paddingHorizontal: 24,
    gap: 28,
  },

  // Logo
  logoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoGlow: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#4F46E5',
    opacity: 0.2,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 30,
    elevation: 15,
  },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 18,
  },

  // Titre
  titleBlock: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
  },

  // Points
  dotsRow: {
    flexDirection: 'row',
    gap: 14,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dotEmpty: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#FFFFFF30',
  },
  dotFilled: {
    backgroundColor: '#6366F1',
  },
  dotError: {
    backgroundColor: '#EF4444',
  },

  // Clavier
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    maxWidth: 320,
    gap: 12,
    justifyContent: 'center',
  },
  key: {
    width: 88,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  keyDel: {
    width: 88,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#2D0F1A',
    borderWidth: 1,
    borderColor: '#EF444420',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyEmpty: {
    width: 88,
    height: 72,
  },
  keyDigit: {
    fontSize: 26,
    fontWeight: '600',
    color: '#FFFFFF',
    lineHeight: 30,
  },
  keyLetters: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 1.5,
  },

  // Empreinte
  biometricBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    width: '100%',
    paddingVertical: 16,
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    marginTop: 'auto',
  },
  biometricEmoji: {
    fontSize: 18,
  },
  biometricText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#E5E7EB',
  },
});