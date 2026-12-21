import { Box, Typography } from '@mui/material';

export function OrbitLogo({ size = 32, showTagline = false }) {
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
      <Box
        component="svg"
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        sx={{ flexShrink: 0 }}
      >
        <rect width="36" height="36" rx="10" fill="#18181B" />
        <ellipse
          cx="18"
          cy="18"
          rx="11.5"
          ry="5.5"
          transform="rotate(-28 18 18)"
          stroke="#A5B4FC"
          strokeWidth="1.75"
        />
        <circle cx="18" cy="18" r="4.25" fill="#FFFFFF" />
        <circle cx="26.5" cy="12" r="2.25" fill="#4F46E5" />
      </Box>

      <Box sx={{ lineHeight: 1 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: "'Newsreader', Georgia, serif",
            fontWeight: 600,
            fontSize: size >= 36 ? '1.65rem' : '1.35rem',
            color: '#18181B',
            letterSpacing: '-0.02em',
            display: 'block',
            lineHeight: 1.05,
          }}
        >
          Orbit
        </Typography>
        {showTagline && (
          <Typography
            component="span"
            sx={{
              fontSize: '0.72rem',
              fontWeight: 500,
              color: 'text.secondary',
              letterSpacing: '0.02em',
              display: 'block',
              mt: 0.25,
            }}
          >
            Connect. Share. Belong.
          </Typography>
        )}
      </Box>
    </Box>
  );
}
