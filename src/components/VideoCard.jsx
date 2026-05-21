import { timeAgo, formatDuration } from '../utils/youtube';

export default function VideoCard({ video, size = 'md', channelThumbnail }) {
  const widths = { sm: 200, md: 260, lg: 320 };
  const w = widths[size];
  const avatarSize = size === 'sm' ? 24 : 30;

  const openVideo = () => {
    const url = `https://www.youtube.com/watch?v=${video.videoId}`;
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, '_blank');
    }
  };

  const duration = formatDuration(video.duration);

  return (
    <div
      onClick={openVideo}
      style={{
        minWidth: `${w}px`,
        width: `${w}px`,
        cursor: 'pointer',
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        transition: 'all 0.2s ease',
        flexShrink: 0,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px) scale(1.01)';
        e.currentTarget.style.borderColor = 'var(--border-hover)';
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.5)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Thumbnail */}
      <div style={{ width: '100%', aspectRatio: '16/9', overflow: 'hidden',
        background: 'var(--bg-secondary)', position: 'relative' }}>
        <img
          src={video.thumbnail}
          alt={video.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          loading="lazy"
          onError={(e) => { e.target.src = `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`; }}
        />
        {/* Duration badge — bottom right, YouTube style */}
        {duration && (
          <span style={{
            position: 'absolute', bottom: '5px', right: '5px',
            background: 'rgba(0,0,0,0.82)', color: '#fff',
            fontSize: size === 'sm' ? '10px' : '11px', fontWeight: 600,
            fontFamily: 'var(--font-body)', letterSpacing: '0.02em',
            padding: '1px 5px', borderRadius: '3px', lineHeight: 1.6,
            pointerEvents: 'none',
          }}>
            {duration}
          </span>
        )}
      </div>

      {/* Info row — title + channel avatar */}
      <div style={{ padding: '10px 12px 12px', display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', lineHeight: 1.4,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            overflow: 'hidden', marginBottom: '6px' }}>
            {video.title}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {video.publishedAt ? timeAgo(video.publishedAt) : ''}
          </p>
        </div>

        {/* Channel avatar — bottom right of tile */}
        {channelThumbnail && (
          <img
            src={channelThumbnail}
            alt=""
            style={{
              width: avatarSize, height: avatarSize,
              borderRadius: '50%', objectFit: 'cover', flexShrink: 0,
              border: '1.5px solid var(--border)',
              marginTop: '2px',
            }}
          />
        )}
      </div>
    </div>
  );
}
