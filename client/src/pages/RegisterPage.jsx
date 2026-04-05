import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Paper, TextField, Button, Typography, Alert, CircularProgress } from '@mui/material';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const { register, isLoading, error } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try { await register(form); } catch (_) {}
  };

  return (
    <Box className="flex items-center justify-center min-h-screen bg-[#0f0f11]">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{ width: '100%', maxWidth: 420, padding: '0 16px' }}
      >
        <Paper elevation={0} sx={{
          p: 4,
          background: 'linear-gradient(145deg, #1c1c1f, #18181b)',
          border: '1px solid #27272a',
          borderRadius: 3,
        }}>
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Typography variant="h4" fontWeight={700} sx={{
              background: 'linear-gradient(135deg, #6366f1, #818cf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>AJzworld</Typography>
            <Typography variant="body2" color="text.secondary" mt={0.5}>Create your account</Typography>
          </Box>

          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>{error}</Alert>}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Username" variant="outlined" size="small"
              value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
              sx={{ mb: 2 }} required inputProps={{ minLength: 2, maxLength: 30 }}
            />
            <TextField
              fullWidth label="Email" type="email" variant="outlined" size="small"
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              sx={{ mb: 2 }} required
            />
            <TextField
              fullWidth label="Password" type="password" variant="outlined" size="small"
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              sx={{ mb: 3 }} required inputProps={{ minLength: 6 }}
            />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={isLoading}
              sx={{
                py: 1.2,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                '&:hover': { background: 'linear-gradient(135deg, #818cf8, #6366f1)' },
                fontWeight: 600,
              }}>
              {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Create Account'}
            </Button>
          </form>

          <Typography variant="body2" textAlign="center" mt={2.5} color="text.secondary">
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#818cf8', textDecoration: 'none', fontWeight: 500 }}>
              Sign in
            </Link>
          </Typography>
        </Paper>
      </motion.div>
    </Box>
  );
}
