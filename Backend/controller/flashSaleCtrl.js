const FlashSale = require("../models/flashSaleModel");
const Product = require("../models/productModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");

// Create a new flash sale
const createFlashSale = asyncHandler(async (req, res) => {
  try {
    const newFlashSale = await FlashSale.create(req.body);
    res.json({
      success: true,
      message: "Flash sale created successfully",
      flashSale: newFlashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get all flash sales with filters
const getAllFlashSales = asyncHandler(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    const flashSales = await FlashSale.find(query)
      .populate("products.product", "title images price")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await FlashSale.countDocuments(query);

    res.json({
      success: true,
      flashSales,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalFlashSales: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get active flash sales (for frontend)
const getActiveFlashSales = asyncHandler(async (req, res) => {
  try {
    const now = new Date();

    const flashSales = await FlashSale.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
      status: "Live",
    })
      .populate("products.product", "title images description")
      .sort({ priority: -1 });

    // Update status for each sale
    for (let sale of flashSales) {
      sale.updateStatus();
      await sale.save();
    }

    res.json({
      success: true,
      flashSales,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get a single flash sale
const getFlashSale = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const flashSale = await FlashSale.findById(id).populate(
      "products.product",
      "title images price description quantity"
    );

    // Update status
    flashSale.updateStatus();
    await flashSale.save();

    res.json({
      success: true,
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get flash sale by slug (for frontend)
const getFlashSaleBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  try {
    const flashSale = await FlashSale.findOne({ slug }).populate(
      "products.product",
      "title images price description quantity ratings"
    );

    if (!flashSale) {
      return res.status(404).json({
        success: false,
        message: "Flash sale not found",
      });
    }

    // Update status
    flashSale.updateStatus();
    await flashSale.save();

    // Increment views
    flashSale.statistics.totalViews += 1;
    await flashSale.save();

    res.json({
      success: true,
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update a flash sale
const updateFlashSale = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const updatedFlashSale = await FlashSale.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    res.json({
      success: true,
      message: "Flash sale updated successfully",
      flashSale: updatedFlashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Delete a flash sale
const deleteFlashSale = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    await FlashSale.findByIdAndDelete(id);
    res.json({
      success: true,
      message: "Flash sale deleted successfully",
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Add product to flash sale
const addProductToFlashSale = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    productId,
    originalPrice,
    salePrice,
    discountPercentage,
    stockAllocated,
    maxQuantityPerUser,
  } = req.body;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const flashSale = await FlashSale.findById(id);
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // Check if product already exists
    const existingProduct = flashSale.products.find(
      (p) => p.product.toString() === productId
    );

    if (existingProduct) {
      return res.status(400).json({
        success: false,
        message: "Product already added to this flash sale",
      });
    }

    flashSale.products.push({
      product: productId,
      originalPrice,
      salePrice,
      discountPercentage,
      stockAllocated,
      maxQuantityPerUser,
    });

    await flashSale.save();

    res.json({
      success: true,
      message: "Product added to flash sale successfully",
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Remove product from flash sale
const removeProductFromFlashSale = asyncHandler(async (req, res) => {
  const { id, productId } = req.params;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const flashSale = await FlashSale.findById(id);
    flashSale.products = flashSale.products.filter(
      (p) => p.product.toString() !== productId
    );
    await flashSale.save();

    res.json({
      success: true,
      message: "Product removed from flash sale successfully",
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Toggle product active status in flash sale
const toggleProductStatus = asyncHandler(async (req, res) => {
  const { id, productId } = req.params;
  validateMongoDbId(id);
  validateMongoDbId(productId);

  try {
    const flashSale = await FlashSale.findById(id);
    const product = flashSale.products.find(
      (p) => p.product.toString() === productId
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found in this flash sale",
      });
    }

    product.isActive = !product.isActive;
    await flashSale.save();

    res.json({
      success: true,
      message: `Product ${product.isActive ? "activated" : "deactivated"} in flash sale`,
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Toggle flash sale active status
const toggleFlashSaleStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const flashSale = await FlashSale.findById(id);
    flashSale.isActive = !flashSale.isActive;
    await flashSale.save();
    res.json({
      success: true,
      message: `Flash sale ${flashSale.isActive ? "activated" : "deactivated"} successfully`,
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Record purchase
const recordPurchase = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId, productId, quantity } = req.body;
  validateMongoDbId(id);

  try {
    const flashSale = await FlashSale.findById(id);

    // Check if user can purchase
    const canPurchase = flashSale.canUserPurchase(userId, productId, quantity);

    if (!canPurchase.allowed) {
      return res.status(400).json({
        success: false,
        message: canPurchase.reason,
      });
    }

    // Update stock and record purchase
    const product = flashSale.products.find(
      (p) => p.product.toString() === productId
    );
    product.stockSold += quantity;

    flashSale.userPurchases.push({
      user: userId,
      product: productId,
      quantity,
    });

    // Update statistics
    flashSale.statistics.totalOrders += 1;
    flashSale.statistics.totalItemsSold += quantity;
    flashSale.statistics.totalRevenue += product.salePrice * quantity;

    await flashSale.save();

    res.json({
      success: true,
      message: "Purchase recorded successfully",
      flashSale,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get flash sale statistics
const getFlashSaleStats = asyncHandler(async (req, res) => {
  try {
    const totalSales = await FlashSale.countDocuments();
    const liveSales = await FlashSale.countDocuments({ status: "Live" });
    const upcomingSales = await FlashSale.countDocuments({ status: "Upcoming" });
    const endedSales = await FlashSale.countDocuments({ status: "Ended" });

    // Get revenue statistics
    const revenueStats = await FlashSale.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$statistics.totalRevenue" },
          totalOrders: { $sum: "$statistics.totalOrders" },
          totalItemsSold: { $sum: "$statistics.totalItemsSold" },
        },
      },
    ]);

    // Get top performing sales
    const topSales = await FlashSale.find()
      .sort({ "statistics.totalRevenue": -1 })
      .limit(10)
      .select("name statistics status startDate endDate");

    res.json({
      success: true,
      stats: {
        totalSales,
        liveSales,
        upcomingSales,
        endedSales,
        revenue: revenueStats[0] || {
          totalRevenue: 0,
          totalOrders: 0,
          totalItemsSold: 0,
        },
        topSales,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  createFlashSale,
  getAllFlashSales,
  getActiveFlashSales,
  getFlashSale,
  getFlashSaleBySlug,
  updateFlashSale,
  deleteFlashSale,
  addProductToFlashSale,
  removeProductFromFlashSale,
  toggleProductStatus,
  toggleFlashSaleStatus,
  recordPurchase,
  getFlashSaleStats,
};
