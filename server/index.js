require('dotenv').config();

// ============================================================
// DNS Configuration
// Add reliable fallback DNS servers (Google, Cloudflare)
// in case the system DNS is unreliable.
// ============================================================
const dns = require('dns');
try {
  const currentServers = dns.getServers();
  const hasReliableDns = currentServers.some(
    (s) => s === '8.8.8.8' || s === '8.8.4.4' || s === '1.1.1.1' || s === '1.0.0.1'
  );
  if (!hasReliableDns) {
    dns.setServers([...currentServers, '8.8.8.8', '1.1.1.1']);
    console.log('🌐 Added fallback DNS servers (8.8.8.8, 1.1.1.1)');
  }
} catch (e) {
  // DNS configuration not supported in all environments
  console.log('🌐 DNS auto-config not available, using system defaults');
}

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const commentsRouter = require('./routes/comments');
const pdfRouter = require('./routes/pdf');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/comments', commentsRouter);
app.use('/api/pdf', pdfRouter);

// Serve static frontend in production (if client/dist exists)
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientBuildPath)) {
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(clientBuildPath, 'index.html'));
    }
  });
  console.log('📁 Serving static frontend from', clientBuildPath);
} else {
  // API-only mode (e.g., Render deployment with frontend on Vercel)
  app.get('/', (req, res) => {
    res.json({
      service: 'TK Comment PDF API',
      status: 'running',
      endpoints: {
        fetchComments: 'POST /api/comments/fetch',
        generatePdf: 'POST /api/pdf/generate',
      },
    });
  });
  console.log('🌐 API-only mode (no static frontend found)');
}

// Fallback for unmatched API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`🚀 TK Comment PDF server running on http://localhost:${PORT}`);
});
