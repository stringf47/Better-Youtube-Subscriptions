import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useLists } from '../context/ListsContext';

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { lists } = useLists();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  // Flat list of all channels with their list info
  const allChannels = lists.flatMap((list) =>
    list.channels.map((ch) => ({ ...ch, listId: list.id, listName: list.name }))
  );

  const q = query.toLowerCase().trim();

  const matchedLists = q
    ? lists.filter((l) => l.name.toLowerCase().includes(q))
    : lists;

  const matchedChannels = q
    ? allChannels.filter(
        (ch) =>
          ch.name.toLowerCase().includes(q) ||
          (ch.handle && ch.handle.toLowerCase().includes(q))
      )
    : [];

  // Deduplicate channels by channelId
  const uniqueChannels = matchedChannels.filter(
    (ch, i, arr) => arr.findIndex((c) => c.channelId === ch.channelId) === i
  );

  return (
    <div style={{ padding: '40px 48px 80px', maxWidth: '1000px', margin: '0 auto' }}>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 800,
          fontSize: '36px',
          letterSpacing: '-0.03em',
          color: 'var(--text-primary)',
          marginBottom: '28px',
        }}
      >
        Search
      </h1>

      {/* Search input */}
      <div style={{ position: 'relative', marginBottom: '40px' }}>
        <span
          style={{
            position: 'absolute',
            left: '14px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }}
        >
          <SearchIcon />
        </span>
        <input
          className="input"
          style={{ paddingLeft: '44px', fontSize: '16px', height: '48px' }}
          placeholder="Search lists and channels..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      {/* Lists results */}
      {matchedLists.length > 0 && (
        <section style={{ marginBottom: '40px' }}>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '18px',
              color: 'var(--text-secondary)',
              marginBottom: '16px',
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
              fontSize: '12px',
            }}
          >
            Lists
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {matchedLists.map((list) => (
              <div
                key={list.id}
                onClick={() => navigate(`/list/${list.id}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '14px 16px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.transform = '';
                }}
              >
                {/* Channel preview thumbnails */}
                <div style={{ display: 'flex', gap: '-4px' }}>
                  {list.channels.slice(0, 3).map((ch, i) => (
                    <img
                      key={ch.channelId}
                      src={ch.thumbnail}
                      alt={ch.name}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid var(--bg-primary)',
                        marginLeft: i > 0 ? '-8px' : 0,
                      }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ))}
                </div>

                <div style={{ flex: 1 }}>
                  <p
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: '15px',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {list.name}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {list.channels.length} channels
                  </p>
                </div>

                <span style={{ color: 'var(--text-muted)', fontSize: '18px' }}>›</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Channels results */}
      {uniqueChannels.length > 0 && (
        <section>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              marginBottom: '16px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontSize: '12px',
            }}
          >
            Channels
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {uniqueChannels.map((ch) => (
              <div
                key={ch.channelId}
                onClick={() => navigate(`/list/${ch.listId}`)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '12px 16px',
                  background: 'var(--bg-card)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-hover)';
                  e.currentTarget.style.transform = 'translateX(4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border)';
                  e.currentTarget.style.transform = '';
                }}
              >
                <img
                  src={ch.thumbnail}
                  alt={ch.name}
                  style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 500, fontSize: '14px', color: 'var(--text-primary)' }}>
                    {ch.name}
                  </p>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    in <span style={{ color: 'var(--accent)' }}>{ch.listName}</span>
                  </p>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: '18px' }}>›</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* No results */}
      {q && matchedLists.length === 0 && uniqueChannels.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '60px 0',
            color: 'var(--text-muted)',
          }}
        >
          <p style={{ fontSize: '15px' }}>No results for "{query}"</p>
        </div>
      )}
    </div>
  );
}
