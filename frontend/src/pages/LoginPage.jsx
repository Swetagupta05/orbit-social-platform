import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { loginApi } from '../api/auth.api.js';
import { extractApiError } from '../api/client.js';
import { OrbitLogo } from '../components/brand/OrbitLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { loginSchema } from '../utils/validators.js';

export function LoginPage() {
  const { isAuthenticated, isHydrating, setUser } = useAuth();
  const { showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Sign in — Orbit';
  }, []);

  if (isHydrating) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          bgcolor: 'background.default',
        }}
      >
        <OrbitLogo size={38} />
        <CircularProgress size={24} />
      </Box>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (apiError) setApiError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setApiError('');

    const parsed = loginSchema.safeParse(form);
    if (!parsed.success) {
      const errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (key && !errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    try {
      const user = await loginApi(parsed.data);
      setUser(user);
      showSuccess(`Welcome back, ${user.username}!`);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setApiError(extractApiError(error, 'Sign in failed. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        px: 2,
        py: 4,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 440, mx: 'auto' }}>
        <Button
          component={RouterLink}
          to="/"
          size="small"
          startIcon={<ArrowBackRoundedIcon fontSize="small" />}
          sx={{ mb: 2.5, color: 'text.secondary', px: 1 }}
        >
          Back to feed
        </Button>

        <Box className="orbit-card" sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ mb: 3 }}>
            <OrbitLogo size={36} showTagline />
            <Typography variant="h4" sx={{ mt: 2.5, mb: 0.75, fontSize: '1.75rem' }}>
              Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to share updates, react, and join discussions on Orbit.
            </Typography>
          </Box>

          {apiError && (
            <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2.5 }}>
              {apiError}
            </Alert>
          )}

          <Stack component="form" onSubmit={handleSubmit} spacing={2.25} noValidate>
            <TextField
              label="Email address"
              type="email"
              autoComplete="email"
              fullWidth
              value={form.email}
              onChange={handleChange('email')}
              error={Boolean(fieldErrors.email)}
              helperText={fieldErrors.email}
              disabled={submitting}
              autoFocus
            />

            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              fullWidth
              value={form.password}
              onChange={handleChange('password')}
              error={Boolean(fieldErrors.password)}
              helperText={fieldErrors.password}
              disabled={submitting}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <VisibilityOffOutlinedIcon fontSize="small" />
                      ) : (
                        <VisibilityOutlinedIcon fontSize="small" />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.25 }}
            >
              {submitting ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <CircularProgress size={18} color="inherit" />
                  <span>Signing in…</span>
                </Stack>
              ) : (
                'Sign in'
              )}
            </Button>
          </Stack>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 3, textAlign: 'center' }}>
            New to Orbit?{' '}
            <Link component={RouterLink} to="/register" fontWeight={600} underline="hover">
              Create an account
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
