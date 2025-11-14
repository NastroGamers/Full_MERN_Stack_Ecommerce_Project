const Product = require("../models/productModel");
const Order = require("../models/orderModel");
const asyncHandler = require("express-async-handler");

// Get inventory overview
const getInventoryOverview = asyncHandler(async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments();
    const inStockProducts = await Product.countDocuments({ quantity: { $gt: 0 } });
    const outOfStockProducts = await Product.countDocuments({ quantity: 0 });
    const lowStockProducts = await Product.countDocuments({
      quantity: { $gt: 0, $lte: 10 },
    });

    // Calculate total inventory value
    const inventoryValue = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalValue: { $sum: { $multiply: ["$price", "$quantity"] } },
        },
      },
    ]);

    // Get products by category
    const productsByCategory = await Product.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalQuantity: { $sum: "$quantity" },
        },
      },
      {
        $lookup: {
          from: "pcategories",
          localField: "_id",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      {
        $unwind: "$categoryInfo",
      },
      {
        $project: {
          category: "$categoryInfo.title",
          count: 1,
          totalQuantity: 1,
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      overview: {
        totalProducts,
        inStockProducts,
        outOfStockProducts,
        lowStockProducts,
        totalInventoryValue: inventoryValue[0]?.totalValue || 0,
        productsByCategory,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get low stock products
const getLowStockProducts = asyncHandler(async (req, res) => {
  try {
    const { threshold = 10, page = 1, limit = 20 } = req.query;

    const products = await Product.find({
      quantity: { $gt: 0, $lte: threshold },
    })
      .populate("category", "title")
      .populate("brand", "title")
      .sort({ quantity: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Product.countDocuments({
      quantity: { $gt: 0, $lte: threshold },
    });

    res.json({
      success: true,
      products,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalProducts: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get out of stock products
const getOutOfStockProducts = asyncHandler(async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const products = await Product.find({ quantity: 0 })
      .populate("category", "title")
      .populate("brand", "title")
      .sort({ updatedAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Product.countDocuments({ quantity: 0 });

    res.json({
      success: true,
      products,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalProducts: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get products with expiry (if you add expiry field to products)
const getExpiringProducts = asyncHandler(async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + parseInt(days));

    // This assumes products have an expiryDate field
    const products = await Product.find({
      expiryDate: { $lte: expiryDate, $gte: new Date() },
    })
      .populate("category", "title")
      .populate("brand", "title")
      .sort({ expiryDate: 1 });

    res.json({
      success: true,
      products,
      count: products.length,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update stock
const updateStock = asyncHandler(async (req, res) => {
  try {
    const { productId, quantity, action } = req.body; // action: 'add' or 'remove'

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (action === "add") {
      product.quantity += parseInt(quantity);
    } else if (action === "remove") {
      if (product.quantity < quantity) {
        return res.status(400).json({
          success: false,
          message: "Insufficient stock",
        });
      }
      product.quantity -= parseInt(quantity);
    } else {
      product.quantity = parseInt(quantity);
    }

    await product.save();

    res.json({
      success: true,
      message: "Stock updated successfully",
      product,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Bulk update stock
const bulkUpdateStock = asyncHandler(async (req, res) => {
  try {
    const { updates } = req.body; // Array of { productId, quantity, action }

    const results = [];

    for (const update of updates) {
      const product = await Product.findById(update.productId);

      if (!product) {
        results.push({
          productId: update.productId,
          success: false,
          message: "Product not found",
        });
        continue;
      }

      if (update.action === "add") {
        product.quantity += parseInt(update.quantity);
      } else if (update.action === "remove") {
        if (product.quantity < update.quantity) {
          results.push({
            productId: update.productId,
            success: false,
            message: "Insufficient stock",
          });
          continue;
        }
        product.quantity -= parseInt(update.quantity);
      } else {
        product.quantity = parseInt(update.quantity);
      }

      await product.save();
      results.push({
        productId: update.productId,
        success: true,
        message: "Stock updated successfully",
      });
    }

    res.json({
      success: true,
      message: "Bulk stock update completed",
      results,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get stock movement history (based on orders)
const getStockMovementHistory = asyncHandler(async (req, res) => {
  try {
    const { productId, startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = {};

    if (productId) {
      query["orderItems.product"] = productId;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const orders = await Order.find(query)
      .populate("orderItems.product", "title images")
      .populate("user", "firstname lastname")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Order.countDocuments(query);

    // Extract relevant order items
    const movements = [];
    orders.forEach((order) => {
      order.orderItems.forEach((item) => {
        if (!productId || item.product._id.toString() === productId) {
          movements.push({
            orderId: order._id,
            orderNumber: order.orderNumber,
            product: item.product,
            quantity: item.quantity,
            type: "sale",
            date: order.createdAt,
            user: order.user,
          });
        }
      });
    });

    res.json({
      success: true,
      movements,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalMovements: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get inventory alerts
const getInventoryAlerts = asyncHandler(async (req, res) => {
  try {
    const alerts = [];

    // Low stock alerts
    const lowStockProducts = await Product.find({
      quantity: { $gt: 0, $lte: 10 },
    })
      .populate("category", "title")
      .select("title quantity images");

    lowStockProducts.forEach((product) => {
      alerts.push({
        type: "low_stock",
        severity: "warning",
        product: product,
        message: `Low stock alert: Only ${product.quantity} units left`,
      });
    });

    // Out of stock alerts
    const outOfStockProducts = await Product.find({ quantity: 0 })
      .populate("category", "title")
      .select("title images");

    outOfStockProducts.forEach((product) => {
      alerts.push({
        type: "out_of_stock",
        severity: "critical",
        product: product,
        message: "Product is out of stock",
      });
    });

    res.json({
      success: true,
      alerts,
      count: alerts.length,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get best selling products
const getBestSellingProducts = asyncHandler(async (req, res) => {
  try {
    const { limit = 10, startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const bestSellers = await Order.aggregate([
      { $match: { ...dateFilter, orderStatus: { $ne: "Cancelled" } } },
      { $unwind: "$orderItems" },
      {
        $group: {
          _id: "$orderItems.product",
          totalSold: { $sum: "$orderItems.quantity" },
          totalRevenue: { $sum: "$orderItems.price" },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $project: {
          product: "$productInfo",
          totalSold: 1,
          totalRevenue: 1,
        },
      },
    ]);

    res.json({
      success: true,
      bestSellers,
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  getInventoryOverview,
  getLowStockProducts,
  getOutOfStockProducts,
  getExpiringProducts,
  updateStock,
  bulkUpdateStock,
  getStockMovementHistory,
  getInventoryAlerts,
  getBestSellingProducts,
};
