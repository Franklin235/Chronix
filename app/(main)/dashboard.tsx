import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuthStore, useEventStore, useTaskStore } from "../../src/stores";

// ─── Icône statut tâche ───────────────────────────────────
function TaskStatusIcon({ status }: { status: string }) {
  const configs: Record<
    string,
    {
      bg: string;
      border: string;
      icon: string;
      color: string;
    }
  > = {
    done: {
      bg: "#10B98120",
      border: "#10B98140",
      icon: "checkmark",
      color: "#10B981",
    },
    pending: {
      bg: "#F59E0B20",
      border: "#F59E0B40",
      icon: "time-outline",
      color: "#F59E0B",
    },
    late: {
      bg: "#EF444420",
      border: "#EF444440",
      icon: "alert-circle-outline",
      color: "#EF4444",
    },
    deferred: {
      bg: "#3B82F620",
      border: "#3B82F640",
      icon: "return-down-forward-outline",
      color: "#3B82F6",
    },
  };
  const c = configs[status] ?? configs.pending;
  return (
    <View
      style={[
        styles.statusIcon,
        { backgroundColor: c.bg, borderColor: c.border },
      ]}
    >
      <Ionicons name={c.icon as any} size={15} color={c.color} />
    </View>
  );
}

// ─── FAB BottomSheet ──────────────────────────────────────
function FabBottomSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.sheetOverlay} onPress={onClose}>
        <Pressable style={styles.sheetContainer}>
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Créer</Text>

          <TouchableOpacity
            style={styles.sheetOption}
            onPress={() => {
              onClose();
              router.push("/(main)/add-task");
            }}
            activeOpacity={0.8}
          >
            <View
              style={[styles.sheetOptionIcon, { backgroundColor: "#4F46E520" }]}
            >
              <Text style={styles.sheetOptionEmoji}>➕</Text>
            </View>
            <View style={styles.sheetOptionTexts}>
              <Text style={styles.sheetOptionLabel}>Nouvelle tâche</Text>
              <Text style={styles.sheetOptionSub}>
                Journalière, mensuelle ou annuelle
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sheetOption}
            onPress={() => {
              onClose();
              router.push("/(main)/add-event");
            }}
            activeOpacity={0.8}
          >
            <View
              style={[styles.sheetOptionIcon, { backgroundColor: "#F59E0B20" }]}
            >
              <Text style={styles.sheetOptionEmoji}>📅</Text>
            </View>
            <View style={styles.sheetOptionTexts}>
              <Text style={styles.sheetOptionLabel}>Nouvel événement</Text>
              <Text style={styles.sheetOptionSub}>
                Anniversaire ou autre événement
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sheetCancel}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <Text style={styles.sheetCancelText}>Annuler</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

// ─── Dashboard ────────────────────────────────────────────
export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  // ✅ Récupération des données depuis les stores
  const user = useAuthStore((state) => state.user);
  const loadTasks = useTaskStore((state) => state.loadTasks);
  const stats = useTaskStore((state) => state.stats);
  const getTodayTasks = useTaskStore((state) => state.getTodayTasks);
  const loadEvents = useEventStore((state) => state.loadEvents);
  const getUpcoming = useEventStore((state) => state.getUpcoming);

  // ✅ Chargement au montage de l'écran
  useEffect(() => {
    if (user?.id) {
      loadTasks(user.id);
      loadEvents(user.id);
    }
  }, [user?.id]);

  // ✅ Vraies données (plus rien de hardcodé)
  const todayTasks = getTodayTasks().slice(0, 3);
  const upcomingEvents = getUpcoming(2);

  // Date du jour formatée
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Progression du jour
  const totalToday = getTodayTasks().length;
  const doneToday = getTodayTasks().filter((t) => t.status === "done").length;
  const progress =
    totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;

  // Pull-to-refresh
  const handleRefresh = () => {
    setRefreshing(true);
    if (user?.id) {
      loadTasks(user.id);
      loadEvents(user.id);
    }
    setTimeout(() => setRefreshing(false), 1000);
  };

  // ✅ Stats pour les 3 cartes
  const STATS_CARDS = [
    { value: stats.done, label: "Terminées", color: "#10B981" },
    { value: stats.pending, label: "En cours", color: "#F59E0B" },
    { value: stats.failed, label: "En retard", color: "#EF4444" },
  ];

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR FIXE ── */}
      <View style={styles.topBar}>
        <View style={styles.hamburgerPlaceholder} />
        <View style={styles.headerCenter}>
          <Text style={styles.headerGreeting}>Bonjour 👋</Text>
          {/* ✅ Vrai nom de l'utilisateur */}
          <Text style={styles.headerName}>{user?.name ?? "Utilisateur"}</Text>
        </View>
        <TouchableOpacity
          style={styles.avatar}
          onPress={() => router.push("/(main)/profile")}
          activeOpacity={0.8}
        >
          {/* ✅ Initiale dynamique */}
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase() ?? "U"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── CONTENU SCROLLABLE ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#6366F1"
            colors={["#6366F1"]}
          />
        }
      >
        {/* ✅ Date réelle */}
        <Text style={styles.dateText}>{today}</Text>

        {/* ✅ Vraies stats */}
        <View style={styles.statsRow}>
          {STATS_CARDS.map((s, i) => (
            <TouchableOpacity
              key={i}
              style={styles.statCard}
              onPress={() => router.push("/(main)/tasks")}
              activeOpacity={0.75}
            >
              <Text style={[styles.statValue, { color: s.color }]}>
                {s.value}
              </Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ✅ Progression réelle */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Progression du jour</Text>
            <Text style={styles.progressPct}>{progress}%</Text>
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress}%` }]} />
          </View>
          <Text style={styles.progressSub}>
            {doneToday} tâche{doneToday > 1 ? "s" : ""} sur {totalToday}{" "}
            accomplie{doneToday > 1 ? "s" : ""}
          </Text>
        </View>

        {/* ── TÂCHES DU JOUR ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>TÂCHES DU JOUR</Text>
          <TouchableOpacity
            onPress={() => router.push("/(main)/tasks")}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionLink}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardList}>
          {/* ✅ Vraies tâches du jour */}
          {todayTasks.length > 0 ? (
            todayTasks.map((task) => (
              <TouchableOpacity
                key={task.id}
                style={styles.taskCard}
                onPress={() => router.push("/(main)/tasks")}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.taskDot,
                    {
                      backgroundColor:
                        task.status === "done"
                          ? "#10B981"
                          : task.status === "failed"
                            ? "#EF4444"
                            : task.status === "deferred"
                              ? "#3B82F6"
                              : "#F59E0B",
                    },
                  ]}
                />
                <View style={styles.taskContent}>
                  <Text
                    style={[
                      styles.taskTitle,
                      task.status === "done" && styles.taskTitleDone,
                    ]}
                  >
                    {task.title}
                  </Text>
                  <Text style={styles.taskMeta}>
                    {task.scheduled_at
                      ? new Date(task.scheduled_at).toLocaleTimeString(
                          "fr-FR",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          },
                        )
                      : "—"}
                    {" · "}
                    {task.status === "done"
                      ? "Terminée"
                      : task.status === "failed"
                        ? "En retard"
                        : task.status === "deferred"
                          ? "Reportée"
                          : "En cours"}
                  </Text>
                </View>
                <TaskStatusIcon status={task.status} />
              </TouchableOpacity>
            ))
          ) : (
            // ✅ État vide si aucune tâche aujourd'hui
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>✅</Text>
              <Text style={styles.emptyText}>
                Aucune tâche pour aujourd&rsquo;hui
              </Text>
            </View>
          )}
        </View>

        {/* ── ÉVÉNEMENTS À VENIR ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ÉVÉNEMENTS À VENIR</Text>
          <TouchableOpacity
            onPress={() => router.push("/(main)/events")}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionLink}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardList}>
          {/* ✅ Vrais événements à venir */}
          {upcomingEvents.length > 0 ? (
            upcomingEvents.map((event) => {
              const date = new Date(event.event_date);
              const diffDays = Math.ceil(
                (date.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
              );
              return (
                <TouchableOpacity
                  key={event.id}
                  style={styles.eventCard}
                  onPress={() => router.push("/(main)/events")}
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.eventDateBox,
                      {
                        backgroundColor:
                          event.type === "birthday" ? "#6366F1" : "#10B981",
                      },
                    ]}
                  >
                    <Text style={styles.eventDay}>{date.getDate()}</Text>
                    <Text style={styles.eventMonth}>
                      {date
                        .toLocaleDateString("fr-FR", { month: "short" })
                        .toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.eventContent}>
                    <Text style={styles.eventTitle}>
                      {event.type === "birthday" ? "🎂" : "📅"} {event.title}
                    </Text>
                    <Text style={styles.eventSub}>
                      Dans {diffDays} jour{diffDays > 1 ? "s" : ""}
                      {event.repeat_yearly ? " · Se répète" : ""}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color="#4B5563" />
                </TouchableOpacity>
              );
            })
          ) : (
            // ✅ État vide si aucun événement
            <View style={styles.emptyCard}>
              <Text style={styles.emptyEmoji}>📅</Text>
              <Text style={styles.emptyText}>Aucun événement à venir</Text>
            </View>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setFabOpen(true)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <FabBottomSheet visible={fabOpen} onClose={() => setFabOpen(false)} />
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#07071A",
  },

  // TopBar fixe
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: "#07071A",
    zIndex: 2,
  },
  hamburgerPlaceholder: {
    width: 38,
    height: 38,
  },
  headerCenter: {
    alignItems: "center",
    gap: 1,
  },
  headerGreeting: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  headerName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 16,
  },

  // Date
  dateText: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 4,
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#14133A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    paddingVertical: 16,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 26,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 11,
    color: "#9CA3AF",
    fontWeight: "500",
  },

  // Progression
  progressCard: {
    backgroundColor: "#14133A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    padding: 16,
    gap: 8,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  progressPct: {
    fontSize: 15,
    fontWeight: "700",
    color: "#6366F1",
  },
  progressBg: {
    height: 6,
    backgroundColor: "#FFFFFF15",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#10B981",
    borderRadius: 3,
  },
  progressSub: {
    fontSize: 12,
    color: "#6B7280",
  },

  // Sections
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#6B7280",
    letterSpacing: 1.2,
  },
  sectionLink: {
    fontSize: 13,
    color: "#6366F1",
    fontWeight: "600",
  },

  // Listes
  cardList: {
    gap: 8,
  },

  // Tâches
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF0E",
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  taskDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  taskContent: {
    flex: 1,
    gap: 3,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  taskTitleDone: {
    textDecorationLine: "line-through",
    color: "#6B7280",
  },
  taskMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  statusIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  // Événements
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF0E",
    padding: 14,
  },
  eventDateBox: {
    width: 46,
    height: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  eventDay: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  eventMonth: {
    fontSize: 9,
    fontWeight: "700",
    color: "#FFFFFFCC",
    letterSpacing: 1,
  },
  eventContent: {
    flex: 1,
    gap: 4,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  eventSub: {
    fontSize: 12,
    color: "#6B7280",
  },

  // État vide
  emptyCard: {
    alignItems: "center" as const,
    paddingVertical: 24,
    paddingHorizontal: 16,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF0E",
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 32,
  },
  emptyText: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center" as const,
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
    gap: 12,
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
  sheetOptionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetOptionEmoji: {
    fontSize: 20,
  },
  sheetOptionTexts: {
    flex: 1,
    gap: 3,
  },
  sheetOptionLabel: {
    fontSize: 15,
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
