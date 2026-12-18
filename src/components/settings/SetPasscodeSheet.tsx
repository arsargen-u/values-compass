import { useState } from 'react';
import { hashPin } from '../PasscodeLock';
import { updateSettings } from '../../storage/settings';

interface Props {
  mode: 'set' | 'change' | 'remove';
  currentHash: string | null;
  onDone: () => void;
  onClose: () => void;
}

type Step = 'verify' | 'enter' | 'confirm';

export default function SetPasscodeSheet({ mode, currentHash, onDone, onClose }: Props) {
  const needsVerify = (mode === 'change' || mode === 'remove') && currentHash;
  const [step, setStep] = useState<Step>(needsVerify ? 'verify' : 'enter');
  const [digits, setDigits] = useState<string[]>([]);
  const [firstPin, setFirstPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const stepLabel: Record<Step, string> = {
    verify: 'Enter current passcode',
    enter: mode === 'remove' ? 'Enter current passcode to remove' : 'Enter new 4-digit passcode',
    confirm: 'Confirm new passcode',
  };

  const triggerError = (msg: string) => {
    setError(msg);
    setShake(true);
    setDigits([]);
    setTimeout(() => { setShake(false); setError(''); }, 1200);
  };

  const press = (d: string) => {
    if (digits.length >= 4) return;
    const next = [...digits, d];
    setDigits(next);
    if (next.length < 4) return;

    const pin = next.join('');
    setTimeout(async () => {
      if (step === 'verify') {
        const h = await hashPin(pin);
        if (h !== currentHash) { triggerError('Incorrect passcode'); return; }
        if (mode === 'remove') {
          await updateSettings({ passcodeHash: null });
          onDone();
          return;
        }
        setStep('enter');
        setDigits([]);
        return;
      }

      if (step === 'enter') {
        setFirstPin(pin);
        setStep('confirm');
        setDigits([]);
        return;
      }

      if (step === 'confirm') {
        if (pin !== firstPin) { triggerError('Passcodes don\'t match'); setStep('enter'); setFirstPin(''); return; }
        const h = await hashPin(pin);
        await updateSettings({ passcodeHash: h });
        onDone();
      }
    }, 120);
  };

  const del = () => setDigits(d => d.slice(0, -1));

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 300, background: 'rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'var(--bg-secondary)', borderRadius: '24px 24px 0 0',
        padding: '24px 20px calc(32px + env(safe-area-inset-bottom, 0px))',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '0 auto 24px' }} />

        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 6, textAlign: 'center' }}>
          {mode === 'remove' ? 'Remove Passcode' : mode === 'change' ? 'Change Passcode' : 'Set Passcode'}
        </h2>
        <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 32, textAlign: 'center' }}>
          {stepLabel[step]}
        </p>

        {/* Dots */}
        <div style={{ display: 'flex', gap: 20, marginBottom: 12, animation: shake ? 'shake 0.5s ease' : 'none' }}>
          {[0,1,2,3].map(i => (
            <div key={i} style={{
              width: 16, height: 16, borderRadius: '50%',
              background: digits.length > i ? (error ? '#EF4444' : 'var(--accent)') : 'transparent',
              border: `2px solid ${digits.length > i ? (error ? '#EF4444' : 'var(--accent)') : 'var(--border)'}`,
            }} />
          ))}
        </div>
        {error && <p style={{ fontSize: 13, color: '#EF4444', marginBottom: 16, height: 20 }}>{error}</p>}
        {!error && <div style={{ height: 36 }} />}

        {/* Keypad */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 68px)', gap: 12, marginBottom: 16 }}>
          {['1','2','3','4','5','6','7','8','9','','0','⌫'].map((k, i) => (
            k === '' ? <div key={i} /> : (
              <button
                key={k}
                onClick={() => k === '⌫' ? del() : press(k)}
                style={{
                  width: 68, height: 68, borderRadius: '50%',
                  background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                  fontSize: k === '⌫' ? 20 : 22, fontWeight: 600, color: 'var(--text-primary)',
                }}
              >
                {k}
              </button>
            )
          ))}
        </div>

        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 14, padding: '8px' }}>
          Cancel
        </button>
      </div>

      <style>{`
        @keyframes shake {
          0%,100%{transform:translateX(0)}
          20%{transform:translateX(-10px)}
          40%{transform:translateX(10px)}
          60%{transform:translateX(-8px)}
          80%{transform:translateX(8px)}
        }
      `}</style>
    </div>
  );
}
