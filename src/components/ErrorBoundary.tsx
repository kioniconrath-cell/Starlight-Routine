import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Prevent uncaught React render errors from leaving a blank screen on older devices
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding:
              'max(24px, env(safe-area-inset-top)) max(24px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(24px, env(safe-area-inset-left))',
            background: '#05091a',
            color: '#f5f3ff',
            fontFamily: "system-ui, -apple-system, 'Fredoka', sans-serif",
            textAlign: 'center',
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              background: '#141c42',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '24px',
              padding: '28px 24px',
            }}
          >
            <div style={{ fontSize: '42px', marginBottom: '12px' }} aria-hidden="true">
              ✨
            </div>
            <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '0 0 8px' }}>
              Oops — our starship blinked!
            </h1>
            <p style={{ fontSize: '15px', color: '#bfc6e8', margin: '0 0 20px', lineHeight: 1.5 }}>
              Tap below to refresh Starlight Routine. Your progress is safely saved on this device.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              style={{
                background: '#ffc060',
                color: '#241938',
                border: 'none',
                borderRadius: '9999px',
                padding: '12px 26px',
                fontSize: '16px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Refresh App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
