const express = require("express");
const {
  createBanner,
  getAllBanners,
  getActiveBanners,
  getBanner,
  updateBanner,
  deleteBanner,
  toggleBannerStatus,
  trackBannerDisplay,
  trackBannerClick,
  trackBannerConversion,
  getBannerAnalytics,
} = require("../controller/bannerCtrl");
const { authMiddleware, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();

// Public routes
router.get("/active", getActiveBanners);
router.post("/:id/display", trackBannerDisplay);
router.post("/:id/click", trackBannerClick);
router.post("/:id/conversion", trackBannerConversion);

// Admin routes
router.use(authMiddleware);
router.use(isAdmin);

router.post("/", createBanner);
router.get("/", getAllBanners);
router.get("/analytics", getBannerAnalytics);
router.get("/:id", getBanner);
router.put("/:id", updateBanner);
router.delete("/:id", deleteBanner);
router.put("/:id/toggle", toggleBannerStatus);

module.exports = router;
