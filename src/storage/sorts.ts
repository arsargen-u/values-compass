import { useState, useEffect, useCallback } from 'react';
import { db } from './db';
import type { ValuesSort, ValueSnapshot } from '../types/schema';

export async function getLatestSort(staffId: number): Promise<ValuesSort | undefined> {
  const all = await db.valuesSorts.where('staffId').equals(staffId).toArray();
  if (all.length === 0) return undefined;
  return all.sort((a, b) => b.date.localeCompare(a.date))[0];
}

export async function saveSort(sort: Omit<ValuesSort, 'id'>): Promise<number> {
  return db.valuesSorts.add(sort) as Promise<number>;
}

export async function updateLatestSortValues(
  staffId: number,
  values: ValueSnapshot[],
): Promise<void> {
  const latest = await getLatestSort(staffId);
  if (latest?.id != null) {
    await db.valuesSorts.update(latest.id, { values });
  }
}

export async function listSortsByStaff(staffId: number): Promise<ValuesSort[]> {
  const all = await db.valuesSorts.where('staffId').equals(staffId).toArray();
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export function useSorts(staffId: number | null) {
  const [sorts, setSorts] = useState<ValuesSort[]>([]);

  const refresh = useCallback(async () => {
    if (staffId == null) { setSorts([]); return; }
    setSorts(await listSortsByStaff(staffId));
  }, [staffId]);

  useEffect(() => { void refresh(); }, [refresh]);

  return { sorts, refresh };
}
