import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import vendorService from "./vendorService";

export const getAllVendors = createAsyncThunk(
  "vendor/get-vendors",
  async (params, thunkAPI) => {
    try {
      return await vendorService.getVendors(params);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const createVendor = createAsyncThunk(
  "vendor/create-vendor",
  async (vendorData, thunkAPI) => {
    try {
      return await vendorService.createVendor(vendorData);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getAVendor = createAsyncThunk(
  "vendor/get-vendor",
  async (id, thunkAPI) => {
    try {
      return await vendorService.getVendor(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const updateAVendor = createAsyncThunk(
  "vendor/update-vendor",
  async (vendor, thunkAPI) => {
    try {
      return await vendorService.updateVendor(vendor);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const deleteAVendor = createAsyncThunk(
  "vendor/delete-vendor",
  async (id, thunkAPI) => {
    try {
      return await vendorService.deleteVendor(id);
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

export const getVendorStats = createAsyncThunk(
  "vendor/get-stats",
  async (_, thunkAPI) => {
    try {
      return await vendorService.getVendorStats();
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  }
);

const initialState = {
  vendors: [],
  vendor: null,
  stats: null,
  isError: false,
  isLoading: false,
  isSuccess: false,
  message: "",
};

export const vendorSlice = createSlice({
  name: "vendors",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getAllVendors.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAllVendors.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.vendors = action.payload;
      })
      .addCase(getAllVendors.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(createVendor.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createVendor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.createdVendor = action.payload;
      })
      .addCase(createVendor.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getAVendor.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getAVendor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.vendor = action.payload;
      })
      .addCase(getAVendor.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(updateAVendor.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateAVendor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.updatedVendor = action.payload;
      })
      .addCase(updateAVendor.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(deleteAVendor.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteAVendor.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.deletedVendor = action.payload;
      })
      .addCase(deleteAVendor.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      })
      .addCase(getVendorStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getVendorStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isError = false;
        state.isSuccess = true;
        state.stats = action.payload;
      })
      .addCase(getVendorStats.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.isSuccess = false;
        state.message = action.error;
      });
  },
});

export default vendorSlice.reducer;
