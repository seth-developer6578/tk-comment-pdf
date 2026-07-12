import React from 'react';

export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="logo">
          <span className="logo-icon">📄</span>
          <div className="logo-text">
            <span className="logo-title">TK Comment to PDF</span>
            <span className="logo-subtitle">Turn TikTok comments into beautiful reports</span>
          </div>
        </div>
        <div className="header-badge">
          <span className="badge-dot"></span>
          Free Tool
        </div>
      </div>

      <style>{`
        .header {
          width: 100%;
          padding: 20px 24px;
          border-bottom: 1px solid var(--border-color);
          background: rgba(10, 10, 26, 0.8);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          position: sticky;
          top: 0;
          z-index: 100;
          animation: fadeIn 0.5s ease-out;
        }

        .header-inner {
          max-width: 900px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .logo-icon {
          font-size: 32px;
          animation: float 3s ease-in-out infinite;
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }

        .logo-text {
          display: flex;
          flex-direction: column;
        }

        .logo-title {
          font-size: 18px;
          font-weight: 700;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.3px;
        }

        .logo-subtitle {
          font-size: 12px;
          color: var(--text-muted);
          margin-top: 1px;
        }

        .header-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: rgba(0, 242, 234, 0.08);
          border: 1px solid rgba(0, 242, 234, 0.15);
          border-radius: 20px;
          font-size: 13px;
          font-weight: 500;
          color: var(--accent-teal);
        }

        .badge-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent-teal);
          animation: pulse 2s ease-in-out infinite;
        }

        @media (max-width: 600px) {
          .header {
            padding: 14px 16px;
          }
          .logo-icon {
            font-size: 26px;
          }
          .logo-title {
            font-size: 15px;
          }
          .logo-subtitle {
            display: none;
          }
          .header-badge {
            font-size: 11px;
            padding: 6px 12px;
          }
        }
      `}</style>
    </header>
  );
}
