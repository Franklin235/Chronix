import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ────────────────────────────────────────────────
interface User {
  id:         string;
  name:       string;
  email:      string;
  avatar:     string | null;
  created_at: string;
}

interface AuthState {
  // État
  user:             User | null;
  isAuthenticated:  boolean;
  isGuestMode:      boolean;
  sessionExpiresAt: string | null;
  pinEnabled:       boolean;
  pinCode:          string | null;
  pinAttempts:      number;
  pinBlocked:       boolean;
  lastActiveAt:     string | null;
  autoLockMinutes:  number;

  // Actions auth
  setUser:          (user: User) => void;
  logout:           () => void;
  setGuestMode:     (v: boolean) => void;

  // Actions PIN
  setPin:           (pin: string) => void;
  removePin:        () => void;
  togglePin:        (enabled: boolean) => void;
  incrementPinAttempts: () => void;
  resetPinAttempts: () => void;
  blockPin:         () => void;

  // Actions session
  refreshSession:   () => void;
  updateLastActive: () => void;
  setAutoLock:      (minutes: number) => void;

  // Getters
  isSessionExpired:    () => boolean;
  isAutoLockTriggered: () => boolean;
  isPinBlocked:        () => boolean;
}

// ─── Store ────────────────────────────────────────────────
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // ── État initial ──
      user:             null,
      isAuthenticated:  false,
      isGuestMode:      false,
      sessionExpiresAt: null,
      pinEnabled:       false,
      pinCode:          null,
      pinAttempts:      0,
      pinBlocked:       false,
      lastActiveAt:     null,
      autoLockMinutes:  2,

      // ── Actions auth ──
      setUser: (user) => {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        set({
          user,
          isAuthenticated:  true,
          isGuestMode:      false,
          sessionExpiresAt: expiresAt.toISOString(),
          lastActiveAt:     new Date().toISOString(),
        });
      },

      logout: () => set({
        user:             null,
        isAuthenticated:  false,
        isGuestMode:      false,
        sessionExpiresAt: null,
        pinAttempts:      0,
        pinBlocked:       false,
        lastActiveAt:     null,
      }),

      setGuestMode: (v) => set({
        isGuestMode:     v,
        isAuthenticated: v,
      }),

      // ── Actions PIN ──
      setPin: (pin) => set({
        pinCode:     pin,
        pinEnabled:  true,
        pinAttempts: 0,
        pinBlocked:  false,
      }),

      removePin: () => set({
        pinCode:    null,
        pinEnabled: false,
      }),

      togglePin: (enabled) => set({ pinEnabled: enabled }),

      incrementPinAttempts: () => {
        const attempts = get().pinAttempts + 1;
        if (attempts >= 3) {
          set({ pinAttempts: attempts, pinBlocked: true });
        } else {
          set({ pinAttempts: attempts });
        }
      },

      resetPinAttempts: () => set({
        pinAttempts: 0,
        pinBlocked:  false,
      }),

      blockPin: () => set({ pinBlocked: true }),

      // ── Actions session ──
      refreshSession: () => {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + 30);
        set({ sessionExpiresAt: expiresAt.toISOString() });
      },

      updateLastActive: () => set({
        lastActiveAt: new Date().toISOString(),
      }),

      setAutoLock: (minutes) => set({ autoLockMinutes: minutes }),

      // ── Getters ──
      isSessionExpired: () => {
        const { sessionExpiresAt } = get();
        if (!sessionExpiresAt) return true;
        return new Date() > new Date(sessionExpiresAt);
      },

      isAutoLockTriggered: () => {
        const { lastActiveAt, autoLockMinutes, pinEnabled } = get();
        if (!pinEnabled || !lastActiveAt) return false;
        const diff = (Date.now() - new Date(lastActiveAt).getTime()) / 60000;
        return diff >= autoLockMinutes;
      },

      isPinBlocked: () => get().pinBlocked,
    }),
    {
      name:    'chronix-auth',
      storage: createJSONStorage(() => AsyncStorage),
      // On ne persiste pas tout (sécurité)
      partialize: (state) => ({
        user:             state.user,
        isAuthenticated:  state.isAuthenticated,
        isGuestMode:      state.isGuestMode,
        sessionExpiresAt: state.sessionExpiresAt,
        pinEnabled:       state.pinEnabled,
        pinCode:          state.pinCode,
        pinBlocked:       state.pinBlocked,
        autoLockMinutes:  state.autoLockMinutes,
        lastActiveAt:     state.lastActiveAt,
      }),
    }
  )
);