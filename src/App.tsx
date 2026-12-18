import { useState, useEffect } from 'react';
import { VALUES } from './data/values.js';
import WelcomeScreen from './components/WelcomeScreen.jsx';
import RatingScreen from './components/RatingScreen.jsx';
import IssuesScreen from './components/IssuesScreen.jsx';
import SelectionScreen from './components/SelectionScreen.jsx';
import ResultsScreen from './components/ResultsScreen';
import TabBar, { type Tab } from './components/TabBar';
import SaveSortSheet from './components/sort/SaveSortSheet';
import StandaloneSort from './components/sort/StandaloneSort';
import StaffRoster from './components/staff/StaffRoster';
import StaffForm from './components/staff/StaffForm';
import PersonView from './components/staff/PersonView';
import MatrixEntryForm from './components/matrix/MatrixEntryForm';
import SettingsScreen from './components/settings/SettingsScreen';
import Dashboard from './components/Dashboard';
import PasscodeLock, { hashPin } from './components/PasscodeLock';
import type { ValueSnapshot } from './types/schema';
import { useStaff } from './storage/staff';
import { saveSort } from './storage/sorts';
import { getSettings } from './storage/settings';

// ── Sort state ─────────────────────────────────────────────────────────────────

type SortScreen = 'welcome' | 'rating' | 'issues' | 'top10' | 'top5' | 'top3' | 'results';

interface SortState {
  screen: SortScreen;
  ratings: Record<number, string>;
  issueIds: number[];
  top10: ValueSnapshot[];
  top5: ValueSnapshot[];
  coreValues: ValueSnapshot[];
}

const INITIAL_SORT: SortState = {
  screen: 'welcome',
  ratings: {},
  issueIds: [],
  top10: [],
  top5: [],
  coreValues: [],
};

const SORT_KEY = 'vc_sort_progress';

function loadSortProgress(): SortState | null {
  try {
    const raw = sessionStorage.getItem(SORT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SortState;
    // Don't restore welcome or results — not meaningful to resume
    if (parsed.screen === 'welcome' || parsed.screen === 'results') return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveSortProgress(state: SortState) {
  if (state.screen === 'welcome' || state.screen === 'results') {
    sessionStorage.removeItem(SORT_KEY);
    return;
  }
  sessionStorage.setItem(SORT_KEY, JSON.stringify(state));
}

// ── Staff nav ──────────────────────────────────────────────────────────────────

type StaffNav =
  | { view: 'roster' }
  | { view: 'add' }
  | { view: 'edit'; staffId: number }
  | { view: 'person'; staffId: number }
  | { view: 'matrix'; staffId: number };

// ── App ────────────────────────────────────────────────────────────────────────

export default function App() {
  const [tab, setTab] = useState<Tab>('sort');
  const [sortState, setSortState] = useState<SortState>(INITIAL_SORT);
  const [savedProgress] = useState<SortState | null>(() => loadSortProgress());
  const [showSaveSheet, setShowSaveSheet] = useState(false);
  const [pendingValues, setPendingValues] = useState<ValueSnapshot[]>([]);
  const [sortSaved, setSortSaved] = useState(false);
  const [staffNav, setStaffNav] = useState<StaffNav>({ view: 'roster' });
  const [locked, setLocked] = useState(false);
  const [passcodeHash, setPasscodeHash] = useState<string | null>(null);

  // Render standalone sort mode when ?sort=1 is in the URL
  const isStandaloneSort = new URLSearchParams(window.location.search).get('sort') === '1';

  // Check for passcode on mount
  useEffect(() => {
    if (isStandaloneSort) return; // No passcode lock in standalone mode
    getSettings().then(s => {
      if (s.passcodeHash) {
        setPasscodeHash(s.passcodeHash);
        setLocked(true);
      }
    });
  }, [isStandaloneSort]);

  const { staff, loading, addStaff, updateStaff, archiveStaff, refresh: refreshStaff } = useStaff();

  // Persist sort progress when navigating away
  useEffect(() => {
    saveSortProgress(sortState);
  }, [sortState]);

  const setSort = (partial: Partial<SortState>) => {
    setSortState(prev => ({ ...prev, ...partial }));
  };

  const handleTabChange = (next: Tab) => {
    setTab(next);
    // Reset staff nav to roster when switching to staff tab
    if (next === 'staff') setStaffNav({ view: 'roster' });
  };

  // ── Sort helpers ─────────────────────────────────────────────────────────────

  const ratings = sortState.ratings;
  const issueIdsSet = new Set(sortState.issueIds);
  const reallyImportant = VALUES.filter(v => ratings[v.id] === 'really');
  const eligibleForTop10 = reallyImportant.filter(v => !issueIdsSet.has(v.id));

  const handleRestart = () => {
    setSortState(INITIAL_SORT);
    setSortSaved(false);
    sessionStorage.removeItem(SORT_KEY);
  };

  const handleResume = () => {
    if (savedProgress) setSortState(savedProgress);
  };

  const handleDiscardProgress = () => {
    sessionStorage.removeItem(SORT_KEY);
    setSortState(INITIAL_SORT);
  };

  const handleSaveSort = (values: ValueSnapshot[]) => {
    setPendingValues(values);
    setShowSaveSheet(true);
  };

  const handleSortSavedToStaff = async (staffId: number) => {
    await saveSort({
      staffId,
      date: new Date().toISOString().slice(0, 10),
      values: pendingValues,
    });
    setShowSaveSheet(false);
    setSortSaved(true);
  };

  // ── Tab content ───────────────────────────────────────────────────────────────

  const renderSortTab = () => {
    const { screen } = sortState;

    if (screen === 'welcome') {
      return (
        <div>
          {savedProgress && (
            <div style={{
              position: 'fixed', top: 0, left: 0, right: 0,
              background: 'rgba(139,92,246,0.1)',
              borderBottom: '1px solid rgba(139,92,246,0.3)',
              padding: '12px 20px',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              zIndex: 50,
            }}>
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Sort in progress</span>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  onClick={handleDiscardProgress}
                  style={{ fontSize: 13, color: 'var(--text-muted)', background: 'none', border: 'none', padding: '4px 8px' }}
                >
                  Discard
                </button>
                <button
                  onClick={handleResume}
                  style={{
                    fontSize: 13, fontWeight: 700, color: '#fff',
                    background: 'var(--accent)', border: 'none',
                    borderRadius: 8, padding: '6px 14px',
                  }}
                >
                  Resume →
                </button>
              </div>
            </div>
          )}
          <WelcomeScreen onStart={() => setSort({ screen: 'rating' })} />
        </div>
      );
    }

    if (screen === 'rating') {
      return (
        <RatingScreen
          values={VALUES}
          initialRatings={sortState.ratings}
          onBack={() => setSort({ screen: 'welcome' })}
          onComplete={(r: Record<number, string>) => setSort({ ratings: r, screen: 'issues' })}
        />
      );
    }

    if (screen === 'issues') {
      return (
        <IssuesScreen
          values={reallyImportant}
          initialIssueIds={issueIdsSet}
          onBack={() => setSort({ screen: 'rating' })}
          onComplete={(ids: Set<number>) => setSort({ issueIds: [...ids], screen: 'top10' })}
        />
      );
    }

    if (screen === 'top10') {
      const target = Math.min(10, eligibleForTop10.length);
      return (
        <SelectionScreen
          key="top10"
          values={eligibleForTop10}
          target={target}
          step="top10"
          initialSelected={sortState.top10.map(v => v.id)}
          onBack={() => setSort({ screen: 'issues' })}
          onComplete={(selected: ValueSnapshot[]) => setSort({ top10: selected, screen: 'top5' })}
        />
      );
    }

    if (screen === 'top5') {
      const target = Math.min(5, sortState.top10.length);
      return (
        <SelectionScreen
          key="top5"
          values={sortState.top10}
          target={target}
          step="top5"
          initialSelected={sortState.top5.map(v => v.id)}
          onBack={() => setSort({ screen: 'top10' })}
          onComplete={(selected: ValueSnapshot[]) => setSort({ top5: selected, screen: 'top3' })}
        />
      );
    }

    if (screen === 'top3') {
      const max = Math.min(5, sortState.top5.length);
      const min = Math.min(3, sortState.top5.length);
      return (
        <SelectionScreen
          key="top3"
          values={sortState.top5}
          target={max}
          min={min}
          step="top3"
          initialSelected={sortState.coreValues.map(v => v.id)}
          onBack={() => setSort({ screen: 'top5' })}
          onComplete={(selected: ValueSnapshot[]) => setSort({ coreValues: selected, screen: 'results' })}
        />
      );
    }

    if (screen === 'results') {
      return (
        <ResultsScreen
          values={sortState.coreValues}
          onRestart={handleRestart}
          onSaveSort={handleSaveSort}
          sortSaved={sortSaved}
        />
      );
    }

    return null;
  };

  const renderStaffTab = () => {
    if (staffNav.view === 'roster') {
      return (
        <StaffRoster
          staff={staff}
          loading={loading}
          onSelect={s => setStaffNav({ view: 'person', staffId: s.id! })}
          onAdd={() => setStaffNav({ view: 'add' })}
        />
      );
    }

    if (staffNav.view === 'add') {
      return (
        <StaffForm
          onSave={addStaff}
          onBack={() => setStaffNav({ view: 'roster' })}
        />
      );
    }

    if (staffNav.view === 'edit') {
      const member = staff.find(s => s.id === staffNav.staffId);
      if (!member) return null;
      return (
        <StaffForm
          initial={member}
          onSave={data => updateStaff(member.id!, data)}
          onArchive={() => archiveStaff(member.id!)}
          onBack={() => setStaffNav({ view: 'person', staffId: member.id! })}
        />
      );
    }

    if (staffNav.view === 'person') {
      const member = staff.find(s => s.id === staffNav.staffId);
      if (!member) return <StaffRoster staff={staff} loading={loading} onSelect={s => setStaffNav({ view: 'person', staffId: s.id! })} onAdd={() => setStaffNav({ view: 'add' })} />;
      return (
        <PersonView
          staff={member}
          onBack={() => setStaffNav({ view: 'roster' })}
          onEdit={() => setStaffNav({ view: 'edit', staffId: member.id! })}
          onNewEntry={() => setStaffNav({ view: 'matrix', staffId: member.id! })}
        />
      );
    }

    if (staffNav.view === 'matrix') {
      const member = staff.find(s => s.id === staffNav.staffId);
      if (!member) return null;
      return (
        <MatrixEntryForm
          staffId={member.id!}
          staffAlias={member.alias}
          onSaved={() => {
            void refreshStaff();
            setStaffNav({ view: 'person', staffId: member.id! });
          }}
          onBack={() => setStaffNav({ view: 'person', staffId: member.id! })}
        />
      );
    }

    return null;
  };

  const handleUnlock = async (pin: string) => {
    if (!passcodeHash) return;
    const h = await hashPin(pin);
    if (h === passcodeHash) {
      setLocked(false);
    }
    // Incorrect PIN: PasscodeLock will handle its own shake via the timeout
  };

  // ── Render ────────────────────────────────────────────────────────────────────

  // Which tabs show the tab bar (not mid-sort)
  const showTabBar = tab !== 'sort' || sortState.screen === 'welcome' || sortState.screen === 'results';

  if (isStandaloneSort) {
    return <StandaloneSort />;
  }

  if (locked && passcodeHash) {
    return <PasscodeLock onUnlock={handleUnlock} />;
  }

  return (
    <div style={{ paddingBottom: showTabBar ? 'calc(60px + env(safe-area-inset-bottom, 0px))' : 0 }}>
      {tab === 'sort'      && renderSortTab()}
      {tab === 'staff'     && renderStaffTab()}
      {tab === 'dashboard' && <Dashboard />}
      {tab === 'settings'  && <SettingsScreen />}

      {showTabBar && <TabBar active={tab} onChange={handleTabChange} />}

      {showSaveSheet && (
        <SaveSortSheet
          staff={staff}
          onSave={handleSortSavedToStaff}
          onClose={() => setShowSaveSheet(false)}
        />
      )}
    </div>
  );
}
