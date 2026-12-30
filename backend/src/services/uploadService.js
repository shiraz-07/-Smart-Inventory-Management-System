import fs from 'fs';
import path from 'path';
import cloudinary from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { uploadsDir } from '../middleware/upload.js';

export async function saveProductImage(file, req) {
  if (!file) return null;

  if (env.hasCloudinary) {
    const dataUri = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'smart-inventory/products',
      resource_type: 'image',
      transformation: [{ width: 900, height: 900, crop: 'limit', quality: 'auto' }],
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  }

  // Local disk storage fallback
  const hostUrl = `${req.protocol}://${req.get('host')}`;
  return {
    url: `${hostUrl}/uploads/${file.filename}`,
    publicId: `local:${file.filename}`,
  };
}

export async function removeProductImage(image) {
  if (!image || !image.publicId) return;

  try {
    if (image.publicId.startsWith('local:')) {
      const filename = image.publicId.replace('local:', '');
      const filePath = path.join(uploadsDir, path.basename(filename));
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } else if (env.hasCloudinary) {
      await cloudinary.uploader.destroy(image.publicId);
    }
  } catch (err) {
    console.warn('Warning: failed to remove old product image:', err.message);
  }
}
