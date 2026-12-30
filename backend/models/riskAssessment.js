  const mongoose = require("mongoose");

  const riskSchema = new mongoose.Schema({
    type: String,
    score: Number,
    description: String,
    level: String,
    images: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "RiskImage"
    }]
  });

  const riskAssessmentSchema = new mongoose.Schema({
    organization: {
      type:mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required:true
    },
    bitrixDealId: {
      type: String,
      required: false,
    },
    collaborators: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }],
    riskAssessmentFile: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "RiskAssessmentFile",
    }],
    selectedInsurance: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: "InsuranceProduct",
      default: [],
    },
    user:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    editedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    risks: {
      type: [riskSchema],
      default: [],
    },
    date:{
      type: Date,
      default: Date.now
    }
  });

  module.exports = mongoose.model(
    "RiskAssessment",
    riskAssessmentSchema
  );