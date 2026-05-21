import { useState, useCallback } from 'react';
import { ListsProvider, useLists } from './context/ListsContext';
import CombinedFeed from './components/CombinedFeed';
import ChannelRow from './components/ChannelRow';
import './styles/index.css';

const XIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const ArrowLeft = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);

const RefreshIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
  </svg>
);

function PanelContent() {
  const { lists, apiKey, setApiKey } = useLists();
  const [apiInput, setApiInput] = useState(apiKey);
  const [channelViewId, setChannelViewId] = useState(null);
  const [latestDates, setLatestDates] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const activeList = channelViewId ? lists.find((l) => l.id === channelViewId) : null;

  const openFullApp = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: chrome.runtime.getURL('newtab.html') });
    }
  };

  const closeSidebar = () => window.close();

  const handleRefresh = () => {
    setSpinning(true);
    setLatestDates({});
    setRefreshKey((k) => k + 1);
    setTimeout(() => setSpinning(false), 800);
  };

  const handleLatestDate = useCallback((listId, date) => {
    setLatestDates((prev) => {
      if (prev[listId] === date) return prev;
      return { ...prev, [listId]: date };
    });
  }, []);

  const sortedLists = [...lists].sort((a, b) => {
    const da = latestDates[a.id] ? new Date(latestDates[a.id]) : new Date(a.createdAt || 0);
    const db = latestDates[b.id] ? new Date(latestDates[b.id]) : new Date(b.createdAt || 0);
    return db - da;
  });

  // Shared top bar — always visible
  const TopBar = () => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: '16px', position: 'sticky', top: 0, background: 'var(--bg-primary)',
      paddingTop: '14px', paddingBottom: '10px', zIndex: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {channelViewId ? (
          <button className="btn-ghost" onClick={() => setChannelViewId(null)}
            style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', padding: '4px 8px' }}>
            <ArrowLeft /> Back
          </button>
        ) : (
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '16px' }}>
            <span style={{ color: 'var(--accent)' }}>▶</span> BYS
          </span>
        )}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <button onClick={handleRefresh} className="btn-ghost" title="Refresh feeds"
          style={{ padding: '5px', display: 'flex', alignItems: 'center',
            animation: spinning ? 'spin 0.8s linear' : 'none' }}>
          <RefreshIcon />
        </button>
        <button onClick={openFullApp} style={{ background: 'transparent', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)', fontSize: '11px',
          padding: '4px 10px', cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
          Full app ↗
        </button>
        <button onClick={closeSidebar} className="btn-ghost" style={{ padding: '5px' }}><XIcon /></button>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );

  // No API key
  if (!apiKey) {
    return (
      <div style={{ padding: '0 14px 40px' }}>
        <TopBar />
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '16px' }}>
          Add your YouTube API key to get started.
        </p>
        <input className="input" type="password" placeholder="YouTube API Key..."
          value={apiInput} onChange={(e) => setApiInput(e.target.value)} style={{ marginBottom: '10px' }} />
        <button className="btn-primary" onClick={() => setApiKey(apiInput.trim())} style={{ width: '100%' }}>Save</button>
      </div>
    );
  }

  return (
    <div style={{ padding: '0 14px 40px' }}>
      <TopBar />

      {/* Home — all list feeds */}
      {!channelViewId && (
        <div>
          {lists.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '30px 0' }}>
              No lists yet. Open the full app to create one.
            </p>
          ) : (
            sortedLists.map((list) => (
              <div key={list.id} style={{ marginBottom: '32px' }}>
                {/* Clickable title → per-channel view */}
                <button onClick={() => setChannelViewId(list.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                    marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '17px',
                    color: 'var(--text-primary)', letterSpacing: '-0.01em', textTransform: 'uppercase' }}>
                    {list.name}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', marginTop: '2px' }}>by channel ›</span>
                </button>

                {list.channels.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>No channels yet.</p>
                ) : (
                  <CombinedFeed
                    key={refreshKey}
                    channels={list.channels}
                    compact
                    onLatestDate={(date) => handleLatestDate(list.id, date)}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Per-channel view */}
      {channelViewId && activeList && (
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px',
            color: 'var(--text-primary)', letterSpacing: '-0.01em', textTransform: 'uppercase',
            marginBottom: '20px' }}>
            {activeList.name}
          </p>
          {activeList.channels.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No channels in this list.</p>
          ) : (
            activeList.channels.map((ch) => (
              <ChannelRow key={`${ch.channelId}-${refreshKey}`} channel={ch} compact stepScroll />
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default function SidePanel() {
  return (
    <ListsProvider>
      <div className="sidepanel-root">
        <PanelContent />
      </div>
    </ListsProvider>
  );
}


