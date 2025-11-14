import axios from "axios";
import { base_url } from "../../utils/baseUrl";
import { config } from "../../utils/axiosconfig";

const getDashboardStats = async () => {
  const response = await axios.get(`${base_url}analytics/dashboard`, config);
  return response.data;
};

const getSalesAnalytics = async (params) => {
  const response = await axios.get(`${base_url}analytics/sales`, {
    ...config,
    params,
  });
  return response.data;
};

const getUserGrowthAnalytics = async (params) => {
  const response = await axios.get(`${base_url}analytics/users`, {
    ...config,
    params,
  });
  return response.data;
};

const getDeliveryAnalytics = async (params) => {
  const response = await axios.get(`${base_url}analytics/delivery`, {
    ...config,
    params,
  });
  return response.data;
};

const getProductAnalytics = async (params) => {
  const response = await axios.get(`${base_url}analytics/products`, {
    ...config,
    params,
  });
  return response.data;
};

const getRevenueAnalytics = async (params) => {
  const response = await axios.get(`${base_url}analytics/revenue`, {
    ...config,
    params,
  });
  return response.data;
};

const analyticsService = {
  getDashboardStats,
  getSalesAnalytics,
  getUserGrowthAnalytics,
  getDeliveryAnalytics,
  getProductAnalytics,
  getRevenueAnalytics,
};

export default analyticsService;
