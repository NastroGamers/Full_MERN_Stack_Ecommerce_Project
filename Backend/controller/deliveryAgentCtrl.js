const DeliveryAgent = require("../models/deliveryAgentModel");
const Order = require("../models/orderModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");
const { generateToken } = require("../config/jwtToken");

// Create a new delivery agent
const createDeliveryAgent = asyncHandler(async (req, res) => {
  try {
    const newAgent = await DeliveryAgent.create(req.body);
    res.json({
      success: true,
      message: "Delivery agent created successfully",
      agent: newAgent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get all delivery agents with filters
const getAllDeliveryAgents = asyncHandler(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      assignedArea,
    } = req.query;

    const query = {};

    if (status) {
      query.status = status;
    }

    if (assignedArea) {
      query.assignedAreas = assignedArea;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { employeeId: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const agents = await DeliveryAgent.find(query)
      .populate("currentOrder", "orderNumber totalPrice shippingInfo")
      .select("-password")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await DeliveryAgent.countDocuments(query);

    res.json({
      success: true,
      agents,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalAgents: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get a single delivery agent
const getDeliveryAgent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const agent = await DeliveryAgent.findById(id)
      .populate("currentOrder")
      .populate("ordersAssigned.order", "orderNumber totalPrice orderStatus")
      .select("-password");
    res.json({
      success: true,
      agent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update a delivery agent
const updateDeliveryAgent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    // Don't allow password update through this route
    delete req.body.password;

    const updatedAgent = await DeliveryAgent.findByIdAndUpdate(id, req.body, {
      new: true,
    }).select("-password");

    res.json({
      success: true,
      message: "Delivery agent updated successfully",
      agent: updatedAgent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Delete a delivery agent
const deleteDeliveryAgent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    await DeliveryAgent.findByIdAndDelete(id);
    res.json({
      success: true,
      message: "Delivery agent deleted successfully",
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Block/Unblock a delivery agent
const blockDeliveryAgent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const agent = await DeliveryAgent.findById(id);
    agent.isBlocked = !agent.isBlocked;
    if (agent.isBlocked) {
      agent.status = "Inactive";
    }
    await agent.save();
    res.json({
      success: true,
      message: `Delivery agent ${agent.isBlocked ? "blocked" : "unblocked"} successfully`,
      agent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Assign order to delivery agent (Manual)
const assignOrderToAgent = asyncHandler(async (req, res) => {
  const { agentId, orderId } = req.body;
  validateMongoDbId(agentId);
  validateMongoDbId(orderId);

  try {
    const agent = await DeliveryAgent.findById(agentId);
    const order = await Order.findById(orderId);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Delivery agent not found",
      });
    }

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (agent.isBlocked) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign order to blocked agent",
      });
    }

    if (agent.status !== "Available") {
      return res.status(400).json({
        success: false,
        message: `Agent is currently ${agent.status}`,
      });
    }

    // Update agent
    agent.currentOrder = orderId;
    agent.status = "On Delivery";
    agent.ordersAssigned.push({
      order: orderId,
      status: "Assigned",
    });
    await agent.save();

    // Update order
    order.deliveryPerson = {
      name: agent.name,
      phone: agent.phone,
      employeeId: agent.employeeId,
      agentId: agentId,
    };
    order.orderStatus = "Out for delivery";
    order.statusHistory.push({
      status: "Out for delivery",
      timestamp: new Date(),
      updatedBy: req.user._id,
    });
    await order.save();

    res.json({
      success: true,
      message: "Order assigned to delivery agent successfully",
      agent,
      order,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Auto-assign order to delivery agent
const autoAssignOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  validateMongoDbId(orderId);

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const pincode = order.shippingInfo.pincode;

    // Find available agents in the area
    const availableAgents = await DeliveryAgent.find({
      status: "Available",
      isBlocked: false,
      assignedAreas: pincode,
    }).sort({ "statistics.totalDeliveries": 1 }); // Assign to agent with fewer deliveries

    if (availableAgents.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No available delivery agents in this area",
      });
    }

    const agent = availableAgents[0];

    // Update agent
    agent.currentOrder = orderId;
    agent.status = "On Delivery";
    agent.ordersAssigned.push({
      order: orderId,
      status: "Assigned",
    });
    await agent.save();

    // Update order
    order.deliveryPerson = {
      name: agent.name,
      phone: agent.phone,
      employeeId: agent.employeeId,
      agentId: agent._id,
    };
    order.orderStatus = "Out for delivery";
    order.statusHistory.push({
      status: "Out for delivery",
      timestamp: new Date(),
      updatedBy: req.user._id,
    });
    await order.save();

    res.json({
      success: true,
      message: "Order auto-assigned to delivery agent successfully",
      agent,
      order,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update agent status
const updateAgentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  validateMongoDbId(id);

  try {
    const agent = await DeliveryAgent.findById(id);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Delivery agent not found",
      });
    }

    agent.status = status;
    agent.lastActive = new Date();
    await agent.save();

    res.json({
      success: true,
      message: "Agent status updated successfully",
      agent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update agent location
const updateAgentLocation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { latitude, longitude } = req.body;
  validateMongoDbId(id);

  try {
    const agent = await DeliveryAgent.findById(id);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Delivery agent not found",
      });
    }

    agent.currentLocation = {
      type: "Point",
      coordinates: [longitude, latitude],
      lastUpdated: new Date(),
    };
    agent.lastActive = new Date();
    await agent.save();

    res.json({
      success: true,
      message: "Agent location updated successfully",
      agent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get agent performance
const getAgentPerformance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);

  try {
    const agent = await DeliveryAgent.findById(id)
      .populate("ordersAssigned.order", "orderNumber totalPrice createdAt")
      .select("-password");

    // Calculate additional metrics
    const completedOrders = agent.ordersAssigned.filter(
      (o) => o.status === "Delivered"
    );
    const todayOrders = completedOrders.filter(
      (o) =>
        new Date(o.completedAt).toDateString() === new Date().toDateString()
    );

    const performance = {
      agent: {
        name: agent.name,
        employeeId: agent.employeeId,
        status: agent.status,
      },
      statistics: agent.statistics,
      todayDeliveries: todayOrders.length,
      recentOrders: agent.ordersAssigned.slice(-10),
    };

    res.json({
      success: true,
      performance,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get delivery agent statistics
const getDeliveryAgentStats = asyncHandler(async (req, res) => {
  try {
    const totalAgents = await DeliveryAgent.countDocuments();
    const availableAgents = await DeliveryAgent.countDocuments({
      status: "Available",
    });
    const onDeliveryAgents = await DeliveryAgent.countDocuments({
      status: "On Delivery",
    });
    const blockedAgents = await DeliveryAgent.countDocuments({ isBlocked: true });

    // Get top performers
    const topPerformers = await DeliveryAgent.find()
      .sort({ "statistics.averageRating": -1 })
      .limit(10)
      .select("name employeeId statistics");

    res.json({
      success: true,
      stats: {
        totalAgents,
        availableAgents,
        onDeliveryAgents,
        blockedAgents,
        topPerformers,
      },
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Mark attendance
const markAttendance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date, checkIn, checkOut, status } = req.body;
  validateMongoDbId(id);

  try {
    const agent = await DeliveryAgent.findById(id);

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Delivery agent not found",
      });
    }

    const attendanceDate = new Date(date);
    const existingAttendance = agent.attendance.find(
      (a) => new Date(a.date).toDateString() === attendanceDate.toDateString()
    );

    if (existingAttendance) {
      existingAttendance.checkIn = checkIn;
      existingAttendance.checkOut = checkOut;
      existingAttendance.status = status;
      if (checkIn && checkOut) {
        const hours =
          (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60);
        existingAttendance.workingHours = hours;
      }
    } else {
      const workingHours =
        checkIn && checkOut
          ? (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60)
          : 0;

      agent.attendance.push({
        date: attendanceDate,
        checkIn,
        checkOut,
        status,
        workingHours,
      });
    }

    await agent.save();

    res.json({
      success: true,
      message: "Attendance marked successfully",
      agent,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get available agents for a pincode
const getAvailableAgentsForPincode = asyncHandler(async (req, res) => {
  const { pincode } = req.params;

  try {
    const agents = await DeliveryAgent.find({
      status: "Available",
      isBlocked: false,
      assignedAreas: pincode,
    })
      .select("name employeeId phone assignedAreas statistics")
      .sort({ "statistics.totalDeliveries": 1 });

    res.json({
      success: true,
      count: agents.length,
      agents,
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
  createDeliveryAgent,
  getAllDeliveryAgents,
  getDeliveryAgent,
  updateDeliveryAgent,
  deleteDeliveryAgent,
  blockDeliveryAgent,
  assignOrderToAgent,
  autoAssignOrder,
  updateAgentStatus,
  updateAgentLocation,
  getAgentPerformance,
  getDeliveryAgentStats,
  markAttendance,
  getAvailableAgentsForPincode,
};
