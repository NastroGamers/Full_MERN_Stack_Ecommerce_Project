import axios from "axios";
import { base_url } from "../../utils/baseUrl";
import { config } from "../../utils/axiosconfig";

const getVendors = async (params) => {
  const response = await axios.get(`${base_url}vendor/`, {
    ...config,
    params,
  });
  return response.data;
};

const createVendor = async (vendor) => {
  const response = await axios.post(`${base_url}vendor/`, vendor, config);
  return response.data;
};

const getVendor = async (id) => {
  const response = await axios.get(`${base_url}vendor/${id}`, config);
  return response.data;
};

const updateVendor = async (vendor) => {
  const response = await axios.put(
    `${base_url}vendor/${vendor.id}`,
    {
      name: vendor.vendorData.name,
      email: vendor.vendorData.email,
      phone: vendor.vendorData.phone,
      company: vendor.vendorData.company,
      address: vendor.vendorData.address,
      gstNumber: vendor.vendorData.gstNumber,
      status: vendor.vendorData.status,
    },
    config
  );
  return response.data;
};

const deleteVendor = async (id) => {
  const response = await axios.delete(`${base_url}vendor/${id}`, config);
  return response.data;
};

const getVendorStats = async () => {
  const response = await axios.get(`${base_url}vendor/stats`, config);
  return response.data;
};

const vendorService = {
  getVendors,
  createVendor,
  getVendor,
  updateVendor,
  deleteVendor,
  getVendorStats,
};

export default vendorService;
