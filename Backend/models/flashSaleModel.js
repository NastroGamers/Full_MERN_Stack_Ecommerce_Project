const mongoose = require("mongoose");

// Flash Sale Model Schema
var flashSaleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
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
    banner: {
      url: String,
      publicId: String,
    },
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        originalPrice: {
          type: Number,
          required: true,
        },
        salePrice: {
          type: Number,
          required: true,
        },
        discountPercentage: {
          type: Number,
          required: true,
        },
        stockAllocated: {
          type: Number,
          required: true,
        },
        stockSold: {
          type: Number,
          default: 0,
        },
        maxQuantityPerUser: {
          type: Number,
          default: 5,
        },
        isActive: {
          type: Boolean,
          default: true,
        },
      },
    ],
    rules: {
      minPurchaseAmount: {
        type: Number,
        default: 0,
      },
      maxPurchaseAmount: {
        type: Number,
      },
      allowedUserTypes: {
        type: String,
        enum: ["All", "New Users", "Existing Users", "Premium Users"],
        default: "All",
      },
      specificUsers: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      excludedUsers: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
      allowedPincodes: [String],
      excludedPincodes: [String],
    },
    notificationSchedule: [
      {
        type: {
          type: String,
          enum: ["Before Start", "At Start", "Reminder", "Last Hour"],
        },
        timeBeforeStart: Number, // in minutes
        sent: {
          type: Boolean,
          default: false,
        },
        sentAt: Date,
      },
    ],
    statistics: {
      totalViews: {
        type: Number,
        default: 0,
      },
      uniqueVisitors: {
        type: Number,
        default: 0,
      },
      totalOrders: {
        type: Number,
        default: 0,
      },
      totalRevenue: {
        type: Number,
        default: 0,
      },
      totalItemsSold: {
        type: Number,
        default: 0,
      },
      conversionRate: {
        type: Number,
        default: 0,
      },
    },
    userPurchases: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
        quantity: Number,
        purchaseDate: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    status: {
      type: String,
      enum: ["Upcoming", "Live", "Ended", "Cancelled"],
      default: "Upcoming",
    },
    priority: {
      type: Number,
      default: 0,
    },
    showCountdown: {
      type: Boolean,
      default: true,
    },
    showStockCount: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for active sales
flashSaleSchema.index({ isActive: 1, status: 1, startDate: 1, endDate: 1 });
flashSaleSchema.index({ slug: 1 });

// Method to check if sale is currently active
flashSaleSchema.methods.isLive = function () {
  const now = new Date();
  return (
    this.isActive &&
    this.status === "Live" &&
    now >= this.startDate &&
    now <= this.endDate
  );
};

// Method to update status based on dates
flashSaleSchema.methods.updateStatus = function () {
  const now = new Date();

  if (this.status === "Cancelled") {
    return this.status;
  }

  if (now < this.startDate) {
    this.status = "Upcoming";
  } else if (now >= this.startDate && now <= this.endDate) {
    this.status = "Live";
  } else {
    this.status = "Ended";
  }

  return this.status;
};

// Method to check if user can purchase a product
flashSaleSchema.methods.canUserPurchase = function (userId, productId, quantity) {
  const product = this.products.find(
    (p) => p.product.toString() === productId.toString()
  );

  if (!product || !product.isActive) {
    return { allowed: false, reason: "Product not available in this sale" };
  }

  const stockRemaining = product.stockAllocated - product.stockSold;
  if (stockRemaining < quantity) {
    return { allowed: false, reason: "Insufficient stock" };
  }

  const userPurchases = this.userPurchases.filter(
    (p) =>
      p.user.toString() === userId.toString() &&
      p.product.toString() === productId.toString()
  );

  const totalPurchased = userPurchases.reduce((sum, p) => sum + p.quantity, 0);

  if (totalPurchased + quantity > product.maxQuantityPerUser) {
    return {
      allowed: false,
      reason: `Maximum ${product.maxQuantityPerUser} units allowed per user`,
    };
  }

  return { allowed: true };
};

module.exports = mongoose.model("FlashSale", flashSaleSchema);
