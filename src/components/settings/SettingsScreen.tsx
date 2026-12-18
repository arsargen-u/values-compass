import { useState, useEffect, useRef } from 'react';
import { getOrgValues, setOrgValues, getSettings, updateSettings } from '../../storage/settings';
import { buildExportBundle, downloadJson, downloadCsv, importBundle } from '../../storage/export';
import SetPasscodeSheet from './SetPasscodeSheet';

export default function SettingsScreen() {
  const [orgValues, setLocal] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const [saved, setSaved] = useState(false);
  const [passcodeHash, setPasscodeHash] = useState<string | null>(null);
  const [showPasscodeSheet, setShowPasscodeSheet] = useState<'set' | 'change' | 'remove' | null>(null);
  const [exporting, setExporting] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getOrgValues().then(setLocal);
    getSettings().then(s => setPasscodeHash(s.passcodeHash ?? null));
  }, []);

  const save = async (next: string[]) => {
    setLocal(next);
    await setOrgValues(next);
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  const addValue = () => {
    const trimmed = input.trim();
    if (!trimmed || orgValues.includes(trimmed)) return;
    save([...orgValues, trimmed]);
    setInput('');
  };

  const handleExportJson = async () => {
    setExporting(true);
    const bundle = await buildExportBundle();
    downloadJson(bundle);
    setExporting(false);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    const bundle = await buildExportBundle();
    downloadCsv(bundle);
    setExporting(false);
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    const result = await importBundle(text);
    if (result.ok) {
      setImportStatus({ type: 'ok', msg: 'Import successful. All data replaced.' });
      // Refresh settings
      getSettings().then(s => setPasscodeHash(s.passcodeHash ?? null));
      getOrgValues().then(setLocal);
    } else {
      setImportStatus({ type: 'err', msg: result.error ?? 'Import failed.' });
    }
    setTimeout(() => setImportStatus(null), 4000);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '44px 20px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>Settings</h1>
        {saved && <span style={{ fontSize: 13, color: 'var(--keep)', fontWeight: 600 }}>Saved ✓</span>}
      </div>

      <div style={{ flex: 1, padding: '24px 20px', overflowY: 'auto' }}>

        {/* Org values */}
        <Section title="Org Values">
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.6 }}>
            Values your organization has defined (e.g. your GRIT framework). These appear as options in the matrix entry form.
          </p>
          {orgValues.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {orgValues.map(v => (
                <span key={v} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '6px 12px',
                  background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)',
                  borderRadius: 20, fontSize: 14, fontWeight: 600, color: 'var(--keep)',
                }}>
                  {v}
                  <button
                    onClick={() => save(orgValues.filter(x => x !== v))}
                    style={{ background: 'none', border: 'none', color: 'rgba(16,185,129,0.6)', fontSize: 16, padding: 0, lineHeight: 1 }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addValue(); } }}
              placeholder="Add an org value…"
              style={{
                flex: 1, background: 'var(--bg-secondary)', border: '1.5px solid var(--border)',
                borderRadius: 12, padding: '14px 16px', fontSize: 15,
                color: 'var(--text-primary)', outline: 'none', fontFamily: 'inherit',
              }}
            />
            <button
              onClick={addValue}
              disabled={!input.trim()}
              style={{
                padding: '14px 18px', borderRadius: 12, border: 'none',
                background: input.trim() ? 'var(--keep)' : 'var(--bg-elevated)',
                color: input.trim() ? '#fff' : 'var(--text-muted)',
                fontSize: 18, fontWeight: 700,
              }}
            >
              +
            </button>
          </div>
        </Section>

        {/* Passcode */}
        <Section title="Passcode Lock">
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
            A passcode keeps casual viewers out but does not encrypt data at rest. This app stores data locally on this device only.
          </p>
          {passcodeHash ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => setShowPasscodeSheet('change')}
                style={{ flex: 1, padding: '13px', borderRadius: 12, border: '1px solid var(--border)', background: 'var(--bg-card)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 600 }}
              >
                Change Passcode
              </button>
              <button
                onClick={() => setShowPasscodeSheet('remove')}
                style={{ padding: '13px 16px', borderRadius: 12, border: '1px solid rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.08)', color: '#EF4444', fontSize: 14, fontWeight: 600 }}
              >
                Remove
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowPasscodeSheet('set')}
              style={{
                width: '100%', padding: '14px', borderRadius: 12,
                background: 'var(--accent)', color: '#fff',
                border: 'none', fontSize: 15, fontWeight: 700,
              }}
            >
              Set Passcode
            </button>
          )}
        </Section>

        {/* Export & Import */}
        <Section title="Export & Import">
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5 }}>
            Export all data to your device. Import replaces all existing data with the contents of the JSON file.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
            <button
              onClick={handleExportJson}
              disabled={exporting}
              style={{
                padding: '13px', borderRadius: 12, border: '1px solid var(--border)',
                background: 'var(--bg-card)', color: 'var(--text-primary)',
                fontSize: 14, fontWeight: 600,
              }}
            >
              Export JSON
            </button>
            <button
              onClick={handleExportCsv}
              disabled={exporting}
              style={{
                padding: '13px', borderRadius: 12, border: '1px solid var(--border)',
                background: 'var(--bg-card)', color: 'var(--text-primary)',
                fontSize: 14, fontWeight: 600,
              }}
            >
              Export CSV
            </button>
          </div>

          <button
            onClick={() => fileRef.current?.click()}
            style={{
              width: '100%', padding: '14px', borderRadius: 12,
              border: '1.5px dashed var(--border)', background: 'transparent',
              color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600,
            }}
          >
            Import from JSON…
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={e => { const f = e.target.files?.[0]; if (f) void handleImport(f); e.target.value = ''; }}
          />

          {importStatus && (
            <div style={{
              marginTop: 10, padding: '10px 14px', borderRadius: 10,
              background: importStatus.type === 'ok' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
              border: `1px solid ${importStatus.type === 'ok' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
              fontSize: 13, color: importStatus.type === 'ok' ? 'var(--keep)' : '#EF4444',
            }}>
              {importStatus.msg}
            </div>
          )}
        </Section>

      </div>

      {showPasscodeSheet && (
        <SetPasscodeSheet
          mode={showPasscodeSheet}
          currentHash={passcodeHash}
          onDone={() => {
            setShowPasscodeSheet(null);
            getSettings().then(s => setPasscodeHash(s.passcodeHash ?? null));
          }}
          onClose={() => setShowPasscodeSheet(null)}
        />
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>{title}</h2>
      {children}
    </div>
  );
}
