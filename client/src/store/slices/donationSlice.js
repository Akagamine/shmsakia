import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = '/api/backend';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const fetchDonations = createAsyncThunk('donation/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const response = await axiosInstance.get(`/donations?${query}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchDonationStats = createAsyncThunk('donation/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/donations/stats');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchDonationById = createAsyncThunk('donation/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/donations/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const createDonation = createAsyncThunk('donation/create', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/donations', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const updateDonation = createAsyncThunk('donation/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/donations/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const deleteDonation = createAsyncThunk('donation/delete', async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/donations/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const verifyDonation = createAsyncThunk('donation/verify', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`/donations/${id}/verify`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const webhookDonation = createAsyncThunk('donation/webhook', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/donations/webhook', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

const initialState = {
  items: [],
  stats: null,
  current: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
  loading: false,
  error: null,
};

const donationSlice = createSlice({
  name: 'donation',
  initialState,
  reducers: {
    clearCurrent: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDonations.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchDonations.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          pages: action.payload.pages,
        };
      })
      .addCase(fetchDonations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'فشل تحميل التبرعات';
      })
      .addCase(fetchDonationStats.fulfilled, (state, action) => {
        state.stats = action.payload.data;
      })
      .addCase(fetchDonationById.fulfilled, (state, action) => {
        state.current = action.payload.data;
      })
      .addCase(createDonation.fulfilled, (state, action) => {
        state.items.unshift(action.payload.data);
      })
      .addCase(updateDonation.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload.data._id);
        if (index !== -1) state.items[index] = action.payload.data;
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
      })
      .addCase(deleteDonation.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
        if (state.current?._id === action.payload) state.current = null;
      })
      .addCase(verifyDonation.fulfilled, (state, action) => {
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
        const index = state.items.findIndex(item => item._id === action.payload.data._id);
        if (index !== -1) state.items[index] = action.payload.data;
      });
  },
});

export const { clearCurrent, clearError } = donationSlice.actions;
export default donationSlice.reducer;