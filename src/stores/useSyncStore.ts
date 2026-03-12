import { create } from 'zustand';
import { getSyncQueueCount } from '../db';

interface SyncState {
  isSyncing:      boolean;
  lastSyncAt:     string | null;
  pendingCount:   number;
  syncError:      string | null;

  setSyncing:       (v: boolean) => void;
  setLastSync:      (date: string) => void;
  refreshPending:   () => void;
  setSyncError:     (err: string | null) => void;

  hasPendingSync:   () => boolean;
}

export const useSyncStore = create<SyncState>()((set, get) => ({
  isSyncing:    false,
  lastSyncAt:   null,
  pendingCount: 0,
  syncError:    null,

  setSyncing:     (v) => set({ isSyncing: v }),
  setLastSync:    (date) => set({ lastSyncAt: date, syncError: null }),
  setSyncError:   (err) => set({ syncError: err, isSyncing: false }),

  refreshPending: () => {
    const count = getSyncQueueCount();
    set({ pendingCount: count });
  },

  hasPendingSync: () => get().pendingCount > 0,
}));