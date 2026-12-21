import { Box, Button, Typography } from '@mui/material';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';

export function EmptyFeedState({ isAuthenticated, onAction }) {
  return (
    <Box
      className="orbit-card"
      sx={{
        p: { xs: 4, sm: 5 },
        textAlign: 'center',
      }}
    >
      <Box
        sx={{
          width: 48,
          height: 48,
          borderRadius: '14px',
          bgcolor: 'primary.light',
          color: 'primary.main',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2,
        }}
      >
        <AutoAwesomeOutlinedIcon />
      </Box>
      <Typography variant="h6" sx={{ mb: 0.75 }}>
        The feed is quiet for now
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ maxWidth: 380, mx: 'auto', mb: 2.5, lineHeight: 1.6 }}
      >
        {isAuthenticated
          ? 'Start the conversation by sharing a thought or photo with the Orbit community.'
          : 'Sign in or create an account to share the very first post on Orbit.'}
      </Typography>
      {onAction && (
        <Button variant="contained" onClick={onAction}>
          {isAuthenticated ? 'Write the first post' : 'Join Orbit'}
        </Button>
      )}
    </Box>
  );
}
