const Order = require("../models/orderModel");
const User = require("../models/userModel");
const Product = require("../models/productModel");
const DeliveryAgent = require("../models/deliveryAgentModel");
const asyncHandler = require("express-async-handler");

// Get sales analytics
const getSalesAnalytics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Date format based on groupBy
    let dateFormat;
    switch (groupBy) {
      case "hour":
        dateFormat = "%Y-%m-%d %H:00";
        break;
      case "day":
        dateFormat = "%Y-%m-%d";
        break;
      case "week":
        dateFormat = "%Y-W%V";
        break;
      case "month":
        dateFormat = "%Y-%m";
        break;
      case "year":
        dateFormat = "%Y";
        break;
      default:
        dateFormat = "%Y-%m-%d";
    }

    // Sales over time
    const salesOverTime = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
          totalSales: { $sum: "$totalPrice" },
          orderCount: { $sum: 1 },
          averageOrderValue: { $avg: "$totalPrice" },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Sales by category
    const salesByCategory = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
        },
      },
      { $unwind: "$orderItems" },
      {
        $lookup: {
          from: "products",
          localField: "orderItems.product",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
      {
        $lookup: {
          from: "pcategories",
          localField: "productInfo.category",
          foreignField: "_id",
          as: "categoryInfo",
        },
      },
      { $unwind: "$categoryInfo" },
      {
        $group: {
          _id: "$categoryInfo.title",
          totalSales: { $sum: "$orderItems.price" },
          itemsSold: { $sum: "$orderItems.quantity" },
        },
      },
      { $sort: { totalSales: -1 } },
    ]);

    // Sales by payment method
    const salesByPaymentMethod = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$paymentInfo.paymentMethod",
          totalSales: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Total statistics
    const totalStats = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalPrice" },
          totalOrders: { $sum: 1 },
          averageOrderValue: { $avg: "$totalPrice" },
        },
      },
    ]);

    res.json({
      success: true,
      analytics: {
        salesOverTime,
        salesByCategory,
        salesByPaymentMethod,
        totalStats: totalStats[0] || {
          totalRevenue: 0,
          totalOrders: 0,
          averageOrderValue: 0,
        },
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get user growth analytics
const getUserGrowthAnalytics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    let dateFormat;
    switch (groupBy) {
      case "day":
        dateFormat = "%Y-%m-%d";
        break;
      case "week":
        dateFormat = "%Y-W%V";
        break;
      case "month":
        dateFormat = "%Y-%m";
        break;
      case "year":
        dateFormat = "%Y";
        break;
      default:
        dateFormat = "%Y-%m-%d";
    }

    // User registrations over time
    const userGrowth = await User.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
          newUsers: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Active users (users who placed orders)
    const activeUsers = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$user",
        },
      },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
        },
      },
    ]);

    // User statistics
    const totalUsers = await User.countDocuments();
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    // Users by authentication method
    const usersByAuthMethod = await User.aggregate([
      {
        $project: {
          authMethod: {
            $cond: {
              if: { $ne: ["$googleId", null] },
              then: "Google",
              else: "Email",
            },
          },
        },
      },
      {
        $group: {
          _id: "$authMethod",
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      analytics: {
        userGrowth,
        totalUsers,
        activeUsers: activeUsers[0]?.count || 0,
        blockedUsers,
        usersByAuthMethod,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get delivery analytics
const getDeliveryAnalytics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Orders by status
    const ordersByStatus = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$orderStatus",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Average delivery time
    const deliveryTimes = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: "Delivered",
          "statusHistory.status": "Delivered",
        },
      },
      {
        $project: {
          deliveryTime: {
            $subtract: [
              {
                $arrayElemAt: [
                  {
                    $filter: {
                      input: "$statusHistory",
                      cond: { $eq: ["$$this.status", "Delivered"] },
                    },
                  },
                  0,
                ],
              },
              "$createdAt",
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          averageDeliveryTime: { $avg: "$deliveryTime.timestamp" },
        },
      },
    ]);

    // Delivery agent performance
    const agentPerformance = await DeliveryAgent.aggregate([
      {
        $project: {
          name: 1,
          employeeId: 1,
          totalDeliveries: "$statistics.totalDeliveries",
          successfulDeliveries: "$statistics.successfulDeliveries",
          failedDeliveries: "$statistics.failedDeliveries",
          averageRating: "$statistics.averageRating",
          averageDeliveryTime: "$statistics.averageDeliveryTime",
          onTimeDeliveryRate: "$statistics.onTimeDeliveryRate",
        },
      },
      { $sort: { totalDeliveries: -1 } },
      { $limit: 10 },
    ]);

    // Delivery by area (pincode)
    const deliveryByArea = await Order.aggregate([
      { $match: { ...dateFilter, orderStatus: "Delivered" } },
      {
        $group: {
          _id: "$shippingInfo.pincode",
          count: { $sum: 1 },
          totalRevenue: { $sum: "$totalPrice" },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Cancelled orders analysis
    const cancelledOrders = await Order.aggregate([
      { $match: { ...dateFilter, orderStatus: "Cancelled" } },
      {
        $group: {
          _id: "$cancellationReason",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      analytics: {
        ordersByStatus,
        averageDeliveryTime: deliveryTimes[0]?.averageDeliveryTime
          ? Math.round(deliveryTimes[0].averageDeliveryTime / (1000 * 60))
          : 0, // in minutes
        agentPerformance,
        deliveryByArea,
        cancelledOrders,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get product analytics
const getProductAnalytics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Best selling products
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
      { $limit: 10 },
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

    // Low performing products
    const lowPerformers = await Order.aggregate([
      { $match: { ...dateFilter, orderStatus: { $ne: "Cancelled" } } },
      { $unwind: "$orderItems" },
      {
        $group: {
          _id: "$orderItems.product",
          totalSold: { $sum: "$orderItems.quantity" },
        },
      },
      { $sort: { totalSold: 1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "productInfo",
        },
      },
      { $unwind: "$productInfo" },
    ]);

    // Product ratings distribution
    const ratingsDistribution = await Product.aggregate([
      { $unwind: "$ratings" },
      {
        $group: {
          _id: "$ratings.star",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Products by price range
    const productsByPriceRange = await Product.aggregate([
      {
        $bucket: {
          groupBy: "$price",
          boundaries: [0, 500, 1000, 2000, 5000, 10000, 999999],
          default: "10000+",
          output: {
            count: { $sum: 1 },
            avgPrice: { $avg: "$price" },
          },
        },
      },
    ]);

    res.json({
      success: true,
      analytics: {
        bestSellers,
        lowPerformers,
        ratingsDistribution,
        productsByPriceRange,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get revenue analytics
const getRevenueAnalytics = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    let dateFormat;
    switch (groupBy) {
      case "day":
        dateFormat = "%Y-%m-%d";
        break;
      case "week":
        dateFormat = "%Y-W%V";
        break;
      case "month":
        dateFormat = "%Y-%m";
        break;
      case "year":
        dateFormat = "%Y";
        break;
      default:
        dateFormat = "%Y-%m-%d";
    }

    // Revenue over time
    const revenueOverTime = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
          "paymentInfo.paymentStatus": "Completed",
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Calculate growth rate
    let growthRate = 0;
    if (revenueOverTime.length >= 2) {
      const current = revenueOverTime[revenueOverTime.length - 1].revenue;
      const previous = revenueOverTime[revenueOverTime.length - 2].revenue;
      growthRate = ((current - previous) / previous) * 100;
    }

    // Revenue by payment method
    const revenueByPaymentMethod = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
          "paymentInfo.paymentStatus": "Completed",
        },
      },
      {
        $group: {
          _id: "$paymentInfo.paymentMethod",
          revenue: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    // Total revenue statistics
    const totalRevenue = await Order.aggregate([
      {
        $match: {
          ...dateFilter,
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
          "paymentInfo.paymentStatus": "Completed",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      analytics: {
        revenueOverTime,
        growthRate: growthRate.toFixed(2),
        revenueByPaymentMethod,
        totalRevenue: totalRevenue[0]?.total || 0,
        totalOrders: totalRevenue[0]?.count || 0,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get dashboard statistics
const getDashboardStats = asyncHandler(async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Today's statistics
    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow },
    });

    const todayRevenue = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: today, $lt: tomorrow },
          orderStatus: { $nin: ["Cancelled", "Refunded"] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalPrice" },
        },
      },
    ]);

    // Total statistics
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const activeUsers = await User.countDocuments({
      lastActive: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    // Pending actions
    const pendingOrders = await Order.countDocuments({
      orderStatus: { $in: ["Processing", "Not Processed"] },
    });

    // Recent orders
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "firstname lastname email")
      .select("orderNumber totalPrice orderStatus createdAt");

    res.json({
      success: true,
      stats: {
        today: {
          orders: todayOrders,
          revenue: todayRevenue[0]?.total || 0,
        },
        total: {
          orders: totalOrders,
          users: totalUsers,
          products: totalProducts,
          activeUsers,
        },
        pending: {
          orders: pendingOrders,
        },
        recentOrders,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  getSalesAnalytics,
  getUserGrowthAnalytics,
  getDeliveryAnalytics,
  getProductAnalytics,
  getRevenueAnalytics,
  getDashboardStats,
};
