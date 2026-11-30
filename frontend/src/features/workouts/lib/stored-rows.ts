import type { SetRow } from './set-rows';

const KEY = 'activeWorkoutRows';

/** Remembers the rows of the active workout that are not on the server, an empty list means all were removed. */
export function storeRows(workoutId: number, rows: Record<number, SetRow[]>) {
  const pending = Object.fromEntries(
    Object.entries(rows).map(([id, list]) => [
      id,
      list.filter((row) => row.status !== 'saved'),
    ]),
  );
  try {
    localStorage.setItem(KEY, JSON.stringify({ workoutId, rows: pending }));
  } catch {}
}

/** The remembered rows of this workout per entry id, null when there are none or they belong to another workout. */
export function readStoredRows(workoutId: number): Record<number, SetRow[]> | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return stored?.workoutId === workoutId ? stored.rows : null;
  } catch {
    return null;
  }
}
