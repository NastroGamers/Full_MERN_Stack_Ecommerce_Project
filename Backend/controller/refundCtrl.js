const Refund = require("../models/refundModel");
const Order = require("../models/orderModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");

// Create a refund request
const createRefund = asyncHandler(async (req, res) => {
  try {
    const {
      orderId,
      refundType,
      reason,
      reasonDescription,
      items,
      refundAmount,
    } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const newRefund = await Refund.create({
      order: orderId,
      user: order.user,
      refundType,
      reason,
      reasonDescription,
      items,
      refundAmount,
      originalAmount: order.totalPrice,
      statusHistory: [
        {
          status: "Requested",
          updatedAt: new Date(),
          remarks: "Refund request created",
        },
      ],
    });

    // Update order status
    order.orderStatus = "Refund Requested";
    order.statusHistory.push({
      status: "Refund Requested",
      timestamp: new Date(),
    });
    await order.save();

    res.json({
      success: true,
      message: "Refund request created successfully",
      refund: newRefund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get all refunds with filters
const getAllRefunds = asyncHandler(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      refundType,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      startDate,
      endDate,
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (refundType) {
      query.refundType = refundType;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const refunds = await Refund.find(query)
      .populate("order", "orderNumber totalPrice orderStatus")
      .populate("user", "firstname lastname email phone")
      .populate("items.product", "title images")
      .populate("reviewedBy", "firstname lastname")
      .populate("processedBy", "firstname lastname")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Refund.countDocuments(query);

    res.json({
      success: true,
      refunds,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalRefunds: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get a single refund
const getRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const refund = await Refund.findById(id)
      .populate("order")
      .populate("user", "firstname lastname email phone")
      .populate("items.product", "title images price")
      .populate("reviewedBy", "firstname lastname")
      .populate("processedBy", "firstname lastname")
      .populate("pickupAgent", "name employeeId phone");

    res.json({
      success: true,
      refund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update refund status
const updateRefundStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminRemarks } = req.body;
  validateMongoDbId(id);

  try {
    const refund = await Refund.findById(id);

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    refund.status = status;
    refund.adminRemarks = adminRemarks;
    refund.statusHistory.push({
      status,
      updatedBy: req.user._id,
      updatedAt: new Date(),
      remarks: adminRemarks,
    });

    if (status === "Approved") {
      refund.reviewedBy = req.user._id;
      refund.reviewedAt = new Date();
      refund.estimatedRefundDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    }

    if (status === "Processing") {
      refund.processedBy = req.user._id;
      refund.processedAt = new Date();
    }

    if (status === "Completed") {
      refund.refundDate = new Date();

      // Update order status
      const order = await Order.findById(refund.order);
      order.orderStatus = "Refunded";
      order.statusHistory.push({
        status: "Refunded",
        timestamp: new Date(),
        updatedBy: req.user._id,
      });
      await order.save();
    }

    await refund.save();

    res.json({
      success: true,
      message: "Refund status updated successfully",
      refund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Process refund (initiate payment)
const processRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { transactionId } = req.body;
  validateMongoDbId(id);

  try {
    const refund = await Refund.findById(id);

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    if (refund.status !== "Approved") {
      return res.status(400).json({
        success: false,
        message: "Refund must be approved before processing",
      });
    }

    refund.status = "Processing";
    refund.transactionId = transactionId;
    refund.processedBy = req.user._id;
    refund.processedAt = new Date();
    refund.statusHistory.push({
      status: "Processing",
      updatedBy: req.user._id,
      updatedAt: new Date(),
      remarks: "Refund processing initiated",
    });

    await refund.save();

    res.json({
      success: true,
      message: "Refund processing initiated",
      refund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Complete refund
const completeRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);

  try {
    const refund = await Refund.findById(id);

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    refund.status = "Completed";
    refund.refundDate = new Date();
    refund.statusHistory.push({
      status: "Completed",
      updatedBy: req.user._id,
      updatedAt: new Date(),
      remarks: "Refund completed successfully",
    });

    await refund.save();

    // Update order status
    const order = await Order.findById(refund.order);
    order.orderStatus = "Refunded";
    order.statusHistory.push({
      status: "Refunded",
      timestamp: new Date(),
      updatedBy: req.user._id,
    });
    await order.save();

    res.json({
      success: true,
      message: "Refund completed successfully",
      refund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Reject refund
const rejectRefund = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  validateMongoDbId(id);

  try {
    const refund = await Refund.findById(id);

    if (!refund) {
      return res.status(404).json({
        success: false,
        message: "Refund not found",
      });
    }

    refund.status = "Rejected";
    refund.adminRemarks = reason;
    refund.reviewedBy = req.user._id;
    refund.reviewedAt = new Date();
    refund.statusHistory.push({
      status: "Rejected",
      updatedBy: req.user._id,
      updatedAt: new Date(),
      remarks: reason,
    });

    await refund.save();

    // Update order status back
    const order = await Order.findById(refund.order);
    order.orderStatus = "Delivered"; // or previous status
    order.statusHistory.push({
      status: "Refund Rejected",
      timestamp: new Date(),
      updatedBy: req.user._id,
    });
    await order.save();

    res.json({
      success: true,
      message: "Refund rejected",
      refund,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get refund statistics
const getRefundStats = asyncHandler(async (req, res) => {
  try {
    const totalRefunds = await Refund.countDocuments();
    const pendingRefunds = await Refund.countDocuments({
      status: { $in: ["Requested", "Under Review"] },
    });
    const approvedRefunds = await Refund.countDocuments({ status: "Approved" });
    const completedRefunds = await Refund.countDocuments({ status: "Completed" });
    const rejectedRefunds = await Refund.countDocuments({ status: "Rejected" });

    // Calculate total refund amount
    const refundAmountStats = await Refund.aggregate([
      {
        $group: {
          _id: null,
          totalRequested: { $sum: "$refundAmount" },
          totalCompleted: {
            $sum: {
              $cond: [{ $eq: ["$status", "Completed"] }, "$refundAmount", 0],
            },
          },
        },
      },
    ]);

    // Get refunds by reason
    const refundsByReason = await Refund.aggregate([
      {
        $group: {
          _id: "$reason",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json({
      success: true,
      stats: {
        totalRefunds,
        pendingRefunds,
        approvedRefunds,
        completedRefunds,
        rejectedRefunds,
        refundAmounts: refundAmountStats[0] || {
          totalRequested: 0,
          totalCompleted: 0,
        },
        refundsByReason,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get payment statistics
const getPaymentStats = asyncHandler(async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    // Get payment method statistics from orders
    const paymentMethodStats = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$paymentInfo.paymentMethod",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalPrice" },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    // Get payment status statistics
    const paymentStatusStats = await Order.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: "$paymentInfo.paymentStatus",
          count: { $sum: 1 },
          totalAmount: { $sum: "$totalPrice" },
        },
      },
    ]);

    // Daily revenue
    const dailyRevenue = await Order.aggregate([
      { $match: { ...dateFilter, "paymentInfo.paymentStatus": "Completed" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalPrice" },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      success: true,
      stats: {
        paymentMethodStats,
        paymentStatusStats,
        dailyRevenue,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  createRefund,
  getAllRefunds,
  getRefund,
  updateRefundStatus,
  processRefund,
  completeRefund,
  rejectRefund,
  getRefundStats,
  getPaymentStats,
};
