import React from 'react';

export default function ErrorState({ message, onRetry, url }) {
  return (
    <section className="error-section">
      <div className="error-content animate-scale-in">
        <div className="error-icon-wrapper">
          <div className="error-icon-ring">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#ff6b6b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
        </div>

        <h2 className="error-title">Something Went Wrong</h2>
        <p className="error-description">{message}</p>

        {url && (
          <div className="error-url-box">
            <span className="error-url-label">Video URL</span>
            <span className="error-url-value">{url}</span>
          </div>
        )}

        <div className="error-actions">
          <button className="error-retry-btn" onClick={onRetry}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            Try Again
          </button>
        </div>

        <div className="error-tips">
          <h4 className="tips-title">💡 Quick Tips</h4>
          <ul className="tips-list">
            <li>Make sure the TikTok video is public and accessible</li>
            <li>Check that the URL format is correct (e.g., tiktok.com/@user/video/...)</li>
            <li>The app is currently using mock data — set up the TikTok API for real comments</li>
          </ul>
        </div>
      </div>

      <style>{`
        .error-section {
          width: 100%;
          padding: 60px 0;
          display: flex;
          justify-content: center;
        }

        .error-content {
          width: 100%;
          max-width: 460px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .error-icon-wrapper {
          margin-bottom: 24px;
        }

        .error-icon-ring {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: rgba(255, 107, 107, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid rgba(255, 107, 107, 0.2);
        }

        .error-title {
          font-size: 22px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .error-description {
          font-size: 15px;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 24px;
        }

        .error-url-box {
          padding: 12px 16px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          width: 100%;
          margin-bottom: 24px;
          text-align: left;
        }

        .error-url-label {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }

        .error-url-value {
          font-size: 13px;
          color: var(--text-secondary);
          word-break: break-all;
        }

        .error-actions {
          width: 100%;
          margin-bottom: 32px;
        }

        .error-retry-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 14px 24px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          color: var(--text-primary);
          font-size: 15px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.3s;
        }

        .error-retry-btn:hover {
          border-color: var(--border-hover);
          background: var(--bg-elevated);
          transform: translateY(-2px);
        }

        .error-tips {
          width: 100%;
          padding: 20px 24px;
          background: rgba(0, 242, 234, 0.04);
          border: 1px solid rgba(0, 242, 234, 0.1);
          border-radius: var(--radius-md);
          text-align: left;
        }

        .tips-title {
          font-size: 14px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 12px;
        }

        .tips-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .tips-list li {
          font-size: 13px;
          color: var(--text-secondary);
          padding-left: 16px;
          position: relative;
          line-height: 1.5;
        }

        .tips-list li::before {
          content: '→';
          position: absolute;
          left: 0;
          color: var(--accent-teal);
        }
      `}</style>
    </section>
  );
}
