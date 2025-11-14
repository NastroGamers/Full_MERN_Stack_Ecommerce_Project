const mongoose = require("mongoose");

// Banner Model Schema
var bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    image: {
      url: {
        type: String,
        required: true,
      },
      publicId: String,
    },
    mobileImage: {
      url: String,
      publicId: String,
    },
    position: {
      type: String,
      enum: [
        "Home Hero",
        "Home Middle",
        "Home Bottom",
        "Category Top",
        "Product Sidebar",
        "Checkout Top",
        "Custom",
      ],
      required: true,
    },
    type: {
      type: String,
      enum: ["Promotional", "Seasonal", "Product Launch", "Brand", "General"],
      default: "Promotional",
    },
    linkType: {
      type: String,
      enum: ["Product", "Category", "External URL", "None"],
      default: "None",
    },
    linkTo: {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
      category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PCategory",
      },
      externalUrl: String,
    },
    ctaText: {
      type: String, // Call to action text
      default: "Shop Now",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    priority: {
      type: Number,
      default: 0, // Higher number = higher priority
    },
    targetAudience: {
      type: String,
      enum: ["All Users", "New Users", "Returning Users", "Premium Users"],
      default: "All Users",
    },
    displayCount: {
      type: Number,
      default: 0,
    },
    clickCount: {
      type: Number,
      default: 0,
    },
    conversionCount: {
      type: Number,
      default: 0,
    },
    deviceType: {
      type: String,
      enum: ["All", "Mobile", "Desktop"],
      default: "All",
    },
    displayRules: {
      minCartValue: Number,
      specificPincodes: [String],
      excludePincodes: [String],
    },
  },
  {
    timestamps: true,
  }
);

// Index for active banners
bannerSchema.index({ isActive: 1, startDate: 1, endDate: 1, priority: -1 });

// Virtual for CTR (Click Through Rate)
bannerSchema.virtual("ctr").get(function () {
  if (this.displayCount === 0) return 0;
  return ((this.clickCount / this.displayCount) * 100).toFixed(2);
});

// Virtual for conversion rate
bannerSchema.virtual("conversionRate").get(function () {
  if (this.clickCount === 0) return 0;
  return ((this.conversionCount / this.clickCount) * 100).toFixed(2);
});

module.exports = mongoose.model("Banner", bannerSchema);
