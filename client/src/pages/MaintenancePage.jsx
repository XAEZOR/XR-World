import { Box, Typography, Button } from '@mui/material';
import { BuildCircle } from '@mui/icons-material';

export default function MaintenancePage() {
  return (
    <Box sx={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f0f11 0%, #1a1a2e 100%)',
      color: '#fff',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative background elements */}
      <Box sx={{
        position: 'absolute', top: '-10%', left: '-10%', width: '40vw', height: '40vw',
        background: 'radial-gradient(circle, rgba(99,102,241,0.15) 0%, rgba(0,0,0,0) 70%)',
        filter: 'blur(60px)', zIndex: 0
      }} />
      <Box sx={{
        position: 'absolute', bottom: '-10%', right: '-10%', width: '40vw', height: '40vw',
        background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, rgba(0,0,0,0) 70%)',
        filter: 'blur(60px)', zIndex: 0
      }} />

      <Box sx={{
        position: 'relative',
        zIndex: 1,
        background: 'rgba(24, 24, 27, 0.6)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: 4,
        p: 6,
        maxWidth: 500,
        textAlign: 'center',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        animation: 'float 6s ease-in-out infinite',
        '@keyframes float': {
          '0%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
          '100%': { transform: 'translateY(0px)' },
        }
      }}>
        <BuildCircle sx={{ fontSize: 80, color: '#6366f1', mb: 2, filter: 'drop-shadow(0 0 15px rgba(99,102,241,0.5))' }} />
        <Typography variant="h3" fontWeight={800} gutterBottom sx={{
          background: 'linear-gradient(135deg, #e0e7ff, #818cf8)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-1px'
        }}>
          We'll Be Right Back
        </Typography>
        <Typography variant="body1" sx={{ color: '#a1a1aa', mb: 4, lineHeight: 1.6 }}>
          XR-World is currently undergoing scheduled maintenance to bring you exciting new features and improvements. Thank you for your patience!
        </Typography>
        <Button variant="outlined" onClick={() => window.location.reload()} sx={{
          borderColor: 'rgba(99,102,241,0.5)', color: '#818cf8', px: 4, py: 1.2, borderRadius: 2,
          textTransform: 'none', fontSize: '1rem', fontWeight: 600,
          '&:hover': { background: 'rgba(99,102,241,0.1)', borderColor: '#6366f1' }
        }}>
          Refresh Page
        </Button>
      </Box>
    </Box>
  );
}
