import { Box, Typography } from '@mui/material';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';

const GridIcon = (p) => <HugeiconsIcon icon={HugeIcons.GridIcon} width={p.size} height={p.size} {...p} />;

export default function ExploreTab() {
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2 }}>
      <GridIcon size={48} style={{ color: 'var(--text-secondary)', opacity: 0.3 }} />
      <Typography variant="h6" color="text.secondary">Explore</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.5 }}>Coming soon</Typography>
    </Box>
  );
}
