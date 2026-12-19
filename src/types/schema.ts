import { z } from 'zod';

// ── Primitives ────────────────────────────────────────────────────────────────

export const ISO_DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected YYYY-MM-DD');

export const StaffRoleSchema = z.enum(['RBT', 'Senior RBT', 'Student Analyst', 'BCBA', 'Parent', 'Caregiver']);
export type StaffRole = z.infer<typeof StaffRoleSchema>;

export const STAFF_ROLES: StaffRole[] = ['RBT', 'Senior RBT', 'Student Analyst', 'BCBA', 'Parent', 'Caregiver'];

// ── Staff ─────────────────────────────────────────────────────────────────────

export const StaffSchema = z.object({
  id: z.number().optional(),
  alias: z.string().min(1).max(20),
  role: StaffRoleSchema,
  startDate: ISO_DATE,
  archived: z.boolean().default(false),
});
export type Staff = z.infer<typeof StaffSchema>;

// ── Values sort ───────────────────────────────────────────────────────────────

export const ValueSnapshotSchema = z.object({
  id: z.number(),
  name: z.string(),
  emoji: z.string(),
  color: z.string(),
});
export type ValueSnapshot = z.infer<typeof ValueSnapshotSchema>;

export const ValuesSortSchema = z.object({
  id: z.number().optional(),
  staffId: z.number(),
  date: ISO_DATE,
  values: z.array(ValueSnapshotSchema),
});
export type ValuesSort = z.infer<typeof ValuesSortSchema>;

// ── Matrix entry ──────────────────────────────────────────────────────────────

export const ConversationTypeSchema = z.enum([
  'scheduled_1on1',
  'in_the_moment',
  'onboarding',
  'other',
]);
export type ConversationType = z.infer<typeof ConversationTypeSchema>;

export const CONVERSATION_LABELS: Record<ConversationType, string> = {
  scheduled_1on1: 'Scheduled 1:1',
  in_the_moment: 'In-the-moment',
  onboarding: 'Onboarding',
  other: 'Other',
};

export const MatrixEntrySchema = z.object({
  id: z.number().optional(),
  staffId: z.number(),
  date: ISO_DATE,
  type: ConversationTypeSchema,
  values: z.array(ValueSnapshotSchema),
  orgValues: z.array(z.string()),
  towardMoves: z.array(z.string()),
  awayMoves: z.array(z.string()),
  hooks: z.array(z.string()),
  commitment: z.string(),
  followUpDate: ISO_DATE,
  staffRating: z.number().int().min(1).max(5),
  privateNote: z.string().default(''),
});
export type MatrixEntry = z.infer<typeof MatrixEntrySchema>;

// ── Follow-up ─────────────────────────────────────────────────────────────────

export const FollowUpOutcomeSchema = z.enum(['met', 'partly', 'not_yet']);
export type FollowUpOutcome = z.infer<typeof FollowUpOutcomeSchema>;

export const FOLLOWUP_LABELS: Record<FollowUpOutcome, string> = {
  met: 'Commitment met ✓',
  partly: 'Partly met',
  not_yet: 'Not yet',
};

export const FollowUpSchema = z.object({
  id: z.number().optional(),
  entryId: z.number(),
  date: ISO_DATE,
  outcome: FollowUpOutcomeSchema,
  note: z.string().default(''),
});
export type FollowUp = z.infer<typeof FollowUpSchema>;

// ── Settings ──────────────────────────────────────────────────────────────────

export const AppSettingsSchema = z.object({
  orgValues: z.array(z.string()).default([]),
  passcodeHash: z.string().nullable().default(null),
  schemaVersion: z.number().int().default(1),
});
export type AppSettings = z.infer<typeof AppSettingsSchema>;

// ── Export bundle ─────────────────────────────────────────────────────────────

export const ExportBundleSchema = z.object({
  schemaVersion: z.number().int(),
  exportedAt: z.string(),
  staff: z.array(StaffSchema),
  valuesSorts: z.array(ValuesSortSchema),
  matrixEntries: z.array(MatrixEntrySchema),
  followUps: z.array(FollowUpSchema),
  settings: AppSettingsSchema,
});
export type ExportBundle = z.infer<typeof ExportBundleSchema>;
