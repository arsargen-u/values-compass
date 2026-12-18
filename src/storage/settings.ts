import { db, SCHEMA_VERSION } from './db';
import { AppSettingsSchema, type AppSettings } from '../types/schema';

const DEFAULTS: AppSettings = {
  orgValues: [],
  passcodeHash: null,
  schemaVersion: SCHEMA_VERSION,
};

export async function getSettings(): Promise<AppSettings> {
  const rows = await db.settings.toArray();
  const raw: Record<string, unknown> = Object.fromEntries(rows.map(r => [r.key, r.value]));
  const result = AppSettingsSchema.safeParse({ ...DEFAULTS, ...raw });
  return result.success ? result.data : { ...DEFAULTS };
}

export async function updateSettings(partial: Partial<AppSettings>): Promise<void> {
  const entries = Object.entries(partial).map(([key, value]) => ({ key, value }));
  await db.settings.bulkPut(entries);
}

export async function getOrgValues(): Promise<string[]> {
  const row = await db.settings.get('orgValues');
  if (!row) return [];
  return Array.isArray(row.value) ? (row.value as string[]) : [];
}

export async function setOrgValues(values: string[]): Promise<void> {
  await db.settings.put({ key: 'orgValues', value: values });
}
