import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import deliveryAgentService from "./deliveryAgentService";

export const getAllDeliveryAgents = createAsyncThunk(
  "deliveryAgent/get-agents",
  async (params, thunkAPI) => {
    try {
      return await deliveryAgentService.getDeliveryAgents(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const createDeliveryAgent = createAsyncThunk(
  "deliveryAgent/create-agent",
  async (agentData, thunkAPI) => {
    try {
      return await deliveryAgentService.createDeliveryAgent(agentData);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getADeliveryAgent = createAsyncThunk(
  "deliveryAgent/get-agent",
  async (id, thunkAPI) => {
    try {
      return await deliveryAgentService.getDeliveryAgent(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const updateADeliveryAgent = createAsyncThunk(
  "deliveryAgent/update-agent",
  async (agent, thunkAPI) => {
    try {
      return await deliveryAgentService.updateDeliveryAgent(agent);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const deleteADeliveryAgent = createAsyncThunk(
  "deliveryAgent/delete-agent",
  async (id, thunkAPI) => {
    try {
      return await deliveryAgentService.deleteDeliveryAgent(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getDeliveryAgentStats = createAsyncThunk(
  "deliveryAgent/get-stats",
  async (_, thunkAPI) => {
    try {
      return await deliveryAgentService.getDeliveryAgentStats();
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const assignOrder = createAsyncThunk(
  "deliveryAgent/assign-order",
  async (data, thunkAPI) => {
    try {
      return await deliveryAgentService.assignOrder(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

const initialState = {
  deliveryAgents: [],
  deliveryAgent: null,
  stats: null,
  isError: false,
  isLoading: false,
  isSuccess: false,
  message: "",
};

export const deliveryAgentSlice = createSlice({
  name: "deliveryAgents",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllDeliveryAgents.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllDeliveryAgents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.deliveryAgents = action.payload;
      })
      .addCase(getAllDeliveryAgents.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(createDeliveryAgent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createDeliveryAgent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.createdAgent = action.payload;
      })
      .addCase(createDeliveryAgent.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getADeliveryAgent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getADeliveryAgent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.deliveryAgent = action.payload;
      })
      .addCase(getADeliveryAgent.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(updateADeliveryAgent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateADeliveryAgent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.updatedAgent = action.payload;
      })
      .addCase(updateADeliveryAgent.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(deleteADeliveryAgent.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteADeliveryAgent.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.deletedAgent = action.payload;
      })
      .addCase(deleteADeliveryAgent.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getDeliveryAgentStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getDeliveryAgentStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.stats = action.payload;
      })
      .addCase(getDeliveryAgentStats.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(assignOrder.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(assignOrder.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.assignedOrder = action.payload;
      })
      .addCase(assignOrder.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      });
  },
});

export default deliveryAgentSlice.reducer;
