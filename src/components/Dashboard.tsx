import { useState, useEffect } from 'react';
import type { Staff, MatrixEntry, FollowUp } from '../types/schema';
import { listActiveStaff } from '../storage/staff';
import { db } from '../storage/db';

interface StaffRow {
  staff: Staff;
  entries: MatrixEntry[];
  openFollowUps: number;
  avgRating: number | null;
  lastEntryDate: string | null;
  daysSince: number | null;
}

function daysBetween(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function useDashboard() {
  const [rows, setRows] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);

    async function load() {
      const [allStaff, allEntries, allFollowUps] = await Promise.all([
        listActiveStaff(),
        db.matrixEntries.toArray(),
        db.followUps.toArray(),
      ]);

      const resolvedEntryIds = new Set<number>(allFollowUps.map((f: FollowUp) => f.entryId));

      const built: StaffRow[] = allStaff.map(staff => {
        const entries = allEntries
          .filter((e: MatrixEntry) => e.staffId === staff.id)
          .sort((a: MatrixEntry, b: MatrixEntry) => b.date.localeCompare(a.date));

        const openFollowUps = entries.filter(
          (e: MatrixEntry) => e.followUpDate <= today && !resolvedEntryIds.has(e.id!)
        ).length;

        const ratings = entries.map((e: MatrixEntry) => e.staffRating).filter(Boolean) as number[];
        const avgRating = ratings.length ? Math.round((ratings.reduce((s, r) => s + r, 0) / ratings.length) * 10) / 10 : null;

        const lastEntryDate = entries[0]?.date ?? null;
        const daysSince = lastEntryDate ? daysBetween(lastEntryDate, today) : null;

        return { staff, entries, openFollowUps, avgRating, lastEntryDate, daysSince };
      });

      // Sort by most recent activity first, then alpha
      built.sort((a, b) => {
        if (a.lastEntryDate && b.lastEntryDate) return b.lastEntryDate.localeCompare(a.lastEntryDate);
        if (a.lastEntryDate) return -1;
        if (b.lastEntryDate) return 1;
        return a.staff.alias.localeCompare(b.staff.alias);
      });

      setRows(built);
      setLoading(false);
    }

    void load();
  }, []);

  return { rows, loading };
}

function weekKey(date: string): string {
  const d = new Date(date);
  const day = d.getDay();
  const mon = new Date(d);
  mon.setDate(d.getDate() - ((day + 6) % 7));
  return mon.toISOString().slice(0, 10);
}

export default function Dashboard() {
  const { rows, loading } = useDashboard();

  // Team-level totals
  const totalOpen = rows.reduce((s, r) => s + r.openFollowUps, 0);
  const allEntries = rows.flatMap(r => r.entries);

  // Conversations per week (last 8 weeks)
  const today = new Date().toISOString().slice(0, 10);
  const weeks: Record<string, number> = {};
  for (let i = 7; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i * 7);
    weeks[weekKey(d.toISOString().slice(0, 10))] = 0;
  }
  allEntries.forEach(e => {
    const k = weekKey(e.date);
    if (k in weeks) weeks[k] = (weeks[k] || 0) + 1;
  });
  const weekCounts = Object.values(weeks);
  const maxWeek = Math.max(...weekCounts, 1);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '44px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Dashboard</h1>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 100px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>Loading…</div>
        ) : rows.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 24px' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No data yet</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}>
              Add staff and record matrix entries to see your team dashboard.
            </p>
          </div>
        ) : (
          <>
            {/* Summary row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 28 }}>
              <StatTile label="Active Staff" value={String(rows.length)} />
              <StatTile label="Open Follow-Ups" value={String(totalOpen)} accent={totalOpen > 0 ? '#EF4444' : undefined} />
              <StatTile label="Total Conversations" value={String(allEntries.length)} />
              <StatTile
                label="Avg Rating"
                value={(() => {
                  const all = rows.flatMap(r => r.entries.map(e => e.staffRating)).filter(Boolean) as number[];
                  return all.length ? (all.reduce((s, r) => s + r, 0) / all.length).toFixed(1) : '—';
                })()}
              />
            </div>

            {/* Conversations per week chart */}
            {allEntries.length > 0 && (
              <div style={{ marginBottom: 28 }}>
                <h3 style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
                  Conversations · Last 8 Weeks
                </h3>
                <WeekChart weekCounts={weekCounts} maxWeek={maxWeek} />
              </div>
            )}

            {/* Per-staff rows */}
            <h3 style={{ fontSize: 11, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>
              Team Members
            </h3>
            {rows.map(row => (
              <StaffSummaryCard key={row.staff.id} row={row} today={today} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function StatTile({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '16px',
    }}>
      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: accent ?? 'var(--text-primary)' }}>
        {value}
      </div>
    </div>
  );
}

function WeekChart({ weekCounts, maxWeek }: { weekCounts: number[]; maxWeek: number }) {
  const h = 48;
  const barW = 28;
  const gap = 8;
  const w = weekCounts.length * (barW + gap) - gap;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={w} height={h + 20} style={{ display: 'block' }}>
        {weekCounts.map((count, i) => {
          const barH = Math.max(4, Math.round((count / maxWeek) * h));
          const x = i * (barW + gap);
          const y = h - barH;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={barH} rx={5} fill="var(--accent)" opacity={0.7} />
              <text x={x + barW / 2} y={h + 16} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
                {count || ''}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function StaffSummaryCard({ row, today }: { row: StaffRow; today: string }) {
  const daysLabel =
    row.daysSince === null ? 'No conversations yet'
    : row.daysSince === 0 ? 'Today'
    : row.daysSince === 1 ? 'Yesterday'
    : `${row.daysSince}d ago`;

  const daysColor =
    row.daysSince === null ? 'var(--text-muted)'
    : row.daysSince <= 7 ? 'var(--keep)'
    : row.daysSince <= 21 ? '#F59E0B'
    : '#EF4444';

  return (
    <div style={{
      background: 'var(--bg-card)', border: '1px solid var(--border)',
      borderRadius: 14, padding: '14px 16px', marginBottom: 10,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {/* Avatar */}
        <div style={{
          width: 40, height: 40, borderRadius: 12,
          background: 'var(--accent-soft)',
          border: '1px solid rgba(139,92,246,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18, fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
        }}>
          {row.staff.alias.charAt(0).toUpperCase()}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 700 }}>{row.staff.alias}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.staff.role}</div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: daysColor }}>{daysLabel}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{row.entries.length} conv.</div>
        </div>
      </div>

      {/* Stats strip */}
      <div style={{ display: 'flex', gap: 12, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--border)' }}>
        <Chip label="Avg rating" value={row.avgRating !== null ? `${row.avgRating}/5` : '—'} />
        <Chip
          label="Open follow-ups"
          value={String(row.openFollowUps)}
          accent={row.openFollowUps > 0 ? '#EF4444' : undefined}
        />
      </div>
    </div>
  );
}

function Chip({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.8 }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: accent ?? 'var(--text-primary)' }}>{value}</span>
    </div>
  );
}
