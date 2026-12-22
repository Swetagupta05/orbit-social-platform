import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined';
import {
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Divider,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { getAvatarTone, getInitials } from '../../utils/formatters.js';
import { OrbitLogo } from '../brand/OrbitLogo.jsx';

export function AppShell({ children, onComposeFocus, totalPostsCount, contributorCount = 0, photoPostCount = 0, recentPosts = [] }) {
  const { user, isAuthenticated, logout } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      showSuccess('You have been logged out.');
      navigate('/');
    } catch {
      showError('Failed to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const handleComposeShortcut = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (onComposeFocus) {
      onComposeFocus();
    } else {
      navigate('/');
    }
  };

  const tone = getAvatarTone(user?.username || '');
  const recentContributors = [];
  const seenContributors = new Set();
  for (const post of recentPosts) {
    if (!post?.username || seenContributors.has(post.username)) continue;
    seenContributors.add(post.username);
    recentContributors.push(post);
    if (recentContributors.length === 4) break;
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: { xs: 9, md: 4 } }}>
      {/* Mobile Top Bar */}
      <Box
        component="header"
        sx={{
          display: { xs: 'flex', md: 'none' },
          position: 'sticky',
          top: 0,
          zIndex: 20,
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1.25,
          bgcolor: 'rgba(250, 248, 245, 0.92)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <RouterLink to="/" className="orbit-focus-ring" style={{ borderRadius: 8 }}>
          <OrbitLogo size={28} />
        </RouterLink>

        {isAuthenticated ? (
          <Stack direction="row" spacing={1} alignItems="center">
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: '0.75rem',
                fontWeight: 700,
                bgcolor: tone.bg,
                color: tone.fg,
              }}
            >
              {getInitials(user.username)}
            </Avatar>
            <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 110 }}>
              {user.username}
            </Typography>
            <Tooltip title="Log out">
              <span>
                <IconButton
                  size="small"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  aria-label="Log out"
                >
                  <LogoutOutlinedIcon fontSize="small" />
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        ) : (
          <Stack direction="row" spacing={1}>
            <Button component={RouterLink} to="/login" size="small" variant="text">
              Sign in
            </Button>
            <Button component={RouterLink} to="/register" size="small" variant="contained">
              Join
            </Button>
          </Stack>
        )}
      </Box>

      {/* Main Responsive Shell */}
      <Box
        sx={{
          maxWidth: 1220,
          mx: 'auto',
          px: { xs: 1.5, sm: 2.5, md: 3 },
          pt: { xs: 2, md: 3.5 },
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '236px minmax(0, 680px)',
            lg: '236px minmax(0, 680px) 256px',
          },
          justifyContent: 'center',
          gap: { xs: 2, md: 3.5, lg: 4 },
          alignItems: 'start',
        }}
      >
        {/* Left Navigation Sidebar (Desktop) */}
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 28,
            minHeight: 'calc(100vh - 56px)',
          }}
        >
          <Box>
            <Box sx={{ mb: 3.5, pl: 0.75 }}>
              <RouterLink to="/" className="orbit-focus-ring" style={{ borderRadius: 10 }}>
                <OrbitLogo size={34} showTagline />
              </RouterLink>
            </Box>

            <Stack component="nav" spacing={0.75} aria-label="Primary navigation">
              <RouterLink
                to="/"
                className={`orbit-nav-item orbit-focus-ring ${
                  location.pathname === '/' ? 'active' : ''
                }`}
              >
                <HomeOutlinedIcon fontSize="small" />
                <span>Community Feed</span>
              </RouterLink>

              {isAuthenticated ? (
                <Box
                  component="button"
                  type="button"
                  onClick={handleComposeShortcut}
                  className="orbit-nav-item orbit-focus-ring"
                  sx={{
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontFamily: 'inherit',
                  }}
                >
                  <EditNoteOutlinedIcon fontSize="small" />
                  <span>Write a post</span>
                </Box>
              ) : (
                <>
                  <RouterLink
                    to="/login"
                    className={`orbit-nav-item orbit-focus-ring ${
                      location.pathname === '/login' ? 'active' : ''
                    }`}
                  >
                    <LoginOutlinedIcon fontSize="small" />
                    <span>Sign in</span>
                  </RouterLink>
                  <RouterLink
                    to="/register"
                    className={`orbit-nav-item orbit-focus-ring ${
                      location.pathname === '/register' ? 'active' : ''
                    }`}
                  >
                    <PersonAddAltOutlinedIcon fontSize="small" />
                    <span>Create account</span>
                  </RouterLink>
                </>
              )}
            </Stack>
          </Box>

          {/* Bottom User / Guest Card */}
          <Box className="orbit-card" sx={{ p: 2 }}>
            {isAuthenticated ? (
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Avatar
                    sx={{
                      width: 38,
                      height: 38,
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      bgcolor: tone.bg,
                      color: tone.fg,
                    }}
                  >
                    {getInitials(user.username)}
                  </Avatar>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography variant="body2" fontWeight={700} noWrap>
                      {user.username}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap display="block">
                      {user.email}
                    </Typography>
                  </Box>
                </Stack>
                <Divider />
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  startIcon={<LogoutOutlinedIcon fontSize="small" />}
                  onClick={handleLogout}
                  disabled={loggingOut}
                  fullWidth
                  sx={{ borderColor: 'divider', color: 'text.secondary' }}
                >
                  {loggingOut ? 'Logging out…' : 'Log out'}
                </Button>
              </Stack>
            ) : (
              <Stack spacing={1.25}>
                <Typography variant="body2" fontWeight={700}>
                  Join the conversation
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                  Sign in to share posts, photos, likes, and comments with Orbit.
                </Typography>
                <Button component={RouterLink} to="/register" variant="contained" size="small" fullWidth>
                  Create account
                </Button>
                <Button
                  component={RouterLink}
                  to="/login"
                  variant="outlined"
                  size="small"
                  fullWidth
                  sx={{ borderColor: 'divider', color: 'text.primary' }}
                >
                  Sign in
                </Button>
              </Stack>
            )}
          </Box>
        </Box>

        {/* Centered Editorial Feed Column */}
        <Box
          component="main"
          sx={{
            width: '100%',
            minWidth: 0,
            maxWidth: { xs: '100%', sm: 680, md: '100%' },
            mx: 'auto',
          }}
        >
          {children}
        </Box>

        {/* Contextual Right Panel (Desktop Wide) */}
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', lg: 'block' },
            position: 'sticky',
            top: 28,
          }}
        >
          <Stack spacing={2}>
            <Box className="orbit-card" sx={{ p: 2.25 }}>
              <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 750, letterSpacing: '0.08em' }}>
                Your community
              </Typography>
              <Typography variant="subtitle1" fontWeight={750} sx={{ mt: 0.25 }}>
                A little more connected, every day.
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, mt: 0.75, mb: 1.75 }}>
                Discover ideas, share everyday moments and join conversations from across Orbit.
              </Typography>
              <Divider sx={{ mb: 1.5 }} />
              <Stack spacing={1.35}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">Published posts</Typography>
                  <Typography variant="body2" fontWeight={750}>{typeof totalPostsCount === 'number' ? totalPostsCount : '—'}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">Contributors in loaded feed</Typography>
                  <Typography variant="body2" fontWeight={750}>{contributorCount}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="caption" color="text.secondary">Photo moments loaded</Typography>
                  <Typography variant="body2" fontWeight={750}>{photoPostCount}</Typography>
                </Stack>
              </Stack>
            </Box>

            <Box className="orbit-card" sx={{ p: 2.25 }}>
              <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 0.5 }}>
                Active in the feed
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                People who have shared recently
              </Typography>
              {recentContributors.length ? (
                <Stack spacing={1.5}>
                  {recentContributors.map((post) => {
                    const memberTone = getAvatarTone(post.username);
                    return (
                      <Stack key={post.userId || post.username} direction="row" spacing={1.1} alignItems="center">
                        <Avatar sx={{ width: 32, height: 32, fontSize: '0.7rem', fontWeight: 750, bgcolor: memberTone.bg, color: memberTone.fg }}>
                          {getInitials(post.username)}
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" fontWeight={700} noWrap>{post.username}</Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {post.imageUrl ? 'Shared a photo' : 'Shared a post'}
                          </Typography>
                        </Box>
                      </Stack>
                    );
                  })}
                </Stack>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  Be the first to share something with the community.
                </Typography>
              )}
              <Divider sx={{ my: 1.5 }} />
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                Share something useful, celebrate a moment, and keep replies thoughtful.
              </Typography>
            </Box>
          </Stack>
        </Box>
      </Box>

      {/* Mobile Bottom Navigation */}
      <Paper
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 20,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <BottomNavigation
          showLabels
          value={location.pathname === '/' ? 0 : -1}
          sx={{ height: 60, bgcolor: 'transparent' }}
        >
          <BottomNavigationAction
            label="Feed"
            icon={<HomeOutlinedIcon />}
            onClick={() => {
              navigate('/');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
          <BottomNavigationAction
            label="Compose"
            icon={<EditNoteOutlinedIcon />}
            onClick={handleComposeShortcut}
          />
          {isAuthenticated ? (
            <BottomNavigationAction
              label={loggingOut ? 'Leaving…' : 'Log out'}
              icon={<LogoutOutlinedIcon />}
              onClick={handleLogout}
              disabled={loggingOut}
            />
          ) : (
            <BottomNavigationAction
              label="Sign in"
              icon={<LoginOutlinedIcon />}
              onClick={() => navigate('/login')}
            />
          )}
        </BottomNavigation>
      </Paper>
    </Box>
  );
}
