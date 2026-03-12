import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChronixEvent } from '../../src/db/repositories/eventRepository';
import { useAuthStore, useEventStore } from '../../src/stores';

// ─── Filtres ──────────────────────────────────────────────
const FILTERS = [
  { key: 'all',      label: 'Tous' },
  { key: 'birthday', label: '🎂 Anniversaires' },
  { key: 'other',    label: '📅 Autres' },
  { key: 'upcoming', label: '⏳ À venir' },
];

// ─── Couleurs avatar anniversaire ─────────────────────────
const AVATAR_COLORS = [
  '#EF4444', '#F97316', '#6366F1', '#10B981',
  '#3B82F6', '#8B5CF6', '#14B8A6', '#F59E0B',
];

function getAvatarColor(name: string): string {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

// ─── Couleur bloc date événement ─────────────────────────
const DATE_BOX_COLORS = [
  '#14B8A6', '#F97316', '#4F46E5', '#10B981',
  '#EF4444', '#6366F1', '#F59E0B', '#3B82F6',
];

function getDateBoxColor(id: string): string {
  const idx = id.charCodeAt(0) % DATE_BOX_COLORS.length;
  return DATE_BOX_COLORS[idx];
}

// ─── Badge catégorie ──────────────────────────────────────
const CATEGORY_CONFIG: Record<string, { label: string; color: string }> = {
  travel: { label: '✈ Voyage',  color: '#F59E0B' },
  pro:    { label: '💼 Pro',    color: '#10B981' },
  unique: { label: '🔵 Unique', color: '#6366F1' },
  annual: { label: '↺ Annuel',  color: '#F97316' },
};

// ─── Helpers date ─────────────────────────────────────────
function getDaysLeft(dateStr: string): number {
  const today     = new Date();
  today.setHours(0, 0, 0, 0);
  const eventDate = new Date(dateStr);
  eventDate.setHours(0, 0, 0, 0);
  return Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function formatEventDate(dateStr: string): { day: string; month: string } {
  const d = new Date(dateStr);
  return {
    day:   d.getDate().toString(),
    month: d.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase(),
  };
}

function formatBirthdayDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
}

// ─── Compte à rebours (calculé dynamiquement) ────────────
function Countdown({ dateStr }: { dateStr: string }) {
  const target    = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  const now       = new Date();
  const diffMs    = target.getTime() - now.getTime();
  const diffSec   = Math.max(0, Math.floor(diffMs / 1000));
  const days      = Math.floor(diffSec / 86400);
  const hours     = Math.floor((diffSec % 86400) / 3600);
  const min       = Math.floor((diffSec % 3600) / 60);
  const sec       = diffSec % 60;

  const blocks = [
    { value: days,  label: 'JOURS' },
    { value: hours, label: 'HEURES' },
    { value: min,   label: 'MIN' },
    { value: sec,   label: 'SEC' },
  ];

  return (
    <View style={styles.countdownRow}>
      {blocks.map((b, i) => (
        <View key={i} style={styles.countdownBlock}>
          <Text style={styles.countdownValue}>{b.value}</Text>
          <Text style={styles.countdownLabel}>{b.label}</Text>
        </View>
      ))}
    </View>
  );
}

// ─── Carte anniversaire ───────────────────────────────────
function BirthdayCard({ event }: { event: ChronixEvent }) {
  const daysLeft   = getDaysLeft(event.event_date);
  const avatarColor = getAvatarColor(event.title);
  const initial    = event.title.charAt(0).toUpperCase();

  return (
    <TouchableOpacity style={styles.birthdayCard} activeOpacity={0.8}>
      <View style={styles.cardTopRow}>
        {/* Avatar avec initiale */}
        <View style={[styles.birthdayAvatar, { backgroundColor: avatarColor }]}>
          <Text style={styles.birthdayAvatarText}>{initial}</Text>
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{event.title}</Text>
          <Text style={styles.cardSub}>
            {formatBirthdayDate(event.event_date)} · Dans {daysLeft} jour{daysLeft > 1 ? 's' : ''}
          </Text>
        </View>

        {/* Badge annuel — toujours vrai pour les anniversaires */}
        <View style={styles.badgeAnnuel}>
          <Ionicons name="repeat" size={11} color="#F97316" />
          <Text style={styles.badgeAnnuelText}>Annuel</Text>
        </View>
      </View>

      {/* ✅ Compte à rebours calculé dynamiquement */}
      <Countdown dateStr={event.event_date} />
    </TouchableOpacity>
  );
}

// ─── Carte autre événement ────────────────────────────────
function OtherEventCard({ event }: { event: ChronixEvent }) {
  const { day, month } = formatEventDate(event.event_date);
  const daysLeft       = getDaysLeft(event.event_date);
  const boxColor       = getDateBoxColor(event.id);
  const catConfig      = event.category
    ? CATEGORY_CONFIG[event.category]
    : null;

  return (
    <TouchableOpacity style={styles.otherCard} activeOpacity={0.8}>
      {/* Bloc date dynamique */}
      <View style={[styles.otherDateBox, { backgroundColor: boxColor }]}>
        <Text style={styles.otherDay}>{day}</Text>
        <Text style={styles.otherMonth}>{month}</Text>
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardName}>{event.title}</Text>
        <Text style={styles.cardSub}>
          Dans {daysLeft} jour{daysLeft > 1 ? 's' : ''}
          {event.repeat_yearly ? ' · Se répète' : ''}
        </Text>
      </View>

      {/* Badge catégorie dynamique */}
      {catConfig && (
        <View style={[styles.typeBadge, { backgroundColor: catConfig.color + '25' }]}>
          <Text style={[styles.typeBadgeText, { color: catConfig.color }]}>
            {catConfig.label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ─── État vide ────────────────────────────────────────────
function EmptyState() {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📭</Text>
      <Text style={styles.emptyText}>Aucun événement{'\n'}dans cette catégorie</Text>
    </View>
  );
}

// ─── FAB BottomSheet ──────────────────────────────────────
function FabSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetOverlay} onPress={onClose}>
        <Pressable style={styles.sheetContainer}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Nouvel événement</Text>

          <TouchableOpacity
            style={styles.sheetOption}
            onPress={() => { onClose(); router.push('/(main)/add-event'); }}
            activeOpacity={0.8}
          >
            <View style={[styles.sheetIconBox, { backgroundColor: '#EF444420' }]}>
              <Text style={styles.sheetEmoji}>🎂</Text>
            </View>
            <View style={styles.sheetOptionTexts}>
              <Text style={styles.sheetOptionLabel}>Nouvel anniversaire</Text>
              <Text style={styles.sheetOptionSub}>Répétition annuelle automatique</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sheetOption}
            onPress={() => { onClose(); router.push('/(main)/add-event'); }}
            activeOpacity={0.8}
          >
            <View style={[styles.sheetIconBox, { backgroundColor: '#4F46E520' }]}>
              <Text style={styles.sheetEmoji}>📅</Text>
            </View>
            <View style={styles.sheetOptionTexts}>
              <Text style={styles.sheetOptionLabel}>Autre événement</Text>
              <Text style={styles.sheetOptionSub}>Réunion, voyage, rendez-vous…</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.sheetCancel} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.sheetCancelText}>Annuler</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Écran principal ──────────────────────────────────────
export default function Events() {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('all');
  const [fabOpen, setFabOpen]           = useState(false);

  // ✅ Stores
  const user        = useAuthStore((s) => s.user);
  const loadEvents  = useEventStore((s) => s.loadEvents);
  const isLoading   = useEventStore((s) => s.isLoading);
  const getBirthdays    = useEventStore((s) => s.getBirthdays);
  const getOtherEvents  = useEventStore((s) => s.getOtherEvents);
  const getUpcoming     = useEventStore((s) => s.getUpcoming);

  // ✅ Chargement au montage
  useEffect(() => {
    if (user?.id) loadEvents(user.id);
  }, [user?.id]);

  // ✅ Données réelles
  const allBirthdays   = getBirthdays();
  const allOtherEvents = getOtherEvents();
  const upcomingAll    = getUpcoming(50);

  // ✅ Filtrage selon le chip actif
  const birthdaysToShow = activeFilter === 'upcoming'
    ? upcomingAll.filter((e) => e.type === 'birthday')
    : allBirthdays;

  const othersToShow = activeFilter === 'upcoming'
    ? upcomingAll.filter((e) => e.type === 'other')
    : allOtherEvents;

  const showBirthdays = activeFilter === 'all' || activeFilter === 'birthday' || activeFilter === 'upcoming';
  const showOthers    = activeFilter === 'all' || activeFilter === 'other'    || activeFilter === 'upcoming';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR FIXE ── */}
      <View style={styles.topBar}>
        <View style={styles.topBarRow}>
          <Text style={styles.pageTitle}>Événements</Text>
          <TouchableOpacity style={styles.filterIconBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.chip, activeFilter === f.key && styles.chipActive]}
              onPress={() => setActiveFilter(f.key)}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, activeFilter === f.key && styles.chipTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* ── CHARGEMENT ── */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* ── ANNIVERSAIRES ── */}
          {showBirthdays && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>🎂 Anniversaires</Text>
                <View style={styles.sectionLine} />
                <Text style={styles.sectionCount}>({birthdaysToShow.length})</Text>
              </View>
              {birthdaysToShow.length > 0
                ? birthdaysToShow.map((e) => <BirthdayCard key={e.id} event={e} />)
                : <EmptyState />}
            </>
          )}

          {/* ── AUTRES ÉVÉNEMENTS ── */}
          {showOthers && (
            <>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📅 Autres événements</Text>
                <View style={styles.sectionLine} />
                <Text style={styles.sectionCount}>({othersToShow.length})</Text>
              </View>
              {othersToShow.length > 0
                ? othersToShow.map((e) => <OtherEventCard key={e.id} event={e} />)
                : <EmptyState />}
            </>
          )}

          {/* État vide global */}
          {!showBirthdays && !showOthers && <EmptyState />}

          <View style={{ height: 100 }} />
        </ScrollView>
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setFabOpen(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <FabSheet visible={fabOpen} onClose={() => setFabOpen(false)} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07071A',
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: '#07071A',
    zIndex: 2,
    gap: 12,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  filterIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsRow: {
    gap: 8,
    paddingRight: 20,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#14133A',
    borderWidth: 1,
    borderColor: '#FFFFFF12',
  },
  chipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  chipText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.5,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#FFFFFF10',
  },
  sectionCount: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },

  // Anniversaire
  birthdayCard: {
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    padding: 14,
    gap: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  birthdayAvatar: {
    width: 44,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  birthdayAvatarText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardInfo: {
    flex: 1,
    gap: 3,
  },
  cardName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardSub: {
    fontSize: 12,
    color: '#6B7280',
  },
  badgeAnnuel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EF444415',
    borderWidth: 1,
    borderColor: '#EF444430',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeAnnuelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#F97316',
  },

  // Compte à rebours
  countdownRow: {
    flexDirection: 'row',
    gap: 8,
  },
  countdownBlock: {
    flex: 1,
    backgroundColor: '#07071A',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: '#FFFFFF0A',
  },
  countdownValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  countdownLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.8,
  },

  // Autre événement
  otherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#14133A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FFFFFF0E',
    padding: 14,
  },
  otherDateBox: {
    width: 48,
    height: 54,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  otherDay: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  otherMonth: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFFCC',
    letterSpacing: 1,
  },
  typeBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },

  // État vide
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 10,
  },
  emptyEmoji: {
    fontSize: 36,
  },
  emptyText: {
    fontSize: 14,
    color: '#4B5563',
    textAlign: 'center',
    lineHeight: 22,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 82,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },

  // BottomSheet
  sheetOverlay: {
    flex: 1,
    backgroundColor: '#000000BB',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: '#0F0E2A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 12,
    borderTopWidth: 1,
    borderColor: '#FFFFFF10',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#FFFFFF30',
    alignSelf: 'center',
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  sheetOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    padding: 14,
  },
  sheetIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetEmoji: {
    fontSize: 20,
  },
  sheetOptionTexts: {
    flex: 1,
    gap: 3,
  },
  sheetOptionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sheetOptionSub: {
    fontSize: 12,
    color: '#6B7280',
  },
  sheetCancel: {
    alignItems: 'center',
    paddingVertical: 14,
    backgroundColor: '#14133A',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FFFFFF10',
    marginTop: 4,
  },
  sheetCancelText: {
    color: '#9CA3AF',
    fontSize: 15,
    fontWeight: '600',
  },
});