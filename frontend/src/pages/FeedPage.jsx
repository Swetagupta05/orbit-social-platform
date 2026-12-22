import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useRef } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { extractApiError } from '../api/client.js';
import { EmptyFeedState } from '../components/feedback/EmptyFeedState.jsx';
import { ErrorBanner } from '../components/feedback/ErrorBanner.jsx';
import { FeedSkeleton } from '../components/feedback/FeedSkeleton.jsx';
import { AppShell } from '../components/layout/AppShell.jsx';
import { CommunityHighlights } from '../components/posts/CommunityHighlights.jsx';
import { PostCard } from '../components/posts/PostCard.jsx';
import { PostComposer } from '../components/posts/PostComposer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { usePublicFeed } from '../hooks/usePosts.js';

export function FeedPage() {
  const { user, isAuthenticated, isHydrating } = useAuth();
  const navigate = useNavigate();
  const composerInputRef = useRef(null);

  useEffect(() => {
    document.title = 'Orbit — Community Feed';
  }, []);

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = usePublicFeed();

  const posts = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const page of data?.pages || []) {
      for (const post of page?.posts || []) {
        if (post?.id && !seen.has(post.id)) {
          seen.add(post.id);
          list.push(post);
        }
      }
    }
    return list;
  }, [data]);

  const totalPostsCount = data?.pages?.[0]?.pagination?.total;

  const focusComposer = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      composerInputRef.current?.focus();
    }, 150);
  };

  return (
    <AppShell onComposeFocus={focusComposer} totalPostsCount={totalPostsCount}>
      {/* Editorial Feed Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ mb: 2.25, px: 0.25 }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontSize: { xs: '1.65rem', sm: '1.9rem' } }}>
            Community Feed
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Recent thoughts and moments from everyone on Orbit
          </Typography>
        </Box>

        <Tooltip title="Refresh feed">
          <span>
            <IconButton
              onClick={() => refetch()}
              disabled={isLoading || isRefetching}
              aria-label="Refresh feed"
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              {isRefetching ? <CircularProgress size={18} /> : <RefreshRoundedIcon fontSize="small" />}
            </IconButton>
          </span>
        </Tooltip>
      </Stack>

      {posts.length > 0 && <CommunityHighlights posts={posts} />}

      {/* Post Composer or Guest Invitation */}
      {isHydrating ? (
        <Box className="orbit-card" sx={{ p: 2.5, mb: 3 }}>
          <Skeleton variant="rounded" height={86} sx={{ borderRadius: 2.5 }} />
        </Box>
      ) : isAuthenticated ? (
        <PostComposer user={user} inputRef={composerInputRef} />
      ) : (
        <Box
          className="orbit-card"
          sx={{
            p: { xs: 2, sm: 2.5 },
            mb: 3,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
            bgcolor: '#FFFFFF',
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Have something to share?
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Sign in to publish posts, react with likes, and join the conversation.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
            <Button component={RouterLink} to="/login" variant="outlined" size="small">
              Sign in
            </Button>
            <Button component={RouterLink} to="/register" variant="contained" size="small">
              Create account
            </Button>
          </Stack>
        </Box>
      )}

      {/* Feed States */}
      {isLoading ? (
        <FeedSkeleton count={3} />
      ) : isError ? (
        <ErrorBanner
          message={extractApiError(error, 'Unable to load the community feed.')}
          onRetry={() => refetch()}
        />
      ) : posts.length === 0 ? (
        <EmptyFeedState
          isAuthenticated={isAuthenticated}
          onAction={() => (isAuthenticated ? focusComposer() : navigate('/register'))}
        />
      ) : (
        <Stack spacing={2.25}>
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}

          {hasNextPage && (
            <Box sx={{ textAlign: 'center', pt: 1 }}>
              <Button
                variant="outlined"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                sx={{ borderColor: 'divider', color: 'text.primary', px: 3 }}
              >
                {isFetchingNextPage ? 'Loading earlier posts…' : 'Load earlier posts'}
              </Button>
            </Box>
          )}
        </Stack>
      )}
    </AppShell>
  );
}
