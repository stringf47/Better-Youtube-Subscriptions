import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLists } from '../context/ListsContext';
import ChannelSearch from '../components/ChannelSearch';

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

const ArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);

export default function ListEditor({ isNew }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lists, addList, updateList } = useLists();

  const existing = lists.find((l) => l.id === id);
  const [name, setName] = useState(existing?.name || '');
  const [nameSaved, setNameSaved] = useState(false);
  const [autoSaveNote, setAutoSaveNote] = useState('');

  // For a new list (no id yet), we create it lazily on first channel add
  const [localNewList, setLocalNewList] = useState(null);
  const activeList = existing || localNewList;

  useEffect(() => {
    if (existing) setName(existing.name);
  }, [id]);

  // Autosave channels immediately
  const handleAddChannel = (channel) => {
    let list = activeList;
    if (!list) {
      // First channel on a brand-new list — create it now
      const n = name.trim() || 'New list';
      list = addList(n);
      setLocalNewList(list);
      setName(n);
    }
    if (list.channels.find((c) => c.channelId === channel.channelId)) return;
    const updated = { ...list, channels: [...list.channels, channel] };
    updateList(updated);
    if (localNewList) setLocalNewList(updated);
    showAutosave();
  };

  const handleRemoveChannel = (channelId) => {
    if (!activeList) return;
    const updated = { ...activeList, channels: activeList.channels.filter((c) => c.channelId !== channelId) };
    updateList(updated);
    if (localNewList) setLocalNewList(updated);
    showAutosave();
  };

  const showAutosave = () => {
    setAutoSaveNote('Saved');
    setTimeout(() => setAutoSaveNote(''), 1800);
  };

  const handleSaveName = () => {
    if (!name.trim()) return;
    if (activeList) {
      updateList({ ...activeList, name: name.trim() });
    } else {
      const newList = addList(name.trim());
      setLocalNewList(newList);
    }
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const goBack = () => {
    if (existing) navigate(`/list/${existing.id}`);
    else if (localNewList) navigate(`/list/${localNewList.id}`);
    else navigate('/');
  };

  const channels = activeList?.channels || [];

  return (
    <div style={{ padding: '40px 48px 80px', maxWidth: '800px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <button className="btn-ghost" onClick={goBack}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px' }}>
          <ArrowLeft /> Back
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '30px',
          letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
          {existing ? 'Edit list' : 'New list'}
        </h1>
      </div>

      {/* List name — save button inline */}
      <div style={{ marginBottom: '32px' }}>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)',
          marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          List name
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input className="input" style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 700 }}
            placeholder="e.g. Tech, Gaming, Cooking..."
            value={name}
            onChange={(e) => { setName(e.target.value); setNameSaved(false); }}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
          />
          <button className="btn-primary" onClick={handleSaveName}
            disabled={!name.trim()}
            style={{ opacity: name.trim() ? 1 : 0.4, whiteSpace: 'nowrap', flexShrink: 0 }}>
            {nameSaved ? '✓ Saved' : 'Save name'}
          </button>
        </div>
      </div>

      {/* Add channels */}
      <div style={{ marginBottom: '32px' }}>
        <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)',
          marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Add channels
        </label>
        <ChannelSearch
          addedChannelIds={channels.map((c) => c.channelId)}
          onAdd={handleAddChannel}
        />
      </div>

      {/* Channel list */}
      {channels.length > 0 && (
        <div style={{ marginBottom: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--text-secondary)',
              textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Channels in this list ({channels.length})
            </label>
            {autoSaveNote && (
              <span style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 500 }}>
                ✓ {autoSaveNote}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {channels.map((ch) => (
              <div key={ch.channelId} style={{ display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 14px', background: 'var(--bg-card)', borderRadius: 'var(--radius)',
                border: '1px solid var(--border)' }}>
                <img src={ch.thumbnail} alt={ch.name}
                  style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  onError={(e) => { e.target.style.display = 'none'; }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ch.name}</p>
                  {ch.handle && <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>@{ch.handle}</p>}
                </div>
                <button onClick={() => handleRemoveChannel(ch.channelId)}
                  style={{ width: 30, height: 30, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                    background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s', flexShrink: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-dim)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'transparent'; }}>
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
