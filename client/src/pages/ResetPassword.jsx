import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { useAuthStore } from '../store/authStore';
import { motion } from 'framer-motion';
import background from '../../assets/images/background.png';
import logoz from '../../assets/images/hlogo.png';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AlternateEmail from '@mui/icons-material/AlternateEmail';
import VpnKeyOutlined from '@mui/icons-material/VpnKeyOutlined';
import LockOutlined from '@mui/icons-material/LockOutlined';
import LockReset from '@mui/icons-material/LockReset';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const [form, setForm] = useState({ email: '', secretkey: '', newpassword: '' });
  const [localError, setLocalError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);

  const { resetPassword, isLoading, error, clearError } = useAuthStore();

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleChange = (field, value) => {
    if (error) clearError();
    if (localError) setLocalError('');
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) return 'Email address is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) return 'Please enter a valid email address';

    if (!form.secretkey.trim()) return 'Secret key is required';

    if (!form.newpassword || form.newpassword.length < 6) {
      return 'New password must be at least 6 characters';
    }
    if (form.newpassword.length > 100) {
      return 'Password cannot exceed 100 characters';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationMsg = validateForm();
    if (validationMsg) {
      setLocalError(validationMsg);
      return;
    }

    try {
      await resetPassword({
        email: form.email.trim(),
        secretkey: form.secretkey.trim(),
        newpassword: form.newpassword,
      });
      toast.success('Password reset successfully! Please sign in.');
      setForm({ email: '', secretkey: '', newpassword: '' });
    } catch (_) {}
  };

  const displayedError = localError || error;

  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="flex items-center justify-center min-h-screen"
      sx={{
        backgroundImage: `radial-gradient(ellipse at center, rgba(15, 23, 42, 0.4) 0%, rgba(0, 0, 0, 0.85) 100%), url(${background})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        p: { xs: 2, sm: 3 },
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        style={{ width: '100%', maxWidth: 480 }}
      >
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, sm: 4.5 },
            background:
              'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(15, 23, 42, 0.55) 50%, rgba(99, 102, 241, 0.12) 100%)',
            backdropFilter: 'blur(24px) saturate(160%)',
            borderRadius: 4,
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow:
              '0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 1px rgba(255, 255, 255, 0.3), inset 0 -1px 2px rgba(99, 102, 241, 0.2)',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '35%',
              background:
                'linear-gradient(180deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 100%)',
              pointerEvents: 'none',
            },
          }}
        >
          {/* Logo & Header */}
          <Box sx={{ textAlign: 'center', mb: 3 }}>
            <Box
              component="img"
              src={logoz}
              alt="XR-World"
              sx={{
                maxWidth: 220,
                width: '75%',
                height: 'auto',
                display: 'block',
                mx: 'auto',
                mb: 1.5,
                filter: 'drop-shadow(0 4px 12px rgba(99, 102, 241, 0.3))',
              }}
            />
            <Typography
              variant="h5"
              fontWeight={700}
              sx={{
                color: '#ffffff',
                letterSpacing: '-0.02em',
                fontSize: { xs: '1.35rem', sm: '1.6rem' },
              }}
            >
              Reset Password
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: 'rgba(255, 255, 255, 0.65)', mt: 0.5, fontSize: '0.875rem' }}
            >
              Enter your account email and secret key to reset
            </Typography>
          </Box>

          {/* Error Message */}
          {displayedError && (
            <Alert
              severity="error"
              sx={{
                mb: 2.5,
                borderRadius: 2.5,
                backgroundColor: 'rgba(239, 68, 68, 0.18)',
                color: '#fca5a5',
                border: '1px solid rgba(239, 68, 68, 0.35)',
                '& .MuiAlert-icon': { color: '#f87171' },
              }}
            >
              {displayedError}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              fullWidth
              label="Email Address"
              type="email"
              variant="outlined"
              size="medium"
              autoComplete="email"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AlternateEmail sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 2.5,
                  transition: 'all 0.25s ease',
                  '&:has(input:-webkit-autofill)': {
                    backgroundColor: 'rgba(255, 255, 255, 0.08) !important',
                  },
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.18)' },
                  '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.35)' },
                  '&.Mui-focused fieldset': {
                    borderColor: '#818cf8',
                    boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)',
                  },
                },
                '& .MuiInputBase-input': {
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  '&:-webkit-autofill': {
                    WebkitBackgroundClip: 'text !important',
                    WebkitTextFillColor: '#ffffff !important',
                    caretColor: '#ffffff !important',
                    WebkitBoxShadow: '0 0 0 1000px transparent inset !important',
                    boxShadow: '0 0 0 1000px transparent inset !important',
                    transition: 'background-color 5000000s ease-in-out 0s',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontWeight: 400,
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#a5b4fc' },
              }}
              required
            />

            <TextField
              fullWidth
              label="Secret Key"
              type={showSecretKey ? 'text' : 'password'}
              variant="outlined"
              size="medium"
              value={form.secretkey}
              onChange={(e) => handleChange('secretkey', e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <VpnKeyOutlined sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowSecretKey(!showSecretKey)}
                      edge="end"
                      aria-label="Toggle secret key visibility"
                      sx={{ color: 'rgba(255, 255, 255, 0.65)', '&:hover': { color: '#ffffff' } }}
                    >
                      {showSecretKey ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 2,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 2.5,
                  transition: 'all 0.25s ease',
                  '&:has(input:-webkit-autofill)': {
                    backgroundColor: 'rgba(255, 255, 255, 0.08) !important',
                  },
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.18)' },
                  '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.35)' },
                  '&.Mui-focused fieldset': {
                    borderColor: '#818cf8',
                    boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)',
                  },
                },
                '& .MuiInputBase-input': {
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  '&:-webkit-autofill': {
                    WebkitBackgroundClip: 'text !important',
                    WebkitTextFillColor: '#ffffff !important',
                    caretColor: '#ffffff !important',
                    WebkitBoxShadow: '0 0 0 1000px transparent inset !important',
                    boxShadow: '0 0 0 1000px transparent inset !important',
                    transition: 'background-color 5000000s ease-in-out 0s',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontWeight: 400,
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#a5b4fc' },
              }}
              required
            />

            <TextField
              fullWidth
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              variant="outlined"
              size="medium"
              autoComplete="new-password"
              value={form.newpassword}
              onChange={(e) => handleChange('newpassword', e.target.value)}
              helperText="Minimum 6 characters"
              FormHelperTextProps={{
                sx: { color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.75rem', mt: 0.5 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlined sx={{ color: 'rgba(255, 255, 255, 0.55)', fontSize: 20 }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      aria-label="Toggle password visibility"
                      sx={{ color: 'rgba(255, 255, 255, 0.65)', '&:hover': { color: '#ffffff' } }}
                    >
                      {showPassword ? <Visibility fontSize="small" /> : <VisibilityOff fontSize="small" />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{
                mb: 3,
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  borderRadius: 2.5,
                  transition: 'all 0.25s ease',
                  '&:has(input:-webkit-autofill)': {
                    backgroundColor: 'rgba(255, 255, 255, 0.08) !important',
                  },
                  '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.18)' },
                  '&:hover fieldset': { borderColor: 'rgba(255, 255, 255, 0.35)' },
                  '&.Mui-focused fieldset': {
                    borderColor: '#818cf8',
                    boxShadow: '0 0 12px rgba(99, 102, 241, 0.35)',
                  },
                },
                '& .MuiInputBase-input': {
                  color: '#ffffff',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                  '&:-webkit-autofill': {
                    WebkitBackgroundClip: 'text !important',
                    WebkitTextFillColor: '#ffffff !important',
                    caretColor: '#ffffff !important',
                    WebkitBoxShadow: '0 0 0 1000px transparent inset !important',
                    boxShadow: '0 0 0 1000px transparent inset !important',
                    transition: 'background-color 5000000s ease-in-out 0s',
                  },
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.6)',
                  fontWeight: 400,
                },
                '& .MuiInputLabel-root.Mui-focused': { color: '#a5b4fc' },
              }}
              required
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={isLoading}
              startIcon={!isLoading ? <LockReset /> : null}
              sx={{
                py: 1.3,
                borderRadius: 2.5,
                background: 'linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)',
                boxShadow: '0 8px 24px -4px rgba(99, 102, 241, 0.5)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #6d28d9 100%)',
                  boxShadow: '0 12px 28px -4px rgba(99, 102, 241, 0.65)',
                },
                fontWeight: 600,
                fontSize: '0.98rem',
                textTransform: 'none',
                letterSpacing: '0.01em',
              }}
            >
              {isLoading ? <CircularProgress size={22} color="inherit" /> : 'Reset Password'}
            </Button>
          </Box>

          {/* Links */}
          <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'center' }}>
            <Link
              to="/login"
              style={{
                color: '#818cf8',
                textDecoration: 'none',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.95rem',
              }}
            >
              <ArrowBackIcon fontSize="small" /> Back to Sign In
            </Link>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  );
}
