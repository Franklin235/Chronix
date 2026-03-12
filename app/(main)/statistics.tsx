import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

const { width } = Dimensions.get('window');

// ─── Données fictives ─────────────────────────────────────
const PERIODS = ['7J', '30J', '3M', '1A'];

const OVERVIEW = {
  '7J':  { done: 28,  failed: 4,  rate: 87, streak: 7  },
  '30J': { done: 114, failed: 12, rate: 90, streak: 23 },
  '3M':  { done: 312, failed: 38, rate: 89, streak: 23 },
  '1A':  { done: 987, failed: 91, rate: 92, streak: 47 },
};

const WEEKLY_BARS = {
  '7J':  [6, 4, 7, 5, 8, 3, 6],
  '30J': [20, 25, 18, 30, 22, 28, 24],
  '3M':  [80, 95, 72, 110, 88, 102, 90],
  '1A':  [120, 140, 98, 160, 130, 155, 184],
};

const DAY_LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

const CATEGORY_STATS = [
  { label: 'Quotidiennes', emoji: '📅', done: 62, total: 70, color: '#10B981' },
  { label: 'Hebdomadaires', emoji: '📆', done: 18, total: 24, color: '#6366F1' },
  { label: 'Mensuelles', emoji: '🗓', done: 8,  total: 12, color: '#F59E0B' },
  { label: 'Annuelles', emoji: '📅', done: 3,  total: 5,  color: '#EF4444' },
];

const RECENT_ACHIEVEMENTS = [
  { id: 1, emoji: '🔥', label: '23 jours consécutifs',     sub: 'Série active',          color: '#F97316' },
  { id: 2, emoji: '💯', label: '100% lundi dernier',        sub: 'Journée parfaite',      color: '#10B981' },
  { id: 3, emoji: '⚡', label: '50 tâches en une semaine',  sub: 'Record personnel',      color: '#F59E0B' },
  { id: 4, emoji: '🎯', label: 'Objectif mensuel atteint',  sub: 'Mars 2026',             color: '#6366F1' },
];

const TOP_TASKS = [
  { title: 'Rapport mensuel',          count: 12, emoji: '📝' },
  { title: 'Réunion d\'équipe',         count: 9,  emoji: '👥' },
  { title: 'Revue de code',            count: 8,  emoji: '💻' },
  { title: 'Mise à jour documentation',count: 6,  emoji: '📚' },
];

// ─── Mini barre de progression ────────────────────────────
function ProgressBar({
  value,
  total,
  color,
}: {
  value: number;
  total: number;
  color: string;
}) {
  const pct = Math.round((value / total) * 100);
  return (
    <View style={styles.progressBarWrapper}>
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${pct}%`, backgroundColor: color },
          ]}
        />
      </View>
      <Text style={[styles.progressBarPct, { color }]}>{pct}%</Text>
    </View>
  );
}

// ─── Graphique barres ─────────────────────────────────────
function BarChart({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const barWidth = (width - 80) / data.length - 8;

  return (
    <View style={styles.barChart}>
      {data.map((val, i) => {
        const heightPct = max > 0 ? (val / max) : 0;
        const barH = Math.max(4, heightPct * 100);
        const isMax = val === max;

        return (
          <View key={i} style={styles.barColumn}>
            <View style={styles.barContainer}>
              {isMax && (
                <View style={[styles.barTopBadge, { left: barWidth / 2 - 14 }]}>
                  <Text style={styles.barTopValue}>{val}</Text>
                </View>
              )}
              <View
                style={[
                  styles.bar,
                  {
                    height: barH,
                    width: barWidth,
                    backgroundColor: isMax ? '#6366F1' : '#4F46E530',
                    borderColor: isMax ? '#6366F1' : 'transparent',
                  },
                ]}
              />
            </View>
            <Text style={[styles.barLabel, isMax && { color: '#6366F1' }]}>
              {DAY_LABELS[i]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

// ─── Carte stat ───────────────────────────────────────────
function StatCard({
  value,
  label,
  emoji,
  color,
  sub,
}: {
  value: string | number;
  label: string;
  emoji: string;
  color: string;
  sub?: string;
}) {
  return (
    <View style={[styles.statCard, { borderColor: color + '30' }]}>
      <View style={[styles.statCardIcon, { backgroundColor: color + '15' }]}>
        <Text style={styles.statCardEmoji}>{emoji}</Text>
      </View>
      <Text style={[styles.statCardValue, { color }]}>{value}</Text>
      <Text style={styles.statCardLabel}>{label}</Text>
      {sub && <Text style={styles.statCardSub}>{sub}</Text>}
    </View>
  );
}

// ─── Écran principal ──────────────────────────────────────
export default function Statistics() {
  const insets = useSafeAreaInsets();
  const [activePeriod, setActivePeriod] = useState<keyof typeof OVERVIEW>('30J');

  const overview = OVERVIEW[activePeriod];
  const bars     = WEEKLY_BARS[activePeriod];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR ── */}
      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>Statistiques</Text>

        {/* Sélecteur période */}
        <View style={styles.periodSelector}>
          {PERIODS.map(p => (
            <TouchableOpacity
              key={p}
              style={[
                styles.periodBtn,
                activePeriod === p && styles.periodBtnActive,
              ]}
              onPress={() => setActivePeriod(p as keyof typeof OVERVIEW)}
              activeOpacity={0.75}
            >
              <Text style={[
                styles.periodBtnText,
                activePeriod === p && styles.periodBtnTextActive,
              ]}>
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── VUE D'ENSEMBLE ── */}
        <View style={styles.overviewGrid}>
          <StatCard
            value={overview.done}
            label="Terminées"
            emoji="✅"
            color="#10B981"
          />
          <StatCard
            value={overview.failed}
            label="Échouées"
            emoji="❌"
            color="#EF4444"
          />
          <StatCard
            value={`${overview.rate}%`}
            label="Réussite"
            emoji="🎯"
            color="#6366F1"
          />
          <StatCard
            value={overview.streak}
            label="Série (j.)"
            emoji="🔥"
            color="#F97316"
            sub="meilleure"
          />
        </View>

        {/* ── GRAPHIQUE ACTIVITÉ ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Activité de la semaine</Text>
            <View style={styles.cardTitleDot} />
          </View>
          <BarChart data={bars} />
        </View>

        {/* ── RÉPARTITION PAR CATÉGORIE ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Répartition par fréquence</Text>
          </View>
          <View style={styles.categoryList}>
            {CATEGORY_STATS.map((cat, i) => (
              <View key={i} style={styles.categoryRow}>
                <View style={styles.categoryLeft}>
                  <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                  <Text style={styles.categoryLabel}>{cat.label}</Text>
                </View>
                <View style={styles.categoryRight}>
                  <Text style={[styles.categoryCount, { color: cat.color }]}>
                    {cat.done}/{cat.total}
                  </Text>
                  <ProgressBar value={cat.done} total={cat.total} color={cat.color} />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ── SUCCÈS RÉCENTS ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Succès récents</Text>
          </View>
          <View style={styles.achievementGrid}>
            {RECENT_ACHIEVEMENTS.map(a => (
              <View
                key={a.id}
                style={[styles.achievementCard, { borderColor: a.color + '30' }]}
              >
                <View style={[styles.achievementIcon, { backgroundColor: a.color + '15' }]}>
                  <Text style={styles.achievementEmoji}>{a.emoji}</Text>
                </View>
                <Text style={styles.achievementLabel}>{a.label}</Text>
                <Text style={styles.achievementSub}>{a.sub}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── TOP TÂCHES ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Tâches les plus complétées</Text>
          </View>
          <View style={styles.topTaskList}>
            {TOP_TASKS.map((task, i) => (
              <View key={i} style={styles.topTaskRow}>
                {/* Rang */}
                <View style={[
                  styles.rankBadge,
                  i === 0 && { backgroundColor: '#F59E0B20', borderColor: '#F59E0B40' },
                  i === 1 && { backgroundColor: '#9CA3AF20', borderColor: '#9CA3AF40' },
                  i === 2 && { backgroundColor: '#F97316' + '20', borderColor: '#F97316' + '40' },
                ]}>
                  <Text style={[
                    styles.rankText,
                    i === 0 && { color: '#F59E0B' },
                    i === 1 && { color: '#9CA3AF' },
                    i === 2 && { color: '#F97316' },
                  ]}>
                    #{i + 1}
                  </Text>
                </View>

                {/* Emoji + titre */}
                <Text style={styles.topTaskEmoji}>{task.emoji}</Text>
                <Text style={styles.topTaskTitle}>{task.title}</Text>

                {/* Compteur */}
                <View style={styles.topTaskCount}>
                  <Text style={styles.topTaskCountText}>{task.count}x</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ── TAUX DE RÉUSSITE CIRCULAIRE (simulé) ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Score global</Text>
          </View>
          <View style={styles.scoreWrapper}>
            <View style={styles.scoreCircle}>
              <View style={styles.scoreInner}>
                <Text style={styles.scoreValue}>{overview.rate}%</Text>
                <Text style={styles.scoreLabel}>réussite</Text>
              </View>
            </View>
            <View style={styles.scoreLegend}>
              <View style={styles.scoreLegendItem}>
                <View style={[styles.scoreLegendDot, { backgroundColor: '#10B981' }]} />
                <Text style={styles.scoreLegendText}>
                  {overview.done} tâches terminées
                </Text>
              </View>
              <View style={styles.scoreLegendItem}>
                <View style={[styles.scoreLegendDot, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.scoreLegendText}>
                  {overview.failed} tâches échouées
                </Text>
              </View>
              <View style={styles.scoreLegendItem}>
                <View style={[styles.scoreLegendDot, { backgroundColor: '#F97316' }]} />
                <Text style={styles.scoreLegendText}>
                  Série : {overview.streak} jours
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={{ height: 80 }} />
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

  // TopBar
  topBar: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 14,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  periodSelector: {
    flexDirection: 'row',
    backgroundColor: '#14133A',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  periodBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: '#4F46E5',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  periodBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  periodBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 16,
  },

  // Overview grid
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    width: (width - 50) / 2,
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 6,
    alignItems: 'flex-start',
  },
  statCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statCardEmoji: {
    fontSize: 18,
  },
  statCardValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  statCardLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  statCardSub: {
    fontSize: 10,
    color: '#4B5563',
  },

  // Card générique
  card: {
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    padding: 16,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardTitleDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6366F1',
  },

  // Bar chart
  barChart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 130,
    paddingTop: 24,
  },
  barColumn: {
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  barContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 100,
    position: 'relative',
  },
  bar: {
    borderRadius: 6,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 11,
    color: '#6B7280',
    fontWeight: '600',
  },
  barTopBadge: {
    position: 'absolute',
    top: -20,
    backgroundColor: '#6366F1',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  barTopValue: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // Catégories
  categoryList: {
    gap: 14,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 130,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: 13,
    color: '#E5E7EB',
    fontWeight: '500',
    flex: 1,
  },
  categoryRight: {
    flex: 1,
    gap: 4,
  },
  categoryCount: {
    fontSize: 11,
    fontWeight: '700',
    alignSelf: 'flex-end',
  },
  progressBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    backgroundColor: '#FFFFFF12',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressBarPct: {
    fontSize: 11,
    fontWeight: '700',
    width: 36,
    textAlign: 'right',
  },

  // Succès
  achievementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achievementCard: {
    width: (width - 62) / 2,
    backgroundColor: '#0F0E2A',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  achievementIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  achievementEmoji: {
    fontSize: 18,
  },
  achievementLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 17,
  },
  achievementSub: {
    fontSize: 11,
    color: '#6B7280',
  },

  // Top tâches
  topTaskList: {
    gap: 10,
  },
  topTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#0F0E2A',
    borderRadius: 12,
    padding: 12,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF08',
    borderColor: '#FFFFFF15',
  },
  rankText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#6B7280',
  },
  topTaskEmoji: {
    fontSize: 16,
  },
  topTaskTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#E5E7EB',
  },
  topTaskCount: {
    backgroundColor: '#6366F115',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#6366F130',
  },
  topTaskCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6366F1',
  },

  // Score global
  scoreWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  scoreCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 8,
    borderColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366F110',
    shadowColor: '#6366F1',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  scoreInner: {
    alignItems: 'center',
    gap: 2,
  },
  scoreValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scoreLabel: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  scoreLegend: {
    flex: 1,
    gap: 10,
  },
  scoreLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  scoreLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  scoreLegendText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
});