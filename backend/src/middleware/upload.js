const path = require('path');
const multer = require('multer');
const { v4: uuid } = require('uuid');
const { env } = require('../config/env');
const { ApiError } = require('../utils/ApiError');

function createDiskUpload({ subdir }) {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(process.cwd(), env.uploads.dir, subdir));
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      cb(null, `${uuid()}${ext || '.bin'}`);
    },
  });

  return multer({
    storage,
    limits: { fileSize: env.uploads.maxFileSizeMb * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      const ok = /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype);
      if (!ok) return cb(new ApiError(400, 'Only image uploads are allowed'));
      return cb(null, true);
    },
  });
}

module.exports = { createDiskUpload };

