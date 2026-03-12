import { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from '../src/db';
import { runDbTests }   from '../src/db/test';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';

// Composant point animé individuel
function LoadingDot({ delay }: { delay: number }) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {

    // Initialise la base au premier lancement
    initDatabase();

    if (__DEV__) {
      runDbTests();
    }

    opacity.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }),
          withTiming(0.3, { duration: 500, easing: Easing.in(Easing.cubic) })
        ),
        -1, // infini
        false
      )
    );
  }, []);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.dot, dotStyle]} />;
}

export default function SplashScreen() {
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.75);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);
  const dotsOpacity = useSharedValue(0);

  useEffect(() => {
    // Animation logo
    logoOpacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
    logoScale.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.back(1.5)),
    });

    // Animation texte
    textOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) })
    );
    textTranslateY.value = withDelay(
      400,
      withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) })
    );

    // Apparition des points
    dotsOpacity.value = withDelay(
      700,
      withTiming(1, { duration: 400 })
    );

    // Redirection après 2.5s
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  const logoAnimStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textAnimStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const dotsAnimStyle = useAnimatedStyle(() => ({
    opacity: dotsOpacity.value,
  }));

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Centre : logo + texte */}
      <View style={styles.centerContent}>
        {/* Halo + Logo */}
        <Animated.View style={[styles.glowWrapper, logoAnimStyle]}>
          <View style={styles.glow} />
          <Image
            source={require('../assets/logo.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        {/* Textes */}
        <Animated.View style={[styles.textWrapper, textAnimStyle]}>
          <Text style={styles.appName}>Chronix</Text>
          <Text style={styles.tagline}>Organisez. Accomplissez. Progressez.</Text>
        </Animated.View>
      </View>

      {/* Bas : points de chargement */}
      <Animated.View style={[styles.dotsContainer, dotsAnimStyle]}>
        <LoadingDot delay={0} />
        <LoadingDot delay={200} />
        <LoadingDot delay={400} />
      </Animated.View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#07071A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  glowWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#4F46E5',
    opacity: 0.25,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 60,
    elevation: 30,
  },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 24,
  },
  textWrapper: {
    alignItems: 'center',
    gap: 10,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  tagline: {
    fontSize: 14,
    color: '#9CA3AF',
    letterSpacing: 0.3,
    fontWeight: '400',
  },
  // Points de chargement
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 60,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4F46E5',
  },
});