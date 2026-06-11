import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { WarningAmber, Refresh, Home } from '@mui/icons-material';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('💥 React Error Boundary caught crash:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            background: 'radial-gradient(circle at center, #18181b 0%, #09090b 100%)',
            color: '#fafafa',
            p: 3,
            fontFamily: '"Inter", system-ui, sans-serif',
          }}
        >
          <Paper
            sx={{
              maxWidth: 500,
              w: '100%',
              p: 4,
              borderRadius: 4,
              border: '1px solid #ef444433',
              background: 'linear-gradient(145deg, #18181b, #111113)',
              textAlign: 'center',
              boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
            }}
          >
            <Box
              sx={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mx: 'auto',
                mb: 3,
              }}
            >
              <WarningAmber sx={{ color: '#ef4444', fontSize: 32 }} />
            </Box>

            <Typography variant="h5" fontWeight={700} sx={{ mb: 1, color: '#f4f4f5' }}>
              Interface Decoupled
            </Typography>

            <Typography variant="body2" sx={{ color: '#a1a1aa', mb: 4, lineHeight: 1.6 }}>
              A critical runtime error has occurred. The system could not render this viewport dynamically.
            </Typography>

            {this.state.error && (
              <Box
                sx={{
                  background: '#09090b',
                  p: 2,
                  borderRadius: 2,
                  border: '1px solid #27272a',
                  textAlign: 'left',
                  mb: 4,
                  overflowX: 'auto',
                  maxHeight: 120,
                }}
              >
                <Typography
                  variant="caption"
                  component="pre"
                  sx={{ color: '#ef4444', fontFamily: 'monospace', fontSize: '0.75rem' }}
                >
                  {this.state.error.stack || this.state.error.message || String(this.state.error)}
                </Typography>
              </Box>
            )}

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
              <Button
                variant="outlined"
                startIcon={<Refresh />}
                onClick={this.handleReload}
                sx={{
                  borderColor: '#27272a',
                  color: '#e4e4e7',
                  '&:hover': { borderColor: '#3f3f46', background: 'rgba(255,255,255,0.03)' },
                }}
              >
                Reload
              </Button>
              <Button
                variant="contained"
                startIcon={<Home />}
                onClick={this.handleHome}
                sx={{
                  background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                  color: '#fff',
                  '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #4338ca)' },
                }}
              >
                Go Home
              </Button>
            </Box>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}
