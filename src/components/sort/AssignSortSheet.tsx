import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { decodeResult } from './StandaloneSort';
import type { ValueSnapshot } from '../../types/schema';

interface Props {
  staffAlias: string;
  onImport: (values: ValueSnapshot[], date: string) => void;
  onClose: () => void;
}

export default function AssignSortSheet({ staffAlias, onImport, onClose }: Props) {
  const [tab, setTab] = useState<'share' | 'import'>('share');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [sortUrl, setSortUrl] = useState('');
  const [urlCopied, setUrlCopied] = useState(false);
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');

  useEffect(() => {
    const url = `${window.location.origin}/?sort=1`;
    setSortUrl(url);
    QRCode.toDataURL(url, {
      width: 220,
      margin: 2,
      color: { dark: '#8B5CF6', light: '#1a1a2e' },
    }).then(setQrDataUrl);
  }, []);

  const copyUrl = async () => {
    await navigator.clipboard.writeText(sortUrl);
    setUrlCopied(true);
    setTimeout(() => setUrlCopied(false), 2000);
  };

  const handleImport = () => {
    setCodeError('');
    const result = decodeResult(code);
    if (!result) {
      setCodeError('Invalid result code. Make sure you copied it completely.');
      return;
    }
    onImport(result.values, result.at);
  };

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        background: 'var(--bg-secondary)', borderRadius: '24px 24px 0 0',
        padding: '24px 20px calc(32px + env(safe-area-inset-bottom, 0px))',
        maxHeight: '90vh', overflowY: 'auto',
      }}>
        <div style={{ width: 36, height: 4, background: 'var(--border)', borderRadius: 2, margin: '0 auto 20px' }} />

        <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Home Values Sort</h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
          For <strong style={{ color: 'var(--text-primary)' }}>{staffAlias}</strong>
        </p>

        {/* Tab switcher */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4,
          background: 'var(--bg-elevated)', borderRadius: 12, padding: 4, marginBottom: 24,
        }}>
          {(['share', 'import'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '10px', borderRadius: 9, border: 'none',
                background: tab === t ? 'var(--bg-card)' : 'transparent',
                color: tab === t ? 'var(--text-primary)' : 'var(--text-muted)',
                fontSize: 14, fontWeight: tab === t ? 700 : 400,
                boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
              }}
            >
              {t === 'share' ? '📲 Share Link' : '📥 Import Result'}
            </button>
          ))}
        </div>

        {tab === 'share' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* QR code */}
            {qrDataUrl ? (
              <div style={{
                background: '#1a1a2e', borderRadius: 16, padding: 12, marginBottom: 20,
                border: '2px solid rgba(139,92,246,0.3)',
              }}>
                <img src={qrDataUrl} width={220} height={220} alt="Sort QR code" style={{ display: 'block', borderRadius: 8 }} />
              </div>
            ) : (
              <div style={{ width: 244, height: 244, background: 'var(--bg-elevated)', borderRadius: 16, marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                Generating…
              </div>
            )}

            <p style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center', lineHeight: 1.6, marginBottom: 16 }}>
              {staffAlias} scans this with their phone camera to open the values sort. No app download needed.
            </p>

            {/* URL copy */}
            <div style={{ width: '100%', marginBottom: 8 }}>
              <div style={{
                background: 'var(--bg-card)', border: '1px solid var(--border)',
                borderRadius: 10, padding: '10px 14px',
                fontSize: 12, color: 'var(--text-muted)',
                fontFamily: 'monospace', wordBreak: 'break-all',
                marginBottom: 8,
              }}>
                {sortUrl || '…'}
              </div>
              <button
                onClick={copyUrl}
                style={{
                  width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                  background: urlCopied ? 'var(--keep)' : 'var(--bg-elevated)',
                  color: urlCopied ? '#fff' : 'var(--text-primary)',
                  fontSize: 14, fontWeight: 600,
                }}
              >
                {urlCopied ? '✓ Copied!' : 'Copy Link'}
              </button>
            </div>

            <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.5, marginTop: 8 }}>
              After completing the sort, they'll see a result code to share back with you.
            </p>
          </div>
        )}

        {tab === 'import' && (
          <div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>
              Paste the result code {staffAlias} gave you after completing their home sort.
            </p>

            <textarea
              value={code}
              onChange={e => { setCode(e.target.value); setCodeError(''); }}
              placeholder="Paste result code here…"
              rows={5}
              style={{
                width: '100%', background: 'var(--bg-card)',
                border: `1.5px solid ${codeError ? '#EF4444' : 'var(--border)'}`,
                borderRadius: 12, padding: '14px 16px',
                fontSize: 13, color: 'var(--text-primary)',
                fontFamily: 'monospace', outline: 'none',
                resize: 'none', boxSizing: 'border-box', lineHeight: 1.5,
              }}
            />

            {codeError && (
              <p style={{ fontSize: 13, color: '#EF4444', marginTop: 6, marginBottom: 0 }}>{codeError}</p>
            )}

            <button
              onClick={handleImport}
              disabled={!code.trim()}
              style={{
                width: '100%', padding: '16px', marginTop: 16,
                borderRadius: 14, border: 'none',
                background: code.trim() ? 'var(--accent)' : 'var(--bg-elevated)',
                color: code.trim() ? '#fff' : 'var(--text-muted)',
                fontSize: 16, fontWeight: 700,
              }}
            >
              Import Values Sort
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
