import axios from "axios";
import { base_url } from "../../utils/baseUrl";
import { config } from "../../utils/axiosconfig";

const getRefunds = async (params) => {
  const response = await axios.get(`${base_url}refund/`, {
    ...config,
    params,
  });
  return response.data;
};

const getRefund = async (id) => {
  const response = await axios.get(`${base_url}refund/${id}`, config);
  return response.data;
};

const updateRefundStatus = async (data) => {
  const response = await axios.put(
    `${base_url}refund/${data.id}/status`,
    { status: data.status, adminRemarks: data.adminRemarks },
    config
  );
  return response.data;
};

const approveRefund = async (data) => {
  const response = await axios.put(
    `${base_url}refund/${data.id}/status`,
    { status: "Approved", adminRemarks: data.remarks },
    config
  );
  return response.data;
};

const rejectRefund = async (data) => {
  const response = await axios.put(
    `${base_url}refund/${data.id}/reject`,
    { reason: data.reason },
    config
  );
  return response.data;
};

const getRefundStats = async () => {
  const response = await axios.get(`${base_url}refund/stats`, config);
  return response.data;
};

const refundService = {
  getRefunds,
  getRefund,
  updateRefundStatus,
  approveRefund,
  rejectRefund,
  getRefundStats,
};

export default refundService;
