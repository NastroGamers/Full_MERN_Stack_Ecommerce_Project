const Vendor = require("../models/vendorModel");
const Product = require("../models/productModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");

// Create a new vendor
const createVendor = asyncHandler(async (req, res) => {
  try {
    const newVendor = await Vendor.create(req.body);
    res.json({
      success: true,
      message: "Vendor created successfully",
      vendor: newVendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get all vendors with filters and pagination
const getAllVendors = asyncHandler(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const vendors = await Vendor.find(query)
      .populate("productCategories", "title")
      .populate("productsSupplied.product", "title images price")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Vendor.countDocuments(query);

    res.json({
      success: true,
      vendors,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalVendors: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get a single vendor
const getVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const vendor = await Vendor.findById(id)
      .populate("productCategories", "title")
      .populate("productsSupplied.product", "title images price quantity");
    res.json({
      success: true,
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update a vendor
const updateVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const updatedVendor = await Vendor.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    res.json({
      success: true,
      message: "Vendor updated successfully",
      vendor: updatedVendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Delete a vendor
const deleteVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    await Vendor.findByIdAndDelete(id);
    res.json({
      success: true,
      message: "Vendor deleted successfully",
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Block/Unblock a vendor
const blockVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const vendor = await Vendor.findById(id);
    vendor.isBlocked = !vendor.isBlocked;
    await vendor.save();
    res.json({
      success: true,
      message: `Vendor ${vendor.isBlocked ? "blocked" : "unblocked"} successfully`,
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Add product to vendor
const addProductToVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { productId, supplyPrice, minimumOrderQuantity, leadTimeDays } = req.body;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const vendor = await Vendor.findById(id);
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if product already exists
    const existingProduct = vendor.productsSupplied.find(
      (p) => p.product.toString() === productId
    );

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Product already added to this vendor",
      });
    }

    vendor.productsSupplied.push({
      product: productId,
      supplyPrice,
      minimumOrderQuantity,
      leadTimeDays,
    });

    await vendor.save();

    res.json({
      success: true,
      message: "Product added to vendor successfully",
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update product pricing for vendor
const updateVendorProduct = asyncHandler(async (req, res) => {
  const { id, productId } = req.params;
  const { supplyPrice, minimumOrderQuantity, leadTimeDays } = req.body;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const vendor = await Vendor.findById(id);
    const productIndex = vendor.productsSupplied.findIndex(
      (p) => p.product.toString() === productId
    );

    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Product not found for this vendor",
      });
    }

    if (supplyPrice) vendor.productsSupplied[productIndex].supplyPrice = supplyPrice;
    if (minimumOrderQuantity)
      vendor.productsSupplied[productIndex].minimumOrderQuantity = minimumOrderQuantity;
    if (leadTimeDays)
      vendor.productsSupplied[productIndex].leadTimeDays = leadTimeDays;

    await vendor.save();

    res.json({
      success: true,
      message: "Vendor product updated successfully",
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Remove product from vendor
const removeProductFromVendor = asyncHandler(async (req, res) => {
  const { id, productId } = req.params;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const vendor = await Vendor.findById(id);
    vendor.productsSupplied = vendor.productsSupplied.filter(
      (p) => p.product.toString() !== productId
    );
    await vendor.save();

    res.json({
      success: true,
      message: "Product removed from vendor successfully",
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get vendor statistics
const getVendorStats = asyncHandler(async (req, res) => {
  try {
    const totalVendors = await Vendor.countDocuments();
    const activeVendors = await Vendor.countDocuments({ status: "Active" });
    const pendingVendors = await Vendor.countDocuments({
      status: "Pending Approval",
    });
    const blockedVendors = await Vendor.countDocuments({ isBlocked: true });

    // Get top vendors by purchase value
    const topVendors = await Vendor.find()
      .sort({ totalPurchaseValue: -1 })
      .limit(10)
      .select("name company totalPurchaseValue totalOrders rating");

    res.json({
      success: true,
      stats: {
        totalVendors,
        activeVendors,
        pendingVendors,
        blockedVendors,
        topVendors,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Approve vendor
const approveVendor = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const vendor = await Vendor.findByIdAndUpdate(
      id,
      { status: "Active" },
      { new: true }
    );
    res.json({
      success: true,
      message: "Vendor approved successfully",
      vendor,
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  createVendor,
  getAllVendors,
  getVendor,
  updateVendor,
  deleteVendor,
  blockVendor,
  addProductToVendor,
  updateVendorProduct,
  removeProductFromVendor,
  getVendorStats,
  approveVendor,
};
