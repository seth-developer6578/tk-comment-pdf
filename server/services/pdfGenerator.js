const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

/**
 * Find Chrome/Chromium executable on the system
 * Tries common installation paths for Windows, macOS, and Linux
 */
function findChromePath() {
  // Check PUPPETEER_EXECUTABLE_PATH env var first (highest priority)
  if (process.env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(process.env.PUPPETEER_EXECUTABLE_PATH)) {
    return process.env.PUPPETEER_EXECUTABLE_PATH;
  }

  const userProfile = process.env.USERPROFILE || '';
  const localAppData = process.env.LOCALAPPDATA || path.join(userProfile, 'AppData', 'Local');

  // Check common Windows paths
  const windowsPaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    path.join(localAppData, 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(userProfile, 'AppData\\Local\\Google\\Chrome\\Application\\chrome.exe'),
    // Chromium / Brave / Edge fallbacks
    'C:\\Program Files\\Chromium\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    path.join(localAppData, 'Microsoft\\Edge\\Application\\msedge.exe'),
  ];

  for (const p of windowsPaths) {
    if (fs.existsSync(p)) return p;
  }

  // Check common macOS path
  const macPath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  if (fs.existsSync(macPath)) return macPath;

  // Check common Linux paths
  const linuxPaths = [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/snap/bin/chromium',
  ];

  for (const p of linuxPaths) {
    if (fs.existsSync(p)) return p;
  }

  return null;
}

/**
 * Generate an HTML string for the PDF report
 */
function buildReportHtml(data) {
  const { videoInfo, comments, stats } = data;
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const commentsHtml = comments
    .map(
      (comment, index) => `
    <div class="comment-card">
      <div class="comment-header">
        <div class="avatar">${comment.username.charAt(1).toUpperCase()}</div>
        <div class="comment-meta">
          <span class="username">${comment.username}</span>
          <span class="timeago">${comment.timeAgo || 'recent'}</span>
        </div>
        <div class="likes-badge">
          <span class="heart">♥</span>
          ${comment.likes.toLocaleString()}
        </div>
      </div>
      <p class="comment-text">${escapeHtml(comment.text)}</p>
      <div class="comment-footer">
        <span class="replies">💬 ${comment.replies || 0} replies</span>
      </div>
      ${index < comments.length - 1 ? '<div class="divider"></div>' : ''}
    </div>
  `
    )
    .join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: linear-gradient(135deg, #0f0f23 0%, #1a1a3e 100%);
      color: #e0e0e0;
      padding: 0;
      margin: 0;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 32px;
    }
    
    /* Cover Page */
    .cover-page {
      text-align: center;
      padding: 80px 32px 60px;
      page-break-after: always;
      position: relative;
    }
    
    .cover-page::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: linear-gradient(90deg, #ff0050, #00f2ea, #ff0050);
      background-size: 200% 100%;
    }
    
    .logo-icon {
      font-size: 72px;
      margin-bottom: 24px;
      display: block;
    }
    
    .cover-title {
      font-size: 42px;
      font-weight: 800;
      background: linear-gradient(135deg, #ff0050 0%, #ff6b35 50%, #00f2ea 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 16px;
      line-height: 1.2;
    }
    
    .cover-subtitle {
      font-size: 18px;
      color: #8888aa;
      margin-bottom: 48px;
      font-weight: 400;
    }
    
    .cover-stats {
      display: flex;
      justify-content: center;
      gap: 32px;
      margin-bottom: 40px;
      flex-wrap: wrap;
    }
    
    .stat-item {
      text-align: center;
    }
    
    .stat-number {
      font-size: 32px;
      font-weight: 700;
      color: #ffffff;
      display: block;
    }
    
    .stat-label {
      font-size: 13px;
      color: #8888aa;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-top: 4px;
    }
    
    .video-link-box {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 12px;
      padding: 16px 24px;
      display: inline-block;
      word-break: break-all;
      font-size: 13px;
      color: #00f2ea;
      max-width: 100%;
      margin-top: 16px;
    }
    
    .date-badge {
      display: inline-block;
      margin-top: 32px;
      padding: 8px 20px;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 20px;
      font-size: 13px;
      color: #6666aa;
    }
    
    /* Header for each page */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 32px 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      margin-bottom: 24px;
    }
    
    .page-header .brand {
      font-size: 14px;
      font-weight: 600;
      background: linear-gradient(90deg, #ff0050, #00f2ea);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .page-header .page-info {
      font-size: 12px;
      color: #5555aa;
    }
    
    /* Section Title */
    .section-title {
      font-size: 24px;
      font-weight: 700;
      color: #ffffff;
      margin-bottom: 8px;
      display: flex;
      align-items: center;
      gap: 12px;
    }
    
    .section-subtitle {
      font-size: 14px;
      color: #6666aa;
      margin-bottom: 32px;
    }
    
    .comments-count {
      display: inline-block;
      padding: 4px 14px;
      background: linear-gradient(135deg, rgba(255, 0, 80, 0.2), rgba(0, 242, 234, 0.2));
      border-radius: 16px;
      font-size: 13px;
      font-weight: 600;
      color: #00f2ea;
    }
    
    /* Comment Cards */
    .comments-list {
      padding: 0 32px;
    }
    
    .comment-card {
      padding: 20px 0;
    }
    
    .comment-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    
    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #ff0050, #ff6b35);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 16px;
      color: white;
      flex-shrink: 0;
    }
    
    .comment-meta {
      flex: 1;
    }
    
    .username {
      font-weight: 600;
      font-size: 14px;
      color: #ffffff;
      display: block;
    }
    
    .timeago {
      font-size: 12px;
      color: #5555aa;
    }
    
    .likes-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #ff6b6b;
      font-weight: 500;
      padding: 6px 12px;
      background: rgba(255, 107, 107, 0.1);
      border-radius: 16px;
    }
    
    .heart {
      font-size: 14px;
    }
    
    .comment-text {
      font-size: 15px;
      line-height: 1.7;
      color: #c8c8e0;
      padding-left: 52px;
      margin-bottom: 8px;
    }
    
    .comment-footer {
      padding-left: 52px;
    }
    
    .replies {
      font-size: 12px;
      color: #5555aa;
    }
    
    .divider {
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.08), transparent);
      margin: 0;
    }
    
    /* Stats Summary Section */
    .stats-section {
      padding: 40px 32px;
      page-break-before: always;
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-top: 24px;
    }
    
    .stat-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 16px;
      padding: 24px;
      text-align: center;
    }
    
    .stat-card .value {
      font-size: 28px;
      font-weight: 700;
      color: #ffffff;
      display: block;
    }
    
    .stat-card .label {
      font-size: 12px;
      color: #6666aa;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-top: 6px;
    }
    
    /* Footer */
    .footer {
      text-align: center;
      padding: 40px 32px;
      border-top: 1px solid rgba(255, 255, 255, 0.06);
      margin-top: 40px;
    }
    
    .footer p {
      font-size: 12px;
      color: #4444aa;
    }
    
    .footer .generated-by {
      font-size: 13px;
      color: #6666aa;
      margin-top: 4px;
    }
    
    @page {
      margin: 0;
      size: A4;
    }
  </style>
</head>
<body>
  <!-- Cover Page -->
  <div class="cover-page">
    <span class="logo-icon">📱</span>
    <h1 class="cover-title">TikTok Comments<br>Report</h1>
    <p class="cover-subtitle">A comprehensive breakdown of audience engagement</p>
    
    <div class="cover-stats">
      <div class="stat-item">
        <span class="stat-number">${stats.totalComments.toLocaleString()}</span>
        <span class="stat-label">Total Comments</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${stats.fetchedComments}</span>
        <span class="stat-label">In This Report</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${(videoInfo.likes || 0).toLocaleString()}</span>
        <span class="stat-label">Video Likes</span>
      </div>
      <div class="stat-item">
        <span class="stat-number">${(videoInfo.shares || 0).toLocaleString()}</span>
        <span class="stat-label">Shares</span>
      </div>
    </div>
    
    <div class="video-link-box">
      ${escapeHtml(videoInfo.url || videoInfo.shareUrl || videoInfo.link || '')}
    </div>
    
    <div class="date-badge">
      📅 Generated on ${generatedDate}
    </div>
  </div>
  
  <!-- Comments Section -->
  <div class="page-header">
    <span class="brand">✦ TK Comment Report</span>
    <span class="page-info">    by ${escapeHtml(videoInfo.author || '@tiktok')}</span>
  </div>
  
  <div style="padding: 0 32px;">
    <h2 class="section-title">
      💬 Top Comments
      <span class="comments-count">${comments.length}</span>
    </h2>
    <p class="section-subtitle">
      ${stats.topComment ? '🏆 ' + stats.topComment : 'Latest comments from the community'}
    </p>
  </div>
  
  <div class="comments-list">
    ${commentsHtml}
  </div>
  
  <!-- Stats Summary -->
  <div class="stats-section">
    <h2 class="section-title">📊 Engagement Summary</h2>
    <p class="section-subtitle">Key metrics at a glance</p>
    
    <div class="stats-grid">
      <div class="stat-card">
        <span class="value">${stats.fetchedComments}</span>
        <span class="label">Comments Reviewed</span>
      </div>
      <div class="stat-card">
        <span class="value">${stats.totalComments.toLocaleString()}</span>
        <span class="label">Total Comments</span>
      </div>
      <div class="stat-card">
        <span class="value">${(stats.averageLikes || 0).toLocaleString()}</span>
        <span class="label">Avg Likes Per Comment</span>
      </div>
      <div class="stat-card">
        <span class="value">${(videoInfo.likes || 0).toLocaleString()}</span>
        <span class="label">Video Likes</span>
      </div>
    </div>
  </div>
  
  <!-- Footer -->
  <div class="footer">
    <p>Generated by TK Comment to PDF</p>
    <p class="generated-by">${generatedDate}</p>
  </div>
</body>
</html>`;
}

/**
 * Escape HTML special characters
 */
function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Generate a PDF from TikTok comment data
 * @param {Object} data - The comment data from tiktokService
 * @returns {Promise<Buffer>} The PDF as a buffer
 */
async function generatePdf(data) {
  const html = buildReportHtml(data);

  // Auto-detect Chrome/Chromium on the system
  const chromePath = findChromePath();
  const launchOptions = {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  };

  if (chromePath) {
    launchOptions.executablePath = chromePath;
    console.log(`🔍 Using Chrome at: ${chromePath}`);
  } else {
    console.warn('⚠️  No local Chrome found, falling back to Puppeteer default');
  }

  const browser = await puppeteer.launch(launchOptions);

  try {
    const page = await browser.newPage();

    // Set content and wait for fonts to load
    await page.setContent(html, {
      waitUntil: 'networkidle0',
      timeout: 30000,
    });

    // Wait for fonts to render with a timeout fallback
    await Promise.race([
      page.evaluate(() => document.fonts.ready),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: { top: '0px', right: '0px', bottom: '0px', left: '0px' },
      printBackground: true,
      displayHeaderFooter: false,
      preferCSSPageSize: true,
    });

    return pdfBuffer;
  } finally {
    await browser.close();
  }
}

module.exports = { generatePdf };
