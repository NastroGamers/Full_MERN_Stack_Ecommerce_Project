const express = require("express");
const {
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
} = require("../controller/flashSaleCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// Public routes
router.get("/active", getActiveFlashSales);
router.get("/slug/:slug", getFlashSaleBySlug);

// Protected routes (user)
router.post("/:id/purchase", authMiddleware, recordPurchase);

// Admin routes
router.use(authMiddleware);
router.use(isAdmin);

router.post("/", createFlashSale);
router.get("/", getAllFlashSales);
router.get("/stats", getFlashSaleStats);
router.get("/:id", getFlashSale);
router.put("/:id", updateFlashSale);
router.delete("/:id", deleteFlashSale);

// Flash sale actions
router.put("/:id/toggle", toggleFlashSaleStatus);

// Product management
router.post("/:id/products", addProductToFlashSale);
router.delete("/:id/products/:productId", removeProductFromFlashSale);
router.put("/:id/products/:productId/toggle", toggleProductStatus);

module.exports = router;
