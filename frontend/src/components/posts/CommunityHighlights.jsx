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

  const isSingleHighlight = highlights.length === 1;

  return (
    <Box
      className="orbit-card"
      component="section"
      aria-label="Community photo highlights"
      sx={{ p: { xs: 1.5, sm: 2.25 }, mb: 2.5, overflow: 'hidden' }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.75 }}>
        <Box>
          <Typography variant="subtitle1" fontWeight={750}>Community moments</Typography>
          <Typography variant="caption" color="text.secondary">
            A quick look at photos shared by the community
          </Typography>
        </Box>
        <Typography variant="caption" color="primary.main" fontWeight={700}>
          {highlights.length} {highlights.length === 1 ? 'photo' : 'photos'}
        </Typography>
      </Stack>

      <Stack
        direction="row"
        spacing={1.25}
        sx={{
          display: isSingleHighlight ? 'block' : 'flex',
          overflowX: isSingleHighlight ? 'visible' : 'auto',
          pb: 0.75,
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
                position: 'relative',
                flex: isSingleHighlight ? '1 1 auto' : '0 0 116px',
                display: isSingleHighlight ? 'block' : 'inline-flex',
                width: isSingleHighlight ? '100%' : 116,
                height: isSingleHighlight ? { xs: 150, sm: 176 } : 142,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: isSingleHighlight ? 2.5 : 3,
                p: 0,
                bgcolor: 'background.default',
                cursor: 'pointer',
                textAlign: 'left',
                color: 'common.white',
                '&:hover img': { transform: 'scale(1.06)' },
                '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 3 },
              }}
            >
              <Box
                component="img"
                src={post.imageUrl}
                alt={`Photo shared by ${post.username}`}
                loading="lazy"
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transition: 'transform 220ms ease',
                }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.04) 35%, rgba(0,0,0,0.72) 100%)',
                }}
              />
              <Avatar
                sx={{
                  position: 'absolute',
                  top: 9,
                  left: 9,
                  width: 29,
                  height: 29,
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  bgcolor: tone.bg,
                  color: tone.fg,
                  border: '2px solid #fff',
                }}
              >
                {getInitials(post.username)}
              </Avatar>
              <Typography
                variant="caption"
                sx={{
                  position: 'absolute',
                  left: 10,
                  right: 8,
                  bottom: 9,
                  color: '#fff',
                  fontWeight: 750,
                  textShadow: '0 1px 4px rgba(0,0,0,.35)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {post.username || 'Member'}
              </Typography>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}
