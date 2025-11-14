const express = require("express");
const {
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
} = require("../controller/deliveryAgentCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware);
router.use(isAdmin);

// Delivery agent CRUD
router.post("/", createDeliveryAgent);
router.get("/", getAllDeliveryAgents);
router.get("/stats", getDeliveryAgentStats);
router.get("/available/:pincode", getAvailableAgentsForPincode);
router.get("/:id", getDeliveryAgent);
router.put("/:id", updateDeliveryAgent);
router.delete("/:id", deleteDeliveryAgent);

// Agent actions
router.put("/:id/block", blockDeliveryAgent);
router.put("/:id/status", updateAgentStatus);
router.put("/:id/location", updateAgentLocation);
router.get("/:id/performance", getAgentPerformance);
router.post("/:id/attendance", markAttendance);

// Order assignment
router.post("/assign", assignOrderToAgent);
router.post("/auto-assign", autoAssignOrder);

module.exports = router;
