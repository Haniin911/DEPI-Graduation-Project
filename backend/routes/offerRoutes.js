const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offerController');

// انسخي الـ require دول بنفس الأسماء والمسارات من ملف productRoutes عندك.
// اللي تحت أسماء مفترضة مني.
const upload = require('../middlewares/uploads');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

// العرض متاح للكل
router.get('/offers', offerController.getAllOffers);

// الباقي للأدمن بس
router.post('/offers', protect, adminOnly, upload.single('image'), offerController.createOffer);
router.put('/offers/:id', protect, adminOnly, upload.single('image'), offerController.updateOffer);
router.delete('/offers/:id', protect, adminOnly, offerController.deleteOffer);

module.exports = router;