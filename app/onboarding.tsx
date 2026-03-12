import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Image,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolateColor,
  useDerivedValue,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

// ─── Données des slides ───────────────────────────────────
const SLIDES = [
  {
    id: 1,
    step: '01 / 03',
    title: 'Gérez vos',
    highlight: 'tâches',
    titleEnd: 'facilement',
    description:
      'Organisez vos tâches journalières, mensuelles et annuelles avec un suivi visuel clair et coloré.',
  },
  {
    id: 2,
    step: '02 / 03',
    title: 'Ne ratez aucun',
    highlight: 'événement',
    titleEnd: '',
    description:
      'Anniversaires, rappels automatiques et compte à rebours pour chaque moment important de votre vie.',
  },
  {
    id: 3,
    step: '03 / 03',
    title: 'Toujours',
    highlight: 'synchronisé',
    titleEnd: '',
    description:
      'Travaillez hors ligne en toute tranquillité. Vos données se synchronisent automatiquement dès que vous êtes connecté.',
  },
];

// ─── Illustration Slide 1 : Tâches ───────────────────────
function SlideTasksIllustration() {
  const tasks = [
    { color: '#10B981', border: '#10B981', label: 'Jour', checked: true },
    { color: '#F59E0B', border: '#F59E0B', label: 'Mois', checked: false },
    { color: '#3B82F6', border: '#3B82F6', label: 'Année', checked: false },
  ];

  return (
    <View style={styles.illustrationContainer}>
      <View style={styles.glowCircle} />
      <View style={styles.tasksWrapper}>
        {tasks.map((task, i) => (
          <View key={i} style={[styles.taskRow, { borderColor: task.border + '44' }]}>
            <View style={[styles.taskCheckbox, { borderColor: task.color }]}>
              {task.checked && (
                <Ionicons name="checkmark" size={12} color={task.color} />
              )}
            </View>
            <View style={styles.taskLine}>
              <View style={[styles.taskLineFull, { backgroundColor: '#FFFFFF22' }]} />
              <View style={[styles.taskLineShort, { backgroundColor: '#FFFFFF11' }]} />
            </View>
            <View style={[styles.taskBadge, { borderColor: task.color + '88' }]}>
              <Text style={[styles.taskBadgeText, { color: task.color }]}>{task.label}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Illustration Slide 2 : Calendrier ───────────────────
function SlideCalendarIllustration() {
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const weeks = [
    [null, null, null, null, null, 1, 2],
    [3, 4, 5, 6, 7, 8, 9],
    [10, 11, 12, 13, 14, 15, 16],
  ];

  return (
    <View style={styles.illustrationContainer}>
      <View style={styles.glowCircle} />
      <View style={styles.calendarCard}>
        {/* Header */}
        <View style={styles.calendarHeader}>
          <Text style={styles.calendarMonth}>Mars 2026</Text>
          <View style={styles.calendarNavRow}>
            <Ionicons name="chevron-back" size={14} color="#9CA3AF" />
            <Ionicons name="chevron-forward" size={14} color="#9CA3AF" />
          </View>
        </View>

        {/* Jours de la semaine */}
        <View style={styles.calendarDaysRow}>
          {days.map((d, i) => (
            <Text key={i} style={styles.calendarDayLabel}>{d}</Text>
          ))}
        </View>

        {/* Dates */}
        {weeks.map((week, wi) => (
          <View key={wi} style={styles.calendarWeekRow}>
            {week.map((day, di) => {
              const isToday = day === 6;
              const isHighlight = day === 9;
              const isCurrent = day === 12;
              return (
                <View
                  key={di}
                  style={[
                    styles.calendarDay,
                    isToday && styles.calendarDayToday,
                    isHighlight && styles.calendarDayHighlight,
                    isCurrent && styles.calendarDayCurrent,
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarDayText,
                      (isToday || isHighlight || isCurrent) && { color: '#fff', fontWeight: '700' },
                      !day && { opacity: 0 },
                    ]}
                  >
                    {day ?? '·'}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}

        {/* Événements */}
        <View style={styles.calendarEvents}>
          <View style={styles.calendarEventRow}>
            <Text style={styles.calendarEventDot}>🎂</Text>
            <Text style={styles.calendarEventName}>Anniversaire Marie</Text>
            <Text style={styles.calendarEventTime}>Demain</Text>
          </View>
          <View style={styles.calendarEventRow}>
            <Text style={styles.calendarEventDot}>🟡</Text>
            <Text style={styles.calendarEventName}>Réunion d&rsquo;équipe</Text>
            <Text style={styles.calendarEventTime}>14:00</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Illustration Slide 3 : Sync ─────────────────────────
function SlideSyncIllustration() {
  return (
    <View style={styles.illustrationContainer}>
      <View style={styles.glowCircle} />
      <View style={styles.syncWrapper}>
        {/* Local */}
        <View style={styles.syncCard}>
          <View style={[styles.syncIconBox, { backgroundColor: '#4F46E522' }]}>
            <Ionicons name="phone-portrait-outline" size={20} color="#6366F1" />
          </View>
          <View style={styles.syncCardLines}>
            <View style={styles.syncLine} />
            <View style={[styles.syncLine, { width: '50%', opacity: 0.4 }]} />
          </View>
          <Text style={styles.syncLabel}>Local</Text>
        </View>

        {/* Barre de progression */}
        <View style={styles.syncProgressRow}>
          <View style={styles.syncProgressBg}>
            <View style={[styles.syncProgressFill, { width: '65%' }]} />
          </View>
          <Ionicons name="sync-outline" size={18} color="#6366F1" style={styles.syncIcon} />
        </View>

        {/* Cloud */}
        <View style={styles.syncCard}>
          <View style={[styles.syncIconBox, { backgroundColor: '#10B98122' }]}>
            <Ionicons name="cloud-outline" size={20} color="#10B981" />
          </View>
          <View style={styles.syncCardLines}>
            <View style={styles.syncLine} />
            <View style={[styles.syncLine, { width: '60%', opacity: 0.4 }]} />
          </View>
          <Text style={styles.syncLabel}>Cloud</Text>
        </View>

        {/* Badge synchronisé */}
        <View style={styles.syncBadge}>
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
          <Text style={styles.syncBadgeText}>Synchronisé automatiquement</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Slide finale : Choix compte / invité ─────────────────
function FinalSlide() {
  return (
    <View style={styles.finalSlide}>
      <StatusBar style="light" />

      {/* Logo */}
      <View style={styles.finalLogoWrapper}>
        <View style={styles.finalGlow} />
        <Image
          source={require('../assets/logo.png')}
          style={styles.finalLogo}
          resizeMode="contain"
        />
      </View>

      {/* Titre */}
      <View style={styles.finalTextBlock}>
        <Text style={styles.finalTitle}>
          Bienvenue sur{'\n'}
          <Text style={styles.finalTitleAccent}>Chronix </Text>
          <Text style={styles.finalTitle}>!</Text>
        </Text>
        <Text style={styles.finalSubtitle}>
          Créez un compte pour sauvegarder vos données et y accéder partout.
        </Text>
      </View>

      {/* Badges */}
      <View style={styles.finalBadgesRow}>
        <View style={styles.finalBadge}>
          <Ionicons name="lock-closed-outline" size={12} color="#9CA3AF" />
          <Text style={styles.finalBadgeText}>Sécurisé</Text>
        </View>
        <View style={styles.finalBadge}>
          <Ionicons name="cloud-offline-outline" size={12} color="#9CA3AF" />
          <Text style={styles.finalBadgeText}>Hors-ligne</Text>
        </View>
        <View style={styles.finalBadge}>
          <Ionicons name="sync-outline" size={12} color="#9CA3AF" />
          <Text style={styles.finalBadgeText}>Sync auto</Text>
        </View>
      </View>

      {/* Boutons */}
      <View style={styles.finalButtons}>
        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={() => router.replace('/(auth)/register')}
          activeOpacity={0.85}
        >
          <Ionicons name="person-add-outline" size={18} color="#fff" />
          <Text style={styles.btnPrimaryText}>Créer un compte</Text>
        </TouchableOpacity>

        <View style={styles.orRow}>
          <View style={styles.orLine} />
          <Text style={styles.orText}>OU</Text>
          <View style={styles.orLine} />
        </View>

        <TouchableOpacity
          style={styles.btnSecondary}
          onPress={() => router.replace('/(main)/dashboard')}
          activeOpacity={0.85}
        >
          <Ionicons name="person-outline" size={18} color="#9CA3AF" />
          <Text style={styles.btnSecondaryText}>Continuer en mode invité</Text>
        </TouchableOpacity>

        <Text style={styles.guestWarning}>
          ⚠️ En mode invité, vos données ne seront pas sauvegardées
        </Text>
      </View>
    </View>
  );
}

// ─── Composant principal ──────────────────────────────────
export default function Onboarding() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const totalSlides = SLIDES.length + 1; // 3 slides + finale

  const illustrations = [
    <SlideTasksIllustration key="tasks" />,
    <SlideCalendarIllustration key="calendar" />,
    <SlideSyncIllustration key="sync" />,
  ];

  // Bouton suivant / flèche
  const handleNext = () => {
    const next = currentIndex + 1;
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setCurrentIndex(next);
  };

  // Bouton Passer → dernière slide (finale)
  const handleSkip = () => {
    const last = totalSlides - 1;
    scrollRef.current?.scrollTo({ x: last * width, animated: true });
    setCurrentIndex(last);
  };

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  const isLastOnboarding = currentIndex === SLIDES.length - 1;
  const isFinalSlide = currentIndex === SLIDES.length;

  // Couleur du bouton flèche : indigo → doré sur la 3ème slide
  const arrowBg = isLastOnboarding ? '#F59E0B' : '#4F46E5';

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Slides 1, 2, 3 */}
        {SLIDES.map((slide, i) => (
          <View key={slide.id} style={styles.slide}>
            {/* Illustration */}
            {illustrations[i]}

            {/* Texte bas */}
            <View style={styles.slideBottom}>
              <Text style={styles.stepIndicator}>{slide.step}</Text>
              <Text style={styles.slideTitle}>
                {slide.title}{'\n'}
                <Text style={styles.slideTitleAccent}>{slide.highlight}</Text>
                {slide.titleEnd ? ` ${slide.titleEnd}` : ''}
              </Text>
              <Text style={styles.slideDescription}>{slide.description}</Text>
            </View>
          </View>
        ))}

        {/* Slide finale */}
        <View style={{ width }}>
          <FinalSlide />
        </View>
      </ScrollView>

      {/* Dots indicateurs */}
      {!isFinalSlide && (
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dotIndicator,
                i === currentIndex
                  ? styles.dotIndicatorActive
                  : styles.dotIndicatorInactive,
              ]}
            />
          ))}
        </View>
      )}

      {/* Bouton Passer + Flèche */}
      {!isFinalSlide && (
        <View style={styles.navRow}>
          <TouchableOpacity onPress={handleSkip} activeOpacity={0.7}>
            <Text style={styles.skipText}>Passer</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.arrowBtn, { backgroundColor: arrowBg }]}
            onPress={handleNext}
            activeOpacity={0.85}
          >
            <Ionicons name="chevron-forward" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },

  // ── Slide layout ──
  slide: {
    width,
    flex: 1,
    justifyContent: 'space-between',
  },
  slideBottom: {
    paddingHorizontal: 28,
    paddingBottom: 120,
    gap: 12,
  },
  stepIndicator: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  slideTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 38,
  },
  slideTitleAccent: {
    color: '#F59E0B',
  },
  slideDescription: {
    fontSize: 14,
    color: '#9CA3AF',
    lineHeight: 22,
  },

  // ── Illustration commune ──
  illustrationContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  glowCircle: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#4F46E5',
    opacity: 0.07,
    borderWidth: 1,
    borderColor: '#4F46E520',
  },

  // ── Slide 1 : Tasks ──
  tasksWrapper: {
    width: width * 0.75,
    gap: 12,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  taskCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskLine: {
    flex: 1,
    gap: 6,
  },
  taskLineFull: {
    height: 8,
    borderRadius: 4,
    width: '100%',
  },
  taskLineShort: {
    height: 6,
    borderRadius: 4,
    width: '60%',
  },
  taskBadge: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  taskBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // ── Slide 2 : Calendar ──
  calendarCard: {
    width: width * 0.8,
    backgroundColor: '#14133A',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  calendarMonth: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  calendarNavRow: {
    flexDirection: 'row',
    gap: 4,
  },
  calendarDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 6,
  },
  calendarDayLabel: {
    color: '#6B7280',
    fontSize: 11,
    fontWeight: '600',
    width: 28,
    textAlign: 'center',
  },
  calendarWeekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 2,
  },
  calendarDay: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  calendarDayToday: {
    backgroundColor: '#F59E0B',
    borderRadius: 8,
  },
  calendarDayHighlight: {
    backgroundColor: '#4F46E5',
    borderRadius: 8,
  },
  calendarDayCurrent: {
    backgroundColor: '#EF4444',
    borderRadius: 8,
  },
  calendarDayText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '500',
  },
  calendarEvents: {
    marginTop: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF10',
    paddingTop: 10,
  },
  calendarEventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calendarEventDot: {
    fontSize: 14,
  },
  calendarEventName: {
    flex: 1,
    color: '#E5E7EB',
    fontSize: 12,
  },
  calendarEventTime: {
    color: '#6B7280',
    fontSize: 11,
  },

  // ── Slide 3 : Sync ──
  syncWrapper: {
    width: width * 0.75,
    gap: 10,
    alignItems: 'stretch',
  },
  syncCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    padding: 14,
    gap: 12,
  },
  syncIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncCardLines: {
    flex: 1,
    gap: 6,
  },
  syncLine: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF22',
    width: '100%',
  },
  syncLabel: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  syncProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 4,
  },
  syncProgressBg: {
    flex: 1,
    height: 4,
    backgroundColor: '#FFFFFF15',
    borderRadius: 2,
    overflow: 'hidden',
  },
  syncProgressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
    borderRadius: 2,
  },
  syncIcon: {
    marginLeft: 4,
  },
  syncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#10B98120',
    borderWidth: 1,
    borderColor: '#10B98140',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginTop: 4,
  },
  syncBadgeText: {
    color: '#10B981',
    fontWeight: '700',
    fontSize: 13,
  },

  // ── Navigation ──
  dotsRow: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dotIndicator: {
    height: 6,
    borderRadius: 3,
  },
  dotIndicatorActive: {
    width: 24,
    backgroundColor: '#4F46E5',
  },
  dotIndicatorInactive: {
    width: 6,
    backgroundColor: '#FFFFFF30',
  },
  navRow: {
    position: 'absolute',
    bottom: 40,
    left: 28,
    right: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '500',
  },
  arrowBtn: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },

  // ── Slide finale ──
  finalSlide: {
    width,
    flex: 1,
    backgroundColor: '#07071A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 28,
  },
  finalLogoWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalGlow: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#4F46E5',
    opacity: 0.2,
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 20,
  },
  finalLogo: {
    width: 80,
    height: 80,
    borderRadius: 20,
  },
  finalTextBlock: {
    alignItems: 'center',
    gap: 10,
  },
  finalTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 36,
  },
  finalTitleAccent: {
    color: '#F59E0B',
    fontSize: 28,
    fontWeight: '700',
  },
  finalSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 22,
  },
  finalBadgesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  finalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: '#FFFFFF15',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#14133A',
  },
  finalBadgeText: {
    color: '#9CA3AF',
    fontSize: 11,
    fontWeight: '500',
  },
  finalButtons: {
    width: '100%',
    gap: 12,
    alignItems: 'center',
  },
  btnPrimary: {
    width: '100%',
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
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 10,
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#FFFFFF15',
  },
  orText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '600',
  },
  btnSecondary: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#14133A',
    borderRadius: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF15',
  },
  btnSecondaryText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  guestWarning: {
    fontSize: 11,
    color: '#F59E0B',
    textAlign: 'center',
    opacity: 0.8,
  },
});