import { useState, useEffect, useCallback } from 'react';
import { db } from './db';
import type { MatrixEntry, FollowUp } from '../types/schema';

// ── Matrix entries ─────────────────────────────────────────────────────────────

export async function addEntry(entry: Omit<MatrixEntry, 'id'>): Promise<number> {
  return db.matrixEntries.add(entry) as Promise<number>;
}

export async function updateEntry(id: number, data: Partial<Omit<MatrixEntry, 'id'>>): Promise<void> {
  await db.matrixEntries.update(id, data);
}

export async function listEntriesByStaff(staffId: number): Promise<MatrixEntry[]> {
  const all = await db.matrixEntries.where('staffId').equals(staffId).toArray();
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getEntry(id: number): Promise<MatrixEntry | undefined> {
  return db.matrixEntries.get(id);
}

export function useEntries(staffId: number | null) {
  const [entries, setEntries] = useState<MatrixEntry[]>([]);

  const refresh = useCallback(async () => {
    if (staffId == null) { setEntries([]); return; }
    setEntries(await listEntriesByStaff(staffId));
  }, [staffId]);

  useEffect(() => { void refresh(); }, [refresh]);

  return { entries, refresh };
}

// ── Follow-ups ────────────────────────────────────────────────────────────────

export async function addFollowUp(followUp: Omit<FollowUp, 'id'>): Promise<number> {
  return db.followUps.add(followUp) as Promise<number>;
}

export async function getFollowUp(entryId: number): Promise<FollowUp | undefined> {
  const all = await db.followUps.where('entryId').equals(entryId).toArray();
  return all[0];
}

export async function updateFollowUp(id: number, data: Partial<Omit<FollowUp, 'id'>>): Promise<void> {
  await db.followUps.update(id, data);
}

export async function listAllFollowUps(): Promise<FollowUp[]> {
  return db.followUps.toArray();
}

// For dashboard: entries where followUpDate <= today and no follow-up recorded
export async function listOverdueFollowUps(today: string): Promise<MatrixEntry[]> {
  const all = await db.matrixEntries.where('followUpDate').belowOrEqual(today).toArray();
  const fups = await db.followUps.toArray();
  const resolvedIds = new Set(fups.map(f => f.entryId));
  return all.filter(e => !resolvedIds.has(e.id!));
}
