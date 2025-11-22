// src/utils.js
export const LS_KEYS = {
  TASKS: "mm_tasks",
  MOODS: "mm_moods_by_date",
  TIMER: "mm_timer",
  JOURNAL: "mm_journal_by_date",
};

export const todayKey = () => new Date().toISOString().slice(0, 10);

export function readLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
export function writeLS(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
