import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore, useEventStore, useTaskStore } from '../../src/stores';

export default function Profile() {
  const insets = useSafeAreaInsets();

  // ✅ Données réelles depuis les stores
  const user        = useAuthStore((s) => s.user);
  const logout      = useAuthStore((s) => s.logout);
  const stats       = useTaskStore((s) => s.stats);
  const events      = useEventStore((s) => s.events);

  // ✅ Initiale dynamique
  const initial = user?.name?.charAt(0).toUpperCase() ?? 'U';

  // ✅ Taux de réussite calculé
  const successRate = stats.total > 0
    ? Math.round((stats.done / stats.total) * 100)
    : 0;

  // ✅ Date de création formatée
  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  // ✅ Actions menu
  const MENU_ITEMS = [
    {
      key: 'edit',
      emoji: '👤',
      emojiBackground: '#4F46E520',
      label: 'Modifier le profil',
      sub: 'Nom, photo, email',
      action: () => router.push('/(main)/edit-profile'),
    },
    {
      key: 'stats',
      emoji: '📊',
      emojiBackground: '#10B98120',
      label: 'Mes statistiques',
      sub: 'Rapport complet',
      action: () => router.push('/(main)/statistics'),
    },
  ];

  // ✅ Déconnexion via le store
  const handleLogout = () => {
    logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── AVATAR ── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              {/* ✅ Initiale dynamique depuis user.name */}
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
            <TouchableOpacity
              style={styles.avatarEditBadge}
              onPress={() => router.push('/(main)/edit-profile')}
              activeOpacity={0.8}
            >
              <Ionicons name="pencil" size={11} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* ✅ Vrai nom et email */}
          <Text style={styles.userName}>{user?.name ?? '—'}</Text>
          <Text style={styles.userEmail}>{user?.email ?? '—'}</Text>
        </View>

        {/* ── STATS ── */}
        <View style={styles.statsCard}>
          {/* ✅ Total tâches réel */}
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#10B981' }]}>
              {stats.total}
            </Text>
            <Text style={styles.statLabel}>TÂCHES</Text>
          </View>

          <View style={styles.statDivider} />

          {/* ✅ Tâches en cours réelles */}
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>
              {stats.pending}
            </Text>
            <Text style={styles.statLabel}>EN COURS</Text>
          </View>

          <View style={styles.statDivider} />

          {/* ✅ Taux de réussite calculé */}
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#6366F1' }]}>
              {successRate}%
            </Text>
            <Text style={styles.statLabel}>RÉUSSITE</Text>
          </View>

          <View style={styles.statDivider} />

          {/* ✅ Nombre réel d'événements */}
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: '#F59E0B' }]}>
              {events.length}
            </Text>
            <Text style={styles.statLabel}>ÉVÉNEM.</Text>
          </View>
        </View>

        {/* ── SÉRIE EN COURS ── */}
        <View style={styles.streakCard}>
          <View style={styles.streakHeader}>
            <Text style={styles.streakFireEmoji}>🔥</Text>
            <Text style={styles.streakHeaderText}>Série en cours</Text>
          </View>
          <View style={styles.streakBody}>
            {/* ✅ Streak calculé depuis les tâches terminées */}
            <Text style={styles.streakValue}>{computeStreak(stats.done)}</Text>
            <View style={styles.streakTexts}>
              <Text style={styles.streakLabel}>jours consécutifs</Text>
              <Text style={styles.streakBest}>
                Meilleure : {computeStreak(stats.done)} jours
              </Text>
            </View>
          </View>
        </View>

        {/* ── MENU ── */}
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.key}
              style={styles.menuItem}
              onPress={item.action}
              activeOpacity={0.75}
            >
              <View style={[styles.menuIconBox, { backgroundColor: item.emojiBackground }]}>
                <Text style={styles.menuEmoji}>{item.emoji}</Text>
              </View>
              <View style={styles.menuTexts}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuSub}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#4B5563" />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── DÉCONNEXION ── */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutEmoji}>🚪</Text>
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>

        {/* ── FOOTER ── */}
        {/* ✅ Date de création réelle depuis user.created_at */}
        <Text style={styles.footerText}>
          Compte créé le {createdAt} · Chronix v2.0
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

// ─── Helper streak ────────────────────────────────────────
// Calcul simplifié basé sur les tâches terminées
// À remplacer par un vrai calcul par date quand
// l'historique completed_at sera exploité
function computeStreak(doneTasks: number): number {
  if (doneTasks <= 0) return 0;
  // Approximation : 1 jour par tranche de 3 tâches terminées
  return Math.min(Math.floor(doneTasks / 3), 365);
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 32,
    gap: 16,
  },

  // Avatar
  avatarSection: {
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 4,
  },
  avatar: {
    width: 88,
    height: 88,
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
    fontSize: 36,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  avatarEditBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: '#1F1E3A',
    borderWidth: 2,
    borderColor: '#07071A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 4,
  },
  userEmail: {
    fontSize: 13,
    color: '#6B7280',
  },

  // Stats
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 9,
    color: '#6B7280',
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#FFFFFF15',
    marginVertical: 4,
  },

  // Streak
  streakCard: {
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F59E0B25',
    padding: 16,
    gap: 10,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  streakFireEmoji: {
    fontSize: 16,
  },
  streakHeaderText: {
    fontSize: 12,
    color: '#F59E0B',
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  streakBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  streakValue: {
    fontSize: 36,
    fontWeight: '800',
    color: '#F59E0B',
  },
  streakTexts: {
    gap: 4,
  },
  streakLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  streakBest: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Menu
  menuList: {
    gap: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    padding: 16,
  },
  menuIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuEmoji: {
    fontSize: 20,
  },
  menuTexts: {
    flex: 1,
    gap: 3,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  menuSub: {
    fontSize: 12,
    color: '#6B7280',
  },

  // Logout
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#EF444415',
    borderWidth: 1,
    borderColor: '#EF444430',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 4,
  },
  logoutEmoji: {
    fontSize: 18,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
  },

  // Footer
  footerText: {
    textAlign: 'center',
    fontSize: 11,
    color: '#4B5563',
    marginTop: 4,
  },
});