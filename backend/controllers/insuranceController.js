const InsuranceProduct = require('../models/insuranceProduct');
const Recomandation = require('../models/recomendation');

async function createProduct(req, res) {
    const insuranceProduct = await InsuranceProduct.create(req.body);
    res.json(insuranceProduct);
}

async function createRecommendation(req, res) {
    const recomendation = await Recomandation.create(req.body);
    res.json(recomendation);
}

async function listProducts(req, res) {
    const insuranceProducts = await InsuranceProduct.find();
    res.json( insuranceProducts );
}

async function updateProduct(req, res) {
    const id = req.params.id;
    const updateData = req.body;
    await InsuranceProduct.findByIdAndUpdate(id, updateData, { new: true });
    res.json({ success: true });
}

async function getProduct(req, res) {
    const product = await InsuranceProduct.findById(req.params.id);
    res.json(product);
}

async function deleteProduct(req, res) {
    const id = req.params.id;
    await InsuranceProduct.findByIdAndDelete(id);
    res.json({ success: true });
}

module.exports = { createProduct, createRecommendation, listProducts, updateProduct, getProduct, deleteProduct };
