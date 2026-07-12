import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import UrlInput from './components/UrlInput';
import LoadingState from './components/LoadingState';
import Results from './components/Results';
import ErrorState from './components/ErrorState';
import Features from './components/Features';
import { apiUrl } from './config';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const handleSubmit = useCallback(async (inputUrl) => {
    setUrl(inputUrl);
    setStatus('loading');
    setError('');
    setProgress(0);

    // Simulate progress steps
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 15;
      });
    }, 800);

    try {
      const response = await fetch(apiUrl('/api/comments/fetch'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: inputUrl }),
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch comments');
      }

      setProgress(100);
      setData(result.data);
      setStatus('success');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    } finally {
      clearInterval(progressInterval);
    }
  }, []);

  const handleRetry = useCallback(() => {
    setStatus('idle');
    setData(null);
    setError('');
    setUrl('');
    setProgress(0);
  }, []);

  const handleStartOver = useCallback(() => {
    setStatus('idle');
    setData(null);
    setError('');
    setUrl('');
    setProgress(0);
  }, []);

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        {status === 'idle' && (
          <>
            <UrlInput onSubmit={handleSubmit} />
            <Features />
          </>
        )}

        {status === 'loading' && (
          <LoadingState url={url} progress={progress} />
        )}

        {status === 'success' && data && (
          <Results data={data} onStartOver={handleStartOver} />
        )}

        {status === 'error' && (
          <ErrorState
            message={error}
            onRetry={handleRetry}
            url={url}
          />
        )}
      </main>

      <footer className="footer">
        <div className="footer-content">
          <span className="footer-brand">✦ TK Comment to PDF</span>
          <span className="footer-tagline">
            Turn engagement into insights
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
