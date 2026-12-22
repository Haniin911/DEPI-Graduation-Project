const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offerController');
const upload = require('../middlewares/uploads');
const authMiddleware = require('../middlewares/authMiddleware');
const authorizeRoles = require('../middlewares/authorizeRoles'); // use your real file name

// العرض متاح للكل
router.get('/offers', offerController.getAllOffers);

// الباقي للأدمن بس
router.post('/offers', authMiddleware, authorizeRoles('admin'), upload.single('image'), offerController.createOffer);
router.put('/offers/:id', authMiddleware, authorizeRoles('admin'), upload.single('image'), offerController.updateOffer);
router.delete('/offers/:id', authMiddleware, authorizeRoles('admin'), offerController.deleteOffer);

module.exports = router;