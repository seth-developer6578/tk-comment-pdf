const axios = require('axios');

// ============================================================
// TikTok Comment Service
// Supports multiple RapidAPI providers with data normalization
// ============================================================

const TIKTOK_SOURCE = process.env.TIKTOK_SOURCE || 'mock';

// ------------------------------------------------------------------
// Provider Configurations
// Add new providers here. Each needs:
//   name          - Display name for logs
//   endpointPath  - The API endpoint path (e.g., /video/comments)
//   paramName     - The parameter name for the video ID
//   normalizeResp - Function that maps raw API response to our format
// ------------------------------------------------------------------
const API_PROVIDERS = {
  'scraptik': {
    name: 'ScrapTik',
    endpointPath: '/list-comments',
    paramName: 'aweme_id',
    normalizeResp: normalizeScrapTik,
  },
  'socialdata': {
    name: 'SocialData.tok',
    endpointPath: '/comments/list',
    paramName: 'url',
    normalizeResp: normalizeSocialData,
  },
  'tiktok-scraper': {
    name: 'TikTok Scraper',
    endpointPath: '/video/comments',
    paramName: 'url',
    normalizeResp: normalizeGeneric,
  },
};

// Determine which provider to use from .env (default: scraptik)
const ACTIVE_PROVIDER = process.env.RAPIDAPI_PROVIDER || 'scraptik';

// ------------------------------------------------------------------
// Response Normalizers — Map each provider's response to our format
// ------------------------------------------------------------------

/**
 * Normalize ScrapTik API response
 * ScrapTik endpoint /list-comments returns:
 * {
 *   comments: [{ cid, text, digg_count, create_time, reply_comment_total, user: { unique_id, nickname, avatar_thumb: { url_list: [...] } } }],
 *   total: 138,
 *   cursor: 0,
 *   has_more: 1
 * }
 */
function normalizeScrapTik(raw) {
  const comments = [];
  const rawComments = raw?.comments || [];

  for (const c of rawComments) {
    comments.push({
      id: c.cid || c.id || c.comment_id || String(Math.random()),
      username: c.user?.unique_id
        ? `@${c.user.unique_id}`
        : c.user?.nickname || c.username || '@unknown',
      avatar: c.user?.avatar_thumb?.url_list?.[0] || c.user?.avatar || null,
      text: c.text || c.content || '',
      likes: c.digg_count || c.likes || 0,
      replies: c.reply_comment_total || c.reply_count || 0,
      timestamp: c.create_time
        ? c.create_time * 1000
        : c.timestamp || Date.now(),
      timeAgo: c.create_time
        ? timeAgo(c.create_time * 1000)
        : c.timeAgo || 'recent',
    });
  }

  const totalComments = raw.total || comments.length;

  // Extract the raw video ID from whatever was passed in
  const rawId = raw.aweme_id || raw.video_id || '';

  return {
    videoInfo: {
      id: rawId,
      url: '', // Will be set to the original URL later
      author: '', // Will try to extract from URL later
      description: '',
      likes: 0,
      comments: totalComments,
      shares: 0,
    },
    comments,
    stats: {
      totalComments,
      fetchedComments: comments.length,
      averageLikes: comments.length
        ? Math.round(comments.reduce((s, c) => s + c.likes, 0) / comments.length)
        : 0,
      topComment: comments.length
        ? (() => {
            const sorted = [...comments].sort((a, b) => b.likes - a.likes);
            return `${sorted[0].username} with ${sorted[0].likes.toLocaleString()} likes`;
          })()
        : 'No comments found',
    },
  };
}

/**
 * Normalize SocialData.tok API response
 */
function normalizeSocialData(raw) {
  const comments = [];
  const rawComments = raw?.data?.comments || raw?.comments || raw?.comment_list || [];
  const videoInfo = raw?.data?.video || raw?.video || {};

  for (const c of rawComments) {
    comments.push({
      id: c.id || c.comment_id || String(Math.random()),
      username: c.user?.unique_id
        ? `@${c.user.unique_id}`
        : c.user?.nickname || c.username || '@unknown',
      avatar: c.user?.avatar?.url_list?.[0] || c.user?.avatar || null,
      text: c.text || c.content || '',
      likes: c.digg_count || c.likes || 0,
      replies: c.reply_count || c.replies?.length || 0,
      timestamp: c.create_time ? c.create_time * 1000 : Date.now(),
      timeAgo: c.create_time ? timeAgo(c.create_time * 1000) : 'recent',
    });
  }

  return {
    videoInfo: {
      id: videoInfo.id || videoInfo.video_id || '',
      url: videoInfo.share_url || videoInfo.url || '',
      author: videoInfo.author?.unique_id
        ? `@${videoInfo.author.unique_id}`
        : videoInfo.author?.nickname || videoInfo.author || '@tiktok',
      description: videoInfo.desc || videoInfo.description || '',
      likes: videoInfo.digg_count || videoInfo.likes || 0,
      comments: videoInfo.comment_count || videoInfo.totalComments || comments.length,
      shares: videoInfo.share_count || videoInfo.shares || 0,
    },
    comments,
    stats: {
      totalComments: videoInfo.comment_count || videoInfo.totalComments || comments.length,
      fetchedComments: comments.length,
      averageLikes: comments.length
        ? Math.round(comments.reduce((s, c) => s + c.likes, 0) / comments.length)
        : 0,
      topComment: comments.length
        ? (() => {
            const sorted = [...comments].sort((a, b) => b.likes - a.likes);
            return `${sorted[0].username} with ${sorted[0].likes.toLocaleString()} likes`;
          })()
        : 'No comments found',
    },
  };
}

/**
 * Generic fallback normalizer — tries common data shapes
 */
function normalizeGeneric(raw) {
  // Try different common response structures
  const data = raw?.data || raw;
  const rawComments =
    data?.comments ||
    data?.comment_list ||
    data?.items ||
    data?.list ||
    data?.data ||
    [];

  // Handle array directly
  const commentsArr = Array.isArray(rawComments)
    ? rawComments
    : Array.isArray(data)
    ? data
    : [];

  const comments = commentsArr.map((c) => ({
    id: c.id || c.comment_id || String(Math.random()),
    username: c.user?.unique_id
      ? `@${c.user.unique_id}`
      : c.user?.nickname || c.username || c.author || '@unknown',
    avatar: c.user?.avatar_thumb?.url_list?.[0] || c.user?.avatar || c.avatar || null,
    text: c.text || c.content || c.comment || '',
    likes: c.digg_count || c.like_count || c.likes || 0,
    replies: c.reply_comment_total || c.reply_count || c.replies || 0,
    timestamp: c.create_time ? c.create_time * 1000 : Date.now(),
    timeAgo: c.create_time ? timeAgo(c.create_time * 1000) : 'recent',
  }));

  return {
    videoInfo: {
      id: data.id || data.video_id || data.aweme_id || '',
      url: data.share_url || data.url || '',
      author:
        data.author?.unique_id
          ? `@${data.author.unique_id}`
          : data.author?.nickname || data.author || '@tiktok',
      description: data.desc || data.description || '',
      likes: data.digg_count || data.likes || data.statistics?.digg_count || 0,
      comments:
        data.comment_count ||
        data.totalComments ||
        data.statistics?.comment_count ||
        comments.length,
      shares:
        data.share_count ||
        data.shares ||
        data.statistics?.share_count ||
        0,
    },
    comments,
    stats: {
      totalComments:
        data.comment_count ||
        data.totalComments ||
        data.statistics?.comment_count ||
        comments.length,
      fetchedComments: comments.length,
      averageLikes: comments.length
        ? Math.round(comments.reduce((s, c) => s + c.likes, 0) / comments.length)
        : 0,
      topComment: comments.length
        ? (() => {
            const sorted = [...comments].sort((a, b) => b.likes - a.likes);
            return `${sorted[0].username} with ${sorted[0].likes.toLocaleString()} likes`;
          })()
        : 'No comments found',
    },
  };
}

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------

/**
 * Format a timestamp as a human-readable "time ago" string
 */
function timeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

/**
 * Extract a TikTok video ID from various URL formats
 */
function extractVideoId(url) {
  // Standard format: tiktok.com/@user/video/123456789
  let match = url.match(/\/video\/(\d+)/);
  if (match) return match[1];

  // Short format: vm.tiktok.com/abc123
  match = url.match(/vm\.tiktok\.com\/(\w+)/);
  if (match) return match[1];

  // Just return the last path segment as fallback
  const segments = url.replace(/\/+$/, '').split('/');
  return segments[segments.length - 1];
}

// ------------------------------------------------------------------
// Mock Data Generator (kept for development/demo)
// ------------------------------------------------------------------

function generateMockComments(videoUrl) {
  const videoId = videoUrl.split('/').pop() || 'unknown';
  const now = Date.now();

  return {
    videoInfo: {
      id: videoId,
      url: videoUrl,
      author: '@creator',
      description: 'Check out this amazing TikTok video! 🎬',
      likes: 84729,
      comments: 1523,
      shares: 3210,
    },
    comments: [
      { id: '1', username: '@creative_designer', avatar: null, text: 'This is absolutely incredible! The way you edited this is next level 🔥🔥', likes: 1243, replies: 12, timestamp: now - 3600000, timeAgo: '1h ago' },
      { id: '2', username: '@tech_enthusiast', avatar: null, text: 'I need to know what software you used for this! Been trying to achieve this effect for weeks.', likes: 892, replies: 5, timestamp: now - 7200000, timeAgo: '2h ago' },
      { id: '3', username: '@music_lover_42', avatar: null, text: 'The sound design in this is perfection 👌 Every beat drop lines up perfectly with the visuals.', likes: 567, replies: 3, timestamp: now - 10800000, timeAgo: '3h ago' },
      { id: '4', username: '@travel_bug', avatar: null, text: 'Where was this filmed? The scenery is breathtaking! Adding this to my bucket list ✈️', likes: 445, replies: 8, timestamp: now - 14400000, timeAgo: '4h ago' },
      { id: '5', username: '@photography_pro', avatar: null, text: 'The color grading is insane! Would love to see a tutorial on how you achieved this look.', likes: 389, replies: 6, timestamp: now - 18000000, timeAgo: '5h ago' },
      { id: '6', username: '@vibes_only', avatar: null, text: 'This gave me chills fr. The vibes are immaculate 🎯', likes: 312, replies: 2, timestamp: now - 21600000, timeAgo: '6h ago' },
      { id: '7', username: '@digital_artist', avatar: null, text: "Bro really said \"let me show them how it's done\" and delivered 100% 💯", likes: 278, replies: 4, timestamp: now - 25200000, timeAgo: '7h ago' },
      { id: '8', username: '@foodie_adventures', avatar: null, text: 'Okay but can we talk about the thumbnail? That alone deserves an award 🏆', likes: 234, replies: 1, timestamp: now - 28800000, timeAgo: '8h ago' },
      { id: '9', username: '@motivation_guru', avatar: null, text: 'This kind of content is what keeps me going. Pure creativity and passion right here.', likes: 198, replies: 3, timestamp: now - 32400000, timeAgo: '9h ago' },
      { id: '10', username: '@gaming_legends', avatar: null, text: 'The transition at 0:23 is SMOOTH. Had to watch it 5 times to figure out how you did it.', likes: 167, replies: 7, timestamp: now - 36000000, timeAgo: '10h ago' },
      { id: '11', username: '@fitness_journey', avatar: null, text: 'Saving this for inspiration! My content needs this level of energy 💪', likes: 145, replies: 2, timestamp: now - 39600000, timeAgo: '11h ago' },
      { id: '12', username: '@comedy_gold', avatar: null, text: 'The ending caught me off guard LMAOOO 🤣🤣🤣', likes: 423, replies: 9, timestamp: now - 43200000, timeAgo: '12h ago' },
      { id: '13', username: '@wildlife_lover', avatar: null, text: 'Nature is amazing and you captured it perfectly. The drone shots are stunning!', likes: 112, replies: 1, timestamp: now - 46800000, timeAgo: '13h ago' },
      { id: '14', username: '@fashion_icon', avatar: null, text: 'The aesthetic is everything. Love the color palette you chose for this piece.', likes: 234, replies: 4, timestamp: now - 50400000, timeAgo: '14h ago' },
      { id: '15', username: '@pet_stories', avatar: null, text: 'Wait, did I just see a cat at 0:45? That made the whole video 10x better 😸', likes: 567, replies: 11, timestamp: now - 54000000, timeAgo: '15h ago' },
    ],
    stats: {
      totalComments: 1523,
      fetchedComments: 15,
      averageLikes: 389,
      topComment: '@creative_designer with 1,243 likes',
    },
  };
}

// ------------------------------------------------------------------
// API Fetcher
// ------------------------------------------------------------------

/**
 * Fetch a single page of comments from the configured RapidAPI provider
 */
async function fetchCommentPage(videoUrl, cursor = 0) {
  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_HOST;
  const provider = API_PROVIDERS[ACTIVE_PROVIDER];

  const videoId = extractVideoId(videoUrl);

  const response = await axios({
    method: 'GET',
    url: `https://${apiHost}${provider.endpointPath}`,
    params: {
      [provider.paramName]: videoId,
      count: 50,
      cursor,
    },
    headers: {
      'X-RapidAPI-Key': apiKey,
      'X-RapidAPI-Host': apiHost,
    },
    timeout: 30000,
  });

  return {
    data: response.data,
    cursor: response.data.cursor,
    hasMore: response.data.has_more === 1 || response.data.has_more === true,
    total: response.data.total || 0,
  };
}

/**
 * Fetch comments from the configured RapidAPI provider with pagination
 * @param {string} videoUrl
 * @param {Object} options
 * @param {number} options.maxComments - Max comments to fetch (default 200, max 500)
 */
async function fetchCommentsFromAPI(videoUrl, options = {}) {
  const maxComments = Math.min(options.maxComments || 200, 500);
  const apiKey = process.env.RAPIDAPI_KEY;
  const apiHost = process.env.RAPIDAPI_HOST;

  if (!apiKey) {
    throw new Error(
      'RAPIDAPI_KEY not configured. Set it in your .env file or switch TIKTOK_SOURCE=mock for demo mode.\n' +
      'Get a free API key at: https://rapidapi.com/search/tiktok'
    );
  }

  const provider = API_PROVIDERS[ACTIVE_PROVIDER];
  if (!provider) {
    throw new Error(
      `Unknown API provider "${ACTIVE_PROVIDER}". Available: ${Object.keys(API_PROVIDERS).join(', ')}`
    );
  }

  console.log(`🌐 Using provider: ${provider.name} (${apiHost}) — fetching up to ${maxComments} comments`);

  let allComments = [];
  let cursor = 0;
  let pageNum = 0;
  const maxPages = Math.ceil(maxComments / 50);

  while (pageNum < maxPages) {
    pageNum++;
    console.log(`📡 Fetching page ${pageNum} (cursor=${cursor})...`);

    try {
      const page = await fetchCommentPage(videoUrl, cursor);
      const normalized = provider.normalizeResp(page.data);

      allComments = allComments.concat(normalized.comments);

      console.log(`   Got ${normalized.comments.length} comments on this page (total: ${allComments.length})`);

      if (!page.hasMore || allComments.length >= maxComments) {
        break;
      }

      cursor = page.cursor;

      // Small delay between pages to avoid rate limiting
      if (pageNum < maxPages && page.hasMore) {
        await new Promise(r => setTimeout(r, 500));
      }
    } catch (pageError) {
      // If we already got some comments, don't fail entirely
      if (allComments.length > 0) {
        console.warn(`⚠️  Page ${pageNum} failed, but we have ${allComments.length} comments already`);
        break;
      }
      throw pageError;
    }
  }

  console.log(`✅ Fetched ${allComments.length} comments successfully`);

  // Build result using the normalized format
  const result = {
    videoInfo: {
      id: '',
      url: videoUrl,
      author: '',
      description: '',
      likes: 0,
      comments: 0,
      shares: 0,
    },
    comments: allComments,
    stats: {
      totalComments: allComments.length,
      fetchedComments: allComments.length,
      averageLikes: allComments.length
        ? Math.round(allComments.reduce((s, c) => s + c.likes, 0) / allComments.length)
        : 0,
      topComment: allComments.length
        ? (() => {
            const sorted = [...allComments].sort((a, b) => b.likes - a.likes);
            return `${sorted[0].username} with ${sorted[0].likes.toLocaleString()} likes`;
          })()
        : 'No comments found',
    },
  };

  // Extract the author's username from the URL
  const authorMatch = videoUrl.match(/tiktok\.com\/@([\w.]+)/);
  result.videoInfo.author = authorMatch ? '@' + authorMatch[1] : '@tiktok_video';

  return result;
}

// ------------------------------------------------------------------
// Public API
// ------------------------------------------------------------------

/**
 * Main entry point — fetch TikTok comments from mock data or real API
 * @param {string} videoUrl
 * @param {Object} [options]
 * @param {number} [options.maxComments] - Max comments to fetch (default 200)
 */
async function fetchComments(videoUrl, options = {}) {
  if (TIKTOK_SOURCE === 'mock') {
    console.log(
      '📦 Using mock data. To use real data:\n' +
      '  1. Get a free API key: https://rapidapi.com/search/tiktok\n' +
      '  2. Set TIKTOK_SOURCE=api and RAPIDAPI_KEY in server/.env'
    );
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return generateMockComments(videoUrl);
  }

  return await fetchCommentsFromAPI(videoUrl, options);
}

module.exports = { fetchComments };
