import { useState, useEffect, useCallback } from 'react';
import type { Staff, ValuesSort, MatrixEntry, FollowUp, ValueSnapshot } from '../../types/schema';
import { CONVERSATION_LABELS, FOLLOWUP_LABELS } from '../../types/schema';
import { listSortsByStaff, saveSort } from '../../storage/sorts';
import { listEntriesByStaff, getFollowUp } from '../../storage/entries';
import FollowUpSheet from '../matrix/FollowUpSheet';
import AssignSortSheet from '../sort/AssignSortSheet';

interface TimelineItem {
  date: string;
  kind: 'sort' | 'entry';
  sort?: ValuesSort;
  entry?: MatrixEntry;
  followUp?: FollowUp;
}

interface Props {
  staff: Staff;
  onBack: () => void;
  onEdit: () => void;
  onNewEntry: () => void;
}

export default function PersonView({ staff, onBack, onEdit, onNewEntry }: Props) {
  const [sorts, setSorts] = useState<ValuesSort[]>([]);
  const [entries, setEntries] = useState<MatrixEntry[]>([]);
  const [followUpMap, setFollowUpMap] = useState<Map<number, FollowUp>>(new Map());
  const [loading, setLoading] = useState(true);
  const [followUpEntry, setFollowUpEntry] = useState<MatrixEntry | null>(null);
  const [showAssignSheet, setShowAssignSheet] = useState(false);

  const reload = useCallback(async () => {
    if (!staff.id) return;
    const [s, e] = await Promise.all([listSortsByStaff(staff.id), listEntriesByStaff(staff.id)]);
    setSorts(s);
    setEntries(e);
    const fups = await Promise.all(e.map(en => getFollowUp(en.id!)));
    const map = new Map<number, FollowUp>();
    fups.forEach((f, i) => { if (f) map.set(e[i].id!, f); });
    setFollowUpMap(map);
    setLoading(false);
  }, [staff.id]);

  useEffect(() => { void reload(); }, [reload]);

  const timeline: TimelineItem[] = [
    ...sorts.map(s => ({ date: s.date, kind: 'sort' as const, sort: s })),
    ...entries.map(e => ({ date: e.date, kind: 'entry' as const, entry: e, followUp: followUpMap.get(e.id!) })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  const latestSort = sorts[0];
  const latestEntry = entries[0];
  const ratings = entries.filter(e => e.staffRating).map(e => ({ date: e.date, rating: e.staffRating })).reverse();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '44px 20px 16px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 18 }}>←</button>
          <div style={{ flex: 1 }} />
          <button
            onClick={() => setShowAssignSheet(true)}
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '7px 12px', fontSize: 13, color: 'var(--text-secondary)' }}
            title="Assign home sort"
          >
            🏠 Home Sort
          </button>
          <button
            onClick={onEdit}
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 10, padding: '7px 14px', fontSize: 13, color: 'var(--text-secondary)' }}
          >
            Edit
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'var(--accent-soft)', border: '1px solid rgba(139,92,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 26, fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
          }}>
            {staff.alias.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700 }}>{staff.alias}</h1>
            <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
              <span style={{
                fontSize: 12, fontWeight: 600, padding: '3px 10px',
                background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)',
                borderRadius: 20, color: 'var(--accent)',
              }}>
                {staff.role}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text-muted)', alignSelf: 'center' }}>
                since {staff.startDate.slice(0, 7)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 100px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>Loading…</div>
        ) : (
          <>
            {latestSort && (
              <Section title="Core Values">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {latestSort.values.map(v => (
                    <span key={v.id} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      background: `${v.color}18`, border: `1px solid ${v.color}44`,
                      borderRadius: 20, padding: '5px 12px',
                      fontSize: 13, fontWeight: 600, color: v.color,
                    }}>
                      {v.emoji} {v.name}
                    </span>
                  ))}
                </div>
              </Section>
            )}

            {latestEntry?.commitment && (
              <Section title="Current Commitment">
                <div style={{
                  background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.25)',
                  borderRadius: 12, padding: '14px 16px',
                  fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.5,
                  borderLeft: '3px solid var(--keep)',
                }}>
                  {latestEntry.commitment}
                </div>
                {latestEntry.followUpDate && (
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>Follow-up: {latestEntry.followUpDate}</span>
                    {followUpMap.has(latestEntry.id!) ? (
                      <span style={{ color: 'var(--keep)' }}>✓ Recorded</span>
                    ) : (
                      <button
                        onClick={() => setFollowUpEntry(latestEntry)}
                        style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', padding: 0, fontWeight: 600 }}
                      >
                        + Record
                      </button>
                    )}
                  </div>
                )}
              </Section>
            )}

            {ratings.length > 0 && (
              <Section title="Usefulness Ratings">
                <RatingsChart ratings={ratings} />
              </Section>
            )}

            <Section title="Timeline">
              {timeline.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No activity yet.</p>
              ) : (
                timeline.map((item, i) => (
                  <TimelineCard
                    key={i}
                    item={item}
                    onAddFollowUp={item.kind === 'entry' ? () => setFollowUpEntry(item.entry!) : undefined}
                  />
                ))
              )}
            </Section>
          </>
        )}
      </div>

      {/* New entry FAB */}
      <div style={{ position: 'fixed', bottom: 76, right: 20 }}>
        <button
          onClick={onNewEntry}
          style={{
            background: 'var(--accent)', color: '#fff', border: 'none',
            borderRadius: 20, padding: '14px 20px',
            fontSize: 15, fontWeight: 700,
            boxShadow: '0 8px 24px rgba(139,92,246,0.5)',
            display: 'flex', alignItems: 'center', gap: 8,
          }}
        >
          ✏️ New Entry
        </button>
      </div>

      {/* Follow-up sheet */}
      {followUpEntry && (
        <FollowUpSheet
          entryId={followUpEntry.id!}
          commitmentText={followUpEntry.commitment}
          onSaved={() => { setFollowUpEntry(null); void reload(); }}
          onClose={() => setFollowUpEntry(null)}
        />
      )}

      {/* Assign / import home sort sheet */}
      {showAssignSheet && (
        <AssignSortSheet
          staffAlias={staff.alias}
          onImport={async (values: ValueSnapshot[], date: string) => {
            await saveSort({ staffId: staff.id!, date, values });
            setShowAssignSheet(false);
            void reload();
          }}
          onClose={() => setShowAssignSheet(false)}
        />
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h3 style={{
        fontSize: 11, fontWeight: 600, letterSpacing: 1.2,
        textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12,
      }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function RatingsChart({ ratings }: { ratings: { date: string; rating: number }[] }) {
  const max = 5;
  const barW = 28;
  const gap = 6;
  const h = 56;
  const total = ratings.length;
  const w = total * (barW + gap) - gap;

  return (
    <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
      <svg width={w} height={h + 16} style={{ display: 'block' }}>
        {ratings.map((r, i) => {
          const barH = Math.round((r.rating / max) * h);
          const x = i * (barW + gap);
          const y = h - barH;
          const color = r.rating >= 4 ? 'var(--keep)' : r.rating >= 3 ? 'var(--accent)' : '#F59E0B';
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={barH} rx={6} fill={color} opacity={0.75} />
              <text x={x + barW / 2} y={h + 14} textAnchor="middle" fontSize={11} fill="var(--text-muted)">
                {r.rating}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
        Staff self-rating (1–5) · {total} conversation{total !== 1 ? 's' : ''}
      </div>
    </div>
  );
}

function TimelineCard({ item, onAddFollowUp }: { item: TimelineItem; onAddFollowUp?: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  if (item.kind === 'sort') {
    const s = item.sort!;
    return (
      <div style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 14, padding: '12px 16px', marginBottom: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 18 }}>🧭</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Values Sort</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.date}</div>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {s.values.slice(0, 3).map(v => <span key={v.id} title={v.name}>{v.emoji}</span>)}
            {s.values.length > 3 && <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>+{s.values.length - 3}</span>}
          </div>
        </div>
      </div>
    );
  }

  const e = item.entry!;
  const isOverdue = e.followUpDate <= today && !item.followUp;

  return (
    <div
      style={{
        background: 'var(--bg-card)', border: `1px solid ${isOverdue ? 'rgba(239,68,68,0.3)' : 'var(--border)'}`,
        borderRadius: 14, padding: '12px 16px', marginBottom: 10, cursor: 'pointer',
      }}
      onClick={() => setExpanded(x => !x)}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 18 }}>📋</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{CONVERSATION_LABELS[e.type]}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.date}</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {e.staffRating && (
            <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 8px', background: 'rgba(139,92,246,0.15)', borderRadius: 20, color: 'var(--accent)' }}>
              {e.staffRating}/5
            </span>
          )}
          {item.followUp ? (
            <span style={{ color: 'var(--keep)', fontSize: 14 }} title={FOLLOWUP_LABELS[item.followUp.outcome]}>✓</span>
          ) : isOverdue ? (
            <span style={{ color: '#EF4444', fontSize: 12, fontWeight: 600 }}>!</span>
          ) : null}
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {expanded && (
        <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
          {e.commitment && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Commitment</div>
              <div style={{ fontSize: 14, lineHeight: 1.5 }}>{e.commitment}</div>
            </div>
          )}
          {e.towardMoves.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--keep)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Toward</div>
              {e.towardMoves.map((m, i) => <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>• {m}</div>)}
            </div>
          )}
          {e.awayMoves.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#EF4444', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Away</div>
              {e.awayMoves.map((m, i) => <div key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 2 }}>• {m}</div>)}
            </div>
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {e.values.map(v => (
              <span key={v.id} style={{ fontSize: 12, padding: '2px 8px', background: `${v.color}18`, borderRadius: 20, color: v.color, fontWeight: 600 }}>
                {v.emoji} {v.name}
              </span>
            ))}
          </div>

          {/* Follow-up status */}
          {item.followUp ? (
            <div style={{
              marginTop: 10, padding: '8px 12px', background: 'rgba(16,185,129,0.08)',
              border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8,
              fontSize: 13, color: 'var(--keep)', fontWeight: 600,
            }}>
              ✓ {FOLLOWUP_LABELS[item.followUp.outcome]}
              {item.followUp.note && <span style={{ fontWeight: 400, color: 'var(--text-secondary)', marginLeft: 6 }}>· {item.followUp.note}</span>}
            </div>
          ) : e.followUpDate && (
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12, color: isOverdue ? '#EF4444' : 'var(--text-muted)' }}>
                Follow-up: {e.followUpDate}{isOverdue ? ' (overdue)' : ''}
              </span>
              <button
                onClick={e2 => { e2.stopPropagation(); onAddFollowUp?.(); }}
                style={{ fontSize: 12, color: 'var(--accent)', background: 'none', border: 'none', padding: 0, fontWeight: 600 }}
              >
                + Record
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
