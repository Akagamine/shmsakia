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

export const fetchMembers = createAsyncThunk('member/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const response = await axiosInstance.get(`/members?${query}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchMemberStats = createAsyncThunk('member/fetchStats', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/members/stats');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchMemberById = createAsyncThunk('member/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/members/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const createMember = createAsyncThunk('member/create', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/members', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const updateMember = createAsyncThunk('member/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/members/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const deleteMember = createAsyncThunk('member/delete', async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/members/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const renewMembership = createAsyncThunk('member/renew', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`/members/${id}/renew`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const addAchievement = createAsyncThunk('member/addAchievement', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`/members/${id}/achievements`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const addPayment = createAsyncThunk('member/addPayment', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`/members/${id}/payments`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const addBadge = createAsyncThunk('member/addBadge', async ({ memberId, badge }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post(`/members/${memberId}/badges`, badge);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Failed' });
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

const memberSlice = createSlice({
  name: 'member',
  initialState,
  reducers: {
    clearCurrent: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMembers.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          pages: action.payload.pages,
        };
      })
      .addCase(fetchMembers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'فشل تحميل الأعضاء';
      })
      .addCase(fetchMemberStats.fulfilled, (state, action) => {
        state.stats = action.payload.data;
      })
      .addCase(fetchMemberById.fulfilled, (state, action) => {
        state.current = action.payload.data;
      })
      .addCase(createMember.fulfilled, (state, action) => {
        state.items.unshift(action.payload.data);
      })
      .addCase(updateMember.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload.data._id);
        if (index !== -1) state.items[index] = action.payload.data;
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
      })
      .addCase(deleteMember.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
        if (state.current?._id === action.payload) state.current = null;
      })
      .addCase(renewMembership.fulfilled, (state, action) => {
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
        const index = state.items.findIndex(item => item._id === action.payload.data._id);
        if (index !== -1) state.items[index] = action.payload.data;
      })
      .addCase(addAchievement.fulfilled, (state, action) => {
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
      })
      .addCase(addPayment.fulfilled, (state, action) => {
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
      });
  },
});

export const { clearCurrent, clearError } = memberSlice.actions;
export default memberSlice.reducer;