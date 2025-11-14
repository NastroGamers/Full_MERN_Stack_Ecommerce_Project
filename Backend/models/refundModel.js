const mongoose = require("mongoose");

// Refund Model Schema
var refundSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    refundType: {
      type: String,
      enum: ["Full Refund", "Partial Refund", "Replacement"],
      required: true,
    },
    reason: {
      type: String,
      enum: [
        "Product Damaged",
        "Wrong Product Delivered",
        "Product Not as Described",
        "Missing Items",
        "Quality Issues",
        "Order Cancelled",
        "Delivery Delayed",
        "Other",
      ],
      required: true,
    },
    reasonDescription: {
      type: String,
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantity: Number,
        price: Number,
        refundAmount: Number,
      },
    ],
    refundAmount: {
      type: Number,
      required: true,
    },
    originalAmount: {
      type: Number,
      required: true,
    },
    refundMethod: {
      type: String,
      enum: ["Original Payment Method", "Bank Transfer", "Wallet", "Store Credit"],
      default: "Original Payment Method",
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      ifscCode: String,
    },
    status: {
      type: String,
      enum: [
        "Requested",
        "Under Review",
        "Approved",
        "Rejected",
        "Processing",
        "Completed",
        "Failed",
      ],
      default: "Requested",
    },
    statusHistory: [
      {
        status: String,
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
        remarks: String,
      },
    ],
    images: [
      {
        url: String,
        publicId: String,
      },
    ],
    adminRemarks: {
      type: String,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
    processedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    processedAt: {
      type: Date,
    },
    transactionId: {
      type: String, // Razorpay or bank transaction ID
    },
    refundDate: {
      type: Date,
    },
    estimatedRefundDate: {
      type: Date,
    },
    pickupRequired: {
      type: Boolean,
      default: false,
    },
    pickupStatus: {
      type: String,
      enum: ["Not Required", "Pending", "Scheduled", "Picked Up", "Failed"],
      default: "Not Required",
    },
    pickupDate: {
      type: Date,
    },
    pickupAgent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DeliveryAgent",
    },
    qualityCheckStatus: {
      type: String,
      enum: ["Not Required", "Pending", "Passed", "Failed"],
      default: "Not Required",
    },
    qualityCheckRemarks: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for searching and filtering
refundSchema.index({ order: 1, user: 1, status: 1 });
refundSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Refund", refundSchema);
