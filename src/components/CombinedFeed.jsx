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

// compact = sidebar mode (smaller tiles, one-tile-at-a-time scroll)
// onLatestDate(isoString) — called once videos load so parent can sort lists
export default function CombinedFeed({ channels, compact = false, onLatestDate }) {
  const { apiKey } = useLists();
  const rowRef = useRef(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const tileWidth = compact ? 212 : 272;

  // channelId → thumbnail for avatar overlay
  const channelThumbMap = {};
  (channels || []).forEach((ch) => { channelThumbMap[ch.channelId] = ch.thumbnail; });

  useEffect(() => {
    if (!channels?.length || !apiKey) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');

    Promise.all(
      channels
        .filter((ch) => ch.uploadsPlaylistId)
        .map((ch) => getRecentVideos(ch.uploadsPlaylistId, apiKey, 3).catch(() => []))
    )
      .then((results) => {
        const merged = results
          .flat()
          .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
        setVideos(merged);
        if (onLatestDate && merged.length > 0) onLatestDate(merged[0].publishedAt);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [channels, apiKey]);

  const scroll = (dir) => {
    const el = rowRef.current;
    if (!el) return;
    // Sidebar: one tile at a time. Full app: wider jump
    el.scrollBy({ left: dir * (compact ? tileWidth : 600), behavior: 'smooth' });
  };

  const updateScrollState = () => {
    const el = rowRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 0);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  };

  if (error) {
    return <p style={{ color: 'var(--accent)', fontSize: '13px', padding: '8px 0' }}>Error: {error}</p>;
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', gap: '12px', overflow: 'hidden' }}>
        {Array.from({ length: compact ? 3 : 6 }).map((_, i) => (
          <SkeletonCard key={i} width={compact ? 200 : 260} />
        ))}
      </div>
    );
  }

  if (!videos.length) {
    return (
      <p style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '8px 0' }}>
        No videos found. Make sure channels have an uploads playlist.
      </p>
    );
  }

  return (
    <div style={{ position: 'relative' }}>
      {/* Scroll controls — inline, right side */}
      <div
        style={{
          display: 'flex',
          gap: '4px',
          position: 'absolute',
          right: 0,
          top: compact ? -28 : -34,
        }}
      >
        <ScrollBtn disabled={!canScrollLeft} onClick={() => scroll(-1)}>
          <ChevronLeft />
        </ScrollBtn>
        <ScrollBtn disabled={!canScrollRight} onClick={() => scroll(1)}>
          <ChevronRight />
        </ScrollBtn>
      </div>

      <div className="scroll-row" ref={rowRef} onScroll={updateScrollState}>
        {videos.map((video) => (
          <VideoCard key={`${video.videoId}-${video.channelId}`} video={video}
            size={compact ? 'sm' : 'md'}
            channelThumbnail={channelThumbMap[video.channelId]} />
        ))}
      </div>
    </div>
  );
}

function ScrollBtn({ disabled, onClick, children }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: 26,
        height: 26,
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
    <div style={{ minWidth: width, borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--bg-card)', border: '1px solid var(--border)', flexShrink: 0 }}>
      <div style={{ width: '100%', aspectRatio: '16/9', background: 'var(--bg-secondary)', animation: 'pulse 1.5s ease-in-out infinite' }} />
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{ height: 12, background: 'var(--bg-secondary)', borderRadius: 4, marginBottom: 8, animation: 'pulse 1.5s ease-in-out infinite' }} />
        <div style={{ height: 12, background: 'var(--bg-secondary)', borderRadius: 4, width: '60%', animation: 'pulse 1.5s ease-in-out infinite' }} />
      </div>
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}`}</style>
    </div>
  );
}
