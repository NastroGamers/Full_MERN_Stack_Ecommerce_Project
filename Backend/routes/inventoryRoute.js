const express = require("express");
const {
  getInventoryOverview,
  getLowStockProducts,
  getOutOfStockProducts,
  getExpiringProducts,
  updateStock,
  bulkUpdateStock,
  getStockMovementHistory,
  getInventoryAlerts,
  getBestSellingProducts,
} = require("../controller/inventoryCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware);
router.use(isAdmin);

router.get("/overview", getInventoryOverview);
router.get("/low-stock", getLowStockProducts);
router.get("/out-of-stock", getOutOfStockProducts);
router.get("/expiring", getExpiringProducts);
router.get("/alerts", getInventoryAlerts);
router.get("/best-sellers", getBestSellingProducts);
router.get("/movement-history", getStockMovementHistory);

router.post("/update-stock", updateStock);
router.post("/bulk-update-stock", bulkUpdateStock);

module.exports = router;
