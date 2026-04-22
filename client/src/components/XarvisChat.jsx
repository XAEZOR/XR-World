import { useState, useRef, useEffect } from 'react';
import { Box, Typography, TextField, IconButton, Avatar, Paper } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import * as HugeIcons from '@hugeicons/core-free-icons';
import xarvisLogo from '../../assets/images/xarvis.jpg';

const IconWrapper = ({ icon, size = 20, color, variant = 'stroke' }) => (
  <HugeiconsIcon icon={icon} width={size} height={size} color={color} variant={variant} />
);

export default function XarvisChat() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello! I am XARVIS, your advanced AI assistant. How can I help you today?", sender: 'ai', timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), text: input, sender: 'user', timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input.toLowerCase();
    setInput('');
    setIsTyping(true);

    // Simulate AI response delay
    setTimeout(() => {
      let aiText = "";
      const greetings = ['hi', 'hello', 'hey', 'greetings', 'sup', 'yo'];
      const programmingWords = ['code', 'program', 'java', 'python', 'javascript', 'html', 'css', 'react', 'node', 'db', 'sql', 'api', 'dev'];

      if (greetings.some(g => currentInput.includes(g))) {
        aiText = "Greetings! I am online and ready to assist you with your technical queries. What are we building today?";
      } else if (programmingWords.some(p => currentInput.includes(p))) {
        aiText = "Ah, a fellow developer! Programming is my specialty. While my advanced logic modules are still initializing, I can certainly discuss architectural patterns or debug concepts with you. What specific code challenge are you facing?";
      } else {
        aiText = "XARVIS system update: This module is currently in development. Full AI capabilities will be coming soon in the next major update! Stay tuned for more features.";
      }

      const aiMsg = { id: Date.now() + 1, text: aiText, sender: 'ai', timestamp: new Date() };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <Box sx={{ 
      flex: 1, 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%', 
      background: 'rgba(10, 10, 15, 0.7)',
      backdropFilter: 'blur(10px)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Tech Grid Background Overlay */}
      <Box sx={{
        position: 'absolute',
        inset: 0,
        backgroundImage: 'linear-gradient(rgba(99, 102, 241, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.05) 1px, transparent 1px)',
        backgroundSize: '30px 30px',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Header */}
      <Box sx={{ 
        p: 2, 
        borderBottom: '1px solid rgba(99, 102, 241, 0.2)', 
        display: 'flex', 
        alignItems: 'center', 
        gap: 2,
        zIndex: 1,
        background: 'rgba(15, 15, 25, 0.5)'
      }}>
        <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }}>
          <Avatar src={xarvisLogo} sx={{ width: 40, height: 40, border: '2px solid #6366f1' }} />
        </motion.div>
        <Box>
          <Typography variant="h6" sx={{ color: '#fff', fontWeight: 800, letterSpacing: 1, fontSize: '1rem' }}>
            XARVIS <span style={{ color: '#6366f1', fontSize: '0.6rem', verticalAlign: 'middle', marginLeft: 4 }}>v1.0-BETA</span>
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 8px #22c55e' }} />
            <Typography variant="caption" sx={{ color: '#22c55e', fontWeight: 600 }}>SYSTEM ONLINE</Typography>
          </Box>
        </Box>
      </Box>

      {/* Messages Area */}
      <Box ref={scrollRef} sx={{ 
        flex: 1, 
        overflowY: 'auto', 
        p: { xs: 2, md: 4 }, 
        display: 'flex', 
        flexDirection: 'column', 
        gap: 3,
        zIndex: 1,
        '&::-webkit-scrollbar': { width: 6 },
        '&::-webkit-scrollbar-thumb': { background: 'rgba(99, 102, 241, 0.2)', borderRadius: 3 }
      }}>
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
              style={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '85%'
              }}
            >
              <Box sx={{ display: 'flex', gap: 1.5, flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row' }}>
                <Avatar 
                  src={msg.sender === 'ai' ? xarvisLogo : undefined} 
                  sx={{ 
                    width: 32, 
                    height: 32, 
                    border: msg.sender === 'ai' ? '1px solid #6366f1' : '1px solid rgba(255,255,255,0.1)',
                    background: msg.sender === 'user' ? '#3f3f46' : 'transparent'
                  }}
                >
                  {msg.sender === 'user' && 'U'}
                </Avatar>
                <Box>
                  <Paper sx={{ 
                    p: 2, 
                    borderRadius: msg.sender === 'user' ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
                    background: msg.sender === 'user' ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : 'rgba(30, 30, 50, 0.8)',
                    color: '#fff',
                    border: msg.sender === 'user' ? 'none' : '1px solid rgba(99, 102, 241, 0.3)',
                    boxShadow: msg.sender === 'user' ? '0 4px 15px rgba(99, 102, 241, 0.3)' : 'none'
                  }}>
                    <Typography variant="body2" sx={{ lineHeight: 1.6, fontSize: '0.9rem' }}>
                      {msg.text}
                    </Typography>
                  </Paper>
                  <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', mt: 0.5, display: 'block', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Typography>
                </Box>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', ml: 1 }}>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                    style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1' }}
                  />
                ))}
              </Box>
              <Typography variant="caption" sx={{ color: 'rgba(99, 102, 241, 0.6)', fontStyle: 'italic' }}>
                XARVIS is processing...
              </Typography>
            </Box>
          </motion.div>
        )}
      </Box>

      {/* Input Area */}
      <Box sx={{ 
        p: 2, 
        background: 'rgba(15, 15, 25, 0.8)', 
        borderTop: '1px solid rgba(99, 102, 241, 0.2)',
        zIndex: 1
      }}>
        <Box sx={{ 
          maxWidth: 800, 
          mx: 'auto', 
          display: 'flex', 
          gap: 1, 
          alignItems: 'center',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: 4,
          px: 2,
          py: 0.5,
          border: '1px solid rgba(255,255,255,0.1)',
          '&:focus-within': { borderColor: '#6366f1', boxShadow: '0 0 10px rgba(99, 102, 241, 0.2)' },
          transition: '0.3s'
        }}>
          <TextField
            fullWidth
            placeholder="Type your technical question..."
            variant="standard"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            InputProps={{ 
              disableUnderline: true,
              sx: { color: '#fff', fontSize: '0.95rem' }
            }}
          />
          <IconButton 
            onClick={handleSend}
            disabled={!input.trim()}
            sx={{ 
              color: '#6366f1',
              '&:disabled': { color: 'rgba(255,255,255,0.1)' }
            }}
          >
            <IconWrapper icon={HugeIcons.SentIcon} size={22} variant="solid" />
          </IconButton>
        </Box>
        <Typography variant="caption" sx={{ textAlign: 'center', display: 'block', color: 'rgba(255,255,255,0.2)', mt: 1 }}>
          Powered by XARVIS Neural Core
        </Typography>
      </Box>
    </Box>
  );
}
