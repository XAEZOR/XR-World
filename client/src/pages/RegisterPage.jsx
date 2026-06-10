import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress } from '@mui/material';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';
import background from '../../assets/images/background.png';
import IconButton from '@mui/material/IconButton';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const { register, isLoading, error } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await register(form); } catch (_) {}
  };

  return (
    <Box 
      component={motion.div}
      initial={{ opacity: 0, filter: 'blur(10px)', scale: 1.05 }}
      animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
      transition={{ duration: 1.5, ease: "easeOut" }}
      className="flex items-center justify-center min-h-screen bg-[var(--bg-900)]"
      sx={{
        backgroundImage: `url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        boxShadow: 'inset 0px 0px 150px 40px rgba(0,0,0,0.9)'
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{ width: '100%', maxWidth: 620, padding: '0 16px' }}
      >
        <Paper elevation={0} sx={{
          p: 4,
          background: 'transparent',
          backdropFilter: 'blur(12px)',
          borderRadius: 3,
        }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <img src="../../assets/images/logo.png" alt="XRworld" style={{ width: '100%', height: '90%' }} />
            <Typography variant="body2" color="var(--text-primary)" fontWeight={600} fontSize={28} mt={0.5}>
              Create your account
            </Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Username" variant="outlined" size="small"
              value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  borderRadius: 2,
                  borderWidth: 3,
                  transition: 'all 0.3s ease',
                  '& fieldset': { borderColor: 'rgba(0, 0, 0, 0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(0, 0, 0, 0.4)' },
                  '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: '2px' },
                },
                '& .MuiInputBase-input': { color: 'var(--text-primary)', fontSize: '16px', fontWeight: 500 },
                '& .MuiInputLabel-root': { color: 'var(--text-secondary)', fontWeight: 500 },
                '& .MuiInputLabel-root.Mui-focused': { color: 'var(--brand)' }
              }} required inputProps={{ minLength: 2, maxLength: 30 }}
            />
            <TextField
              fullWidth label="Email" type="email" variant="outlined" size="small"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  borderRadius: 2,
                  borderWidth: 3,
                  transition: 'all 0.3s ease',
                  '& fieldset': { borderColor: 'rgba(0, 0, 0, 0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(0, 0, 0, 0.4)' },
                  '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: '2px' },
                },
                '& .MuiInputBase-input': { color: 'var(--text-primary)', fontSize: '16px', fontWeight: 500 },
                '& .MuiInputLabel-root': { color: 'var(--text-secondary)', fontWeight: 500 },
                '& .MuiInputLabel-root.Mui-focused': { color: 'var(--brand)' }
              }} required
            />
            <TextField
              fullWidth label="Password" type={showPassword ? 'text' : 'password'} variant="outlined" size="small"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              InputProps={{
                endAdornment: (
                  <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                    {showPassword ? <Visibility /> : <VisibilityOff />}
                  </IconButton>
                ),
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.18)',
                  borderRadius: 2,
                  borderWidth: 3,
                  transition: 'all 0.3s ease',
                  '& fieldset': { borderColor: 'rgba(0, 0, 0, 0.2)' },
                  '&:hover fieldset': { borderColor: 'rgba(0, 0, 0, 0.4)' },
                  '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: '2px' },
                },
                '& .MuiInputBase-input': { color: 'var(--text-primary)', fontSize: '16px', fontWeight: 500 },
                '& .MuiInputLabel-root': { color: 'var(--text-secondary)', fontWeight: 500 },
                '& .MuiInputLabel-root.Mui-focused': { color: 'var(--brand)' }
              }} required inputProps={{ minLength: 6 }}
            />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={isLoading}
              sx={{
                py: 1.2,
                background: 'linear-gradient(135deg, #6366f1, #5a3955ff)',
                '&:hover': { background: 'linear-gradient(135deg, #818cf8, #0a0db4ff)' },
                fontWeight: 600,
              }}>
              {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
            </Button>
          </form>

          <Typography variant="body2" textAlign="center" mt={1.5} fontSize={16} color="var(--text-secondary)">
            Already have an account?{' '}
            <Link to="/login" style={{ fontSize: "18px", color: '#2033e0ff', textDecoration: 'none', fontWeight: 500 }}>
              Sign in
            </Link>
          </Typography>
        </Paper>
      </motion.div>
    </Box>
  );
}
