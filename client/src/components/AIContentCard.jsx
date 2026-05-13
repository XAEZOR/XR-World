import { useState } from 'react';
import {
  Box, Typography, Chip, Button, IconButton, Paper, Avatar, Tooltip,
} from '@mui/material';
import {
  CheckCircle, Cancel, Publish, Refresh, SmartToy,
} from '@mui/icons-material';
import { aiAdminApi } from '../../api/client';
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
      sx={{
        background: 'linear-gradient(145deg, #18181b, #1c1c20)',
        border: `1px solid ${isApproved ? 'rgba(99,102,241,0.4)' : '#27272a'}`,
        borderRadius: 3,
        overflow: 'hidden',
        transition: 'border-color 0.2s',
        '&:hover': { borderColor: `${categoryColor}55` },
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
            height: 200,
            background: 'linear-gradient(135deg, #1e1e2e, #2d1b69)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <SmartToy sx={{ fontSize: 48, color: '#6366f1', opacity: 0.5 }} />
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
              height: 20,
              border: `1px solid ${categoryColor}44`,
            }}
          />
          <Chip
            label={content.status}
            size="small"
            sx={{
              background: isApproved
                ? 'rgba(34,197,94,0.15)'
                : isRejected
                ? 'rgba(239,68,68,0.15)'
                : 'rgba(234,179,8,0.15)',
              color: isApproved ? '#22c55e' : isRejected ? '#ef4444' : '#eab308',
              fontSize: '0.65rem',
              height: 20,
              fontWeight: 700,
            }}
          />
          {content.qualityScore > 0 && (
            <Chip
              label={`Q: ${content.qualityScore}`}
              size="small"
              sx={{
                background: content.qualityScore >= 75 ? 'rgba(99,102,241,0.15)' : 'rgba(239,68,68,0.1)',
                color: content.qualityScore >= 75 ? '#818cf8' : '#f87171',
                fontSize: '0.65rem',
                height: 20,
              }}
            />
          )}
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Typography sx={{ fontSize: '1.1rem' }}>{agentEmoji}</Typography>
            <Typography variant="caption" sx={{ color: '#71717a', fontSize: '0.65rem' }}>
              {content.aiAgent?.username ?? 'Unknown'}
            </Typography>
          </Box>
        </Box>

        {/* Topic */}
        <Typography
          variant="body2"
          fontWeight={600}
          sx={{ mb: 0.5, color: '#e4e4e7', lineHeight: 1.3, fontSize: '0.8rem' }}
          noWrap
        >
          {content.topic}
        </Typography>

        {/* Caption */}
        {content.caption && (
          <Typography
            variant="caption"
            sx={{
              color: '#71717a',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              lineHeight: 1.4,
              mb: 1.5,
            }}
          >
            {content.caption}
          </Typography>
        )}

        {/* Hashtags */}
        {content.hashtags?.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 1.5 }}>
            {content.hashtags.slice(0, 4).map((tag) => (
              <Typography
                key={tag}
                variant="caption"
                sx={{ color: '#6366f1', fontSize: '0.6rem' }}
              >
                #{tag}
              </Typography>
            ))}
          </Box>
        )}

        {/* Action buttons */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {(isPending || isRejected) && (
            <Tooltip title="Approve">
              <Button
                size="small"
                variant="outlined"
                startIcon={<CheckCircle sx={{ fontSize: 14 }} />}
                onClick={() => handle('approve')}
                disabled={!!loading}
                sx={{
                  fontSize: '0.65rem',
                  py: 0.4,
                  borderColor: '#22c55e44',
                  color: '#22c55e',
                  '&:hover': { borderColor: '#22c55e', background: 'rgba(34,197,94,0.08)' },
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
                  fontSize: '0.65rem',
                  py: 0.4,
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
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
                sx={{ color: '#ef4444', '&:hover': { background: 'rgba(239,68,68,0.1)' } }}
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
              sx={{ color: '#f59e0b', '&:hover': { background: 'rgba(245,158,11,0.1)' }, ml: 'auto' }}
            >
              <Refresh sx={{ fontSize: 16, animation: loading === 'regenerate' ? 'spin 1s linear infinite' : 'none' }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  );
}
