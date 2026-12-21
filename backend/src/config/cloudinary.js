import { v2 as cloudinary } from 'cloudinary';
import { env, isCloudinaryConfigured } from './env.js';
import { AppError } from '../middleware/error.middleware.js';

let configured = false;

const ensureCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Image uploads are unavailable because Cloudinary credentials are not configured. You can still publish text-only posts.',
      503,
      'CLOUDINARY_NOT_CONFIGURED'
    );
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });
    configured = true;
  }
};

export const uploadImageBuffer = (buffer, folder = 'orbit/posts') => {
  ensureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1600, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new AppError(
              'Failed to upload image to media storage. Please try again.',
              502,
              'CLOUDINARY_UPLOAD_FAILED'
            )
          );
        }
        return resolve({
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) return;
  ensureCloudinary();
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.error(`Failed to clean up Cloudinary asset ${publicId}:`, err.message);
  }
};
