import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import {
  Avatar,
  Box,
  Button,
  Collapse,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { extractApiError } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useToggleLikeMutation } from '../../hooks/usePosts.js';
import {
  formatFullDateTime,
  formatRelativeTime,
  getAvatarTone,
  getInitials,
} from '../../utils/formatters.js';
import { CommentSection } from './CommentSection.jsx';

const formatLikedBySummary = (likes = []) => {
  if (likes.length === 0) return '';
  const names = likes.map((like) => like.username).filter(Boolean);
  if (names.length === 0) return '';
  if (names.length === 1) return `Liked by ${names[0]}`;
  if (names.length === 2) return `Liked by ${names[0]} and ${names[1]}`;
  return `Liked by ${names[0]}, ${names[1]} and ${names.length - 2} ${
    names.length - 2 === 1 ? 'other' : 'others'
  }`;
};

export function PostCard({ post }) {
  const { user, isAuthenticated } = useAuth();
  const { showInfo, showError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [commentsOpen, setCommentsOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  const toggleLikeMutation = useToggleLikeMutation(user);

  const likes = post.likes || [];
  const comments = post.comments || [];
  const likesCount = typeof post.likesCount === 'number' ? post.likesCount : likes.length;
  const commentsCount =
    typeof post.commentsCount === 'number' ? post.commentsCount : comments.length;

  const isLikedByMe = Boolean(
    user?.id && likes.some((like) => String(like.userId) === String(user.id))
  );

  const handleLikeClick = async () => {
    if (!isAuthenticated) {
      showInfo('Please sign in to like posts.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    if (toggleLikeMutation.isPending) return;

    try {
      await toggleLikeMutation.mutateAsync({
        postId: post.id,
        isLiked: isLikedByMe,
      });
    } catch (error) {
      showError(extractApiError(error, 'Could not update like. Please try again.'));
    }
  };

  const tone = getAvatarTone(post.username);
  const likedByText = formatLikedBySummary(likes);

  return (
    <Box id={`post-${post.id}`} component="article" className="orbit-card orbit-card-interactive" sx={{
      transition: 'border-color 160ms ease, box-shadow 160ms ease',
      '&:hover': { borderColor: '#D8D4EC', boxShadow: '0 8px 26px rgba(24,24,27,0.045)' },
      p: { xs: 2, sm: 2.75 },
      scrollMarginTop: 88,
      borderRadius: { xs: 3, sm: 4 },
    }}> 
      {/* Author Header */}
      <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1.75 }}>
        <Avatar
          sx={{
            width: 44,
            height: 44,
            border: '2px solid #EEF2FF',
            fontSize: '0.9rem',
            fontWeight: 700,
            bgcolor: tone.bg,
            color: tone.fg,
          }}
        >
          {getInitials(post.username)}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={800} noWrap>
            {post.username}
          </Typography>
          <Tooltip title={formatFullDateTime(post.createdAt)}>
            <Typography variant="caption" color="text.secondary">
              {formatRelativeTime(post.createdAt)} · on Orbit
            </Typography>
          </Tooltip>
        </Box>
      </Stack>

      {/* Post Body */}
      {post.text && (
        <Typography
          variant="body1"
          sx={{
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            lineHeight: 1.65,
            fontSize: '0.985rem',
            color: 'text.primary',
            mb: post.imageUrl ? 1.75 : 1.5,
          }}
        >
          {post.text}
        </Typography>
      )}

      {post.imageUrl && !imageError && (
        <Box className="orbit-post-image-frame" sx={{ mb: 1.75 }}>
          <img
            src={post.imageUrl}
            alt={`Post by ${post.username}`}
            loading="lazy"
            className="orbit-post-image"
            onError={() => setImageError(true)}
          />
        </Box>
      )}

      {imageError && (
        <Box
          sx={{
            p: 2,
            mb: 1.75,
            borderRadius: 2.5,
            bgcolor: '#F6F4EE',
            border: '1px dashed',
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            Image could not be loaded.
          </Typography>
        </Box>
      )}

      {(likesCount > 0 || commentsCount > 0) && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.1, px: 0.25 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={650}>
            {likesCount} {likesCount === 1 ? 'like' : 'likes'}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}
          </Typography>
        </Stack>
      )}

      {likedByText && (
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
          {likedByText}
        </Typography>
      )}

      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 1, mt: 0.5 }}>
      {/* Actions */}
      <Stack direction="row" spacing={1} alignItems="center">
        <Button
          size="small"
          variant={isLikedByMe ? 'contained' : 'text'}
          color={isLikedByMe ? 'primary' : 'inherit'}
          onClick={handleLikeClick}
          disabled={toggleLikeMutation.isPending}
          aria-pressed={isLikedByMe}
          aria-label={isLikedByMe ? `Unlike post (${likesCount})` : `Like post (${likesCount})`}
          startIcon={
            isLikedByMe ? (
              <FavoriteRoundedIcon fontSize="small" />
            ) : (
              <FavoriteBorderRoundedIcon fontSize="small" />
            )
          }
          sx={{
            borderRadius: 2.5,
            px: 1.75,
            minWidth: 92,
            fontWeight: 700,
            color: isLikedByMe ? 'primary.contrastText' : 'text.secondary',
            bgcolor: isLikedByMe ? 'primary.main' : 'transparent',
            '&:hover': {
              bgcolor: isLikedByMe ? 'primary.dark' : '#F4F1EA',
            },
          }}
        >
          {likesCount}
        </Button>

        <Button
          size="small"
          variant="text"
          color="inherit"
          onClick={() => setCommentsOpen((prev) => !prev)}
          aria-expanded={commentsOpen}
          aria-label={`Toggle comments (${commentsCount})`}
          startIcon={<ChatBubbleOutlineRoundedIcon fontSize="small" />}
          sx={{
            borderRadius: 2.5,
            px: 1.75,
            fontWeight: 700,
            color: commentsOpen ? 'primary.main' : 'text.secondary',
            bgcolor: commentsOpen ? 'primary.light' : 'transparent',
            '&:hover': {
              bgcolor: commentsOpen ? 'primary.light' : '#F4F1EA',
            },
          }}
        >
          {commentsCount} {commentsCount === 1 ? 'Comment' : 'Comments'}
        </Button>
      </Stack>

      </Box>

      <Collapse in={commentsOpen} unmountOnExit={false}>
        <CommentSection postId={post.id} comments={comments} />
      </Collapse>
    </Box>
  );
}
