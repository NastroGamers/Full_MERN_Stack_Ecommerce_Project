import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import refundService from "./refundService";

export const getAllRefunds = createAsyncThunk(
  "refund/get-refunds",
  async (params, thunkAPI) => {
    try {
      return await refundService.getRefunds(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getARefund = createAsyncThunk(
  "refund/get-refund",
  async (id, thunkAPI) => {
    try {
      return await refundService.getRefund(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const updateRefundStatus = createAsyncThunk(
  "refund/update-status",
  async (data, thunkAPI) => {
    try {
      return await refundService.updateRefundStatus(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const approveRefund = createAsyncThunk(
  "refund/approve",
  async (data, thunkAPI) => {
    try {
      return await refundService.approveRefund(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const rejectRefund = createAsyncThunk(
  "refund/reject",
  async (data, thunkAPI) => {
    try {
      return await refundService.rejectRefund(data);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getRefundStats = createAsyncThunk(
  "refund/get-stats",
  async (_, thunkAPI) => {
    try {
      return await refundService.getRefundStats();
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

const initialState = {
  refunds: [],
  refund: null,
  stats: null,
  isError: false,
  isLoading: false,
  isSuccess: false,
  message: "",
};

export const refundSlice = createSlice({
  name: "refunds",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllRefunds.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllRefunds.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.refunds = action.payload;
      })
      .addCase(getAllRefunds.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getARefund.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getARefund.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.refund = action.payload;
      })
      .addCase(getARefund.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(updateRefundStatus.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateRefundStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.updatedRefund = action.payload;
      })
      .addCase(updateRefundStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getRefundStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getRefundStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.stats = action.payload;
      })
      .addCase(getRefundStats.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      });
  },
});

export default refundSlice.reducer;
