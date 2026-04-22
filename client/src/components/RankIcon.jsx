import { Box, Tooltip } from '@mui/material';
import { getRankInfo } from '../constants/ranks';

export default function RankIcon({ rank, size = 22, showTooltip = true, sx = {} }) {
  const info = getRankInfo(rank);
  if (!info || !info.icon) return null;

  const iconEl = (
    <Box
      component="img"
      src={info.icon}
      alt={info.label}
      sx={{
        width: size,
        height: size,
        objectFit: 'contain',
        display: 'inline-block',
        verticalAlign: 'middle',
        ...sx
      }}
    />
  );

  if (showTooltip) {
    return (
      <Tooltip title={info.label} arrow>
        {iconEl}
      </Tooltip>
    );
  }

  return iconEl;
}
