import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Task, TaskFrequency, TaskStatus } from "../../src/db/repositories/taskRepository";
import { useAuthStore, useTaskStore } from "../../src/stores";

// ─── Filtres ──────────────────────────────────────────────
const FILTERS = [
  { key: "all",      label: "Toutes" },
  { key: "daily",    label: "📅 Jour" },
  { key: "weekly",   label: "📆 Semaine" },
  { key: "monthly",  label: "🗓 Mois" },
  { key: "yearly",   label: "📅 Année" },
  { key: "pending",  label: "⏳ En cours" },
  { key: "done",     label: "✅ Terminées" },
  { key: "failed",   label: "⚠ En retard" },
];

// ─── Label fréquence ──────────────────────────────────────
const FREQ_LABELS: Record<TaskFrequency, string> = {
  daily:   "📅 Quotidien",
  weekly:  "📆 Hebdomadaire",
  monthly: "🗓 Mensuel",
  yearly:  "📅 Annuel",
};

// ─── Config statuts ───────────────────────────────────────
const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    textColor: string;
    bg: string;
    border: string;
    checkBg: string;
    checkBorder: string;
  }
> = {
  done: {
    label: "Terminée",
    textColor: "#10B981",
    bg: "#10B98118",
    border: "#10B98135",
    checkBg: "#10B981",
    checkBorder: "#10B981",
  },
  pending: {
    label: "En attente",
    textColor: "#F59E0B",
    bg: "#F59E0B18",
    border: "#F59E0B35",
    checkBg: "transparent",
    checkBorder: "#FFFFFF40",
  },
  failed: {
    label: "⚠ En retard",
    textColor: "#EF4444",
    bg: "#EF444418",
    border: "#EF444435",
    checkBg: "transparent",
    checkBorder: "#EF4444",
  },
  deferred: {
    label: "Reportée",
    textColor: "#3B82F6",
    bg: "#3B82F618",
    border: "#3B82F635",
    checkBg: "transparent",
    checkBorder: "#3B82F6",
  },
};

// ─── Carte de tâche ───────────────────────────────────────
function TaskCard({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);
  const changeTaskStatus = useTaskStore((s) => s.changeTaskStatus);
  const removeTask       = useTaskStore((s) => s.removeTask);

  const cfg   = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.pending;
  const isDone = task.status === "done";

  // Méta affichée sous la tâche
  const metaText = task.scheduled_at
    ? new Date(task.scheduled_at).toLocaleDateString("fr-FR", {
        day: "numeric", month: "short",
      })
    : null;

  return (
    <View style={[styles.taskCard, { borderColor: cfg.border }]}>
      {/* Ligne principale */}
      <TouchableOpacity
        style={styles.taskMain}
        onPress={() => setExpanded((e) => !e)}
        activeOpacity={0.8}
      >
        {/* Checkbox */}
        <View style={[styles.checkbox, { backgroundColor: cfg.checkBg, borderColor: cfg.checkBorder }]}>
          {isDone && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
          {task.status === "failed"   && <View style={styles.checkboxInnerRed} />}
          {task.status === "deferred" && <View style={styles.checkboxInnerBlue} />}
        </View>

        {/* Contenu */}
        <View style={styles.taskContent}>
          <Text style={[styles.taskTitle, isDone && styles.taskTitleDone]}>
            {task.title}
          </Text>

          <View style={styles.taskMetaRow}>
            {/* Badge statut */}
            <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.statusBadgeText, { color: cfg.textColor }]}>
                {cfg.label}
              </Text>
            </View>

            {/* Pill fréquence */}
            <View style={styles.freqPill}>
              <Text style={styles.freqPillText}>
                {FREQ_LABELS[task.frequency]}
              </Text>
            </View>

            {/* Date prévue */}
            {metaText && task.status === "failed" && (
              <Text style={styles.metaLate}>{metaText}</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {/* Actions rapides */}
      {expanded && !isDone && (
        <>
          <View style={styles.actionsDivider} />
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionDone]}
              onPress={() => {
                changeTaskStatus(task.id, "done");
                setExpanded(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.actionDoneText}>✓ Terminer</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionDefer]}
              onPress={() => {
                changeTaskStatus(task.id, "deferred");
                setExpanded(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.actionDeferText}>↺ Reporter</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionDelete]}
              onPress={() => {
                removeTask(task.id);
                setExpanded(false);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.actionDeleteText}>✕ Suppr.</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

// ─── En-tête de section ───────────────────────────────────
function SectionHeader({
  emoji, title, count, sub,
}: {
  emoji: string;
  title: string;
  count: number;
  sub?: string;
}) {
  return (
    <View style={styles.sectionBlock}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>
          {emoji} {title}
          <Text style={styles.sectionCount}> ({count})</Text>
        </Text>
        <View style={styles.sectionLine} />
      </View>
      {sub && <Text style={styles.sectionSub}>{sub}</Text>}
    </View>
  );
}

// ─── État vide ────────────────────────────────────────────
function EmptyState() {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📋</Text>
      <Text style={styles.emptyText}>Aucune tâche{"\n"}dans cette catégorie</Text>
    </View>
  );
}

// ─── FAB BottomSheet ──────────────────────────────────────
function FabSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const options: { emoji: string; label: string; sub: string; freq: TaskFrequency }[] = [
    { emoji: "📅", label: "Tâche du jour",     sub: "Se répète chaque jour",    freq: "daily" },
    { emoji: "📆", label: "Tâche de la semaine", sub: "Se répète chaque semaine", freq: "weekly" },
    { emoji: "🗓", label: "Tâche du mois",     sub: "Se répète chaque mois",    freq: "monthly" },
    { emoji: "📅", label: "Tâche de l'année",  sub: "Se répète chaque année",   freq: "yearly" },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.sheetOverlay} onPress={onClose}>
        <Pressable style={styles.sheetContainer}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Nouvelle tâche</Text>

          {options.map((opt) => (
            <TouchableOpacity
              key={opt.freq}
              style={styles.sheetOption}
              onPress={() => {
                onClose();
                router.push("/(main)/add-task");
              }}
              activeOpacity={0.8}
            >
              <View style={styles.sheetIconBox}>
                <Text style={styles.sheetEmoji}>{opt.emoji}</Text>
              </View>
              <View style={styles.sheetOptionTexts}>
                <Text style={styles.sheetOptionLabel}>{opt.label}</Text>
                <Text style={styles.sheetOptionSub}>{opt.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#6B7280" />
            </TouchableOpacity>
          ))}

          <TouchableOpacity style={styles.sheetCancel} onPress={onClose} activeOpacity={0.7}>
            <Text style={styles.sheetCancelText}>Annuler</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Helpers date ─────────────────────────────────────────
function getWeekRange() {
  const now   = new Date();
  const day   = now.getDay();
  const diff  = day === 0 ? -6 : 1 - day;
  const mon   = new Date(now); mon.setDate(now.getDate() + diff);
  const sun   = new Date(mon); sun.setDate(mon.getDate() + 6);
  const fmt   = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  return `Semaine du ${fmt(mon)} au ${fmt(sun)}`;
}

function getCurrentMonth() {
  return new Date().toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
}

function getCurrentYear() {
  return new Date().getFullYear().toString();
}

// ─── Écran principal ──────────────────────────────────────
export default function Tasks() {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState("all");
  const [fabOpen, setFabOpen]           = useState(false);

  // ✅ Stores
  const user           = useAuthStore((s) => s.user);
  const loadTasks      = useTaskStore((s) => s.loadTasks);
  const isLoading      = useTaskStore((s) => s.isLoading);
  const getByFrequency = useTaskStore((s) => s.getByFrequency);
  const getByStatus    = useTaskStore((s) => s.getByStatus);

  // ✅ Chargement au montage
  useEffect(() => {
    if (user?.id) loadTasks(user.id);
  }, [user?.id]);

  // ✅ Données réelles depuis les stores
  const allDaily   = getByFrequency("daily");
  const allWeekly  = getByFrequency("weekly");
  const allMonthly = getByFrequency("monthly");
  const allYearly  = getByFrequency("yearly");

  // ✅ Filtrage selon le chip actif
  const statusFilters = ["pending", "done", "failed", "deferred"];
  const isStatusFilter = statusFilters.includes(activeFilter);

  const filterByStatus = (tasks: Task[]) =>
    isStatusFilter ? tasks.filter((t) => t.status === activeFilter) : tasks;

  const dayTasks   = filterByStatus(allDaily);
  const weekTasks  = filterByStatus(allWeekly);
  const monthTasks = filterByStatus(allMonthly);
  const yearTasks  = filterByStatus(allYearly);

  // ✅ Visibilité des sections
  const showDay   = activeFilter === "all" || activeFilter === "daily"   || isStatusFilter;
  const showWeek  = activeFilter === "all" || activeFilter === "weekly"  || isStatusFilter;
  const showMonth = activeFilter === "all" || activeFilter === "monthly" || isStatusFilter;
  const showYear  = activeFilter === "all" || activeFilter === "yearly"  || isStatusFilter;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR FIXE ── */}
      <View style={styles.topBar}>
        <View style={styles.topBarRow}>
          <Text style={styles.pageTitle}>Mes Tâches</Text>
          <TouchableOpacity style={styles.filterIconBtn} activeOpacity={0.7}>
            <Ionicons name="options-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Chips */}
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

        <View style={styles.hintRow}>
          <Text style={styles.hintText}>💡 Appuyez sur une tâche pour les actions</Text>
        </View>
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
          {/* TÂCHES DU JOUR */}
          {showDay && (
            <>
              <SectionHeader emoji="📅" title="Tâches du jour" count={dayTasks.length} />
              {dayTasks.length > 0
                ? dayTasks.map((t) => <TaskCard key={t.id} task={t} />)
                : <EmptyState />}
            </>
          )}

          {/* TÂCHES DE LA SEMAINE */}
          {showWeek && (
            <>
              <SectionHeader
                emoji="📆"
                title="Tâches de la semaine"
                count={weekTasks.length}
                sub={getWeekRange()}
              />
              {weekTasks.length > 0
                ? weekTasks.map((t) => <TaskCard key={t.id} task={t} />)
                : <EmptyState />}
            </>
          )}

          {/* TÂCHES DU MOIS */}
          {showMonth && (
            <>
              <SectionHeader
                emoji="🗓"
                title="Tâches du mois"
                count={monthTasks.length}
                sub={getCurrentMonth()}
              />
              {monthTasks.length > 0
                ? monthTasks.map((t) => <TaskCard key={t.id} task={t} />)
                : <EmptyState />}
            </>
          )}

          {/* TÂCHES DE L'ANNÉE */}
          {showYear && (
            <>
              <SectionHeader
                emoji="📅"
                title="Tâches de l'année"
                count={yearTasks.length}
                sub={getCurrentYear()}
              />
              {yearTasks.length > 0
                ? yearTasks.map((t) => <TaskCard key={t.id} task={t} />)
                : <EmptyState />}
            </>
          )}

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
    backgroundColor: "#07071A",
  },

  // TopBar
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 8,
    backgroundColor: "#07071A",
    zIndex: 2,
    gap: 10,
  },
  topBarRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
  },
  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  filterIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#14133A",
    borderWidth: 1,
    borderColor: "#FFFFFF12",
    alignItems: "center",
    justifyContent: "center",
  },
  chipsRow: {
    gap: 8,
    paddingRight: 20,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#14133A",
    borderWidth: 1,
    borderColor: "#FFFFFF12",
  },
  chipActive: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  chipText: {
    fontSize: 13,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  chipTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  hintRow: {
    paddingBottom: 4,
  },
  hintText: {
    fontSize: 12,
    color: "#6B7280",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 8,
  },

  // Section header
  sectionBlock: {
    gap: 4,
    marginTop: 10,
    marginBottom: 2,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#9CA3AF",
    letterSpacing: 0.5,
    flexShrink: 0,
  },
  sectionCount: {
    color: "#6B7280",
    fontWeight: "600",
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#FFFFFF10",
  },
  sectionSub: {
    fontSize: 11,
    color: "#4B5563",
    fontStyle: "italic",
    marginLeft: 2,
  },

  // Carte tâche
  taskCard: {
    backgroundColor: "#14133A",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  taskMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  checkboxInnerRed: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#EF4444",
  },
  checkboxInnerBlue: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#3B82F6",
  },
  taskContent: {
    flex: 1,
    gap: 8,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: "#6B7280",
  },
  taskMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  statusBadge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  freqPill: {
    backgroundColor: "#FFFFFF0A",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
  },
  freqPillText: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "500",
  },
  metaLate: {
    fontSize: 11,
    color: "#EF4444",
    fontWeight: "600",
  },

  // Actions rapides
  actionsDivider: {
    height: 1,
    backgroundColor: "#FFFFFF10",
    marginHorizontal: 14,
  },
  actionsRow: {
    flexDirection: "row",
    padding: 10,
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionDone: {
    backgroundColor: "#10B98120",
    borderWidth: 1,
    borderColor: "#10B98135",
  },
  actionDoneText: {
    color: "#10B981",
    fontSize: 12,
    fontWeight: "700",
  },
  actionDefer: {
    backgroundColor: "#3B82F620",
    borderWidth: 1,
    borderColor: "#3B82F635",
  },
  actionDeferText: {
    color: "#3B82F6",
    fontSize: 12,
    fontWeight: "700",
  },
  actionDelete: {
    backgroundColor: "#EF444420",
    borderWidth: 1,
    borderColor: "#EF444435",
  },
  actionDeleteText: {
    color: "#EF4444",
    fontSize: 12,
    fontWeight: "700",
  },

  // État vide
  emptyState: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 20,
  },

  // FAB
  fab: {
    position: "absolute",
    bottom: 82,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4F46E5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },

  // BottomSheet
  sheetOverlay: {
    flex: 1,
    backgroundColor: "#000000BB",
    justifyContent: "flex-end",
  },
  sheetContainer: {
    backgroundColor: "#0F0E2A",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 36,
    gap: 10,
    borderTopWidth: 1,
    borderColor: "#FFFFFF10",
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#FFFFFF30",
    alignSelf: "center",
    marginBottom: 8,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  sheetOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    padding: 14,
  },
  sheetIconBox: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: "#4F46E520",
    alignItems: "center",
    justifyContent: "center",
  },
  sheetEmoji: {
    fontSize: 18,
  },
  sheetOptionTexts: {
    flex: 1,
    gap: 3,
  },
  sheetOptionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  sheetOptionSub: {
    fontSize: 12,
    color: "#6B7280",
  },
  sheetCancel: {
    alignItems: "center",
    paddingVertical: 14,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    marginTop: 4,
  },
  sheetCancelText: {
    color: "#9CA3AF",
    fontSize: 15,
    fontWeight: "600",
  },
});