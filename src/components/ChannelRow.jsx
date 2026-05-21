import { useRef, useState, useEffect } from 'react';
import { getRecentVideos } from '../utils/youtube';
import VideoCard from './VideoCard';
import { useLists } from '../context/ListsContext';

const ChevronLeft = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6"/>
  </svg>
);

const ChevronRight = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

export default function ChannelRow({ channel, compact = false, stepScroll = false }) {
  const { apiKey } = useLists();
  const rowRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // tile width + gap for step scrolling
  const tileWidth = compact ? 212 : 272;

  useEffect(() => {
    if (!channel.uploadsPlaylistId || !apiKey) return;
    setLoading(true);
    setError('');
    getRecentVideos(channel.uploadsPlaylistId, apiKey, compact ? 6 : 12)
      .then(setVideos)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [channel.uploadsPlaylistId, apiKey, compact]);

  const scroll = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * (stepScroll ? tileWidth : 600), behavior: 'smooth' });
  };

  const updateScrollState = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  const openChannel = () => {
    const url = `https://www.youtube.com/channel/${channel.channelId}`;
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank');
    }
  };

  return (
    <div style={{ marginBottom: compact ? '24px' : '36px' }}>
      {/* Channel header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '14px',
          paddingLeft: '2px',
        }}
      >
        <img
          src={channel.thumbnail}
          alt={channel.name}
          onClick={openChannel}
          style={{
            width: compact ? 28 : 36,
            height: compact ? 28 : 36,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid var(--border)',
            cursor: 'pointer',
            flexShrink: 0,
          }}
          onError={(e) => { e.target.style.display = 'none'; }}
        />
        <span
          onClick={openChannel}
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: compact ? '14px' : '16px',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            letterSpacing: '-0.01em',
          }}
          onMouseEnter={(e) => (e.target.style.color = 'var(--accent)')}
          onMouseLeave={(e) => (e.target.style.color = 'var(--text-primary)')}
        >
          {channel.name}
        </span>

        {/* Scroll buttons — right next to title */}
        {!loading && videos.length > 0 && (
          <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
            <ScrollBtn disabled={!canScrollLeft} onClick={() => scroll(-1)}>
              <ChevronLeft />
            </ScrollBtn>
            <ScrollBtn disabled={!canScrollRight} onClick={() => scroll(1)}>
              <ChevronRight />
            </ScrollBtn>
          </div>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />
      </div>

      {/* Videos */}
      {loading && (
        <div style={{ display: 'flex', gap: '12px' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} width={compact ? 200 : 260} />
          ))}
        </div>
      )}

      {error && (
        <p style={{ color: 'var(--accent)', fontSize: '13px', padding: '16px 0' }}>
          Error: {error}
        </p>
      )}

      {!loading && !error && (
        <div className="scroll-row" ref={rowRef} onScroll={updateScrollState}>
          {videos.map((video) => (
            <VideoCard key={video.videoId} video={video} size={compact ? 'sm' : 'md'}
              channelThumbnail={channel.thumbnail} />
          ))}
        </div>
      )}
    </div>
  );
}

function ScrollBtn({ disabled, onClick, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 30,
        height: 30,
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border)',
        background: disabled ? 'transparent' : 'var(--bg-card)',
        color: disabled ? 'var(--text-muted)' : 'var(--text-secondary)',
        cursor: disabled ? 'default' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s',
        flexShrink: 0,
      }}
    >
      {children}
    </button>
  );
}

function SkeletonCard({ width }) {
  return (
    <div
      style={{
        minWidth: width,
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: '100%',
          aspectRatio: '16/9',
          background: 'var(--bg-secondary)',
          animation: 'pulse 1.5s ease-in-out infinite',
        }}
      />
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ height: 12, background: 'var(--bg-secondary)', borderRadius: 4, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
        <div style={{ height: 12, background: 'var(--bg-secondary)', borderRadius: 4, width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
    </div>
  );
}
