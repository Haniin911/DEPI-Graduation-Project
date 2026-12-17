const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authenticateToken = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles');
// Images stay in memory and go to Cloudinary (see productController),
// nothing is written to disk because Vercel's file system is read-only.
const upload = require('../middlewares/uploads');

// Public routes - no token required
router.get('/products/category/:categoryNumber', productController.getProductsByCategory);
router.get('/products/:id', productController.getProduct);
router.get('/products', productController.getAllProducts);

// Protected routes - token required
router.post('/products', authenticateToken, authorizeRoles('admin'), upload.single('image'), productController.createProduct);
router.put('/products/:id', authenticateToken, authorizeRoles('admin'), upload.single('image'), productController.updateProduct);
router.delete('/products/:id', authenticateToken, authorizeRoles('admin'), productController.deleteProduct);

module.exports = router;