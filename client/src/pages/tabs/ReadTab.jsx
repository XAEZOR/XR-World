import { Box, Typography } from '@mui/material';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';

const Book01Icon = (p) => <HugeiconsIcon icon={HugeIcons.Book01Icon} width={p.size} height={p.size} {...p} />;

export default function ReadTab() {
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 2 }}>
      <Book01Icon size={48} style={{ color: 'var(--text-secondary)', opacity: 0.3 }} />
      <Typography variant="h6" color="text.secondary">Read</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ opacity: 0.5 }}>Coming soon</Typography>
    </Box>
  );
}
