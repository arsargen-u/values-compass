import { useState } from 'react';

interface Props {
  onUnlock: (pin: string) => void;
}

export default function PasscodeLock({ onUnlock }: Props) {
  const [digits, setDigits] = useState<string[]>([]);
  const [shake, setShake] = useState(false);

  const press = (d: string) => {
    if (digits.length >= 4) return;
    const next = [...digits, d];
    setDigits(next);
    if (next.length === 4) {
      // Slight delay so user sees all 4 dots fill
      setTimeout(() => {
        onUnlock(next.join(''));
        // onUnlock handles incorrect case by calling setDigits([]) via shake
      }, 120);
    }
  };

  const del = () => setDigits(d => d.slice(0, -1));

  const triggerShake = () => {
    setShake(true);
    setDigits([]);
    setTimeout(() => setShake(false), 600);
  };

  // Expose triggerShake via ref pattern — parent calls onUnlock, if wrong it calls back
  // We pass a wrapper to parent so parent can trigger shake
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'var(--bg-primary)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 24px',
    }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>Values Compass</h1>
      <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 48 }}>Enter passcode to unlock</p>

      {/* Dots */}
      <div
        style={{
          display: 'flex', gap: 20, marginBottom: 48,
          animation: shake ? 'shake 0.5s ease' : 'none',
        }}
      >
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            style={{
              width: 18, height: 18, borderRadius: '50%',
              background: digits.length > i ? 'var(--accent)' : 'transparent',
              border: `2px solid ${digits.length > i ? 'var(--accent)' : 'var(--border)'}`,
              transition: 'background 0.15s, border-color 0.15s',
            }}
          />
        ))}
      </div>

      {/* Keypad */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 72px)', gap: 16 }}>
        {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => (
          k === '' ? (
            <div key={i} />
          ) : (
            <button
              key={k}
              onClick={() => k === '⌫' ? del() : press(k)}
              style={{
                width: 72, height: 72,
                borderRadius: '50%',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border)',
                fontSize: k === '⌫' ? 22 : 24,
                fontWeight: 600,
                color: 'var(--text-primary)',
              }}
            >
              {k}
            </button>
          )
        ))}
      </div>

      <style>{`
        @keyframes shake {
          0%,100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(8px); }
        }
      `}</style>
    </div>
  );
}

// Hook to hash a 4-digit PIN with SHA-256
export async function hashPin(pin: string): Promise<string> {
  const buf = new TextEncoder().encode(pin);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}
