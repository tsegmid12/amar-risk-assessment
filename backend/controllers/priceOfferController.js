const PriceOffer = require('../models/priceOffer');

async function createOffer(req, res) {
    try{
        const priceOffer = await PriceOffer.create({ ...req.body, user: req.user.id });
        res.json(priceOffer);
    } catch (error) {
        console.error('Error creating price offer', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

async function listOffers(req, res) {
    try{
        const userId = req.user.id;

        if(!userId) {
            return res.status(401).json({ success: false, message: 'Unauthorized' });
        }

        const priceOffers = await PriceOffer.find({ user: userId }).populate('priceOffers.insuranceId').populate('organization');
        res.json(priceOffers);
    }
    catch(error){
        console.error('Error fetching price offers', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

async function getOffer(req, res) {
    try{
        const id = req.params.id;
        const priceOffer = await PriceOffer.findById(id).populate('priceOffers.insuranceId').populate('organization');
        res.json(priceOffer);
    }
    catch(error){
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

async function updateOffer(req, res) {
    try{
        const id = req.params.id;
        const updateData = req.body;
        await PriceOffer.findByIdAndUpdate(id, updateData, { new: true });
        res.json({ success: true });
    }
    catch(error){
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

async function deleteOffer(req, res) {
    try{
        const id = req.params.id;
        await PriceOffer.findByIdAndDelete(id);
        res.json({ success: true });
    }
    catch(error){
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

module.exports = { createOffer, listOffers, getOffer, updateOffer, deleteOffer };
