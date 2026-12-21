import { Alert, Button } from '@mui/material';

export function ErrorBanner({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      sx={{
        borderRadius: 3,
        bgcolor: '#FEF2F2',
        borderColor: '#FECACA',
        alignItems: 'center',
      }}
      action={
        onRetry ? (
          <Button color="error" size="small" variant="text" onClick={onRetry}>
            Retry
          </Button>
        ) : null
      }
    >
      {message}
    </Alert>
  );
}
