import { Avatar, Box, Stack, Typography } from '@mui/material';
import { getAvatarTone, getInitials } from '../../utils/formatters.js';

export function CommunityHighlights({ posts = [] }) {
  const highlights = [];
  const seenAuthors = new Set();

  for (const post of posts) {
    if (!post.imageUrl || seenAuthors.has(post.username)) continue;
    seenAuthors.add(post.username);
    highlights.push(post);
    if (highlights.length === 8) break;
  }

  if (highlights.length === 0) return null;

  const jumpToPost = (postId) => {
    document.getElementById(`post-${postId}`)?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  return (
    <Box
      className="orbit-card"
      component="section"
      aria-label="Community highlights"
      sx={{ p: { xs: 1.75, sm: 2.25 }, mb: 2.5, overflow: 'hidden' }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75 }}>
        <Box>
          <Typography variant="subtitle1" fontWeight={750}>Community moments</Typography>
          <Typography variant="caption" color="text.secondary">
            Recent photos shared by people on Orbit
          </Typography>
        </Box>
        <Typography variant="caption" color="primary.main" fontWeight={700}>
          {highlights.length} {highlights.length === 1 ? 'moment' : 'moments'}
        </Typography>
      </Stack>

      <Stack
        direction="row"
        spacing={1.75}
        sx={{
          overflowX: 'auto',
          pb: 0.5,
          mx: -0.25,
          px: 0.25,
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': { height: 4 },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 8 },
        }}
      >
        {highlights.map((post) => {
          const tone = getAvatarTone(post.username);
          return (
            <Box
              key={post.id}
              component="button"
              type="button"
              onClick={() => jumpToPost(post.id)}
              aria-label={`View photo post by ${post.username}`}
              sx={{
                flex: '0 0 76px',
                width: 76,
                border: 0,
                p: 0,
                bgcolor: 'transparent',
                cursor: 'pointer',
                textAlign: 'center',
                color: 'text.primary',
                '&:hover .orbit-highlight-ring': { transform: 'scale(1.045)' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3, borderRadius: 2 },
              }}
            >
              <Box
                className="orbit-highlight-ring"
                sx={{
                  width: 68,
                  height: 68,
                  mx: 'auto',
                  p: '3px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f6a54b, #e34d83 55%, #7656d8)',
                  transition: 'transform 160ms ease',
                }}
              >
                <Box sx={{ width: '100%', height: '100%', p: '2px', borderRadius: '50%', bgcolor: 'background.paper' }}>
                  <Box
                    component="img"
                    src={post.imageUrl}
                    alt=""
                    loading="lazy"
                    sx={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', borderRadius: '50%' }}
                    onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }}
                  />
                </Box>
              </Box>
              <Typography variant="caption" noWrap display="block" sx={{ mt: 0.75, fontWeight: 600 }}>
                {post.username || 'Member'}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
