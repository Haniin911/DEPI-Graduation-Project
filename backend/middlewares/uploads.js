// middlewares/upload.js
// Keeps the file in memory (no disk): Vercel's file system is not persistent.
const multer = require('multer');

module.exports = multer({
    storage: multer.memoryStorage(),
    // Vercel functions reject request bodies above ~4.5 MB
    limits: { fileSize: 4 * 1024 * 1024 },
    fileFilter: (req, file, cb) =>
        file.mimetype.startsWith('image/')
            ? cb(null, true)
            : cb(new Error('Only image files are allowed')),
});