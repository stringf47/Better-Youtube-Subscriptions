import { useParams, useNavigate } from 'react-router-dom';
import { useLists } from '../context/ListsContext';
import ChannelRow from '../components/ChannelRow';

const ArrowLeft = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
  </svg>
);
const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);
const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

export default function ListPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lists, deleteList } = useLists();

  const list = lists.find((l) => l.id === id);

  if (!list) {
    return (
      <div style={{ padding: '80px 48px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <p>List not found.</p>
        <button className="btn-secondary" onClick={() => navigate('/')} style={{ marginTop: 16 }}>Go home</button>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm(`Delete "${list.name}"?`)) {
      deleteList(list.id);
      navigate('/');
    }
  };

  return (
    <div style={{ padding: '40px 48px 80px', maxWidth: '1600px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '36px' }}>
        <button className="btn-ghost" onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px' }}>
          <ArrowLeft /> Back
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '36px',
            letterSpacing: '-0.03em', color: 'var(--text-primary)', lineHeight: 1 }}>
            {list.name}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            {list.channels.length} {list.channels.length === 1 ? 'channel' : 'channels'}
          </p>
        </div>
        <button className="btn-secondary" onClick={() => navigate(`/list/${id}/edit`)}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <EditIcon /> Edit list
        </button>
        <button onClick={handleDelete}
          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 16px',
            background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)',
            color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', fontFamily: 'var(--font-body)',
            transition: 'all 0.15s' }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-dim)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'transparent'; }}>
          <TrashIcon /> Delete
        </button>
      </div>

      {/* Empty state */}
      {list.channels.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 40px', border: '1px dashed var(--border)',
          borderRadius: 'var(--radius-lg)', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px' }}>📺</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700,
            color: 'var(--text-secondary)', marginBottom: '8px' }}>No channels yet</h2>
          <p style={{ fontSize: '14px', marginBottom: '24px' }}>Add some channels to see their latest videos.</p>
          <button className="btn-primary" onClick={() => navigate(`/list/${id}/edit`)}>Add channels</button>
        </div>
      )}

      {/* Per-channel rows — always */}
      {list.channels.length > 0 && (
        <div className="stagger">
          {list.channels.map((channel) => (
            <ChannelRow key={channel.channelId} channel={channel} />
          ))}
        </div>
      )}
    </div>
  );
}
