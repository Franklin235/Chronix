export const colors = {
  // ── Fonds ──────────────────────────────────────
  background: {
    primary: '#07071A',
    surface: '#0F0E2A',
    card: '#14133A',
  },

  // ── Indigo (couleur primaire) ───────────────────
  indigo: {
    light: '#6366F1',
    default: '#4F46E5',
    dark: '#3730A3',
  },

  // ── Accent doré ────────────────────────────────
  gold: {
    light: '#FCD34D',
    default: '#F59E0B',
  },

  // ── Statuts tâches ─────────────────────────────
  status: {
    completed: '#10B981',  // vert
    pending: '#F59E0B',    // jaune
    failed: '#EF4444',     // rouge
    postponed: '#3B82F6',  // bleu
  },

  // ── Textes ─────────────────────────────────────
  text: {
    primary: '#FFFFFF',
    secondary: '#A0A0C0',
    muted: '#6B6B8A',
    inverse: '#07071A',
  },

  // ── Utilitaires ────────────────────────────────
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',

  // ── Bordures ───────────────────────────────────
  border: {
    default: '#1E1D4A',
    light: '#2A2860',
  },

  // ── Overlay ────────────────────────────────────
  overlay: 'rgba(7, 7, 26, 0.8)',
} as const;

export type Colors = typeof colors;