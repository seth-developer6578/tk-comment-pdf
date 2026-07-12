import React from 'react';

export default function LoadingState({ url, progress }) {
  const displayProgress = Math.min(Math.round(progress), 99);

  return (
    <section className="loading-section">
      <div className="loading-content animate-scale-in">
        <div className="spinner-container">
          <div className="spinner-ring">
            <div className="spinner-ring-inner"></div>
          </div>
          <div className="spinner-icon">📄</div>
        </div>

        <h2 className="loading-title">Generating Your Report</h2>
        <p className="loading-subtitle">
          Fetching comments from TikTok and creating your PDF...
        </p>

        <div className="progress-bar-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${displayProgress}%` }}
            ></div>
          </div>
          <span className="progress-text">{displayProgress}%</span>
        </div>

        <div className="loading-video-info">
          <div className="loading-label">Processing</div>
          <div className="loading-url">{url}</div>
        </div>

        <div className="loading-steps">
          <div className={`step ${progress > 10 ? 'completed' : 'active'}`}>
            <div className="step-indicator">
              {progress > 10 ? '✓' : '●'}
            </div>
            <span>Connecting to TikTok</span>
          </div>
          <div className={`step ${progress > 40 ? 'completed' : progress > 20 ? 'active' : ''}`}>
            <div className="step-indicator">
              {progress > 40 ? '✓' : '●'}
            </div>
            <span>Fetching comments</span>
          </div>
          <div className={`step ${progress > 70 ? 'completed' : progress > 50 ? 'active' : ''}`}>
            <div className="step-indicator">
              {progress > 70 ? '✓' : '●'}
            </div>
            <span>Building PDF layout</span>
          </div>
          <div className={`step ${progress > 90 ? 'completed' : progress > 80 ? 'active' : ''}`}>
            <div className="step-indicator">
              {progress > 90 ? '✓' : '●'}
            </div>
            <span>Finalizing your report</span>
          </div>
        </div>
      </div>

      <style>{`
        .loading-section {
          width: 100%;
          padding: 60px 0;
          display: flex;
          justify-content: center;
        }

        .loading-content {
          width: 100%;
          max-width: 460px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .spinner-container {
          position: relative;
          width: 80px;
          height: 80px;
          margin-bottom: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .spinner-ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: conic-gradient(
            from 0deg,
            transparent,
            var(--accent-pink),
            var(--accent-teal),
            transparent
          );
          animation: spin 1.5s linear infinite;
          padding: 3px;
        }

        .spinner-ring-inner {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: var(--bg-primary);
        }

        .spinner-icon {
          position: absolute;
          font-size: 32px;
          animation: float 2s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }

        .loading-title {
          font-size: 24px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .loading-subtitle {
          font-size: 14px;
          color: var(--text-secondary);
          margin-bottom: 32px;
        }

        .progress-bar-container {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          margin-bottom: 24px;
        }

        .progress-bar {
          flex: 1;
          height: 6px;
          background: var(--bg-card);
          border-radius: 3px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: var(--gradient-primary);
          background-size: 200% auto;
          border-radius: 3px;
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          animation: shimmer 2s linear infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .progress-text {
          font-size: 14px;
          font-weight: 600;
          color: var(--accent-teal);
          min-width: 36px;
          text-align: right;
        }

        .loading-video-info {
          padding: 16px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          width: 100%;
          margin-bottom: 32px;
        }

        .loading-label {
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }

        .loading-url {
          font-size: 13px;
          color: var(--text-secondary);
          word-break: break-all;
          line-height: 1.4;
        }

        .loading-steps {
          display: flex;
          flex-direction: column;
          gap: 12px;
          width: 100%;
        }

        .step {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          transition: all 0.3s;
          font-size: 14px;
        }

        .step.completed {
          border-color: rgba(0, 242, 234, 0.2);
          color: var(--accent-teal);
        }

        .step.completed .step-indicator {
          color: var(--accent-teal);
        }

        .step.active {
          border-color: rgba(255, 0, 80, 0.3);
          color: var(--text-primary);
          animation: pulse 2s ease-in-out infinite;
        }

        .step.active .step-indicator {
          color: var(--accent-pink);
        }

        .step-indicator {
          width: 20px;
          text-align: center;
          font-size: 14px;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        @media (max-width: 600px) {
          .loading-title {
            font-size: 20px;
          }
        }
      `}</style>
    </section>
  );
}
