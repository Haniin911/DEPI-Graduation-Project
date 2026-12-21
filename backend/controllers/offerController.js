const Offer = require('../models/offers');
const path = require('path');

// Create a new offer
exports.createOffer = async (req, res) => {
    try {
        const { name, price } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: 'Image file is required' });
        }

        const imagePath = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;

        const newOffer = await Offer.create({
            name,
            price,
            image: imagePath,
        });

        res.status(201).json(newOffer);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.getAllOffers = async (req, res) => {
    try {
        const offers = await Offer.find().sort({ _id: -1 }); // الأحدث الأول
        res.status(200).json(offers);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.updateOffer = async (req, res) => {
    try {
        const updateData = {};
        if (req.body.name) updateData.name = req.body.name;
        if (req.body.price !== undefined && req.body.price !== '') updateData.price = req.body.price;
        if (req.file) {
            updateData.image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
        }

        const updatedOffer = await Offer.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true,
        });
        if (!updatedOffer) return res.status(404).json({ error: 'Offer not found' });

        res.status(200).json(updatedOffer);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.deleteOffer = async (req, res) => {
    try {
        const deleted = await Offer.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Offer not found' });
        res.status(200).json({ message: 'Offer deleted' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};