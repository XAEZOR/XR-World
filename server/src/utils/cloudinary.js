import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';
import fs from 'fs';

// Configure Cloudinary
cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Uploads a local file to Cloudinary and deletes the local copy.
 * @param {string} localFilePath - Path to the local file
 * @param {string} resourceType - 'image', 'video', or 'auto'
 * @returns {Promise<string|null>} - Cloudinary secure URL
 */
export const uploadToCloudinary = async (localFilePath, resourceType = 'auto') => {
  try {
    if (!fs.existsSync(localFilePath)) return null;
    
    let response;
    
    if (resourceType === 'video') {
      response = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_large(localFilePath, {
          resource_type: 'video',
          folder: 'xr-world-uploads',
          chunk_size: 6000000, // 6MB chunks
        }, (error, result) => {
          if (error) reject(error);
          else resolve(result);
        });
      });
    } else {
      response = await cloudinary.uploader.upload(localFilePath, {
        resource_type: resourceType,
        folder: 'xr-world-uploads',
      });
    }

    // Remove file from local after upload
    fs.unlinkSync(localFilePath);
    return response.secure_url;
  } catch (error) {
    console.error('[Cloudinary] Upload Error:', error);
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath); // cleanup
    }
    throw error;
  }
};
