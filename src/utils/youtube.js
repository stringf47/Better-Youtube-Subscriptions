const BASE = 'https://www.googleapis.com/youtube/v3';

async function ytFetch(endpoint, params, apiKey) {
  const url = new URL(`${BASE}/${endpoint}`);
  url.searchParams.set('key', apiKey);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `HTTP ${res.status}`);
  }
  return res.json();
}

// Search for channels by query string
export async function searchChannels(query, apiKey) {
  const data = await ytFetch('search', {
    part: 'snippet',
    type: 'channel',
    q: query,
    maxResults: 8,
  }, apiKey);
  return data.items.map((item) => ({
    channelId: item.id.channelId,
    name: item.snippet.channelTitle,
    description: item.snippet.description,
    thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
    handle: '',
  }));
}

// Get channel info by ID, handle (@handle), or URL
export async function getChannelByIdentifier(identifier, apiKey) {
  // Extract handle or ID from URL / raw string
  let handle = '';
  let channelId = '';

  try {
    const urlMatch = identifier.match(/youtube\.com\/@([^/?&]+)/);
    const channelUrlMatch = identifier.match(/youtube\.com\/channel\/([^/?&]+)/);
    const userUrlMatch = identifier.match(/youtube\.com\/user\/([^/?&]+)/);

    if (urlMatch) handle = urlMatch[1];
    else if (channelUrlMatch) channelId = channelUrlMatch[1];
    else if (userUrlMatch) handle = userUrlMatch[1];
    else if (identifier.startsWith('@')) handle = identifier.slice(1);
    else if (identifier.startsWith('UC')) channelId = identifier;
    else handle = identifier;
  } catch {
    handle = identifier;
  }

  let data;
  if (channelId) {
    data = await ytFetch('channels', {
      part: 'snippet,contentDetails,statistics',
      id: channelId,
    }, apiKey);
  } else {
    data = await ytFetch('channels', {
      part: 'snippet,contentDetails,statistics',
      forHandle: handle,
    }, apiKey);
  }

  if (!data.items?.length) return null;
  const ch = data.items[0];
  return {
    channelId: ch.id,
    name: ch.snippet.title,
    description: ch.snippet.description,
    thumbnail: ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url,
    uploadsPlaylistId: ch.contentDetails?.relatedPlaylists?.uploads,
    subscriberCount: ch.statistics?.subscriberCount,
    handle: ch.snippet.customUrl || '',
  };
}

// Parse ISO 8601 duration to seconds (e.g. PT1M30S → 90)
function parseDuration(iso) {
  if (!iso) return 0;
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return 0;
  return (parseInt(m[1] || 0) * 3600) + (parseInt(m[2] || 0) * 60) + parseInt(m[3] || 0);
}

// Get recent uploads for a channel, filtering out Shorts (< 3 minutes)
export async function getRecentVideos(uploadsPlaylistId, apiKey, maxResults = 12) {
  // Fetch extra to compensate for shorts being filtered out
  const fetchCount = Math.min(maxResults * 2, 50);
  const data = await ytFetch('playlistItems', {
    part: 'snippet',
    playlistId: uploadsPlaylistId,
    maxResults: fetchCount,
  }, apiKey);

  const items = data.items.filter((item) => item.snippet.resourceId?.kind === 'youtube#video');
  const videoIds = items.map((item) => item.snippet.resourceId.videoId).join(',');

  if (!videoIds) return [];

  // Fetch durations in one batched call (1 API unit)
  const detailData = await ytFetch('videos', {
    part: 'contentDetails',
    id: videoIds,
  }, apiKey);

  const durationMap = {};
  (detailData.items || []).forEach((v) => {
    durationMap[v.id] = parseDuration(v.contentDetails?.duration);
  });

  return items
    .filter((item) => {
      const dur = durationMap[item.snippet.resourceId.videoId] || 999;
      return dur >= 180; // exclude Shorts and videos under 3 minutes
    })
    .slice(0, maxResults)
    .map((item) => {
      const videoId = item.snippet.resourceId.videoId;
      return {
        videoId,
        title: item.snippet.title,
        thumbnail:
          item.snippet.thumbnails?.maxres?.url ||
          item.snippet.thumbnails?.high?.url ||
          item.snippet.thumbnails?.medium?.url ||
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
        publishedAt: item.snippet.publishedAt,
        channelId: item.snippet.channelId,
        channelName: item.snippet.channelTitle,
        duration: durationMap[videoId] || 0,
      };
    });
}

// Get the uploads playlist ID for a channel (if not already known)
export async function getUploadsPlaylistId(channelId, apiKey) {
  const data = await ytFetch('channels', {
    part: 'contentDetails',
    id: channelId,
  }, apiKey);
  return data.items?.[0]?.contentDetails?.relatedPlaylists?.uploads || null;
}

// Format seconds to M:SS or H:MM:SS
export function formatDuration(seconds) {
  if (!seconds) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

// Format relative time
export function timeAgo(isoDate) {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}
