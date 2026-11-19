import { Box, Typography, Button } from '@mui/material';
import { BuildCircle, Refresh } from '@mui/icons-material';

export default function MaintenancePage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #09090f 0%, #11111c 50%, #0d0d17 100%)',
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        p: { xs: 2.5, sm: 4 },
      }}
    >
      {/* Decorative ambient liquid glow orbs */}
      <Box
        sx={{
          position: 'absolute',
          top: '-15%',
          left: '-10%',
          width: { xs: '60vw', sm: '40vw' },
          height: { xs: '60vw', sm: '40vw' },
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(99, 102, 241, 0) 70%)',
          filter: 'blur(70px)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-15%',
          right: '-10%',
          width: { xs: '60vw', sm: '40vw' },
          height: { xs: '60vw', sm: '40vw' },
          background: 'radial-gradient(circle, rgba(236, 72, 153, 0.18) 0%, rgba(236, 72, 153, 0) 70%)',
          filter: 'blur(70px)',
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          background: 'linear-gradient(145deg, rgba(30, 30, 44, 0.8) 0%, rgba(18, 18, 28, 0.9) 100%)',
          backdropFilter: 'blur(32px) saturate(200%)',
          WebkitBackdropFilter: 'blur(32px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          borderRadius: { xs: '24px', sm: '32px' },
          p: { xs: 3.5, sm: 6 },
          maxWidth: 520,
          width: '100%',
          textAlign: 'center',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.28), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 30px 80px -15px rgba(0, 0, 0, 0.85)',
          animation: 'float 6s ease-in-out infinite',
          '@keyframes float': {
            '0%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-8px)' },
            '100%': { transform: 'translateY(0px)' },
          },
        }}
      >
        <Box
          sx={{
            width: 88,
            height: 88,
            borderRadius: '26px',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25))',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 0 36px rgba(99, 102, 241, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 3,
          }}
        >
          <BuildCircle sx={{ fontSize: 50, color: '#818cf8', filter: 'drop-shadow(0 0 15px rgba(99,102,241,0.6))' }} />
        </Box>

        <Typography
          variant="h4"
          fontWeight={800}
          gutterBottom
          sx={{
            background: 'linear-gradient(135deg, #ffffff 40%, rgba(255, 255, 255, 0.7) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.03em',
            fontSize: { xs: '1.65rem', sm: '2.1rem' },
          }}
        >
          We'll Be Right Back
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255, 255, 255, 0.65)',
            mb: 4,
            lineHeight: 1.65,
            fontSize: { xs: '0.9rem', sm: '1rem' },
          }}
        >
          XR-World is currently undergoing scheduled maintenance to deliver next-generation spatial features and performance upgrades. Thank you for your patience!
        </Typography>

        <Button
          variant="contained"
          startIcon={<Refresh />}
          onClick={() => window.location.reload()}
          sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.4), 0 8px 24px rgba(99,102,241,0.45)',
            color: '#fff',
            px: 4,
            py: 1.2,
            borderRadius: '16px',
            textTransform: 'none',
            fontSize: '0.95rem',
            fontWeight: 700,
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.5), 0 12px 28px rgba(99,102,241,0.6)',
              transform: 'translateY(-1px)',
            },
          }}
        >
          Refresh Page
        </Button>
      </Box>
    </Box>
  );
}
