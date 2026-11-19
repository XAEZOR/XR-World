import { useState, useRef, useEffect } from 'react';
import { Box, Typography, TextField, IconButton, Avatar, Paper, Tooltip } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import { xarvisApi } from '../api/client';
import xarvisLogo from '../../assets/images/xarvis.jpg';
import { useAuthStore } from '../store/authStore';
import { getMediaUrl } from '../utils/media.js';

const IconWrapper = ({ icon, size = 20, color, variant = 'stroke' }) => (
  <HugeiconsIcon icon={icon} width={size} height={size} color={color} variant={variant} />
);

// Simple markdown renderer for code blocks, bold, and line breaks
function renderMarkdown(text) {
  if (!text) return null;

  const parts = [];
  // Split by code blocks first
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Text before code block
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'code', lang: match[1], content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }

  // Remaining text
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return parts.map((part, i) => {
    if (part.type === 'code') {
      return (
        <Box
          key={i}
          component="pre"
          sx={{
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: 1.5,
            p: 1.5,
            my: 1,
            overflowX: 'auto',
            fontSize: '0.8rem',
            fontFamily: 'monospace',
            color: '#a5b4fc',
            lineHeight: 1.6,
            m: 0,
          }}
        >
          {part.lang && (
            <Typography
              component="span"
              sx={{ fontSize: '0.65rem', color: '#6366f1', display: 'block', mb: 0.5, fontFamily: 'monospace' }}
            >
              {part.lang}
            </Typography>
          )}
          {part.content}
        </Box>
      );
    }

    // Render inline text with bold (**text**) and line breaks
    const lines = part.content.split('\n');
    return (
      <Box key={i} component="span">
        {lines.map((line, li) => {
          // Process inline code `code`
          const inlineParts = line.split(/(`[^`]+`)/g);
          const renderedLine = inlineParts.map((p, pi) => {
            if (p.startsWith('`') && p.endsWith('`')) {
              return (
                <Box
                  key={pi}
                  component="code"
                  sx={{
                    background: 'rgba(99,102,241,0.2)',
                    borderRadius: 0.5,
                    px: 0.6,
                    py: 0.1,
                    fontSize: '0.82em',
                    fontFamily: 'monospace',
                    color: '#a5b4fc',
                  }}
                >
                  {p.slice(1, -1)}
                </Box>
              );
            }
            // Process **bold**
            const boldParts = p.split(/(\*\*[^*]+\*\*)/g);
            return boldParts.map((bp, bpi) => {
              if (bp.startsWith('**') && bp.endsWith('**')) {
                return <strong key={bpi}>{bp.slice(2, -2)}</strong>;
              }
              return <span key={bpi}>{bp}</span>;
            });
          });

          return (
            <span key={li}>
              {renderedLine}
              {li < lines.length - 1 && <br />}
            </span>
          );
        })}
      </Box>
    );
  });
}

const SUGGESTED_PROMPTS = [
  { label: '🔥 What\'s trending today?', text: 'What are the most interesting things happening in tech and pop culture right now?' },
  { label: '💡 Explain a concept', text: 'Explain how large language models work in simple terms.' },
  { label: '🛸 About XR-World', text: 'What features does XR-World have and how do I use them?' },
  { label: '🧠 Help me code', text: 'Can you help me debug a JavaScript async/await problem?' },
];

export default function XarvisChat() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: "Online. I am **XARVIS** — XR-World's AI core. Ask me anything: code, concepts, platform help, or just have a conversation. What do you need?",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (text = input) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg = {
      id: Date.now(),
      role: 'user',
      text: trimmed,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      // Build conversation history for the API (exclude the first welcome message from context if it's just the default)
      const history = messages
        .filter((m) => m.id !== 1 || m.role !== 'assistant') // skip default welcome in history
        .map((m) => ({
          role: m.role === 'ai' ? 'assistant' : m.role,
          content: m.text,
        }));

      // Add the new user message
      const apiMessages = [...history, { role: 'user', content: trimmed }];

      const response = await xarvisApi.chat(apiMessages);
      const aiText = response.data.message;

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: aiText,
          timestamp: new Date(),
          model: response.data.model,
        },
      ]);
    } catch (err) {
      const errMsg =
        err.response?.data?.error || 'Neural link interrupted. Please try again.';
      setError(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: `⚠️ ${errMsg}`,
          timestamp: new Date(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        role: 'assistant',
        text: "Memory cleared. Fresh session initialized. What do you need?",
        timestamp: new Date(),
      },
    ]);
    setError(null);
  };

  return (
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'linear-gradient(180deg, rgba(16, 16, 26, 0.75) 0%, rgba(10, 10, 18, 0.85) 100%)',
        backdropFilter: 'blur(30px) saturate(190%)',
        WebkitBackdropFilter: 'blur(30px) saturate(190%)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Tech Grid Background Overlay */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(99, 102, 241, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.04) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Header */}
      <Box
        sx={{
          p: 2,
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          zIndex: 1,
          background: 'rgba(20, 20, 32, 0.45)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)',
          flexShrink: 0,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <Avatar src={xarvisLogo} sx={{ width: 40, height: 40, border: '2px solid #6366f1' }} />
          </motion.div>
          <Box>
            <Typography
              variant="h6"
              sx={{ color: '#fff', fontWeight: 800, letterSpacing: 1, fontSize: '1rem' }}
            >
              XARVIS{' '}
              <span
                style={{
                  color: '#6366f1',
                  fontSize: '0.6rem',
                  verticalAlign: 'middle',
                  marginLeft: 4,
                }}
              >
                v2.0 · TinyLlama 1.1B
              </span>
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <motion.div
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: isLoading ? '#f59e0b' : '#22c55e',
                    boxShadow: isLoading ? '0 0 8px #f59e0b' : '0 0 8px #22c55e',
                  }}
                />
              </motion.div>
              <Typography variant="caption" sx={{ color: isLoading ? '#f59e0b' : '#22c55e', fontWeight: 600 }}>
                {isLoading ? 'PROCESSING' : 'SYSTEM ONLINE'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <Tooltip title="Clear conversation">
          <IconButton
            onClick={handleClearChat}
            disabled={isLoading}
            sx={{
              color: 'rgba(255,255,255,0.3)',
              '&:hover': { color: '#f87171', background: 'rgba(248,113,113,0.1)' },
            }}
          >
            <IconWrapper icon={HugeIcons.Delete02Icon} size={18} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Messages Area */}
      <Box
        ref={scrollRef}
        sx={{
          flex: 1,
          overflowY: 'auto',
          p: { xs: 2, md: 3 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
          zIndex: 1,
          minHeight: 0,
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(99, 102, 241, 0.2)',
            borderRadius: 3,
          },
        }}
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              style={{
                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                width: msg.role === 'assistant' ? '85%' : 'auto',
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  gap: 1.5,
                  flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                  alignItems: 'flex-start',
                }}
              >
                {/* Avatar */}
                <Avatar
                  src={
                    msg.role === 'assistant'
                      ? xarvisLogo
                      : user?.avatar
                      ? getMediaUrl(user.avatar)
                      : undefined
                  }
                  sx={{
                    width: 32,
                    height: 32,
                    flexShrink: 0,
                    border:
                      msg.role === 'assistant'
                        ? '1px solid #6366f1'
                        : '1px solid rgba(255,255,255,0.15)',
                    background: msg.role === 'user' ? '#3f3f46' : 'transparent',
                    fontSize: 13,
                  }}
                >
                  {msg.role === 'user' ? user?.username?.[0]?.toUpperCase() || 'U' : null}
                </Avatar>

                {/* Bubble */}
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: '13px 18px',
                      borderRadius:
                        msg.role === 'user'
                          ? '22px 6px 22px 22px'
                          : '6px 22px 22px 22px',
                      background: msg.isError
                        ? 'rgba(239, 68, 68, 0.16)'
                        : msg.role === 'user'
                        ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.95), rgba(168, 85, 247, 0.95))'
                        : 'linear-gradient(145deg, rgba(28, 28, 44, 0.85) 0%, rgba(18, 18, 28, 0.9) 100%)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      color: '#fff',
                      border: msg.isError
                        ? '1px solid rgba(239, 68, 68, 0.35)'
                        : msg.role === 'user'
                        ? '1px solid rgba(255, 255, 255, 0.25)'
                        : '1px solid rgba(255, 255, 255, 0.12)',
                      boxShadow:
                        msg.role === 'user'
                          ? 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.35), 0 8px 24px rgba(99, 102, 241, 0.35)'
                          : 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 8px 25px rgba(0, 0, 0, 0.45)',
                      wordBreak: 'break-word',
                    }}
                  >
                    <Typography
                      variant="body2"
                      component="div"
                      sx={{ lineHeight: 1.7, fontSize: '0.88rem' }}
                    >
                      {msg.role === 'assistant' ? renderMarkdown(msg.text) : msg.text}
                    </Typography>
                  </Paper>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mt: 0.4,
                      justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.65rem' }}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </Typography>
                    {msg.model && (
                      <Typography
                        variant="caption"
                        sx={{ color: 'rgba(99,102,241,0.4)', fontSize: '0.6rem' }}
                      >
                        · {msg.model.split('/').pop()}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            style={{ alignSelf: 'flex-start' }}
          >
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <Avatar
                src={xarvisLogo}
                sx={{ width: 32, height: 32, border: '1px solid #6366f1' }}
              />
              <Box
                sx={{
                  display: 'flex',
                  gap: 0.5,
                  alignItems: 'center',
                  background: 'rgba(25, 25, 45, 0.85)',
                  border: '1px solid rgba(99, 102, 241, 0.25)',
                  borderRadius: '4px 18px 18px 18px',
                  px: 2,
                  py: 1.2,
                }}
              >
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: '#6366f1',
                    }}
                  />
                ))}
                <Typography
                  variant="caption"
                  sx={{ ml: 1, color: 'rgba(99,102,241,0.6)', fontStyle: 'italic' }}
                >
                  XARVIS is processing...
                </Typography>
              </Box>
            </Box>
          </motion.div>
        )}

        {/* Suggested prompts — only show when just the welcome message is present */}
        {messages.length === 1 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
                mt: 1,
                justifyContent: 'center',
              }}
            >
              {SUGGESTED_PROMPTS.map((p) => (
                <motion.button
                  key={p.label}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleSend(p.text)}
                  style={{
                    background: 'rgba(99,102,241,0.1)',
                    border: '1px solid rgba(99,102,241,0.25)',
                    borderRadius: 12,
                    padding: '8px 14px',
                    color: 'rgba(255,255,255,0.7)',
                    cursor: 'pointer',
                    fontSize: '0.82rem',
                    fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {p.label}
                </motion.button>
              ))}
            </Box>
          </motion.div>
        )}
      </Box>

      {/* Input Area */}
      <Box
        sx={{
          p: { xs: 1.5, md: 2 },
          background: 'rgba(16, 16, 26, 0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          zIndex: 1,
          flexShrink: 0,
          pb: 'max(14px, env(safe-area-inset-bottom, 14px))',
        }}
      >
        <Box
          sx={{
            maxWidth: 800,
            mx: 'auto',
            display: 'flex',
            gap: 1.2,
            alignItems: 'flex-end',
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(16px)',
            borderRadius: '20px',
            px: 2,
            py: 0.8,
            border: '1px solid rgba(255, 255, 255, 0.12)',
            boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.3)',
            '&:focus-within': {
              borderColor: '#6366f1',
              boxShadow: '0 0 16px rgba(99, 102, 241, 0.25), inset 0 1px 2px rgba(0, 0, 0, 0.3)',
            },
            transition: 'all 0.25s',
          }}
        >
          <TextField
            inputRef={inputRef}
            fullWidth
            multiline
            maxRows={5}
            placeholder="Ask XARVIS anything..."
            variant="standard"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={isLoading}
            InputProps={{
              disableUnderline: true,
              sx: {
                color: '#fff',
                fontSize: '0.9rem',
                '& textarea': { color: '#fff' },
              },
            }}
          />
          <Tooltip title="Send (Enter)">
            <span>
              <IconButton
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                sx={{
                  color: '#fff',
                  background: input.trim() && !isLoading ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'rgba(255, 255, 255, 0.06)',
                  borderRadius: '14px',
                  p: 0.9,
                  mb: 0.3,
                  boxShadow: input.trim() && !isLoading ? '0 4px 14px rgba(99,102,241,0.4)' : 'none',
                  transition: 'all 0.2s',
                  '&:hover': {
                    background: input.trim() && !isLoading ? 'linear-gradient(135deg, #4f46e5, #7c3aed)' : undefined,
                  },
                }}
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    style={{ display: 'flex' }}
                  >
                    <IconWrapper icon={HugeIcons.CircleArrowReload01Icon} size={20} color="#818cf8" />
                  </motion.div>
                ) : (
                  <IconWrapper icon={HugeIcons.SentIcon} size={20} variant="solid" color={input.trim() ? '#fff' : 'rgba(255,255,255,0.3)'} />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Box>
        <Typography
          variant="caption"
          sx={{
            textAlign: 'center',
            display: 'block',
            color: 'rgba(255,255,255,0.3)',
            mt: 1,
            fontSize: '0.65rem',
          }}
        >
          Powered by XARVIS Neural Core · TinyLlama 1.1B via HuggingFace · Shift+Enter for new line
        </Typography>
      </Box>
    </Box>
  );
}
