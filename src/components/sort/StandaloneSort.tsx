import { useState } from 'react';
import { VALUES } from '../../data/values.js';
import WelcomeScreen from '../WelcomeScreen.jsx';
import RatingScreen from '../RatingScreen.jsx';
import IssuesScreen from '../IssuesScreen.jsx';
import SelectionScreen from '../SelectionScreen.jsx';
import type { ValueSnapshot } from '../../types/schema';

type Screen = 'welcome' | 'rating' | 'issues' | 'top10' | 'top5' | 'top3' | 'done';

interface State {
  screen: Screen;
  ratings: Record<number, string>;
  issueIds: number[];
  top10: ValueSnapshot[];
  top5: ValueSnapshot[];
  coreValues: ValueSnapshot[];
}

const INIT: State = {
  screen: 'welcome',
  ratings: {},
  issueIds: [],
  top10: [],
  top5: [],
  coreValues: [],
};

function encodeResult(values: ValueSnapshot[]): string {
  const payload = JSON.stringify({ v: 1, values, at: new Date().toISOString().slice(0, 10) });
  return btoa(unescape(encodeURIComponent(payload)));
}

export function decodeResult(code: string): { values: ValueSnapshot[]; at: string } | null {
  try {
    const json = decodeURIComponent(escape(atob(code.trim())));
    const parsed = JSON.parse(json) as { v: number; values: ValueSnapshot[]; at: string };
    if (parsed.v !== 1 || !Array.isArray(parsed.values) || !parsed.values.length) return null;
    return { values: parsed.values, at: parsed.at };
  } catch {
    return null;
  }
}

export default function StandaloneSort() {
  const [state, setState] = useState<State>(INIT);
  const [copied, setCopied] = useState(false);

  const set = (p: Partial<State>) => setState(prev => ({ ...prev, ...p }));
  const reset = () => setState(INIT);

  const reallyImportant = VALUES.filter(v => state.ratings[v.id] === 'really');
  const issueSet = new Set(state.issueIds);
  const eligible = reallyImportant.filter(v => !issueSet.has(v.id));

  const { screen } = state;

  if (screen === 'welcome') {
    return (
      <div>
        {/* Standalone banner */}
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 10,
          background: 'rgba(139,92,246,0.12)',
          borderBottom: '1px solid rgba(139,92,246,0.25)',
          padding: '10px 20px',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 18 }}>🏠</span>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
            Home Values Discovery — complete on your own, then share the result code with your supervisor.
          </span>
        </div>
        <div style={{ paddingTop: 50 }}>
          <WelcomeScreen onStart={() => set({ screen: 'rating' })} />
        </div>
      </div>
    );
  }

  if (screen === 'rating') {
    return (
      <RatingScreen
        values={VALUES}
        initialRatings={state.ratings}
        onBack={() => set({ screen: 'welcome' })}
        onComplete={(r: Record<number, string>) => set({ ratings: r, screen: 'issues' })}
      />
    );
  }

  if (screen === 'issues') {
    return (
      <IssuesScreen
        values={reallyImportant}
        initialIssueIds={issueSet}
        onBack={() => set({ screen: 'rating' })}
        onComplete={(ids: Set<number>) => set({ issueIds: [...ids], screen: 'top10' })}
      />
    );
  }

  if (screen === 'top10') {
    const target = Math.min(10, eligible.length);
    return (
      <SelectionScreen
        key="top10"
        values={eligible}
        target={target}
        step="top10"
        initialSelected={state.top10.map(v => v.id)}
        onBack={() => set({ screen: 'issues' })}
        onComplete={(sel: ValueSnapshot[]) => set({ top10: sel, screen: 'top5' })}
      />
    );
  }

  if (screen === 'top5') {
    const target = Math.min(5, state.top10.length);
    return (
      <SelectionScreen
        key="top5"
        values={state.top10}
        target={target}
        step="top5"
        initialSelected={state.top5.map(v => v.id)}
        onBack={() => set({ screen: 'top10' })}
        onComplete={(sel: ValueSnapshot[]) => set({ top5: sel, screen: 'top3' })}
      />
    );
  }

  if (screen === 'top3') {
    const max = Math.min(5, state.top5.length);
    const min = Math.min(3, state.top5.length);
    return (
      <SelectionScreen
        key="top3"
        values={state.top5}
        target={max}
        min={min}
        step="top3"
        initialSelected={state.coreValues.map(v => v.id)}
        onBack={() => set({ screen: 'top5' })}
        onComplete={(sel: ValueSnapshot[]) => set({ coreValues: sel, screen: 'done' })}
      />
    );
  }

  if (screen === 'done') {
    const code = encodeResult(state.coreValues);

    const copy = async () => {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <div style={{
        minHeight: '100vh', background: 'var(--bg-primary)',
        display: 'flex', flexDirection: 'column',
        padding: '48px 24px 40px',
        maxWidth: 480, margin: '0 auto',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>✅</div>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 8 }}>Values identified!</h1>
          <p style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            Your core values are ready. Copy the result code below and share it with your supervisor — they'll import it into your profile.
          </p>
        </div>

        {/* Values preview */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 32 }}>
          {state.coreValues.map(v => (
            <span key={v.id} style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: `${v.color}18`, border: `1px solid ${v.color}44`,
              borderRadius: 20, padding: '7px 14px',
              fontSize: 14, fontWeight: 600, color: v.color,
            }}>
              {v.emoji} {v.name}
            </span>
          ))}
        </div>

        {/* Result code */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>
            Result Code
          </div>
          <div style={{
            background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
            borderRadius: 12, padding: '14px 16px',
            fontFamily: 'monospace', fontSize: 12,
            color: 'var(--text-secondary)', lineHeight: 1.6,
            wordBreak: 'break-all', userSelect: 'all',
          }}>
            {code}
          </div>
        </div>

        <button
          onClick={copy}
          style={{
            width: '100%', padding: '16px',
            background: copied ? 'var(--keep)' : 'var(--accent)',
            color: '#fff', border: 'none', borderRadius: 14,
            fontSize: 16, fontWeight: 700, marginBottom: 12,
            transition: 'background 0.2s',
          }}
        >
          {copied ? '✓ Copied!' : 'Copy Result Code'}
        </button>

        <button
          onClick={reset}
          style={{
            width: '100%', padding: '12px',
            background: 'none', border: '1px solid var(--border)',
            borderRadius: 14, fontSize: 14,
            color: 'var(--text-muted)',
          }}
        >
          Start over
        </button>
      </div>
    );
  }

  return null;
}
