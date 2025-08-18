import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { Link, Copy } from 'lucide-react';
import UrlRedirect from './components/UrlRedirect';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [shortenedUrl, setShortenedUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Please enter a URL');
      return;
    }

    setIsLoading(true);
    setError('');
    setShortenedUrl('');

    try {
      const baseUrl = 'http://localhost:3001';
      const response = await axios.post(`${baseUrl}/urls`, {
        originalUrl: url.trim(),
      });

      const newShortUrl = `${baseUrl}/${response.data.shortCode}`;
      setShortenedUrl(newShortUrl);
      setUrl('');
    } catch (error: any) {
      setError(error.response?.data?.message || 'Error creating short URL');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };



  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div className="App">
            <div className="container">
              <header className="text-center mb-8">
                <h1 className="text-3xl font-bold text-primary mb-4">
                  <Link className="inline-block mr-2" size={32} />
                  URL Shortener
                </h1>
                <p className="text-lg text-secondary">
                  Create short, memorable links for your long URLs
                </p>
              </header>

              <div className="flex justify-center mb-8">
                <div className="card max-w-xl w-full">
                  <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div>
                      <label htmlFor="url" className="block text-sm font-medium text-secondary mb-2">
                        Enter your long URL
                      </label>
                      <input
                        id="url"
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com/very-long-url-that-needs-shortening"
                        className="input"
                        required
                      />
                    </div>
                    
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn btn-primary"
                    >
                      {isLoading ? 'Creating...' : 'Shorten URL'}
                    </button>
                  </form>

                  {error && (
                    <div className="mt-4 p-4 bg-error text-white rounded-lg text-center">
                      {error}
                    </div>
                  )}

                              {shortenedUrl && (
              <div className="mt-4 p-8 border border-success rounded-lg">
                <div className="text-center mb-3">
                  <h3 className="font-bold text-success">Your shortened URL is ready!</h3>
                </div>
                <div className="text-center mb-3">
                  <div className="p-2">
                    <a
                      href={shortenedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 text-primary hover:text-primary-hover font-mono text-sm break-all"
                    >
                      {shortenedUrl}
                    </a>
                  </div>
                  <div className="p-2">
                    <button
                      onClick={() => copyToClipboard(shortenedUrl)}
                      className="btn btn-secondary btn-sm"
                    >
                      {copied ? 'Copied!' : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              </div>
            )}
                </div>
              </div>
            </div>
          </div>
        } />
        
        <Route path="/:shortCode" element={<UrlRedirect />} />
      </Routes>
    </Router>
  );
}

export default App;
