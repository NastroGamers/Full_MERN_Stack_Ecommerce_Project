import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import analyticsService from "./analyticsService";

export const getDashboardStats = createAsyncThunk(
  "analytics/dashboard-stats",
  async (_, thunkAPI) => {
    try {
      return await analyticsService.getDashboardStats();
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getSalesAnalytics = createAsyncThunk(
  "analytics/sales",
  async (params, thunkAPI) => {
    try {
      return await analyticsService.getSalesAnalytics(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getUserGrowthAnalytics = createAsyncThunk(
  "analytics/user-growth",
  async (params, thunkAPI) => {
    try {
      return await analyticsService.getUserGrowthAnalytics(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getDeliveryAnalytics = createAsyncThunk(
  "analytics/delivery",
  async (params, thunkAPI) => {
    try {
      return await analyticsService.getDeliveryAnalytics(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getProductAnalytics = createAsyncThunk(
  "analytics/products",
  async (params, thunkAPI) => {
    try {
      return await analyticsService.getProductAnalytics(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getRevenueAnalytics = createAsyncThunk(
  "analytics/revenue",
  async (params, thunkAPI) => {
    try {
      return await analyticsService.getRevenueAnalytics(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

const initialState = {
  dashboardStats: null,
  salesAnalytics: null,
  userGrowthAnalytics: null,
  deliveryAnalytics: null,
  productAnalytics: null,
  revenueAnalytics: null,
  isError: false,
  isLoading: false,
  isSuccess: false,
  message: "",
};

export const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDashboardStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getDashboardStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.dashboardStats = action.payload;
      })
      .addCase(getDashboardStats.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getSalesAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getSalesAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.salesAnalytics = action.payload;
      })
      .addCase(getSalesAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getUserGrowthAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getUserGrowthAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.userGrowthAnalytics = action.payload;
      })
      .addCase(getUserGrowthAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getDeliveryAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getDeliveryAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.deliveryAnalytics = action.payload;
      })
      .addCase(getDeliveryAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getProductAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getProductAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.productAnalytics = action.payload;
      })
      .addCase(getProductAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getRevenueAnalytics.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRevenueAnalytics.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.revenueAnalytics = action.payload;
      })
      .addCase(getRevenueAnalytics.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      });
  },
});

export default analyticsSlice.reducer;
