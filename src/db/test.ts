import db from "./client";
import {
  createEvent,
  deleteEvent,
  getEventsByUser,
} from "./repositories/eventRepository";
import { getSyncQueue, getSyncQueueCount } from "./repositories/syncRepository";
import {
  createTask,
  deleteTask,
  getTasksByUser,
  getTaskStats,
  updateTaskStatus,
} from "./repositories/taskRepository";
import { initDatabase } from "./schema";

export function runDbTests(): void {
  console.log("\n========================================");
  console.log("🧪 DÉBUT DES TESTS SQLITE");
  console.log("========================================\n");

  try {
    // ── TEST 1 : Initialisation ──────────────────────
    console.log("📦 TEST 1 — Initialisation de la base...");
    initDatabase();
    console.log("✅ Base initialisée avec succès\n");

    const USER_ID = "test-user-001";

    // ── TEST 1.5 : Créer un utilisateur de test ──────
    console.log("👤 TEST 1.5 — Création de l'utilisateur de test...");
    const now = new Date().toISOString();
    db.runSync(
      `INSERT INTO users (id, name, email, avatar, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [USER_ID, "Utilisateur Test", "test@example.com", null, now, now],
    );
    console.log("✅ Utilisateur créé\n");

    // ── TEST 2 : Créer des tâches ────────────────────
    console.log("📝 TEST 2 — Création de tâches...");

    const task1 = createTask(USER_ID, {
      title: "Tâche de test quotidienne",
      frequency: "daily",
    });
    console.log("✅ Tâche créée :", task1.id, "-", task1.title);

    const task2 = createTask(USER_ID, {
      title: "Tâche mensuelle",
      frequency: "monthly",
      note: "Ceci est une note",
    });
    console.log("✅ Tâche créée :", task2.id, "-", task2.title);

    const task3 = createTask(USER_ID, {
      title: "Tâche annuelle",
      frequency: "yearly",
    });
    console.log("✅ Tâche créée :", task3.id, "-", task3.title, "\n");

    // ── TEST 3 : Lire les tâches ─────────────────────
    console.log("📖 TEST 3 — Lecture des tâches...");
    const tasks = getTasksByUser(USER_ID);
    console.log(`✅ ${tasks.length} tâche(s) trouvée(s)`);
    tasks.forEach((t) => {
      console.log(`   → [${t.frequency}] ${t.title} — statut: ${t.status}`);
    });
    console.log("");

    // ── TEST 4 : Mettre à jour le statut ─────────────
    console.log("🔄 TEST 4 — Mise à jour du statut...");
    updateTaskStatus(task1.id, "done");
    updateTaskStatus(task2.id, "deferred");
    const updatedTasks = getTasksByUser(USER_ID);
    updatedTasks.forEach((t) => {
      console.log(`   → ${t.title} — nouveau statut: ${t.status}`);
    });
    console.log("✅ Statuts mis à jour\n");

    // ── TEST 5 : Statistiques ────────────────────────
    console.log("📊 TEST 5 — Statistiques...");
    const stats = getTaskStats(USER_ID);
    console.log("✅ Stats :", JSON.stringify(stats, null, 2), "\n");

    // ── TEST 6 : Créer des événements ────────────────
    console.log("🎉 TEST 6 — Création d'événements...");

    const event1 = createEvent(USER_ID, {
      title: "Anniversaire Test",
      type: "birthday",
      event_date: "2026-06-15",
      repeat_yearly: true,
    });
    console.log("✅ Événement créé :", event1.id, "-", event1.title);

    const event2 = createEvent(USER_ID, {
      title: "Conférence annuelle",
      type: "other",
      event_date: "2026-09-20",
      category: "pro",
    });
    console.log("✅ Événement créé :", event2.id, "-", event2.title, "\n");

    // ── TEST 7 : Lire les événements ─────────────────
    console.log("📖 TEST 7 — Lecture des événements...");
    const events = getEventsByUser(USER_ID);
    console.log(`✅ ${events.length} événement(s) trouvé(s)`);
    events.forEach((e) => {
      console.log(`   → [${e.type}] ${e.title} — ${e.event_date}`);
    });
    console.log("");

    // ── TEST 8 : File de synchronisation ─────────────
    console.log("🔄 TEST 8 — File de synchronisation...");
    const syncCount = getSyncQueueCount();
    const syncQueue = getSyncQueue();
    console.log(`✅ ${syncCount} opération(s) en attente de sync`);
    syncQueue.forEach((item) => {
      console.log(
        `   → [${item.operation}] ${item.table_name} — id: ${item.record_id}`,
      );
    });
    console.log("");

    // ── TEST 9 : Nettoyage ───────────────────────────
    console.log("🧹 TEST 9 — Nettoyage des données de test...");
    deleteTask(task1.id);
    deleteTask(task2.id);
    deleteTask(task3.id);
    deleteEvent(event1.id);
    deleteEvent(event2.id);
    db.runSync(`DELETE FROM users WHERE id = ?`, [USER_ID]);
    const remainingTasks = getTasksByUser(USER_ID);
    const remainingEvents = getEventsByUser(USER_ID);
    console.log(`✅ Tâches restantes : ${remainingTasks.length}`);
    console.log(`✅ Événements restants : ${remainingEvents.length}\n`);

    // ── RÉSULTAT FINAL ───────────────────────────────
    console.log("========================================");
    console.log("🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS");
    console.log("========================================\n");
  } catch (error) {
    console.log("========================================");
    console.error("❌ ERREUR DURANT LES TESTS :", error);
    console.log("========================================\n");
  }
}

/* ✅ SQLite local        → FAIT
✅ Zustand stores      → FAIT
⬜ Firebase Auth       → à faire (connexion/inscription)
⬜ Firestore cloud     → à faire (sync des données)
⬜ Sync automatique    → à faire (quand internet revient)
⬜ Notifications       → à faire (rappels tâches/événements)
⬜ Brancher les écrans → à faire (remplacer les données fictives) */