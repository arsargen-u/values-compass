import { useState, useEffect, useCallback } from 'react';
import { db } from './db';
import type { Staff } from '../types/schema';

export async function listActiveStaff(): Promise<Staff[]> {
  const all = await db.staff.toArray();
  return all.filter(s => !s.archived).sort((a, b) => a.alias.localeCompare(b.alias));
}

export async function listAllStaff(): Promise<Staff[]> {
  return db.staff.toArray();
}

export async function getStaff(id: number): Promise<Staff | undefined> {
  return db.staff.get(id);
}

export async function addStaff(data: Omit<Staff, 'id'>): Promise<number> {
  return db.staff.add(data) as Promise<number>;
}

export async function updateStaff(id: number, data: Partial<Omit<Staff, 'id'>>): Promise<void> {
  await db.staff.update(id, data);
}

export async function archiveStaff(id: number): Promise<void> {
  await db.staff.update(id, { archived: true });
}

export function useStaff() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setStaff(await listActiveStaff());
    setLoading(false);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  return {
    staff,
    loading,
    refresh,
    addStaff: async (data: Omit<Staff, 'id'>) => {
      await addStaff(data);
      await refresh();
    },
    updateStaff: async (id: number, data: Partial<Omit<Staff, 'id'>>) => {
      await updateStaff(id, data);
      await refresh();
    },
    archiveStaff: async (id: number) => {
      await archiveStaff(id);
      await refresh();
    },
  };
}
