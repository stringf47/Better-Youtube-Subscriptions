import { useState, useCallback } from 'react';
import { searchChannels, getChannelByIdentifier, getUploadsPlaylistId } from '../utils/youtube';
import { useLists } from '../context/ListsContext';

const SearchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

let debounceTimer;

export default function ChannelSearch({ addedChannelIds = [], onAdd }) {
  const { apiKey } = useLists();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(null);

  const doSearch = useCallback(
    async (q) => {
      if (!q.trim() || !apiKey) return;
      setLoading(true);
      setError('');
      try {
        // If it looks like a URL or handle, use direct lookup
        const isUrl = q.includes('youtube.com') || q.startsWith('@') || q.startsWith('UC');
        if (isUrl) {
          const ch = await getChannelByIdentifier(q, apiKey);
          setResults(ch ? [ch] : []);
        } else {
          const res = await searchChannels(q, apiKey);
          setResults(res);
        }
      } catch (e) {
        setError(e.message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    },
    [apiKey]
  );

  const handleInput = (e) => {
    const q = e.target.value;
    setQuery(q);
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => doSearch(q), 500);
  };

  const handleAdd = async (channel) => {
    setAdding(channel.channelId);
    try {
      let ch = { ...channel };
      // Make sure we have the uploadsPlaylistId
      if (!ch.uploadsPlaylistId) {
        ch.uploadsPlaylistId = await getUploadsPlaylistId(ch.channelId, apiKey);
      }
      onAdd(ch);
    } catch (e) {
      console.error(e);
    } finally {
      setAdding(null);
    }
  };

  return (
    <div>
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <span
          style={{
            position: 'absolute',
            left: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)',
          }}
        >
          <SearchIcon />
        </span>
        <input
          className="input"
          style={{ paddingLeft: '36px' }}
          placeholder="Search by name, @handle, or paste a YouTube URL..."
          value={query}
          onChange={handleInput}
        />
      </div>

      {loading && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', padding: '8px 0' }}>
          Searching...
        </p>
      )}

      {error && (
        <p style={{ color: 'var(--accent)', fontSize: '13px', padding: '8px 0' }}>
          {error}
        </p>
      )}

      {!loading && results.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            maxHeight: '300px',
            overflowY: 'auto',
          }}
        >
          {results.map((ch) => {
            const alreadyAdded = addedChannelIds.includes(ch.channelId);
            const isAdding = adding === ch.channelId;
            return (
              <div
                key={ch.channelId}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '10px 12px',
                  background: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)',
                }}
              >
                <img
                  src={ch.thumbnail}
                  alt={ch.name}
                  style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontWeight: 500,
                      fontSize: '14px',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {ch.name}
                  </p>
                  {ch.handle && (
                    <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      @{ch.handle}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => !alreadyAdded && handleAdd(ch)}
                  disabled={alreadyAdded || isAdding}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-sm)',
                    border: alreadyAdded ? '1px solid var(--border)' : '1px solid var(--accent)',
                    background: alreadyAdded ? 'transparent' : 'var(--accent-dim)',
                    color: alreadyAdded ? 'var(--text-muted)' : 'var(--accent)',
                    cursor: alreadyAdded ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.15s',
                  }}
                >
                  {alreadyAdded ? <CheckIcon /> : <PlusIcon />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
