import React, { useState, useRef } from 'react';

export default function UrlInput({ onSubmit }) {
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [validationError, setValidationError] = useState('');
  const inputRef = useRef(null);

  const isValid = inputValue.trim().length > 0;

  const validateUrl = (url) => {
    const tiktokRegex = /^(https?:\/\/)?(www\.)?(tiktok\.com|vm\.tiktok\.com)\/.+/i;
    return tiktokRegex.test(url.trim());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedUrl = inputValue.trim();

    if (!trimmedUrl) {
      setValidationError('Please enter a TikTok video URL');
      return;
    }

    if (!validateUrl(trimmedUrl)) {
      setValidationError('Please enter a valid TikTok URL (e.g., https://www.tiktok.com/@user/video/...)');
      return;
    }

    setValidationError('');
    onSubmit(trimmedUrl);
  };

  const handlePasteExample = () => {
    const exampleUrl = 'https://www.tiktok.com/@creator/video/123456789';
    setInputValue(exampleUrl);
    setValidationError('');
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  return (
    <section className="hero-section">
      <div className="hero-content animate-fade-in-up">
        <div className="hero-badge">
          <span className="hero-badge-icon">🎬</span>
          TikTok Comment Exporter
        </div>

        <h1 className="hero-title">
          Turn TikTok Comments Into
          <span className="hero-gradient-text"> Beautiful PDFs</span>
        </h1>

        <p className="hero-description">
          Paste any TikTok video link and instantly generate a styled PDF report
          of all the comments. Perfect for content creators, marketers, and analysts.
        </p>

        <form className="input-form" onSubmit={handleSubmit}>
          <div className={`input-wrapper ${isFocused ? 'focused' : ''} ${validationError ? 'error' : ''}`}>
            <div className="input-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </div>
            <input
              ref={inputRef}
              type="url"
              className="url-input"
              placeholder="Paste TikTok video link here..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setValidationError('');
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              autoComplete="off"
              spellCheck="false"
            />
            {inputValue && (
              <button
                type="button"
                className="clear-btn"
                onClick={() => {
                  setInputValue('');
                  setValidationError('');
                }}
                aria-label="Clear input"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {validationError && (
            <div className="error-message animate-fade-in">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {validationError}
            </div>
          )}

          <button
            type="submit"
            className="submit-btn"
            disabled={!isValid}
          >
            <span className="btn-text">Generate PDF Report</span>
            <span className="btn-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </span>
          </button>
        </form>

        <div className="help-text">
          <button type="button" className="example-link" onClick={handlePasteExample}>
            Try with an example link →
          </button>
        </div>

        <div className="trust-badges">
          <div className="trust-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Free to use
          </div>
          <div className="trust-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            No login required
          </div>
          <div className="trust-item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
            Instant download
          </div>
        </div>
      </div>

      <style>{`
        .hero-section {
          width: 100%;
          padding: 60px 0 40px;
          display: flex;
          justify-content: center;
        }

        .hero-content {
          width: 100%;
          max-width: 660px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 18px;
          background: rgba(255, 0, 80, 0.08);
          border: 1px solid rgba(255, 0, 80, 0.15);
          border-radius: 20px;
          font-size: 13px;
          font-weight: 500;
          color: #ff6b8a;
          margin-bottom: 24px;
          animation: fadeInUp 0.6s ease-out 0.1s both;
        }

        .hero-badge-icon {
          font-size: 16px;
        }

        .hero-title {
          font-size: 44px;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -1px;
          color: var(--text-primary);
          margin-bottom: 16px;
          animation: fadeInUp 0.6s ease-out 0.2s both;
        }

        .hero-gradient-text {
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          background-size: 200% auto;
          animation: gradientShift 4s ease infinite;
        }

        .hero-description {
          font-size: 16px;
          line-height: 1.7;
          color: var(--text-secondary);
          max-width: 520px;
          margin-bottom: 36px;
          animation: fadeInUp 0.6s ease-out 0.3s both;
        }

        .input-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
          animation: fadeInUp 0.6s ease-out 0.4s both;
        }

        .input-wrapper {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 6px;
          background: var(--bg-secondary);
          border: 2px solid var(--border-color);
          border-radius: var(--radius-lg);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .input-wrapper:hover {
          border-color: var(--border-hover);
        }

        .input-wrapper.focused {
          border-color: var(--accent-pink);
          box-shadow: 0 0 0 4px rgba(255, 0, 80, 0.1), var(--shadow-glow);
        }

        .input-wrapper.error {
          border-color: #ff4444;
          box-shadow: 0 0 0 4px rgba(255, 68, 68, 0.1);
        }

        .input-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 44px;
          height: 44px;
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .input-wrapper.focused .input-icon {
          color: var(--accent-pink);
        }

        .url-input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          font-size: 16px;
          font-family: inherit;
          color: var(--text-primary);
          padding: 10px 4px;
          min-width: 0;
        }

        .url-input::placeholder {
          color: var(--text-muted);
          font-size: 15px;
        }

        .clear-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border: none;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 50%;
          color: var(--text-muted);
          cursor: pointer;
          transition: all 0.2s;
          flex-shrink: 0;
          margin-right: 4px;
        }

        .clear-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-primary);
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: rgba(255, 68, 68, 0.1);
          border: 1px solid rgba(255, 68, 68, 0.2);
          border-radius: var(--radius-sm);
          color: #ff6b6b;
          font-size: 14px;
          text-align: left;
        }

        .submit-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 16px 24px;
          background: var(--gradient-primary);
          background-size: 200% auto;
          border: none;
          border-radius: var(--radius-md);
          color: white;
          font-size: 16px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .submit-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(255, 0, 80, 0.3);
          background-position: right center;
        }

        .submit-btn:hover:not(:disabled)::before {
          opacity: 1;
        }

        .submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .submit-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .btn-icon {
          display: flex;
          align-items: center;
          transition: transform 0.3s;
        }

        .submit-btn:hover:not(:disabled) .btn-icon {
          transform: translateY(2px);
        }

        .help-text {
          margin-top: 16px;
          animation: fadeInUp 0.6s ease-out 0.5s both;
        }

        .example-link {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 14px;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.2s;
          padding: 4px 8px;
          border-radius: 6px;
        }

        .example-link:hover {
          color: var(--accent-teal);
          background: rgba(0, 242, 234, 0.05);
        }

        .trust-badges {
          display: flex;
          gap: 24px;
          margin-top: 40px;
          flex-wrap: wrap;
          justify-content: center;
          animation: fadeInUp 0.6s ease-out 0.6s both;
        }

        .trust-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--text-muted);
        }

        .trust-item svg {
          stroke: var(--accent-teal);
          opacity: 0.7;
        }

        @media (max-width: 600px) {
          .hero-section {
            padding: 40px 0 24px;
          }
          .hero-title {
            font-size: 28px;
          }
          .hero-description {
            font-size: 14px;
          }
          .url-input {
            font-size: 14px;
          }
          .url-input::placeholder {
            font-size: 13px;
          }
          .submit-btn {
            font-size: 14px;
            padding: 14px 20px;
          }
          .trust-badges {
            gap: 16px;
          }
        }
      `}</style>
    </section>
  );
}
