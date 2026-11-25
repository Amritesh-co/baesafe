'use client';

/**
 * Last-resort error page, used only when the root layout itself fails.
 * It replaces the whole document, so it carries its own minimal styles.
 */
export default function GlobalError({ retry }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
          background: '#fffaf3',
          color: '#1b1f3b',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <div>
          <title>Baesafe — something went wrong</title>
          <h1 style={{ fontSize: 28, margin: '0 0 12px' }}>We couldn’t load Baesafe</h1>
          <p style={{ margin: '0 0 24px', opacity: 0.75 }}>
            It’s on our side. Please try again in a moment.
          </p>
          <button
            type="button"
            onClick={() => retry()}
            style={{
              background: '#2b3fd6',
              color: '#fffaf3',
              border: 0,
              borderRadius: 999,
              padding: '12px 28px',
              fontSize: 16,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
