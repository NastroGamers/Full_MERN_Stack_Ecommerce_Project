const mongoose = require("mongoose");

// Vendor Model Schema
var vendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    bankDetails: {
      accountName: { type: String },
      accountNumber: { type: String },
      bankName: { type: String },
      ifscCode: { type: String },
      branch: { type: String },
    },
    productCategories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PCategory",
      },
    ],
    productsSupplied: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        supplyPrice: {
          type: Number,
          required: true,
        },
        minimumOrderQuantity: {
          type: Number,
          default: 1,
        },
        leadTimeDays: {
          type: Number,
          default: 7,
        },
      },
    ],
    paymentTerms: {
      type: String,
      enum: ["Immediate", "Net 15", "Net 30", "Net 45", "Net 60", "Custom"],
      default: "Net 30",
    },
    customPaymentTerms: {
      type: String,
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
    totalPurchaseValue: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended", "Pending Approval"],
      default: "Pending Approval",
    },
    documents: [
      {
        documentType: {
          type: String,
          enum: ["GST Certificate", "PAN Card", "License", "Agreement", "Other"],
        },
        documentUrl: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    notes: {
      type: String,
    },
    contactPerson: {
      name: String,
      phone: String,
      email: String,
      designation: String,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    lastOrderDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for searching
vendorSchema.index({ name: "text", company: "text", email: "text" });

module.exports = mongoose.model("Vendor", vendorSchema);
