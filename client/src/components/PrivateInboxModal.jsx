import { useState, useEffect, useRef } from 'react';
import { 
  Dialog, Box, Typography, Avatar, List, ListItem, ListItemAvatar, 
  ListItemText, TextField, IconButton, Divider, CircularProgress, Badge 
} from '@mui/material';
import { Send, ArrowBack, Delete } from '@mui/icons-material';
import { privateApi } from '../api/client';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import dayjs from 'dayjs';

export default function PrivateInboxModal({ open, onClose, initialTargetUser = null }) {
  const { user } = useAuthStore();
  
  // View state: 'list' = inbox list, 'chat' = active conversation
  const [view, setView] = useState('list');
  const [conversations, setConversations] = useState([]);
  
  const [activePartner, setActivePartner] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (open) {
      if (initialTargetUser) {
        openConversation(initialTargetUser);
      } else {
        loadInbox();
      }
    }
  }, [open, initialTargetUser]);

  useEffect(() => {
    // Scroll to bottom when messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const loadInbox = async () => {
    setView('list');
    setLoading(true);
    try {
      const res = await privateApi.getInbox();
      setConversations(res.data.conversations);
    } catch (err) {
      toast.error('Failed to load inbox');
    } finally {
      setLoading(false);
    }
  };

  const openConversation = async (partner) => {
    setActivePartner(partner);
    setView('chat');
    setLoading(true);
    try {
      const res = await privateApi.getConversation(partner._id || partner.partnerId);
      setMessages(res.data.messages);
      
      // Update unread count locally if it was from inbox
      setConversations(conversations.map(c => 
        c.partnerId === partner._id ? { ...c, unreadCount: 0 } : c
      ));
    } catch (err) {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activePartner) return;
    try {
      const res = await privateApi.sendMessage(activePartner._id || activePartner.partnerId, messageText);
      setMessages([...messages, res.data.message]);
      setMessageText('');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to send message');
    }
  };

  return (
    <Dialog 
      open={open} onClose={onClose} 
      maxWidth="sm" fullWidth 
      PaperProps={{ sx: { background: '#18181b', height: '80vh', display: 'flex', flexDirection: 'column' } }}
    >
      <Box sx={{ p: 2, background: '#27272a', display: 'flex', alignItems: 'center' }}>
        {view === 'chat' ? (
          <>
            <IconButton onClick={loadInbox} sx={{ color: 'white', mr: 2 }}>
              <ArrowBack />
            </IconButton>
            <Avatar src={activePartner?.avatar ? `/uploads/${activePartner.avatar}` : undefined} sx={{ width: 32, height: 32, mr: 2 }}>
              {activePartner?.username?.[0]?.toUpperCase()}
            </Avatar>
            <Typography variant="h6" fontWeight={700} color="white">
              {activePartner?.username || 'Chat'}
            </Typography>
          </>
        ) : (
          <Typography variant="h6" fontWeight={700} color="white">Private Inbox</Typography>
        )}
      </Box>

      {view === 'list' ? (
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
          ) : conversations.length === 0 ? (
            <Typography color="text.secondary" sx={{ p: 4, textAlign: 'center' }}>No messages yet.</Typography>
          ) : (
            <List sx={{ p: 0 }}>
              {conversations.map((cov) => (
                <ListItem 
                  key={cov.partnerId} button onClick={() => openConversation(cov.partner)}
                  sx={{ borderBottom: '1px solid #27272a', '&:hover': { background: '#27272a' } }}
                >
                  <ListItemAvatar>
                    <Badge color="error" badgeContent={cov.unreadCount}>
                      <Avatar src={cov.partner?.avatar ? `/uploads/${cov.partner.avatar}` : undefined}>
                        {cov.partner?.username?.[0]?.toUpperCase()}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText 
                    primary={
                      <Typography fontWeight={cov.unreadCount > 0 ? 800 : 500} color={cov.unreadCount > 0 ? 'white' : 'text.primary'}>
                        {cov.partner?.username || 'Unknown'}
                      </Typography>
                    }
                    secondary={
                      <Typography variant="body2" color="text.secondary" noWrap sx={{ maxWidth: 300 }}>
                        {cov.lastMessage?.content}
                      </Typography>
                    }
                  />
                  <Typography variant="caption" color="text.secondary">
                    {dayjs(cov.lastMessage?.createdAt).fromNow(true)}
                  </Typography>
                </ListItem>
              ))}
            </List>
          )}
        </Box>
      ) : (
        <>
          <Box ref={scrollRef} sx={{ flex: 1, overflowY: 'auto', p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {loading ? (
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : (
              messages.map(msg => {
                const isOwn = msg.from._id === user._id || msg.from === user._id;
                return (
                  <Box key={msg._id} sx={{ alignSelf: isOwn ? 'flex-end' : 'flex-start', maxWidth: '75%' }}>
                    <Box sx={{ 
                      p: 1.5, borderRadius: 2, 
                      background: isOwn ? 'linear-gradient(135deg, #6366f1, #4f46e5)' : '#27272a',
                      color: 'white', wordBreak: 'break-word'
                    }}>
                      <Typography variant="body1">{msg.content}</Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: isOwn ? 'right' : 'left', mt: 0.5 }}>
                      {dayjs(msg.createdAt).format('h:mm A')}
                    </Typography>
                  </Box>
                )
              })
            )}
          </Box>
          <Box component="form" onSubmit={handleSend} sx={{ p: 2, background: '#1f2937', display: 'flex', gap: 1 }}>
            <TextField 
              fullWidth size="small" placeholder="Type a message..." 
              value={messageText} onChange={e => setMessageText(e.target.value)}
              sx={{ '.MuiOutlinedInput-root': { background: '#27272a' } }}
            />
            <IconButton type="submit" disabled={!messageText.trim()} sx={{ color: '#6366f1' }}>
              <Send />
            </IconButton>
          </Box>
        </>
      )}
    </Dialog>
  );
}
