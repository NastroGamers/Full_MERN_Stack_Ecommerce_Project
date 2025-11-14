import axios from "axios";
import { base_url } from "../../utils/baseUrl";
import { config } from "../../utils/axiosconfig";

const getDeliveryAgents = async (params) => {
  const response = await axios.get(`${base_url}delivery-agent/`, {
    ...config,
    params,
  });
  return response.data;
};

const createDeliveryAgent = async (agent) => {
  const response = await axios.post(`${base_url}delivery-agent/`, agent, config);
  return response.data;
};

const getDeliveryAgent = async (id) => {
  const response = await axios.get(`${base_url}delivery-agent/${id}`, config);
  return response.data;
};

const updateDeliveryAgent = async (agent) => {
  const response = await axios.put(
    `${base_url}delivery-agent/${agent.id}`,
    agent.agentData,
    config
  );
  return response.data;
};

const deleteDeliveryAgent = async (id) => {
  const response = await axios.delete(`${base_url}delivery-agent/${id}`, config);
  return response.data;
};

const getDeliveryAgentStats = async () => {
  const response = await axios.get(`${base_url}delivery-agent/stats`, config);
  return response.data;
};

const assignOrder = async (data) => {
  const response = await axios.post(`${base_url}delivery-agent/assign`, data, config);
  return response.data;
};

const deliveryAgentService = {
  getDeliveryAgents,
  createDeliveryAgent,
  getDeliveryAgent,
  updateDeliveryAgent,
  deleteDeliveryAgent,
  getDeliveryAgentStats,
  assignOrder,
};

export default deliveryAgentService;
