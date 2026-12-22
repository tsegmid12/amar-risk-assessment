const mongoose = require("mongoose");

const assessmentSchema = new mongoose.Schema(
  {
    organization: {
      type: String,
      required: true,
      index: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      default: "Шинэ үнэлгээ",
    },

    riskAssessment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RiskAssessment",
      default: null,
    },

    priceOffers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PriceOffer",
      },
    ],

    status: {
      type: String,
      enum: ["draft", "in_progress", "completed"],
      default: "draft",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assessment", assessmentSchema);