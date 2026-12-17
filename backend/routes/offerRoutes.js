const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offerController');
// Images stay in memory and go to Cloudinary (see offerController),
// nothing is written to disk because Vercel's file system is read-only.
const upload = require('../middlewares/uploads');

// Routes
router.post('/offers', upload.single('image'), offerController.createOffer);
router.get('/offers', offerController.getAllOffers);
router.put('/offers/:id', upload.single('image'), offerController.updateOffer);
router.delete('/offers/:id', offerController.deleteOffer);

module.exports = router;