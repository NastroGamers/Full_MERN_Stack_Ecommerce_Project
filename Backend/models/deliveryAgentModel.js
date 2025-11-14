const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

// Delivery Agent Model Schema
var deliveryAgentSchema = new mongoose.Schema(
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
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    employeeId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    dateOfBirth: {
      type: Date,
    },
    dateOfJoining: {
      type: Date,
      default: Date.now,
    },
    aadharNumber: {
      type: String,
      trim: true,
    },
    drivingLicense: {
      licenseNumber: String,
      expiryDate: Date,
      documentUrl: String,
    },
    vehicleDetails: {
      vehicleType: {
        type: String,
        enum: ["Bike", "Scooter", "Bicycle", "Car", "Van", "Other"],
        default: "Bike",
      },
      vehicleNumber: String,
      rcDocumentUrl: String,
      insuranceDocumentUrl: String,
      insuranceExpiryDate: Date,
    },
    assignedAreas: [
      {
        type: String, // Pincodes
      },
    ],
    currentLocation: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: [0, 0],
      },
      lastUpdated: {
        type: Date,
        default: Date.now,
      },
    },
    status: {
      type: String,
      enum: ["Available", "On Delivery", "Off Duty", "On Break", "Inactive"],
      default: "Available",
    },
    currentOrder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
    },
    ordersAssigned: [
      {
        order: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Order",
        },
        assignedAt: {
          type: Date,
          default: Date.now,
        },
        completedAt: Date,
        status: {
          type: String,
          enum: ["Assigned", "Picked Up", "In Transit", "Delivered", "Cancelled", "Failed"],
        },
        deliveryTime: Number, // in minutes
        customerRating: {
          type: Number,
          min: 1,
          max: 5,
        },
      },
    ],
    statistics: {
      totalDeliveries: {
        type: Number,
        default: 0,
      },
      successfulDeliveries: {
        type: Number,
        default: 0,
      },
      failedDeliveries: {
        type: Number,
        default: 0,
      },
      averageDeliveryTime: {
        type: Number,
        default: 0,
      }, // in minutes
      averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      totalEarnings: {
        type: Number,
        default: 0,
      },
      onTimeDeliveryRate: {
        type: Number,
        default: 100,
      }, // percentage
    },
    earnings: [
      {
        order: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Order",
        },
        amount: Number,
        date: {
          type: Date,
          default: Date.now,
        },
        paymentStatus: {
          type: String,
          enum: ["Pending", "Paid"],
          default: "Pending",
        },
      },
    ],
    attendance: [
      {
        date: {
          type: Date,
          required: true,
        },
        checkIn: Date,
        checkOut: Date,
        status: {
          type: String,
          enum: ["Present", "Absent", "Half Day", "Leave"],
        },
        workingHours: Number,
      },
    ],
    documents: [
      {
        documentType: {
          type: String,
          enum: ["Aadhar", "Driving License", "Photo", "RC", "Insurance", "Other"],
        },
        documentUrl: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
    },
    bankDetails: {
      accountName: String,
      accountNumber: String,
      bankName: String,
      ifscCode: String,
      branch: String,
    },
    deviceToken: {
      type: String, // For push notifications
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
    isOnline: {
      type: Boolean,
      default: false,
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for geospatial queries
deliveryAgentSchema.index({ "currentLocation": "2dsphere" });
deliveryAgentSchema.index({ status: 1, assignedAreas: 1 });
deliveryAgentSchema.index({ name: "text", employeeId: "text", email: "text" });

// Password hashing
deliveryAgentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSaltSync(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Match password method
deliveryAgentSchema.methods.isPasswordMatched = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("DeliveryAgent", deliveryAgentSchema);
