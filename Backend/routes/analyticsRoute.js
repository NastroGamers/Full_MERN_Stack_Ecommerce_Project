const express = require("express");
const {
  getSalesAnalytics,
  getUserGrowthAnalytics,
  getDeliveryAnalytics,
  getProductAnalytics,
  getRevenueAnalytics,
  getDashboardStats,
} = require("../controller/analyticsCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware);
router.use(isAdmin);

router.get("/sales", getSalesAnalytics);
router.get("/users", getUserGrowthAnalytics);
router.get("/delivery", getDeliveryAnalytics);
router.get("/products", getProductAnalytics);
router.get("/revenue", getRevenueAnalytics);
router.get("/dashboard", getDashboardStats);

module.exports = router;
