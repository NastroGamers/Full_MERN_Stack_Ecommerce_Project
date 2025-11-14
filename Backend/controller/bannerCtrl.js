const Banner = require("../models/bannerModel");
const asyncHandler = require("express-async-handler");
const validateMongoDbId = require("../utils/validateMongodbId");

// Create a new banner
const createBanner = asyncHandler(async (req, res) => {
  try {
    const newBanner = await Banner.create(req.body);
    res.json({
      success: true,
      message: "Banner created successfully",
      banner: newBanner,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get all banners with filters
const getAllBanners = asyncHandler(async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      position,
      isActive,
      type,
      sortBy = "priority",
      sortOrder = "desc",
    } = req.query;

    const query = {};

    if (position) {
      query.position = position;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    if (type) {
      query.type = type;
    }

    const banners = await Banner.find(query)
      .populate("linkTo.product", "title price images")
      .populate("linkTo.category", "title")
      .sort({ [sortBy]: sortOrder === "desc" ? -1 : 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Banner.countDocuments(query);

    res.json({
      success: true,
      banners,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalBanners: count,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get active banners (for frontend)
const getActiveBanners = asyncHandler(async (req, res) => {
  try {
    const { position } = req.query;
    const now = new Date();

    const query = {
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    };

    if (position) {
      query.position = position;
    }

    const banners = await Banner.find(query)
      .populate("linkTo.product", "title price images slug")
      .populate("linkTo.category", "title slug")
      .sort({ priority: -1 })
      .select("-displayCount -clickCount -conversionCount");

    res.json({
      success: true,
      banners,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get a single banner
const getBanner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const banner = await Banner.findById(id)
      .populate("linkTo.product", "title price images slug")
      .populate("linkTo.category", "title slug");

    res.json({
      success: true,
      banner,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Update a banner
const updateBanner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const updatedBanner = await Banner.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    res.json({
      success: true,
      message: "Banner updated successfully",
      banner: updatedBanner,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Delete a banner
const deleteBanner = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    await Banner.findByIdAndDelete(id);
    res.json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Toggle banner active status
const toggleBannerStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const banner = await Banner.findById(id);
    banner.isActive = !banner.isActive;
    await banner.save();
    res.json({
      success: true,
      message: `Banner ${banner.isActive ? "activated" : "deactivated"} successfully`,
      banner,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Track banner display
const trackBannerDisplay = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const banner = await Banner.findById(id);
    banner.displayCount += 1;
    await banner.save();
    res.json({
      success: true,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Track banner click
const trackBannerClick = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const banner = await Banner.findById(id);
    banner.clickCount += 1;
    await banner.save();
    res.json({
      success: true,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Track banner conversion
const trackBannerConversion = asyncHandler(async (req, res) => {
  const { id } = req.params;
  validateMongoDbId(id);
  try {
    const banner = await Banner.findById(id);
    banner.conversionCount += 1;
    await banner.save();
    res.json({
      success: true,
    });
  } catch (error) {
    throw new Error(error);
  }
});

// Get banner analytics
const getBannerAnalytics = asyncHandler(async (req, res) => {
  try {
    const banners = await Banner.find()
      .select("title position displayCount clickCount conversionCount isActive")
      .sort({ displayCount: -1 });

    const analytics = banners.map((banner) => ({
      id: banner._id,
      title: banner.title,
      position: banner.position,
      displayCount: banner.displayCount,
      clickCount: banner.clickCount,
      conversionCount: banner.conversionCount,
      ctr: banner.displayCount > 0 ? ((banner.clickCount / banner.displayCount) * 100).toFixed(2) : 0,
      conversionRate: banner.clickCount > 0 ? ((banner.conversionCount / banner.clickCount) * 100).toFixed(2) : 0,
      isActive: banner.isActive,
    }));

    res.json({
      success: true,
      analytics,
    });
  } catch (error) {
    throw new Error(error);
  }
});

module.exports = {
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
};
