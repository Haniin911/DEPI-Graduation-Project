// utils/cloudinaryUpload.js
const cloudinary = require('../config/cloudinary');

const PRODUCTS_FOLDER = 'donicci/products';

// Uploads an in-memory buffer and resolves with Cloudinary's result
// (result.secure_url is the link we store on the product).
exports.uploadImage = (buffer, folder = PRODUCTS_FOLDER) =>
    new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (err, result) => (err ? reject(err) : resolve(result))
        );
        stream.end(buffer);
    });

// https://res.cloudinary.com/<cloud>/image/upload/v123/donicci/products/abc.jpg
// -> donicci/products/abc
const getPublicIdFromUrl = (url) => {
    if (typeof url !== 'string' || !url.includes('res.cloudinary.com')) return null;
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+(?:\?.*)?$/i);
    return match ? match[1] : null;
};

// Deletes an image by its URL. Never throws: a failed cleanup
// must not break the request. Old local /uploads links are ignored.
exports.deleteImageByUrl = async (url) => {
    const publicId = getPublicIdFromUrl(url);
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (err) {
        console.error('Cloudinary delete failed:', err.message);
    }
};