import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';

const FEATURES = [
  {
    emoji: '⏰',
    label: 'Rappels de tâches quotidiennes',
  },
  {
    emoji: '🎂',
    label: 'Alertes d\'anniversaires et événements',
  },
  {
    emoji: '📊',
    label: 'Résumés hebdomadaires de progression',
  },
];

export default function Permission() {
  const handleAllow = async () => {
    if (Platform.OS !== 'web') {
      await Notifications.requestPermissionsAsync();
    }
    router.replace('/pin');
  };

  const handleLater = () => {
    router.replace('/pin');
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Illustration cloche */}
      <View style={styles.illustrationWrapper}>
        <View style={styles.outerCircle}>
          <View style={styles.innerCircle}>
            <Text style={styles.bellEmoji}>🔔</Text>
          </View>
        </View>
      </View>

      {/* Texte principal */}
      <View style={styles.textBlock}>
        <Text style={styles.title}>Restez informé</Text>
        <Text style={styles.subtitle}>
          Nous utilisons les notifications pour vous rappeler{'\n'}
          vos tâches et événements importants.
        </Text>
      </View>

      {/* Liste features */}
      <View style={styles.featureList}>
        {FEATURES.map((feature, i) => (
          <View key={i} style={styles.featureRow}>
            <View style={styles.featureIconBox}>
              <Text style={styles.featureEmoji}>{feature.emoji}</Text>
            </View>
            <Text style={styles.featureLabel}>{feature.label}</Text>
          </View>
        ))}
      </View>

      {/* Boutons */}
      <View style={styles.buttonsBlock}>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleAllow}
          activeOpacity={0.85}
        >
          <Text style={styles.btnPrimaryText}>🔔  Autoriser les notifications</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={handleLater}
          activeOpacity={0.7}
        >
          <Text style={styles.btnSecondaryText}>Plus tard</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },

  // Illustration
  illustrationWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#14133A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF08',
  },
  innerCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#0F0E2A',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  bellEmoji: {
    fontSize: 52,
  },

  // Texte
  textBlock: {
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },

  // Features
  featureList: {
    width: '100%',
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  featureIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#4F46E515',
    borderWidth: 1,
    borderColor: '#4F46E530',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureEmoji: {
    fontSize: 18,
  },
  featureLabel: {
    flex: 1,
    fontSize: 14,
    color: '#E5E7EB',
    fontWeight: '500',
    lineHeight: 20,
  },

  // Boutons
  buttonsBlock: {
    width: '100%',
    gap: 12,
  },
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
  btnSecondary: {
    backgroundColor: '#14133A',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
  },
  btnSecondaryText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
  },
});