import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../storage/db';
import {
  addStaff, archiveStaff, updateStaff, getStaff,
  listActiveStaff, listAllStaff,
} from '../storage/staff';
import {
  saveSort, getLatestSort, listSortsByStaff, updateLatestSortValues,
} from '../storage/sorts';
import {
  addEntry, listEntriesByStaff,
} from '../storage/entries';
import {
  getOrgValues, setOrgValues,
} from '../storage/settings';
import type { ValueSnapshot } from '../types/schema';

// Wipe and re-open the database before each test
beforeEach(async () => {
  await db.delete();
  await db.open();
});

// ── Staff ─────────────────────────────────────────────────────────────────────

describe('staff storage', () => {
  it('adds and lists a staff member', async () => {
    await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-15', archived: false });
    const all = await listActiveStaff();
    expect(all).toHaveLength(1);
    expect(all[0].alias).toBe('AJ');
    expect(all[0].role).toBe('RBT');
  });

  it('archives a staff member and excludes from active list', async () => {
    const id = await addStaff({ alias: 'Morgan', role: 'Senior RBT', startDate: '2023-06-01', archived: false });
    await archiveStaff(id);

    expect(await listActiveStaff()).toHaveLength(0);
    const all = await listAllStaff();
    expect(all[0].archived).toBe(true);
  });

  it('updates a staff member', async () => {
    const id = await addStaff({ alias: 'Sam', role: 'RBT', startDate: '2024-03-01', archived: false });
    await updateStaff(id, { role: 'BCBA' });
    const updated = await getStaff(id);
    expect(updated?.role).toBe('BCBA');
  });
});

// ── Values sorts ──────────────────────────────────────────────────────────────

const MOCK_VALUES: ValueSnapshot[] = [
  { id: 1, name: 'Courage', emoji: '🦁', color: '#F59E0B' },
  { id: 7, name: 'Growth', emoji: '🌱', color: '#22C55E' },
];

describe('values sort storage', () => {
  it('saves and retrieves a sort', async () => {
    const staffId = await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-01', archived: false });
    await saveSort({ staffId, date: '2025-03-10', values: MOCK_VALUES });

    const sorts = await listSortsByStaff(staffId);
    expect(sorts).toHaveLength(1);
    expect(sorts[0].values[0].name).toBe('Courage');
  });

  it('getLatestSort returns the most recent by date', async () => {
    const staffId = await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-01', archived: false });
    await saveSort({ staffId, date: '2024-11-01', values: [MOCK_VALUES[0]] });
    await saveSort({ staffId, date: '2025-03-10', values: MOCK_VALUES });

    const latest = await getLatestSort(staffId);
    expect(latest?.date).toBe('2025-03-10');
    expect(latest?.values).toHaveLength(2);
  });

  it('updateLatestSortValues mutates only the latest sort', async () => {
    const staffId = await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-01', archived: false });
    await saveSort({ staffId, date: '2025-01-01', values: MOCK_VALUES });

    await updateLatestSortValues(staffId, [MOCK_VALUES[1]]);
    const updated = await getLatestSort(staffId);
    expect(updated?.values).toHaveLength(1);
    expect(updated?.values[0].name).toBe('Growth');
  });
});

// ── Matrix entries ────────────────────────────────────────────────────────────

describe('matrix entry storage', () => {
  const BASE_ENTRY = {
    type: 'scheduled_1on1' as const,
    values: MOCK_VALUES,
    orgValues: ['Growth'],
    towardMoves: ['Greeted each client by name'],
    awayMoves: [],
    hooks: [],
    commitment: 'Complete session notes by 5pm',
    followUpDate: '2025-04-15',
    staffRating: 4,
    privateNote: '',
  };

  it('adds and retrieves an entry', async () => {
    const staffId = await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-01', archived: false });
    await addEntry({ ...BASE_ENTRY, staffId, date: '2025-04-01' });

    const entries = await listEntriesByStaff(staffId);
    expect(entries).toHaveLength(1);
    expect(entries[0].commitment).toBe('Complete session notes by 5pm');
    expect(entries[0].staffRating).toBe(4);
  });

  it('entries are returned newest-first', async () => {
    const staffId = await addStaff({ alias: 'AJ', role: 'RBT', startDate: '2024-01-01', archived: false });
    const base = { ...BASE_ENTRY, staffId };

    await addEntry({ ...base, date: '2025-01-01' });
    await addEntry({ ...base, date: '2025-03-15' });
    await addEntry({ ...base, date: '2025-02-10' });

    const entries = await listEntriesByStaff(staffId);
    expect(entries[0].date).toBe('2025-03-15');
    expect(entries[2].date).toBe('2025-01-01');
  });
});

// ── Settings ──────────────────────────────────────────────────────────────────

describe('settings storage', () => {
  it('stores and retrieves org values', async () => {
    await setOrgValues(['Growth', 'Respect', 'Integrity', 'Trust']);
    expect(await getOrgValues()).toEqual(['Growth', 'Respect', 'Integrity', 'Trust']);
  });

  it('overwrites org values on second call', async () => {
    await setOrgValues(['A', 'B']);
    await setOrgValues(['X', 'Y', 'Z']);
    expect(await getOrgValues()).toEqual(['X', 'Y', 'Z']);
  });
});
