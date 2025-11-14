const express = require("express");
const {
  createVendor,
  getAllVendors,
  getVendor,
  updateVendor,
  deleteVendor,
  blockVendor,
  addProductToVendor,
  updateVendorProduct,
  removeProductFromVendor,
  getVendorStats,
  approveVendor,
} = require("../controller/vendorCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// All routes require admin authentication
router.use(authMiddleware);
router.use(isAdmin);

// Vendor CRUD
router.post("/", createVendor);
router.get("/", getAllVendors);
router.get("/stats", getVendorStats);
router.get("/:id", getVendor);
router.put("/:id", updateVendor);
router.delete("/:id", deleteVendor);

// Vendor actions
router.put("/:id/block", blockVendor);
router.put("/:id/approve", approveVendor);

// Vendor products
router.post("/:id/products", addProductToVendor);
router.put("/:id/products/:productId", updateVendorProduct);
router.delete("/:id/products/:productId", removeProductFromVendor);

module.exports = router;
