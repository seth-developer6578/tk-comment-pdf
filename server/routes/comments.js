const express = require('express');
const router = express.Router();
const tiktokService = require('../services/tiktok');

// POST /api/comments/fetch
// Body: { url: "...", maxComments: 200 }
router.post('/fetch', async (req, res) => {
  try {
    const { url, maxComments } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a TikTok video URL',
      });
    }

    // Validate TikTok URL
    const tiktokRegex = /^(https?:\/\/)?(www\.)?(tiktok\.com|vm\.tiktok\.com)\/.+/i;
    if (!tiktokRegex.test(url.trim())) {
      return res.status(400).json({
        success: false,
        error: 'Please enter a valid TikTok video URL',
      });
    }

    console.log(`📱 Fetching comments for: ${url}`);

    const result = await tiktokService.fetchComments(url, {
      maxComments: Math.min(maxComments || 200, 500),
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('❌ Error fetching comments:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch comments from TikTok',
    });
  }
});

module.exports = router;
