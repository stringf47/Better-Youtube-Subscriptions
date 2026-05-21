import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLists } from '../context/ListsContext';

const KeyIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
  </svg>
);

export default function Settings({ firstTime }) {
  const { apiKey, setApiKey } = useLists();
  const [val, setVal] = useState(apiKey);
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();

  const handleSave = () => {
    setApiKey(val.trim());
    setSaved(true);
    if (firstTime) {
      setTimeout(() => navigate('/'), 600);
    } else {
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div style={{ padding: '60px 48px 80px', maxWidth: '640px', margin: '0 auto' }}>
      {firstTime && (
        <div style={{ marginBottom: '48px' }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 'var(--radius-lg)',
              background: 'var(--accent-dim)',
              border: '1px solid rgba(230,53,53,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '20px',
              color: 'var(--accent)',
            }}
          >
            <KeyIcon />
          </div>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 800,
              fontSize: '36px',
              letterSpacing: '-0.03em',
              marginBottom: '10px',
            }}
          >
            Welcome to BYS
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
            To get started, you need a free YouTube Data API key. <br />
            This lets the app fetch channel info and recent videos.
          </p>
        </div>
      )}

      {!firstTime && (
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '36px',
            letterSpacing: '-0.03em',
            marginBottom: '40px',
          }}
        >
          Settings
        </h1>
      )}

      {/* API Key section */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '28px',
          marginBottom: '24px',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '18px',
            marginBottom: '6px',
          }}
        >
          YouTube API Key
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px', lineHeight: 1.5 }}>
          Get a free key from{' '}
          <a
            href="https://console.cloud.google.com"
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--accent)', textDecoration: 'none' }}
          >
            console.cloud.google.com
          </a>
          . Enable "YouTube Data API v3", then create an API key under Credentials.
        </p>

        <input
          className="input"
          type="password"
          placeholder="AIza..."
          value={val}
          onChange={(e) => { setVal(e.target.value); setSaved(false); }}
          style={{ marginBottom: '16px', fontFamily: 'monospace' }}
        />

        <button
          className="btn-primary"
          onClick={handleSave}
          disabled={!val.trim()}
          style={{ opacity: val.trim() ? 1 : 0.4 }}
        >
          {saved ? '✓ Saved!' : firstTime ? 'Get started' : 'Save'}
        </button>
      </div>

      {/* Instructions */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px 28px',
        }}
      >
        <h3
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: '15px',
            marginBottom: '14px',
            color: 'var(--text-secondary)',
          }}
        >
          How to get your API key
        </h3>
        {[
          'Go to console.cloud.google.com',
          'Create a new project (or select one)',
          'Search for "YouTube Data API v3" and enable it',
          'Go to Credentials → Create Credentials → API Key',
          'Copy the key and paste it above',
        ].map((step, i) => (
          <div
            key={i}
            style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '10px' }}
          >
            <span
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: 'var(--accent-dim)',
                border: '1px solid rgba(230,53,53,0.2)',
                color: 'var(--accent)',
                fontSize: '11px',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '1px',
              }}
            >
              {i + 1}
            </span>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{step}</p>
          </div>
        ))}
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '16px' }}>
          The free tier gives you 10,000 API units/day — more than enough for personal use.
        </p>
      </div>
    </div>
  );
}
