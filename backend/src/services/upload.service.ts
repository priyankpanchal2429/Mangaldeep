import { UploadApiResponse } from 'cloudinary';
import { cloudinary } from '../config/cloudinary';
import { AppError } from '../utils/AppError';
import { detectImageMime } from '../utils/magicBytes';

export type UploadFolder = 'products' | 'categories' | 'banners' | 'brand';

const ALLOWED_FOLDERS = new Set<UploadFolder>(['products', 'categories', 'banners', 'brand']);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export interface UploadedImageResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export class UploadService {
  static async uploadImageBuffer(
    buffer: Buffer,
    folderInput?: string
  ): Promise<UploadedImageResult> {
    if (!buffer || buffer.length === 0) {
      throw new AppError('Uploaded file is empty', 400, 'EMPTY_FILE');
    }

    if (buffer.length > MAX_UPLOAD_BYTES) {
      throw new AppError('Image size must not exceed 5 MB', 400, 'FILE_TOO_LARGE');
    }

    const detectedMime = detectImageMime(buffer);
    if (!detectedMime) {
      throw new AppError(
        'Unsupported or corrupted image format. Allowed: JPEG, PNG, WebP, AVIF.',
        400,
        'INVALID_IMAGE_FORMAT'
      );
    }

    const safeFolder: UploadFolder =
      folderInput && ALLOWED_FOLDERS.has(folderInput as UploadFolder)
        ? (folderInput as UploadFolder)
        : 'products';

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `mangaldeep/${safeFolder}`,
          resource_type: 'image',
          overwrite: false,
          unique_filename: true,
          transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
          exif: false,
        },
        (error, response) => {
          if (error || !response) {
            reject(error ?? new Error('Cloudinary returned an empty response'));
            return;
          }
          resolve(response);
        }
      );
      stream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
    };
  }

  static async deleteImage(publicId?: string | null): Promise<void> {
    if (!publicId || !publicId.startsWith('mangaldeep/')) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true });
    } catch (err) {
      // Log without blocking DB deletion/update if external asset was already gone
      console.warn(`Cloudinary cleanup warning for ${publicId}:`, err);
    }
  }

  static async deleteImages(publicIds: string[]): Promise<void> {
    const unique = Array.from(new Set(publicIds.filter((id) => id?.startsWith('mangaldeep/'))));
    await Promise.all(unique.map((id) => this.deleteImage(id)));
  }
}
