import { seed } from './board.js';

const BOARD_KEY = 'taskflow-kanban:board:v1';
const THEME_KEY = 'taskflow-kanban:theme';

// localStorage can throw (private mode, blocked storage), so every access is guarded.
export function loadBoard() {
  try {
    const raw = localStorage.getItem(BOARD_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.cards && parsed?.order) return parsed;
    }
  } catch {
    /* fall through to demo data */
  }
  return seed();
}

export function saveBoard(state) {
  try {
    localStorage.setItem(BOARD_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable: the board still works, it just will not persist */
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore */
  }
}
