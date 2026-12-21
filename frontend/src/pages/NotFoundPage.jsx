import { Box, Button, Typography } from '@mui/material';
import { useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { OrbitLogo } from '../components/brand/OrbitLogo.jsx';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page not found — Orbit';
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <Box className="orbit-card" sx={{ p: { xs: 3.5, sm: 5 }, maxWidth: 440, textAlign: 'center' }}>
        <OrbitLogo size={36} />
        <Typography variant="h4" sx={{ mt: 2.5, mb: 1 }}>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
          The page you are looking for does not exist or may have moved.
        </Typography>
        <Button component={RouterLink} to="/" variant="contained">
          Back to Community Feed
        </Button>
      </Box>
    </Box>
  );
}
