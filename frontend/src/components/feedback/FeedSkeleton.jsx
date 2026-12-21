import { Box, Skeleton, Stack } from '@mui/material';

export function FeedSkeleton({ count = 3 }) {
  return (
    <Stack spacing={2.5} aria-label="Loading community feed">
      {Array.from({ length: count }).map((_, index) => (
        <Box key={index} className="orbit-card" sx={{ p: { xs: 2, sm: 2.5 } }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton variant="text" width={130} height={20} />
              <Skeleton variant="text" width={80} height={16} />
            </Box>
          </Stack>
          <Skeleton variant="text" width="94%" height={20} />
          <Skeleton variant="text" width="76%" height={20} sx={{ mb: 1.5 }} />
          {index === 0 && (
            <Skeleton
              variant="rounded"
              width="100%"
              height={220}
              sx={{ borderRadius: 3, mb: 1.5 }}
            />
          )}
          <Stack direction="row" spacing={2} sx={{ pt: 1 }}>
            <Skeleton variant="rounded" width={72} height={32} sx={{ borderRadius: 2 }} />
            <Skeleton variant="rounded" width={84} height={32} sx={{ borderRadius: 2 }} />
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}
