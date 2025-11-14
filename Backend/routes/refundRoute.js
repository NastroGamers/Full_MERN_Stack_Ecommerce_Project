const express = require("express");
const {
  createRefund,
  getAllRefunds,
  getRefund,
  updateRefundStatus,
  processRefund,
  completeRefund,
  rejectRefund,
  getRefundStats,
  getPaymentStats,
} = require("../controller/refundCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware);
router.use(isAdmin);

// Refund CRUD
router.post("/", createRefund);
router.get("/", getAllRefunds);
router.get("/stats", getRefundStats);
router.get("/payment-stats", getPaymentStats);
router.get("/:id", getRefund);

// Refund actions
router.put("/:id/status", updateRefundStatus);
router.put("/:id/process", processRefund);
router.put("/:id/complete", completeRefund);
router.put("/:id/reject", rejectRefund);

module.exports = router;
