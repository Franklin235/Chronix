import { create } from 'zustand';
import {
  Task,
  TaskFrequency,
  TaskStatus,
  getTasksByUser,
  getTasksByFrequency,
  getTasksByStatus,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getTaskStats,
} from '../db';

// ─── Types ────────────────────────────────────────────────
interface TaskState {
  // État
  tasks:      Task[];
  isLoading:  boolean;
  error:      string | null;
  stats: {
    total:    number;
    done:     number;
    pending:  number;
    failed:   number;
    deferred: number;
  };

  // Actions
  loadTasks:         (userId: string) => void;
  addTask:           (userId: string, data: {
    title:        string;
    frequency:    TaskFrequency;
    scheduled_at?: string;
    note?:         string;
  }) => void;
  changeTaskStatus:  (taskId: string, status: TaskStatus) => void;
  editTask:          (taskId: string, data: Partial<Task>) => void;
  removeTask:        (taskId: string) => void;
  refreshStats:      (userId: string) => void;

  // Getters
  getByFrequency:    (frequency: TaskFrequency) => Task[];
  getByStatus:       (status: TaskStatus) => Task[];
  getTodayTasks:     () => Task[];
}

// ─── Store ────────────────────────────────────────────────
export const useTaskStore = create<TaskState>()((set, get) => ({
  // ── État initial ──
  tasks:     [],
  isLoading: false,
  error:     null,
  stats: {
    total: 0, done: 0, pending: 0, failed: 0, deferred: 0,
  },

  // ── Charger les tâches depuis SQLite ──
  loadTasks: (userId) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = getTasksByUser(userId);
      const stats = getTaskStats(userId);
      set({ tasks, stats, isLoading: false });
    } catch (e) {
      set({ error: 'Erreur lors du chargement des tâches', isLoading: false });
    }
  },

  // ── Créer une tâche ──
  addTask: (userId, data) => {
    try {
      const newTask = createTask(userId, data);
      set(state => ({
        tasks: [newTask, ...state.tasks],
        stats: {
          ...state.stats,
          total:   state.stats.total + 1,
          pending: state.stats.pending + 1,
        },
      }));
    } catch (e) {
      set({ error: 'Erreur lors de la création' });
    }
  },

  // ── Changer le statut ──
  changeTaskStatus: (taskId, status) => {
    try {
      updateTaskStatus(taskId, status);
      set(state => ({
        tasks: state.tasks.map(t =>
          t.id === taskId
            ? { ...t, status, updated_at: new Date().toISOString() }
            : t
        ),
      }));
      // Rafraîchir les stats
      const { tasks } = get();
      const userId = tasks.find(t => t.id === taskId)?.user_id;
      if (userId) get().refreshStats(userId);
    } catch (e) {
      set({ error: 'Erreur lors de la mise à jour' });
    }
  },

  // ── Modifier une tâche ──
  editTask: (taskId, data) => {
    try {
      updateTask(taskId, data);
      set(state => ({
        tasks: state.tasks.map(t =>
          t.id === taskId ? { ...t, ...data } : t
        ),
      }));
    } catch (e) {
      set({ error: 'Erreur lors de la modification' });
    }
  },

  // ── Supprimer une tâche ──
  removeTask: (taskId) => {
    try {
      deleteTask(taskId);
      set(state => ({
        tasks: state.tasks.filter(t => t.id !== taskId),
      }));
    } catch (e) {
      set({ error: 'Erreur lors de la suppression' });
    }
  },

  // ── Rafraîchir les stats ──
  refreshStats: (userId) => {
    const stats = getTaskStats(userId);
    set({ stats });
  },

  // ── Getters ──
  getByFrequency: (frequency) =>
    get().tasks.filter(t => t.frequency === frequency),

  getByStatus: (status) =>
    get().tasks.filter(t => t.status === status),

  getTodayTasks: () => {
    const today = new Date().toISOString().split('T')[0];
    return get().tasks.filter(t =>
      t.frequency === 'daily' ||
      (t.scheduled_at && t.scheduled_at.startsWith(today))
    );
  },
}));