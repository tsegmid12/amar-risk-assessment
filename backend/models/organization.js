const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: false,
    },
    email: {
        type: String,
        required: false,
    },
    phone: {
        type: Number,
        required: false,
    },
    registrationNumber: {
        type: String,
        required: false,
    },
    collaborators: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: false,
    }],
    riskAssessmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RiskAssessment",
        default: null,
    },
    priceOfferId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PriceOffer",
        default: null,
    },
    createdBy:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    registrationDate: {
        type: Date,
        default: Date.now,
    },
})

const Organization = mongoose.model('Organization', organizationSchema);

module.exports = Organization;