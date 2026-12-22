import AddPhotoAlternateOutlinedIcon from '@mui/icons-material/AddPhotoAlternateOutlined';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import {
  Alert,
  Avatar,
  Box,
  Button,
  IconButton,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { extractApiError } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { useCreatePostMutation } from '../../hooks/usePosts.js';
import { getAvatarTone, getInitials } from '../../utils/formatters.js';
import { MAX_POST_TEXT_LENGTH, validateImageFile } from '../../utils/validators.js';

export function PostComposer({ user, inputRef }) {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const createPostMutation = useCreatePostMutation();
  const { showSuccess } = useToast();

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setFormError(validationError);
      event.target.value = '';
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setFormError('');
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const trimmedLength = text.trim().length;
  const canPublish =
    (trimmedLength > 0 || Boolean(imageFile)) &&
    text.length <= MAX_POST_TEXT_LENGTH &&
    !createPostMutation.isPending;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    if (trimmedLength === 0 && !imageFile) {
      setFormError('Write something or attach an image before publishing.');
      return;
    }

    if (text.length > MAX_POST_TEXT_LENGTH) {
      setFormError(`Post text cannot exceed ${MAX_POST_TEXT_LENGTH} characters.`);
      return;
    }

    try {
      setUploadProgress(0);
      await createPostMutation.mutateAsync({
        text,
        file: imageFile,
        onUploadProgress: (percent) => setUploadProgress(percent),
      });

      setText('');
      handleRemoveImage();
      showSuccess('Post published to the community feed.');
    } catch (error) {
      setUploadProgress(0);
      setFormError(extractApiError(error, 'Could not publish your post. Please try again.'));
    }
  };

  const tone = getAvatarTone(user?.username || '');

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      className="orbit-card"
      sx={{
        p: { xs: 2, sm: 2.5 },
        mb: 3,
        background: 'linear-gradient(145deg, #FFFFFF 0%, #FCFBF9 100%)',
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Box>
          <Typography variant="subtitle1" fontWeight={800}>Create a post</Typography>
          <Typography variant="caption" color="text.secondary">
            Share a thought, a photo, or a moment with the community.
          </Typography>
        </Box>
        <Typography
          variant="caption"
          sx={{ px: 1.25, py: 0.5, borderRadius: 5, bgcolor: '#EEF2FF', color: '#4F46E5', fontWeight: 700 }}
        >
          COMMUNITY
        </Typography>
      </Stack>
      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Avatar
          sx={{
            width: { xs: 36, sm: 42 },
            height: { xs: 36, sm: 42 },
            fontSize: '0.875rem',
            fontWeight: 700,
            bgcolor: tone.bg,
            color: tone.fg,
            mt: 0.5,
            display: 'flex',
          }}
        >
          {getInitials(user?.username)}
        </Avatar>

        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            inputRef={inputRef}
            multiline
            minRows={2}
            maxRows={8}
            fullWidth
            placeholder={`What's on your mind, ${user?.username || 'friend'}?`}
            aria-label="Create a post"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (formError) setFormError('');
            }}
            disabled={createPostMutation.isPending}
            inputProps={{ maxLength: MAX_POST_TEXT_LENGTH }}
            sx={{
              '& .MuiOutlinedInput-root': {
                bgcolor: '#FAF8F5',
                borderRadius: 3,
                '& fieldset': { borderColor: '#E7E5E0' },
                '&:hover fieldset': { borderColor: '#C7C4BD !important' },
              },
            }}
          />

          {previewUrl && (
            <Box sx={{ position: 'relative', mt: 1.75 }}>
              <img src={previewUrl} alt="Selected upload preview" className="orbit-preview-image" />
              <IconButton
                size="small"
                onClick={handleRemoveImage}
                disabled={createPostMutation.isPending}
                aria-label="Remove selected image"
                sx={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  bgcolor: 'rgba(24, 24, 27, 0.78)',
                  color: '#FFFFFF',
                  '&:hover': {
                    bgcolor: 'rgba(24, 24, 27, 0.92)',
                  },
                }}
              >
                <CloseRoundedIcon fontSize="small" />
              </IconButton>
            </Box>
          )}

          {createPostMutation.isPending && imageFile && (
            <Box sx={{ mt: 1.5 }}>
              <LinearProgress
                variant={uploadProgress > 0 && uploadProgress < 100 ? 'determinate' : 'indeterminate'}
                value={uploadProgress}
                sx={{ borderRadius: 4, height: 5 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {uploadProgress < 100 ? `Uploading image (${uploadProgress}%)…` : 'Publishing post…'}
              </Typography>
            </Box>
          )}

          {formError && (
            <Alert severity="error" sx={{ mt: 1.5, borderRadius: 2.5 }} onClose={() => setFormError('')}>
              {formError}
            </Alert>
          )}

          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{ mt: 1.5, gap: 1, flexWrap: 'wrap' }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                hidden
                id="orbit-post-image-input"
                onChange={handleSelectImage}
                disabled={createPostMutation.isPending}
              />
              <Button
                type="button"
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<AddPhotoAlternateOutlinedIcon fontSize="small" />}
                onClick={() => fileInputRef.current?.click()}
                disabled={createPostMutation.isPending}
                aria-label={imageFile ? 'Change attached image' : 'Attach an image'}
                sx={{ borderColor: '#DCD9D2', color: 'text.secondary', borderRadius: 2.5, textTransform: 'none' }}
              >
                {imageFile ? 'Change image' : 'Add image'}
              </Button>
              <Typography
                variant="caption"
                color={text.length > MAX_POST_TEXT_LENGTH - 150 ? 'warning.main' : 'text.secondary'}
              >
                {text.length}/{MAX_POST_TEXT_LENGTH}
              </Typography>
            </Stack>

            <Button
              type="submit"
              variant="contained"
              endIcon={<SendRoundedIcon fontSize="small" />}
              disabled={!canPublish}
              sx={{ borderRadius: 2.5, px: 2.5, textTransform: 'none', fontWeight: 750 }}
            >
              {createPostMutation.isPending ? 'Publishing…' : 'Publish'}
            </Button>
          </Stack>
        </Box>
      </Stack>
    </Box>
  );
}
