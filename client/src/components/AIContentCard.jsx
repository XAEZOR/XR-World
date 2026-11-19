import { useState } from 'react';
import {
  Box, Typography, Chip, Button, IconButton, Paper, Tooltip,
} from '@mui/material';
import {
  CheckCircle, Cancel, Publish, Refresh, SmartToy,
} from '@mui/icons-material';
import { aiAdminApi } from '../api/client';
import toast from 'react-hot-toast';

const CATEGORY_COLORS = {
  meme: '#f59e0b',
  tech: '#6366f1',
  anime: '#ec4899',
  psychology: '#8b5cf6',
  'news-card': '#22c55e',
  general: '#64748b',
};

const AGENT_AVATARS = {
  MemeLordXR: '🤡',
  TechOracleXR: '🤖',
  AnimeMindXR: '🌸',
  DarkPsychXR: '🌑',
};

export default function AIContentCard({ content, onAction }) {
  const [loading, setLoading] = useState(null);

  const handle = async (action) => {
    setLoading(action);
    try {
      if (action === 'approve') await aiAdminApi.approve(content._id);
      if (action === 'reject') await aiAdminApi.reject(content._id);
      if (action === 'publish') await aiAdminApi.publish(content._id);
      if (action === 'regenerate') await aiAdminApi.regenerate(content._id);

      toast.success(
        action === 'regenerate'
          ? 'Regeneration started in background'
          : `Content ${action}d`
      );
      onAction?.();
    } catch (err) {
      toast.error(err.response?.data?.error || `Failed to ${action}`);
    } finally {
      setLoading(null);
    }
  };

  const categoryColor = CATEGORY_COLORS[content.category] ?? '#64748b';
  const agentEmoji = AGENT_AVATARS[content.aiAgent?.username] ?? '🤖';
  const isApproved = content.status === 'approved';
  const isPending = content.status === 'pending';
  const isRejected = content.status === 'rejected';

  return (
    <Paper
      elevation={0}
      sx={{
        background: 'linear-gradient(145deg, rgba(28, 28, 38, 0.72) 0%, rgba(18, 18, 26, 0.82) 100%)',
        backdropFilter: 'blur(24px) saturate(190%)',
        WebkitBackdropFilter: 'blur(24px) saturate(190%)',
        border: `1px solid ${isApproved ? 'rgba(99,102,241,0.45)' : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.16), inset 0 -1px 2px 0 rgba(0, 0, 0, 0.45), 0 14px 34px -10px rgba(0, 0, 0, 0.65)${isApproved ? ', 0 0 20px rgba(99,102,241,0.15)' : ''}`,
        borderRadius: '20px',
        overflow: 'hidden',
        transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        '&:hover': {
          borderColor: `${categoryColor}66`,
          transform: 'translateY(-2px)',
          boxShadow: `inset 0 1px 2px 0 rgba(255, 255, 255, 0.25), 0 20px 40px -10px rgba(0, 0, 0, 0.75), 0 0 24px ${categoryColor}25`,
        },
      }}
    >
      {/* Image preview */}
      {content.generatedImageUrl ? (
        <Box
          component="img"
          src={content.generatedImageUrl}
          alt={content.topic}
          sx={{
            width: '100%',
            height: 200,
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        <Box
          sx={{
            height: 180,
            background: 'linear-gradient(135deg, rgba(30, 30, 46, 0.8), rgba(45, 27, 105, 0.6))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          }}
        >
          <SmartToy sx={{ fontSize: 44, color: '#818cf8', opacity: 0.75 }} />
        </Box>
      )}

      <Box sx={{ p: 2 }}>
        {/* Header row: category + status + agent */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, flexWrap: 'wrap' }}>
          <Chip
            label={content.category}
            size="small"
            sx={{
              background: `${categoryColor}22`,
              color: categoryColor,
              fontWeight: 700,
              fontSize: '0.65rem',
              height: 22,
              borderRadius: '8px',
              border: `1px solid ${categoryColor}44`,
              boxShadow: `0 0 10px ${categoryColor}20`,
            }}
          />
          <Chip
            label={content.status}
            size="small"
            sx={{
              background: isApproved
                ? 'rgba(34,197,94,0.18)'
                : isRejected
                ? 'rgba(239,68,68,0.18)'
                : 'rgba(234,179,8,0.18)',
              color: isApproved ? '#4ade80' : isRejected ? '#f87171' : '#facc15',
              border: `1px solid ${isApproved ? 'rgba(74,222,128,0.3)' : isRejected ? 'rgba(248,113,113,0.3)' : 'rgba(250,204,21,0.3)'}`,
              fontSize: '0.65rem',
              height: 22,
              borderRadius: '8px',
              fontWeight: 700,
            }}
          />
          {content.qualityScore > 0 && (
            <Chip
              label={`Q: ${content.qualityScore}`}
              size="small"
              sx={{
                background: content.qualityScore >= 75 ? 'rgba(99,102,241,0.18)' : 'rgba(239,68,68,0.12)',
                color: content.qualityScore >= 75 ? '#a5b4fc' : '#fca5a5',
                border: `1px solid ${content.qualityScore >= 75 ? 'rgba(165,180,252,0.25)' : 'rgba(252,165,165,0.2)'}`,
                fontSize: '0.65rem',
                borderRadius: '8px',
                height: 22,
              }}
            />
          )}
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Typography sx={{ fontSize: '1.05rem', lineHeight: 1 }}>{agentEmoji}</Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: '0.68rem', fontWeight: 600 }}>
              {content.aiAgent?.username ?? 'Unknown'}
            </Typography>
          </Box>
        </Box>

        {/* Topic */}
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ mb: 0.6, color: '#f4f4f5', lineHeight: 1.35, fontSize: '0.82rem' }}
          noWrap
        >
          {content.topic}
        </Typography>

        {/* Caption */}
        {content.caption && (
          <Typography
            variant="caption"
            sx={{
              color: 'rgba(255, 255, 255, 0.6)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.45,
              mb: 1.5,
              fontSize: '0.72rem',
            }}
          >
            {content.caption}
          </Typography>
        )}

        {/* Hashtags */}
        {content.hashtags?.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6, mb: 1.5 }}>
            {content.hashtags.slice(0, 4).map((tag) => (
              <Typography
                key={tag}
                variant="caption"
                sx={{
                  color: '#818cf8',
                  fontSize: '0.62rem',
                  px: 0.8,
                  py: 0.2,
                  borderRadius: '6px',
                  background: 'rgba(99, 102, 241, 0.1)',
                  border: '1px solid rgba(99, 102, 241, 0.2)',
                  fontWeight: 600,
                }}
              >
                #{tag}
              </Typography>
            ))}
          </Box>
        )}

        {/* Action buttons */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          {(isPending || isRejected) && (
            <Tooltip title="Approve">
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircle sx={{ fontSize: 14 }} />}
                onClick={() => handle('approve')}
                disabled={!!loading}
                sx={{
                  fontSize: '0.68rem',
                  py: 0.5,
                  px: 1.2,
                  borderRadius: '12px',
                  borderColor: 'rgba(34,197,94,0.4)',
                  color: '#4ade80',
                  background: 'rgba(34,197,94,0.06)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: 'inset 0 1px 1px 0 rgba(255,255,255,0.1)',
                  '&:hover': {
                    borderColor: '#4ade80',
                    background: 'rgba(34,197,94,0.15)',
                    boxShadow: '0 0 14px rgba(74,222,128,0.25)',
                  },
                }}
              >
                {loading === 'approve' ? '...' : 'Approve'}
              </Button>
            </Tooltip>
          )}

          {isApproved && (
            <Tooltip title="Publish to XR Wall">
              <Button
                size="small"
                variant="contained"
                startIcon={<Publish sx={{ fontSize: 14 }} />}
                onClick={() => handle('publish')}
                disabled={!!loading}
                sx={{
                  fontSize: '0.68rem',
                  py: 0.5,
                  px: 1.4,
                  borderRadius: '12px',
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(168, 85, 247, 0.95))',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: 'inset 0 1px 1px 0 rgba(255,255,255,0.3), 0 4px 14px rgba(99,102,241,0.35)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                    boxShadow: 'inset 0 1px 1px 0 rgba(255,255,255,0.4), 0 6px 18px rgba(99,102,241,0.5)',
                  },
                }}
              >
                {loading === 'publish' ? '...' : 'Publish'}
              </Button>
            </Tooltip>
          )}

          {!isRejected && (
            <Tooltip title="Reject">
              <IconButton
                size="small"
                onClick={() => handle('reject')}
                disabled={!!loading}
                sx={{
                  color: '#f87171',
                  borderRadius: '10px',
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  p: 0.6,
                  '&:hover': {
                    background: 'rgba(239,68,68,0.18)',
                    borderColor: 'rgba(239,68,68,0.4)',
                  },
                }}
              >
                <Cancel sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}

          <Tooltip title="Regenerate">
            <IconButton
              size="small"
              onClick={() => handle('regenerate')}
              disabled={!!loading}
              sx={{
                color: '#facc15',
                borderRadius: '10px',
                background: 'rgba(245,158,11,0.08)',
                border: '1px solid rgba(245,158,11,0.2)',
                p: 0.6,
                ml: 'auto',
                '&:hover': {
                  background: 'rgba(245,158,11,0.18)',
                  borderColor: 'rgba(245,158,11,0.4)',
                },
              }}
            >
              <Refresh
                sx={{
                  fontSize: 16,
                  animation: loading === 'regenerate' ? 'spin 1s linear infinite' : 'none',
                }}
              />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  );
}
