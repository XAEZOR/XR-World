import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';

/**
 * Configure Cloudinary using project credentials.
 * Uses the existing env values — no second Cloudinary instance.
 */
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Upload a raw image buffer to Cloudinary.
 * Stored in the `xr-ai-content/` folder for easy management.
 *
 * @param {Buffer} buffer - Raw image buffer
 * @param {string} filename - Suggested filename (used as public_id base)
 * @returns {Promise<string>} Secure CDN URL
 */
export const uploadImageBuffer = (buffer, filename) => {
  return new Promise((resolve, reject) => {
    // Strip extension for public_id
    const publicId = `xr-ai-content/${filename.replace(/\.[^.]+$/, '')}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,
        resource_type: 'image',
        folder: 'xr-ai-content',
        overwrite: false,
        quality: 'auto:good',
        fetch_format: 'auto',
      },
      (error, result) => {
        if (error) {
          console.error('[Cloudinary] Upload failed:', error.message);
          return reject(error);
        }
        console.log(`[Cloudinary] Upload success → ${result.secure_url}`);
        resolve(result.secure_url);
      }
    );

    uploadStream.end(buffer);
  });
};
