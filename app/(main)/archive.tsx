import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Données fictives ─────────────────────────────────────
const ARCHIVE_DATA = [
  // Mars 2026
  {
    id: 1,
    type: "task",
    month: 3,
    year: 2026,
    title: "Audit interne SI",
    date: "18 mar. 2026",
    status: "done",
    freq: "🗓 Mensuel",
  },
  {
    id: 2,
    type: "task",
    month: 3,
    year: 2026,
    title: "Mise à jour serveurs",
    date: "5 mar. 2026",
    status: "failed",
    freq: "📅 Quotidien",
  },
  {
    id: 3,
    type: "event",
    month: 3,
    year: 2026,
    title: "Conférence DevFest",
    date: "12 mar. 2026",
    status: "done",
    eventType: "📅",
  },

  // Février 2026
  {
    id: 4,
    type: "task",
    month: 2,
    year: 2026,
    title: "Rapport trimestriel Q4",
    date: "28 fév. 2026",
    status: "done",
    freq: "🗓 Mensuel",
  },
  {
    id: 5,
    type: "task",
    month: 2,
    year: 2026,
    title: "Réunion stratégique annuelle",
    date: "14 fév. 2026",
    status: "done",
    freq: "📅 Annuel",
  },
  {
    id: 6,
    type: "task",
    month: 2,
    year: 2026,
    title: "Formation équipe commerciale",
    date: "7 fév. 2026",
    status: "failed",
    freq: "📅 Quotidien",
  },
  {
    id: 7,
    type: "event",
    month: 2,
    year: 2026,
    title: "Anniversaire Papa",
    date: "3 fév. 2026",
    status: "done",
    eventType: "🎂",
  },

  // Janvier 2026
  {
    id: 8,
    type: "task",
    month: 1,
    year: 2026,
    title: "Objectifs Q1 2026",
    date: "31 jan. 2026",
    status: "done",
    freq: "📅 Annuel",
  },
  {
    id: 9,
    type: "task",
    month: 1,
    year: 2026,
    title: "Bilan commercial 2025",
    date: "15 jan. 2026",
    status: "expired",
    freq: "📅 Annuel",
  },
  {
    id: 10,
    type: "event",
    month: 1,
    year: 2026,
    title: "Départ voyage Tokyo",
    date: "8 jan. 2026",
    status: "done",
    eventType: "✈",
  },

  // Décembre 2025
  {
    id: 11,
    type: "task",
    month: 12,
    year: 2025,
    title: "Clôture budget annuel",
    date: "31 déc. 2025",
    status: "done",
    freq: "📅 Annuel",
  },
  {
    id: 12,
    type: "event",
    month: 12,
    year: 2025,
    title: "Soirée équipe fin d'année",
    date: "20 déc. 2025",
    status: "done",
    eventType: "📅",
  },
];

const MONTH_NAMES = [
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Jun",
  "Jul",
  "Aoû",
  "Sep",
  "Oct",
  "Nov",
  "Déc",
];
const MONTH_FULL = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

// Stats par mois
const STATS: Record<string, { done: number; failed: number; rate: number }> = {
  "3-2026": { done: 47, failed: 3, rate: 94 },
  "2-2026": { done: 38, failed: 5, rate: 88 },
  "1-2026": { done: 29, failed: 4, rate: 88 },
  "12-2025": { done: 41, failed: 2, rate: 95 },
};

// ─── Carte tâche archivée ─────────────────────────────────
function ArchivedTaskCard({ item }: { item: (typeof ARCHIVE_DATA)[0] }) {
  const isDone = item.status === "done";
  const isFailed = item.status === "failed";
  const isExpired = item.status === "expired";

  const iconName = isDone
    ? "checkmark-circle"
    : isFailed
      ? "close-circle"
      : "return-down-back";
  const iconColor = isDone ? "#10B981" : isFailed ? "#EF4444" : "#3B82F6";
  const badgeBg = isDone ? "#10B98118" : isFailed ? "#EF444418" : "#3B82F618";
  const badgeBorder = isDone
    ? "#10B98135"
    : isFailed
      ? "#EF444435"
      : "#3B82F635";
  const badgeIcon = isDone ? "✓" : isFailed ? "✗" : "↩";
  const badgeColor = isDone ? "#10B981" : isFailed ? "#EF4444" : "#3B82F6";
  const statusLabel = isDone ? "Complété" : isFailed ? "Échoué" : "Expiré";

  return (
    <TouchableOpacity style={styles.archivedCard} activeOpacity={0.75}>
      {/* Icône statut */}
      <Ionicons name={iconName as any} size={24} color={iconColor} />

      {/* Contenu */}
      <View style={styles.archivedContent}>
        <Text style={styles.archivedTitle}>{item.title}</Text>
        <View style={styles.archivedMetaRow}>
          <Text style={styles.archivedDate}>
            {item.date} · {statusLabel}
          </Text>
          <View style={styles.freqPill}>
            <Text style={styles.freqPillText}>{item.freq}</Text>
          </View>
        </View>
      </View>

      {/* Badge */}
      <View
        style={[
          styles.archivedBadge,
          { backgroundColor: badgeBg, borderColor: badgeBorder },
        ]}
      >
        <Text style={[styles.archivedBadgeText, { color: badgeColor }]}>
          {badgeIcon}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Carte événement archivé ──────────────────────────────
function ArchivedEventCard({ item }: { item: (typeof ARCHIVE_DATA)[0] }) {
  return (
    <TouchableOpacity style={styles.archivedCard} activeOpacity={0.75}>
      {/* Bloc date */}
      <View style={styles.eventDateBox}>
        <Text style={styles.eventDay}>{item.date.split(" ")[0]}</Text>
        <Text style={styles.eventMonth}>
          {item.date.split(" ")[1]?.toUpperCase().replace(".", "")}
        </Text>
      </View>

      {/* Contenu */}
      <View style={styles.archivedContent}>
        <Text style={styles.archivedTitle}>{item.title}</Text>
        <Text style={styles.archivedDate}>
          {item.date} ·{" "}
          {item.eventType === "🎂"
            ? "Anniversaire"
            : item.eventType === "✈"
              ? "Voyage"
              : "Événement"}
        </Text>
      </View>

      {/* Badge type */}
      <View style={styles.eventTypeBadge}>
        <Text style={styles.eventTypeEmoji}>{item.eventType}</Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Écran principal ──────────────────────────────────────
export default function Archive() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState("");
  const [activeYear, setActiveYear] = useState(2026);
  const [activeMonth, setActiveMonth] = useState(3);

  const years = [2026, 2025];

  // Mois qui ont des données pour l'année active
  const monthsWithData = useMemo(() => {
    const set = new Set<number>();
    ARCHIVE_DATA.filter((i) => i.year === activeYear).forEach((i) =>
      set.add(i.month),
    );
    return set;
  }, [activeYear]);

  // Données filtrées
  const filtered = useMemo(() => {
    let data = ARCHIVE_DATA.filter((i) => i.year === activeYear);

    // Filtre mois
    data = data.filter((i) => i.month === activeMonth);

    // Filtre recherche
    if (search.trim()) {
      data = data.filter((i) =>
        i.title.toLowerCase().includes(search.toLowerCase()),
      );
    }
    return data;
  }, [activeYear, activeMonth, search]);

  // Grouper par mois
  const grouped = useMemo(() => {
    const map: Record<string, typeof ARCHIVE_DATA> = {};
    filtered.forEach((item) => {
      const key = `${item.month}-${item.year}`;
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    return map;
  }, [filtered]);

  const statsKey = `${activeMonth}-${activeYear}`;
  const stats = STATS[statsKey] ?? { done: 0, failed: 0, rate: 0 };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* ── TOPBAR FIXE ── */}
      <View style={styles.topBar}>
        {/* Titre */}
        <View style={styles.topBarRow}>
          <Text style={styles.pageTitle}>Archive</Text>
          <TouchableOpacity style={styles.sortBtn} activeOpacity={0.7}>
            <Ionicons name="swap-vertical-outline" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Barre de recherche */}
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher dans l'archive..."
            placeholderTextColor="#4B5563"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={18} color="#6B7280" />
            </TouchableOpacity>
          )}
        </View>

        {/* Chips années + mois sur une ligne */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {/* Années */}
          {years.map((y) => (
            <TouchableOpacity
              key={y}
              style={[styles.chip, activeYear === y && styles.chipActive]}
              onPress={() => setActiveYear(y)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.chipText,
                  activeYear === y && styles.chipTextActive,
                ]}
              >
                {y}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Séparateur visuel */}
          <View style={styles.chipSeparator} />

          {/* Mois */}
          {MONTH_NAMES.map((m, i) => {
            const monthNum = i + 1;
            const hasData = monthsWithData.has(monthNum);
            const isActive =
              activeMonth === monthNum && activeYear === activeYear;
            return (
              <TouchableOpacity
                key={m}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setActiveMonth(monthNum)}
                activeOpacity={0.75}
              >
                <Text
                  style={[styles.chipText, isActive && styles.chipTextActive]}
                >
                  {m}
                  {hasData ? " ✓" : ""}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── CONTENU SCROLLABLE ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Carte statistiques */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>
            Statistiques — {MONTH_FULL[activeMonth - 1]} {activeYear}
          </Text>
          <View style={styles.statsRow}>
            <View
              style={[
                styles.statBlock,
                { backgroundColor: "#10B98115", borderColor: "#10B98130" },
              ]}
            >
              <Text style={[styles.statValue, { color: "#10B981" }]}>
                {stats.done}
              </Text>
              <Text style={styles.statLabel}>Terminées</Text>
            </View>
            <View
              style={[
                styles.statBlock,
                { backgroundColor: "#EF444415", borderColor: "#EF444430" },
              ]}
            >
              <Text style={[styles.statValue, { color: "#EF4444" }]}>
                {stats.failed}
              </Text>
              <Text style={styles.statLabel}>Échouées</Text>
            </View>
            <View
              style={[
                styles.statBlock,
                { backgroundColor: "#6366F115", borderColor: "#6366F130" },
              ]}
            >
              <Text style={[styles.statValue, { color: "#6366F1" }]}>
                {stats.rate}%
              </Text>
              <Text style={styles.statLabel}>Taux</Text>
            </View>
          </View>
        </View>

        {/* Liste archivée */}
        {Object.keys(grouped).length > 0 ? (
          Object.entries(grouped).map(([key, items]) => {
            const [month, year] = key.split("-");
            const monthLabel = MONTH_FULL[parseInt(month) - 1];
            const tasks = items.filter((i) => i.type === "task");
            const events = items.filter((i) => i.type === "event");

            return (
              <View key={key}>
                {/* En-tête mois */}
                <View style={styles.monthHeader}>
                  <Text style={styles.monthTitle}>
                    {monthLabel} {year}
                  </Text>
                  <View style={styles.monthLine} />
                </View>

                {/* Tâches archivées */}
                {tasks.length > 0 && (
                  <View style={styles.subSection}>
                    <Text style={styles.subSectionLabel}>✅ Tâches</Text>
                    {tasks.map((item) => (
                      <ArchivedTaskCard key={item.id} item={item} />
                    ))}
                  </View>
                )}

                {/* Événements archivés */}
                {events.length > 0 && (
                  <View style={styles.subSection}>
                    <Text style={styles.subSectionLabel}>📅 Événements</Text>
                    {events.map((item) => (
                      <ArchivedEventCard key={item.id} item={item} />
                    ))}
                  </View>
                )}
              </View>
            );
          })
        ) : (
          /* État vide */
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📭</Text>
            <Text style={styles.emptyTitle}>Aucune entrée archivée</Text>
            <Text style={styles.emptySub}>
              {search.trim()
                ? "Aucun résultat pour votre recherche."
                : "Essayez un autre mois ou une autre année."}
            </Text>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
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
    paddingBottom: 12,
    backgroundColor: "#07071A",
    zIndex: 2,
    gap: 12,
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
  sortBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#14133A",
    borderWidth: 1,
    borderColor: "#FFFFFF12",
    alignItems: "center",
    justifyContent: "center",
  },

  // Recherche
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF12",
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
  },

  // Chips
  chipsRow: {
    gap: 8,
    paddingRight: 20,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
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
  chipSeparator: {
    width: 1,
    height: 20,
    backgroundColor: "#FFFFFF20",
    marginHorizontal: 4,
  },

  // Scroll
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    gap: 12,
  },

  // Carte stats
  statsCard: {
    backgroundColor: "#14133A",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    padding: 16,
    gap: 12,
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statBlock: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: "center",
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
  },
  statLabel: {
    fontSize: 10,
    color: "#9CA3AF",
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  // En-tête mois
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 8,
    marginBottom: 8,
  },
  monthTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    flexShrink: 0,
  },
  monthLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#FFFFFF10",
  },

  // Sous-section
  subSection: {
    gap: 8,
    marginBottom: 10,
  },
  subSectionLabel: {
    fontSize: 11,
    color: "#6B7280",
    fontWeight: "600",
    letterSpacing: 0.5,
    marginLeft: 2,
    marginBottom: 2,
  },

  // Carte archivée commune
  archivedCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#14133A",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#FFFFFF0E",
    padding: 14,
  },
  archivedContent: {
    flex: 1,
    gap: 5,
  },
  archivedTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    textDecorationLine: "line-through",
  },
  archivedMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  archivedDate: {
    fontSize: 11,
    color: "#4B5563",
  },
  archivedBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  archivedBadgeText: {
    fontSize: 13,
    fontWeight: "700",
  },
  freqPill: {
    backgroundColor: "#FFFFFF08",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: "#FFFFFF10",
  },
  freqPillText: {
    fontSize: 10,
    color: "#6B7280",
  },

  // Événement archivé
  eventDateBox: {
    width: 42,
    height: 48,
    borderRadius: 10,
    backgroundColor: "#FFFFFF10",
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
  },
  eventDay: {
    fontSize: 16,
    fontWeight: "800",
    color: "#6B7280",
  },
  eventMonth: {
    fontSize: 8,
    fontWeight: "700",
    color: "#4B5563",
    letterSpacing: 0.5,
  },
  eventTypeBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#FFFFFF08",
    borderWidth: 1,
    borderColor: "#FFFFFF10",
    alignItems: "center",
    justifyContent: "center",
  },
  eventTypeEmoji: {
    fontSize: 15,
  },

  // État vide
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyEmoji: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#6B7280",
  },
  emptySub: {
    fontSize: 13,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 20,
  },
});
