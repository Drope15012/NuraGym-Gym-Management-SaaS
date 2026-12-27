import multer from 'multer';
import { AppError } from './errorHandler.js';

const allowedMimeTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);

export const gymLogoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new AppError('Logo must be a PNG, JPG, JPEG, or WEBP image', 400));
    }
    return callback(null, true);
  }
});

function hasValidImageSignature(file) {
  const buffer = file.buffer;
  if (!buffer || buffer.length < 12) return false;

  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    );

  const isJpeg =
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff;

  const isWebp =
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP';

  if (file.mimetype === 'image/png') return isPng;
  if (file.mimetype === 'image/jpeg') return isJpeg;
  if (file.mimetype === 'image/webp') return isWebp;

  return false;
}

export function validateGymLogo(req, _res, next) {
  if (!req.file) return next();

  if (!hasValidImageSignature(req.file)) {
    return next(
      new AppError('Uploaded file content does not match a supported image type', 400)
    );
  }

  next();
}
