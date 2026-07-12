const express = require('express');
const router = express.Router();
const tiktokService = require('../services/tiktok');
const { generatePdf } = require('../services/pdfGenerator');
const { v4: uuidv4 } = require('uuid');

// POST /api/pdf/generate
// Body: { url: "...", maxComments: 200, sortBy: "newest", search: "...", minLikes: 0 }
router.post('/generate', async (req, res) => {
  try {
    const { url, maxComments, sortBy = 'newest', search, minLikes, maxLikes } = req.body;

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

    console.log(`📄 Generating PDF for: ${url}`);

    // Fetch comments
    const rawData = await tiktokService.fetchComments(url, {
      maxComments: Math.min(maxComments || 200, 500),
    });

    // Apply filters & sorting
    let filtered = [...rawData.comments];

    // Text search
    if (search && search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(c => c.text.toLowerCase().includes(q));
    }

    // Min likes filter
    if (minLikes !== undefined && minLikes !== null && minLikes !== '') {
      filtered = filtered.filter(c => c.likes >= Number(minLikes));
    }

    // Max likes filter
    if (maxLikes !== undefined && maxLikes !== null && maxLikes !== '') {
      filtered = filtered.filter(c => c.likes <= Number(maxLikes));
    }

    // Sort
    if (sortBy === 'newest') {
      filtered.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === 'oldest') {
      filtered.sort((a, b) => a.timestamp - b.timestamp);
    } else if (sortBy === 'most_liked') {
      filtered.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === 'least_liked') {
      filtered.sort((a, b) => a.likes - b.likes);
    }

    // Recalculate stats for filtered data
    const data = {
      ...rawData,
      comments: filtered,
      stats: {
        ...rawData.stats,
        fetchedComments: filtered.length,
        averageLikes: filtered.length
          ? Math.round(filtered.reduce((s, c) => s + c.likes, 0) / filtered.length)
          : 0,
        topComment: filtered.length
          ? (() => {
              const sorted = [...filtered].sort((a, b) => b.likes - a.likes);
              return `${sorted[0].username} with ${sorted[0].likes.toLocaleString()} likes`;
            })()
          : 'No matching comments',
      },
    };

    // Generate PDF
    const pdfBuffer = await generatePdf(data);

    // Generate unique filename
    const filename = `tiktok-comments-${uuidv4().slice(0, 8)}.pdf`;

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    res.send(pdfBuffer);
  } catch (error) {
    console.error('❌ Error generating PDF:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate PDF',
    });
  }
});

module.exports = router;
