import { useNavigate } from 'react-router-dom';
import { useLists } from '../context/ListsContext';

const EditIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);

const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);

export default function ListCard({ list, index }) {
  const navigate = useNavigate();
  const { deleteList } = useLists();

  const handleDelete = (e) => {
    e.stopPropagation();
    if (confirm(`Delete "${list.name}"?`)) deleteList(list.id);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/list/${list.id}/edit`);
  };

  // Show thumbnails from channel avatars as a collage preview
  const previews = list.channels.slice(0, 4);

  return (
    <div
      onClick={() => navigate(`/list/${list.id}`)}
      className="fade-in"
      style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        animationDelay: `${index * 60}ms`,
        position: 'relative',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-hover)';
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        e.currentTarget.querySelector('.list-actions').style.opacity = '1';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = '';
        e.currentTarget.querySelector('.list-actions').style.opacity = '0';
      }}
    >
      {/* Channel preview grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '2px',
          height: '120px',
          background: 'var(--bg-secondary)',
          overflow: 'hidden',
        }}
      >
        {previews.length > 0 ? (
          previews.map((ch, i) => (
            <div key={ch.channelId} style={{ overflow: 'hidden', background: 'var(--bg-secondary)' }}>
              <img
                src={ch.thumbnail}
                alt={ch.name}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: 'brightness(0.7)',
                }}
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          ))
        ) : (
          <div
            style={{
              gridColumn: '1 / -1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--text-muted)',
              fontSize: '32px',
            }}
          >
            ▶
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px 16px' }}>
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '16px',
            color: 'var(--text-primary)',
            marginBottom: '6px',
            letterSpacing: '-0.01em',
          }}
        >
          {list.name}
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
          {list.channels.length} {list.channels.length === 1 ? 'channel' : 'channels'}
        </p>
      </div>

      {/* Action buttons - shown on hover */}
      <div
        className="list-actions"
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          display: 'flex',
          gap: '4px',
          opacity: 0,
          transition: 'opacity 0.15s',
        }}
      >
        <ActionBtn onClick={handleEdit} title="Edit list">
          <EditIcon />
        </ActionBtn>
        <ActionBtn onClick={handleDelete} title="Delete list" danger>
          <TrashIcon />
        </ActionBtn>
      </div>
    </div>
  );
}

function ActionBtn({ onClick, children, title, danger }) {
  return (
    <button
      onClick={onClick}
      title={title}
      style={{
        width: 28,
        height: 28,
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border)',
        background: 'rgba(9,9,11,0.85)',
        backdropFilter: 'blur(8px)',
        color: danger ? 'var(--accent)' : 'var(--text-secondary)',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger ? 'var(--accent-dim)' : 'var(--bg-card)';
        e.currentTarget.style.color = danger ? 'var(--accent)' : 'var(--text-primary)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(9,9,11,0.85)';
        e.currentTarget.style.color = danger ? 'var(--accent)' : 'var(--text-secondary)';
      }}
    >
      {children}
    </button>
  );
}
