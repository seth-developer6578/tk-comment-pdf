import React, { useState, useMemo } from 'react';
import { apiUrl } from '../config';

export default function Results({ data, onStartOver }) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  // Filter state
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [minLikes, setMinLikes] = useState('');
  const [maxLikes, setMaxLikes] = useState('');

  const { videoInfo, comments: allComments, stats } = data;

  // Apply filters & sorting client-side
  const filteredComments = useMemo(() => {
    let result = [...allComments];

    // Text search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(c => c.text.toLowerCase().includes(q));
    }

    // Min likes
    if (minLikes !== '') {
      result = result.filter(c => c.likes >= Number(minLikes));
    }

    // Max likes
    if (maxLikes !== '') {
      result = result.filter(c => c.likes <= Number(maxLikes));
    }

    // Sort
    if (sortBy === 'newest') {
      result.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => a.timestamp - b.timestamp);
    } else if (sortBy === 'most_liked') {
      result.sort((a, b) => b.likes - a.likes);
    } else if (sortBy === 'least_liked') {
      result.sort((a, b) => a.likes - b.likes);
    }

    return result;
  }, [allComments, sortBy, searchQuery, minLikes, maxLikes]);

  const handleDownload = async () => {
    if (filteredComments.length === 0) {
      setDownloadError('No comments match your filters. Adjust filters and try again.');
      return;
    }

    setDownloading(true);
    try {
      const response = await fetch(apiUrl('/api/pdf/generate'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: videoInfo.url,
          sortBy,
          search: searchQuery || undefined,
          minLikes: minLikes !== '' ? Number(minLikes) : undefined,
          maxLikes: maxLikes !== '' ? Number(maxLikes) : undefined,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to generate PDF');
      }

      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `tiktok-comments-report.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      setDownloaded(true);
      setDownloadError('');
      setTimeout(() => setDownloaded(false), 3000);
    } catch (err) {
      console.error('Download failed:', err);
      setDownloadError(err.message || 'Failed to download PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const hasActiveFilters = searchQuery || minLikes || maxLikes || sortBy !== 'newest';
  const showingCount = filteredComments.length;
  const totalCount = allComments.length;

  return (
    <section className="results-section">
      <div className="results-content animate-slide-up">
        {/* Success Banner */}
        <div className="success-banner">
          <div className="success-icon">✅</div>
          <div>
            <h2 className="success-title">Comments Fetched Successfully!</h2>
            <p className="success-subtitle">
              {totalCount} comments from {videoInfo.author || 'video'} — ready to filter & export
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="filter-bar animate-fade-in-up">
          <div className="filter-row">
            {/* Search */}
            <div className="filter-group search-group">
              <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                className="filter-input"
                placeholder="Search comments..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="filter-clear" onClick={() => setSearchQuery('')}>✕</button>
              )}
            </div>

            {/* Sort */}
            <div className="filter-group">
              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">🕐 Newest First</option>
                <option value="oldest">🕐 Oldest First</option>
                <option value="most_liked">❤️ Most Liked</option>
                <option value="least_liked">❤️ Least Liked</option>
              </select>
            </div>
          </div>

          <div className="filter-row">
            {/* Min Likes */}
            <div className="filter-group">
              <label className="filter-label">Min Likes</label>
              <input
                type="number"
                className="filter-input filter-num"
                placeholder="0"
                min="0"
                value={minLikes}
                onChange={(e) => setMinLikes(e.target.value === '' ? '' : String(Math.max(0, parseInt(e.target.value) || 0)))}
              />
            </div>

            {/* Max Likes */}
            <div className="filter-group">
              <label className="filter-label">Max Likes</label>
              <input
                type="number"
                className="filter-input filter-num"
                placeholder="Any"
                min="0"
                value={maxLikes}
                onChange={(e) => setMaxLikes(e.target.value === '' ? '' : String(Math.max(0, parseInt(e.target.value) || 0)))}
              />
            </div>

            {/* Quick filters */}
            <div className="filter-group quick-filters">
              <label className="filter-label">&nbsp;</label>
              <div className="quick-btns">
                <button
                  className={`quick-btn ${minLikes === '0' && maxLikes === '0' ? 'active' : ''}`}
                  onClick={() => {
                    if (minLikes === '0' && maxLikes === '0') {
                      setMinLikes('');
                      setMaxLikes('');
                    } else {
                      setMinLikes('0');
                      setMaxLikes('0');
                    }
                  }}
                  title="Show only comments with zero likes"
                >
                  🚫 0 Likes
                </button>
              </div>
            </div>
          </div>

          {/* Result count */}
          <div className="filter-count">
            Showing <strong>{showingCount}</strong> of {totalCount} comments
            {hasActiveFilters && (
              <button className="clear-filters-btn" onClick={() => { setSearchQuery(''); setMinLikes(''); setMaxLikes(''); setSortBy('newest'); }}>
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Download Error */}
        {downloadError && (
          <div className="download-error animate-fade-in">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {downloadError}
          </div>
        )}

        {/* Action Buttons */}
        <div className="actions-row">
          <button
            className="download-btn"
            onClick={handleDownload}
            disabled={downloading || filteredComments.length === 0}
          >
            {downloading ? (
              <><div className="btn-spinner"></div>Generating PDF...</>
            ) : downloaded ? (
              <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>Downloaded!</>
            ) : (
              <><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                Download PDF ({showingCount} comments)
              </>
            )}
          </button>
          <button className="secondary-btn" onClick={onStartOver}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
            Start Over
          </button>
        </div>

        {/* Video Info Card */}
        <div className="video-card">
          <div className="video-card-header">
            <span className="video-card-icon">🎬</span>
            <div>
              <div className="video-card-title">{videoInfo.author || 'TikTok Video'}</div>
              <div className="video-card-url">{videoInfo.url}</div>
            </div>
          </div>
          <div className="video-card-stats">
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.totalComments.toLocaleString()}</span>
              <span className="mini-stat-label">Total Comments</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{allComments.length}</span>
              <span className="mini-stat-label">Fetched</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-value">{stats.averageLikes}</span>
              <span className="mini-stat-label">Avg Likes</span>
            </div>
          </div>
        </div>

        {/* Comments Preview */}
        <div className="comments-preview">
          <div className="preview-header">
            <h3 className="preview-title">
              💬 Comments Preview
              <span className="comment-count-badge">{showingCount}</span>
            </h3>
            {filteredComments.length > 0 && (
              <p className="preview-subtitle">{stats.topComment}</p>
            )}
          </div>

          <div className="comments-list">
            {filteredComments.length === 0 ? (
              <div className="no-results">
                <span className="no-results-icon">🔍</span>
                <p className="no-results-text">No comments match your filters</p>
                <button className="clear-filters-btn" onClick={() => { setSearchQuery(''); setMinLikes(''); setMaxLikes(''); }}>
                  Clear filters
                </button>
              </div>
            ) : (
              filteredComments.slice(0, 50).map((comment, index) => (
                <div key={comment.id} className="preview-comment-card" style={{ animationDelay: `${index * 30}ms` }}>
                  <div className="preview-comment-header">
                    <div className="preview-avatar">
                      {comment.username.charAt(1).toUpperCase()}
                    </div>
                    <div className="preview-comment-meta">
                      <span className="preview-username">{comment.username}</span>
                      <span className="preview-time">{comment.timeAgo || 'recent'}</span>
                    </div>
                    <div className="preview-likes">
                      <span className="preview-heart">♥</span>
                      {comment.likes.toLocaleString()}
                    </div>
                  </div>
                  <p className="preview-comment-text">{comment.text}</p>
                  {comment.replies > 0 && (
                    <div className="preview-replies">💬 {comment.replies} replies</div>
                  )}
                </div>
              ))
            )}
            {filteredComments.length > 50 && (
              <div className="show-more">
                Showing 50 of {filteredComments.length} — PDF will include all
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .results-section { width: 100%; padding: 40px 0 60px; display: flex; justify-content: center; }
        .results-content { width: 100%; max-width: 660px; display: flex; flex-direction: column; gap: 20px; }
        .success-banner, .video-card { background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); }

        .success-banner {
          display: flex; align-items: center; gap: 16px; padding: 20px 24px;
          background: rgba(0, 242, 234, 0.06); border-color: rgba(0, 242, 234, 0.15);
          animation: scaleIn 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .success-icon { font-size: 28px; flex-shrink: 0; }
        .success-title { font-size: 18px; font-weight: 600; color: var(--text-primary); margin-bottom: 2px; }
        .success-subtitle { font-size: 14px; color: var(--text-secondary); }

        /* Filter Bar */
        .filter-bar {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 16px 20px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          animation: fadeInUp 0.5s ease-out 0.15s both;
        }
        .filter-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }
        .filter-group.search-group {
          flex: 2;
          position: relative;
        }
        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          pointer-events: none;
        }
        .filter-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: var(--text-muted);
        }
        .filter-input, .filter-select {
          width: 100%;
          padding: 8px 12px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          font-size: 13px;
          font-family: inherit;
          outline: none;
          transition: border-color 0.2s;
        }
        .filter-input:focus, .filter-select:focus {
          border-color: var(--accent-pink);
        }
        .filter-input::placeholder { color: var(--text-muted); }
        .filter-group.search-group .filter-input { padding-left: 36px; }
        .filter-num { max-width: 100px; }
        .filter-select {
          cursor: pointer;
          min-width: 140px;
        }
        .filter-select option { background: var(--bg-secondary); color: var(--text-primary); }
        .filter-clear {
          position: absolute;
          right: 8px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 14px;
          padding: 4px;
          line-height: 1;
        }
        .filter-clear:hover { color: var(--text-primary); }
        .quick-filters { flex: 1; }
        .quick-btns { display: flex; gap: 6px; }
        .quick-btn {
          padding: 6px 12px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-size: 12px;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .quick-btn:hover { border-color: var(--border-hover); color: var(--text-primary); }
        .quick-btn.active {
          background: rgba(255, 0, 80, 0.15);
          border-color: rgba(255, 0, 80, 0.3);
          color: var(--accent-pink);
        }
        .filter-count {
          font-size: 12px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .filter-count strong { color: var(--text-secondary); }
        .clear-filters-btn {
          background: none;
          border: none;
          color: var(--accent-teal);
          font-size: 12px;
          font-family: inherit;
          cursor: pointer;
          padding: 2px 6px;
          border-radius: 4px;
        }
        .clear-filters-btn:hover { background: rgba(0, 242, 234, 0.08); }

        .download-error {
          display: flex; align-items: center; gap: 8px; padding: 12px 16px;
          background: rgba(255, 68, 68, 0.1); border: 1px solid rgba(255, 68, 68, 0.2);
          border-radius: var(--radius-sm); color: #ff6b6b; font-size: 14px;
        }
        .actions-row { display: flex; gap: 12px; animation: fadeInUp 0.5s ease-out 0.2s both; }
        .download-btn, .secondary-btn {
          display: flex; align-items: center; justify-content: center; gap: 10px;
          padding: 14px 24px; border: none; border-radius: var(--radius-md);
          font-size: 15px; font-weight: 600; font-family: inherit;
          cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .download-btn {
          flex: 1; background: var(--gradient-primary); background-size: 200% auto; color: white;
        }
        .download-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(255, 0, 80, 0.3); background-position: right center; }
        .download-btn:disabled { opacity: 0.7; cursor: wait; }
        .secondary-btn { background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-secondary); }
        .secondary-btn:hover { border-color: var(--border-hover); color: var(--text-primary); transform: translateY(-2px); }
        .btn-spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 0.6s linear infinite; }

        .video-card { padding: 20px 24px; animation: fadeInUp 0.5s ease-out 0.3s both; }
        .video-card-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .video-card-icon { font-size: 24px; flex-shrink: 0; }
        .video-card-title { font-size: 14px; font-weight: 600; color: var(--text-primary); }
        .video-card-url { font-size: 12px; color: var(--text-muted); word-break: break-all; margin-top: 2px; }
        .video-card-stats { display: flex; gap: 16px; }
        .mini-stat { flex: 1; text-align: center; padding: 12px; background: rgba(255, 255, 255, 0.03); border-radius: var(--radius-sm); }
        .mini-stat-value { display: block; font-size: 20px; font-weight: 700; color: var(--text-primary); }
        .mini-stat-label { display: block; font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px; }

        .comments-preview { animation: fadeInUp 0.5s ease-out 0.4s both; }
        .preview-header { margin-bottom: 16px; }
        .preview-title { font-size: 18px; font-weight: 700; color: var(--text-primary); display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
        .comment-count-badge {
          display: inline-flex; align-items: center; justify-content: center;
          min-width: 24px; height: 24px; padding: 0 8px;
          background: linear-gradient(135deg, rgba(255, 0, 80, 0.15), rgba(0, 242, 234, 0.15));
          border-radius: 12px; font-size: 12px; font-weight: 600; color: var(--accent-teal);
        }
        .preview-subtitle { font-size: 13px; color: var(--text-muted); }

        .comments-list {
          display: flex; flex-direction: column; gap: 0;
          background: var(--bg-card); border: 1px solid var(--border-color);
          border-radius: var(--radius-md); overflow: hidden;
        }
        .preview-comment-card { padding: 16px 20px; border-bottom: 1px solid var(--border-color); animation: fadeInUp 0.4s ease-out both; }
        .preview-comment-card:last-child { border-bottom: none; }
        .preview-comment-card:hover { background: rgba(255, 255, 255, 0.02); }
        .preview-comment-header { display: flex; align-items: center; gap: 10px; margin-bottom: 8px; }
        .preview-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, var(--accent-pink), var(--accent-orange)); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; color: white; flex-shrink: 0; }
        .preview-comment-meta { flex: 1; }
        .preview-username { font-size: 13px; font-weight: 600; color: var(--text-primary); display: block; }
        .preview-time { font-size: 11px; color: var(--text-muted); }
        .preview-likes { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #ff6b6b; font-weight: 500; }
        .preview-heart { font-size: 13px; }
        .preview-comment-text { font-size: 14px; line-height: 1.6; color: var(--text-secondary); padding-left: 42px; }
        .preview-replies { font-size: 12px; color: var(--text-muted); padding-left: 42px; margin-top: 4px; }

        .no-results { padding: 40px 20px; text-align: center; }
        .no-results-icon { font-size: 32px; display: block; margin-bottom: 12px; }
        .no-results-text { font-size: 14px; color: var(--text-muted); margin-bottom: 12px; }

        .show-more { padding: 12px 20px; text-align: center; font-size: 12px; color: var(--text-muted); background: rgba(255, 255, 255, 0.02); border-top: 1px solid var(--border-color); }

        @media (max-width: 600px) {
          .actions-row { flex-direction: column; }
          .video-card-stats { flex-direction: column; gap: 8px; }
          .filter-row { flex-direction: column; }
          .filter-num { max-width: 100%; }
        }
      `}</style>
    </section>
  );
}
