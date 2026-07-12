import React from 'react';

const features = [
  {
    icon: '⚡',
    title: 'Instant PDF Generation',
    description: 'Paste a link and get your report in seconds. No sign-up or login required.',
    accent: '#ff0050',
  },
  {
    icon: '🎨',
    title: 'Beautiful Reports',
    description: 'Professionally styled PDFs with cover pages, stats, and organized comments.',
    accent: '#00f2ea',
  },
  {
    icon: '📊',
    title: 'Engagement Insights',
    description: 'See total comments, likes, and top commenters at a glance in your report.',
    accent: '#ff6b35',
  },
  {
    icon: '🔒',
    title: 'Private & Secure',
    description: 'We don\'t store your TikTok links or data. Everything is processed on the fly.',
    accent: '#00f2ea',
  },
];

export default function Features() {
  return (
    <section className="features-section">
      <div className="features-header animate-fade-in-up">
        <h2 className="features-title">Why Use TK Comment to PDF?</h2>
        <p className="features-subtitle">
          Everything you need to turn social media engagement into actionable reports
        </p>
      </div>

      <div className="features-grid">
        {features.map((feature, index) => (
          <div
            key={index}
            className="feature-card animate-fade-in-up"
            style={{ animationDelay: `${0.5 + index * 0.1}s` }}
          >
            <div
              className="feature-icon-wrapper"
              style={{ background: `${feature.accent}15`, borderColor: `${feature.accent}30` }}
            >
              <span className="feature-icon">{feature.icon}</span>
            </div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-description">{feature.description}</p>
          </div>
        ))}
      </div>

      <style>{`
        .features-section {
          width: 100%;
          padding: 40px 0 60px;
        }

        .features-header {
          text-align: center;
          margin-bottom: 40px;
        }

        .features-title {
          font-size: 28px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .features-subtitle {
          font-size: 15px;
          color: var(--text-secondary);
          max-width: 440px;
          margin: 0 auto;
          line-height: 1.6;
        }

        .features-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .feature-card {
          padding: 24px;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .feature-card:hover {
          transform: translateY(-4px);
          border-color: var(--border-hover);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
        }

        .feature-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-sm);
          border: 1px solid;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 16px;
        }

        .feature-icon {
          font-size: 24px;
        }

        .feature-title {
          font-size: 16px;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 8px;
        }

        .feature-description {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        @media (max-width: 600px) {
          .features-grid {
            grid-template-columns: 1fr;
          }
          .features-title {
            font-size: 22px;
          }
        }
      `}</style>
    </section>
  );
}
