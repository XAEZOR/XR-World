import { Box, Typography, Chip } from '@mui/material';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';

const Ico = ({ icon, size = 24, color }) => (
  <HugeiconsIcon icon={icon} width={size} height={size} color={color} />
);

export default function StoreTab() {
  return (
    <Box
      sx={{
        flex: 1,
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: { xs: 2, sm: 4 },
        overflowY: 'auto',
      }}
    >
      <Box
        sx={{
          maxWidth: 580,
          width: '100%',
          p: { xs: 3, sm: 5 },
          borderRadius: '28px',
          background: 'linear-gradient(145deg, rgba(30, 30, 45, 0.7) 0%, rgba(18, 18, 28, 0.8) 100%)',
          backdropFilter: 'blur(30px) saturate(190%)',
          WebkitBackdropFilter: 'blur(30px) saturate(190%)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.25), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.5), 0 24px 60px -15px rgba(0, 0, 0, 0.7)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2.5,
        }}
      >
        <Box
          sx={{
            width: 76,
            height: 76,
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(236, 72, 153, 0.25), rgba(168, 85, 247, 0.25))',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 0 30px rgba(236, 72, 153, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ico icon={HugeIcons.GridIcon} size={36} color="#f472b6" />
        </Box>

        <Box>
          <Chip
            label="XR MARKETPLACE & ASSETS"
            size="small"
            sx={{
              background: 'rgba(236, 72, 153, 0.15)',
              color: '#f472b6',
              fontWeight: 700,
              letterSpacing: '0.08em',
              fontSize: '0.68rem',
              border: '1px solid rgba(236, 72, 153, 0.3)',
              mb: 1.2,
            }}
          />
          <Typography
            variant="h5"
            fontWeight={800}
            sx={{
              color: '#fff',
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #ffffff 40%, rgba(255,255,255,0.6) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Digital Gear & Badges
          </Typography>
          <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.6)', mt: 1, maxWidth: 420, lineHeight: 1.5 }}>
            Exclusive rank effects, customized name colors, profile banners, and 3D avatar cosmetics are currently being forged.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
          {['Profile Banners', 'Rank Effects', 'Custom Bubbles', 'NFT Badges'].map((item) => (
            <Chip
              key={item}
              label={item}
              size="small"
              sx={{
                background: 'rgba(255, 255, 255, 0.05)',
                color: 'rgba(255, 255, 255, 0.75)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(10px)',
                fontSize: '0.72rem',
              }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
