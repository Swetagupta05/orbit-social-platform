import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  Alert,
  Avatar,
  Box,
  CircularProgress,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { extractApiError } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAddCommentMutation } from '../../hooks/usePosts.js';
import {
  formatFullDateTime,
  formatRelativeTime,
  getAvatarTone,
  getInitials,
} from '../../utils/formatters.js';
import { commentSchema, MAX_COMMENT_TEXT_LENGTH } from '../../utils/validators.js';

export function CommentSection({ postId, comments = [] }) {
  const { isAuthenticated } = useAuth();
  const { showInfo, showSuccess } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [text, setText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const addCommentMutation = useAddCommentMutation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!isAuthenticated) {
      showInfo('Please sign in to add a comment.');
      navigate('/login', { state: { from: location.pathname } });
      return;
    }

    const parsed = commentSchema.safeParse({ text });
    if (!parsed.success) {
      setErrorMsg(parsed.error.errors[0]?.message || 'Comment cannot be empty.');
      return;
    }

    try {
      await addCommentMutation.mutateAsync({ postId, text: parsed.data.text });
      setText('');
      showSuccess('Comment added.');
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Could not post comment. Please try again.'));
    }
  };

  return (
    <Box
      sx={{
        mt: 2,
        pt: 2,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack spacing={1.5} sx={{ mb: 2 }}>
        {comments.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            No comments yet. Be the first to reply.
          </Typography>
        ) : (
          comments.map((comment, idx) => {
            const tone = getAvatarTone(comment.username);
            return (
              <Stack
                key={comment.id || `${comment.userId}-${idx}`}
                direction="row"
                spacing={1.25}
                alignItems="flex-start"
              >
                <Avatar
                  sx={{
                    width: 28,
                    height: 28,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    bgcolor: tone.bg,
                    color: tone.fg,
                    mt: 0.25,
                  }}
                >
                  {getInitials(comment.username)}
                </Avatar>
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    bgcolor: '#F6F4EE',
                    borderRadius: 2.5,
                    px: 1.5,
                    py: 1,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="baseline"
                    justifyContent="space-between"
                    sx={{ mb: 0.25 }}
                  >
                    <Typography variant="caption" fontWeight={700} color="text.primary">
                      {comment.username}
                    </Typography>
                    <Tooltip title={formatFullDateTime(comment.createdAt)}>
                      <Typography variant="caption" color="text.secondary">
                        {formatRelativeTime(comment.createdAt)}
                      </Typography>
                    </Tooltip>
                  </Stack>
                  <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', lineHeight: 1.5 }}
                  >
                    {comment.text}
                  </Typography>
                </Box>
              </Stack>
            );
          })
        )}
      </Stack>

      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          size="small"
          fullWidth
          placeholder={isAuthenticated ? 'Write a thoughtful comment…' : 'Sign in to leave a comment…'}
          aria-label="Add a comment"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (errorMsg) setErrorMsg('');
          }}
          disabled={addCommentMutation.isPending}
          inputProps={{ maxLength: MAX_COMMENT_TEXT_LENGTH }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  type="submit"
                  size="small"
                  color="primary"
                  aria-label="Submit comment"
                  disabled={
                    addCommentMutation.isPending || (isAuthenticated && text.trim().length === 0)
                  }
                >
                  {addCommentMutation.isPending ? (
                    <CircularProgress size={16} />
                  ) : (
                    <SendRoundedIcon fontSize="small" />
                  )}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        {errorMsg && (
          <Alert severity="error" sx={{ mt: 1, py: 0.25, borderRadius: 2 }}>
            {errorMsg}
          </Alert>
        )}
      </Box>
    </Box>
  );
}
