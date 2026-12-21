import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#4F46E5',
      dark: '#4338CA',
      light: '#EEF2FF',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#18181B',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FAF8F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#18181B',
      secondary: '#52525B',
    },
    divider: '#E7E5E0',
    error: {
      main: '#DC2626',
    },
    success: {
      main: '#15803D',
    },
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    h1: {
      fontFamily: "'Newsreader', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontFamily: "'Newsreader', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.015em',
    },
    h4: {
      fontFamily: "'Newsreader', Georgia, serif",
      fontWeight: 600,
      letterSpacing: '-0.015em',
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h6: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '-0.005em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: '#FAF8F5',
          color: '#18181B',
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          paddingBlock: 8,
        },
        containedPrimary: {
          boxShadow: '0 1px 2px rgba(79, 70, 229, 0.18)',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.22)',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#FFFFFF',
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E4E2DC',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#C9C6BE',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#4F46E5',
            borderWidth: 1.5,
          },
        },
      },
    },
  },
});
