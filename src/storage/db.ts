import Dexie, { type Table } from 'dexie';
import type { Staff, ValuesSort, MatrixEntry, FollowUp } from '../types/schema';

interface SettingsRow {
  key: string;
  value: unknown;
}

class ValuesCompassDB extends Dexie {
  staff!: Table<Staff>;
  valuesSorts!: Table<ValuesSort>;
  matrixEntries!: Table<MatrixEntry>;
  followUps!: Table<FollowUp>;
  settings!: Table<SettingsRow>;

  constructor() {
    super('ValuesCompassDB');
    this.version(1).stores({
      staff: '++id, alias, archived',
      valuesSorts: '++id, staffId, date',
      matrixEntries: '++id, staffId, date, followUpDate',
      followUps: '++id, entryId, date',
      settings: 'key',
    });
  }
}

export const db = new ValuesCompassDB();
export const SCHEMA_VERSION = 1;
