import { db, SCHEMA_VERSION } from './db';
import { getSettings } from './settings';
import { ExportBundleSchema, type ExportBundle } from '../types/schema';

export async function buildExportBundle(): Promise<ExportBundle> {
  const [staff, valuesSorts, matrixEntries, followUps, settings] = await Promise.all([
    db.staff.toArray(),
    db.valuesSorts.toArray(),
    db.matrixEntries.toArray(),
    db.followUps.toArray(),
    getSettings(),
  ]);
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    staff,
    valuesSorts,
    matrixEntries,
    followUps,
    settings,
  };
}

export function downloadJson(bundle: ExportBundle) {
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `values-compass-${bundle.exportedAt.slice(0, 10)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function downloadCsv(bundle: ExportBundle) {
  // Staff sheet
  const staffRows = [
    ['id', 'alias', 'role', 'startDate', 'archived'],
    ...bundle.staff.map(s => [s.id, s.alias, s.role, s.startDate, s.archived]),
  ];

  // Entries sheet (flatten arrays to pipe-separated)
  const entryRows = [
    ['id', 'staffId', 'date', 'type', 'commitment', 'followUpDate', 'staffRating', 'towardMoves', 'awayMoves', 'hooks', 'orgValues', 'privateNote'],
    ...bundle.matrixEntries.map(e => [
      e.id, e.staffId, e.date, e.type, e.commitment, e.followUpDate, e.staffRating,
      e.towardMoves.join(' | '), e.awayMoves.join(' | '), e.hooks.join(' | '),
      e.orgValues.join(' | '), e.privateNote,
    ]),
  ];

  // Follow-ups sheet
  const fupRows = [
    ['id', 'entryId', 'date', 'outcome', 'note'],
    ...bundle.followUps.map(f => [f.id, f.entryId, f.date, f.outcome, f.note]),
  ];

  const csv = [
    'Staff',
    toCsv(staffRows),
    '',
    'Matrix Entries',
    toCsv(entryRows),
    '',
    'Follow-Ups',
    toCsv(fupRows),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `values-compass-${bundle.exportedAt.slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function toCsv(rows: unknown[][]): string {
  return rows.map(row =>
    row.map(cell => {
      const s = String(cell ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n')
        ? `"${s.replace(/"/g, '""')}"`
        : s;
    }).join(',')
  ).join('\n');
}

export async function importBundle(json: string): Promise<{ ok: boolean; error?: string }> {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  const result = ExportBundleSchema.safeParse(raw);
  if (!result.success) {
    return { ok: false, error: `Validation failed: ${result.error.issues[0]?.message ?? 'unknown error'}` };
  }

  const bundle = result.data;

  // Clear existing data and replace
  await db.transaction('rw', db.staff, db.valuesSorts, db.matrixEntries, db.followUps, db.settings, async () => {
    await db.staff.clear();
    await db.valuesSorts.clear();
    await db.matrixEntries.clear();
    await db.followUps.clear();
    await db.settings.clear();

    await db.staff.bulkAdd(bundle.staff);
    await db.valuesSorts.bulkAdd(bundle.valuesSorts);
    await db.matrixEntries.bulkAdd(bundle.matrixEntries);
    await db.followUps.bulkAdd(bundle.followUps);

    // Re-write settings
    const entries = Object.entries(bundle.settings).map(([key, value]) => ({ key, value }));
    await db.settings.bulkAdd(entries);
  });

  return { ok: true };
}
