import { createTheme } from '@mui/material/styles';

const getDesignTokens = (mode) => ({
  palette: {
    mode,
    ...(mode === 'light'
      ? {
          // light mode colors
          primary: {
            main: '#4f46e5', // Indigo 600
            light: '#6366f1',
            dark: '#4338ca',
          },
          secondary: {
            main: '#06b6d4', // Cyan 500
            light: '#22d3ee',
            dark: '#0891b2',
          },
          background: {
            default: '#f8fafc', // Slate 50
            paper: '#ffffff',
          },
          text: {
            primary: '#0f172a', // Slate 900
            secondary: '#475569', // Slate 600
          },
        }
      : {
          // dark mode colors
          primary: {
            main: '#6366f1', // Indigo 500
            light: '#818cf8',
            dark: '#4f46e5',
          },
          secondary: {
            main: '#22d3ee', // Cyan 400
            light: '#67e8f9',
            dark: '#0891b2',
          },
          background: {
            default: '#0f172a', // Slate 900
            paper: '#1e293b', // Slate 800
          },
          text: {
            primary: '#f8fafc', // Slate 50
            secondary: '#94a3b8', // Slate 400
          },
        }),
  },
  spacing: 7.2,
  typography: {
    fontFamily: '"Outfit", "Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 13,
    h1: {
      fontWeight: 800,
      fontSize: '2.25rem',
    },
    h2: {
      fontWeight: 700,
      fontSize: '1.85rem',
    },
    h3: {
      fontWeight: 700,
      fontSize: '1.5rem',
    },
    h4: {
      fontWeight: 600,
      fontSize: '1.25rem',
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.05rem',
    },
    h6: {
      fontWeight: 600,
      fontSize: '0.875rem',
    },
    body1: {
      fontSize: '0.9rem',
    },
    body2: {
      fontSize: '0.8rem',
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      fontSize: '0.825rem',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '6px 14px',
          transition: 'all 0.2s ease-in-out',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(99, 102, 241, 0.15)',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 8,
          padding: 6,
          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
          ...(ownerState.color === 'primary' && {
            backgroundColor: mode === 'light' ? 'rgba(79, 70, 229, 0.05)' : 'rgba(99, 102, 241, 0.08)',
            color: mode === 'light' ? '#4f46e5' : '#818cf8',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(79, 70, 229, 0.15)' : 'rgba(99, 102, 241, 0.18)',
              color: mode === 'light' ? '#4338ca' : '#a5b4fc',
            },
          }),
          ...(ownerState.color === 'error' && {
            backgroundColor: mode === 'light' ? 'rgba(239, 68, 68, 0.05)' : 'rgba(239, 68, 68, 0.08)',
            color: mode === 'light' ? '#ef4444' : '#f87171',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(239, 68, 68, 0.18)',
              color: mode === 'light' ? '#dc2626' : '#fca5a5',
            },
          }),
          ...(ownerState.color === 'success' && {
            backgroundColor: mode === 'light' ? 'rgba(34, 197, 94, 0.05)' : 'rgba(34, 197, 94, 0.08)',
            color: mode === 'light' ? '#22c55e' : '#4ade80',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(34, 197, 94, 0.18)',
              color: mode === 'light' ? '#16a34a' : '#86efac',
            },
          }),
          ...(ownerState.color === 'info' && {
            backgroundColor: mode === 'light' ? 'rgba(6, 182, 212, 0.05)' : 'rgba(34, 211, 238, 0.08)',
            color: mode === 'light' ? '#06b6d4' : '#22d3ee',
            '&:hover': {
              backgroundColor: mode === 'light' ? 'rgba(6, 182, 212, 0.15)' : 'rgba(34, 211, 238, 0.18)',
              color: mode === 'light' ? '#0891b2' : '#67e8f9',
            },
          }),
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: mode === 'light' 
            ? '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)'
            : '0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3)',
          border: mode === 'light' ? '1px solid #e2e8f0' : '1px solid #334155',
        },
      },
    },
  },
});

export const themeConfig = (mode) => createTheme(getDesignTokens(mode));
