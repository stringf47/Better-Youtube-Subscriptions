import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLists } from '../context/ListsContext';
import CombinedFeed from '../components/CombinedFeed';

const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

export default function Home() {
  const { lists, addList } = useLists();
  const navigate = useNavigate();
  const [newListName, setNewListName] = useState('');
  const [showInput, setShowInput] = useState(false);
  // Track most recent upload per list so we can sort sections
  const [latestDates, setLatestDates] = useState({});

  const handleCreate = (e) => {
    e.preventDefault();
    const name = newListName.trim();
    if (!name) return;
    const list = addList(name);
    setNewListName('');
    setShowInput(false);
    navigate(`/list/${list.id}/edit`);
  };

  const handleLatestDate = useCallback((listId, date) => {
    setLatestDates((prev) => {
      if (prev[listId] === date) return prev;
      return { ...prev, [listId]: date };
    });
  }, []);

  // Sort lists: those with a known latest upload first (most recent first),
  // then any without data at the end (fallback to createdAt)
  const sortedLists = [...lists].sort((a, b) => {
    const da = latestDates[a.id] ? new Date(latestDates[a.id]) : new Date(a.createdAt || 0);
    const db = latestDates[b.id] ? new Date(latestDates[b.id]) : new Date(b.createdAt || 0);
    return db - da;
  });

  return (
    <div style={{ padding: '48px 48px 80px', maxWidth: '1600px', margin: '0 auto' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '48px' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '42px',
            color: 'var(--text-primary)', letterSpacing: '-0.03em', lineHeight: 1, marginBottom: '8px' }}>
            Your Lists
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>
            {lists.length > 0
              ? `${lists.length} ${lists.length === 1 ? 'list' : 'lists'} · ${lists.reduce((a, l) => a + l.channels.length, 0)} channels`
              : 'Create your first list to get started'}
          </p>
        </div>

        <div>
          {showInput ? (
            <form onSubmit={handleCreate} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input className="input" style={{ width: '220px' }} placeholder="List name..."
                value={newListName} onChange={(e) => setNewListName(e.target.value)} autoFocus />
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" className="btn-secondary"
                onClick={() => { setShowInput(false); setNewListName(''); }}>Cancel</button>
            </form>
          ) : (
            <button className="btn-primary" onClick={() => setShowInput(true)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <PlusIcon /> New List
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {lists.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 40px', border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>▶</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700,
            color: 'var(--text-secondary)', marginBottom: '8px' }}>No lists yet</h2>
          <p style={{ fontSize: '14px', marginBottom: '28px' }}>
            Create a list and add YouTube channels to it.<br />
            Browse their latest uploads in a Netflix-style view.
          </p>
          <button className="btn-primary" onClick={() => setShowInput(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <PlusIcon /> Create your first list
          </button>
        </div>
      )}

      {/* One section per list — sorted by most recent upload */}
      {sortedLists.map((list) => (
        <div key={list.id} style={{ marginBottom: '52px' }}>
          {/* Title — click to go to by-channel page */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', position: 'relative' }}>
            <button
              onClick={() => navigate(`/list/${list.id}`)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '26px',
                color: 'var(--text-primary)', letterSpacing: '-0.02em', textTransform: 'uppercase' }}>
                {list.name}
              </h2>
              <span style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '3px' }}>
                by channel ›
              </span>
            </button>
            <span style={{ marginLeft: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              {list.channels.length} {list.channels.length === 1 ? 'channel' : 'channels'}
            </span>
          </div>

          {list.channels.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              No channels yet —{' '}
              <span style={{ color: 'var(--accent)', cursor: 'pointer' }}
                onClick={() => navigate(`/list/${list.id}/edit`)}>
                add some
              </span>
            </p>
          ) : (
            <CombinedFeed
              channels={list.channels}
              onLatestDate={(date) => handleLatestDate(list.id, date)}
            />
          )}
        </div>
      ))}
    </div>
  );
}
