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

export const fetchSettings = createAsyncThunk('settings/fetchAll', async (group = null, { rejectWithValue }) => {
  try {
    const query = group ? `?group=${group}` : '';
    const response = await axiosInstance.get(`/settings${query}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchPublicSettings = createAsyncThunk('settings/fetchPublic', async (group = null, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/settings', { params: { public: 'true', ...(group ? { group } : {}) } });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchSettingByKey = createAsyncThunk('settings/fetchByKey', async (key, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/settings/${key}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const createSetting = createAsyncThunk('settings/create', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/settings', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const updateSetting = createAsyncThunk('settings/update', async ({ key, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/settings/${key}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const deleteSetting = createAsyncThunk('settings/delete', async (key, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/settings/${key}`);
    return key;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

const initialState = {
  items: [],
  publicSettings: {},
  current: null,
  loading: false,
  error: null,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    clearCurrent: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'فشل تحميل الإعدادات';
      })
      .addCase(fetchPublicSettings.fulfilled, (state, action) => {
        const settingsObj = {};
        action.payload.data.forEach(item => {
          settingsObj[item.key] = item.value;
        });
        state.publicSettings = settingsObj;
      })
      .addCase(fetchSettingByKey.fulfilled, (state, action) => {
        state.current = action.payload.data;
      })
      .addCase(createSetting.fulfilled, (state, action) => {
        state.items.push(action.payload.data);
      })
      .addCase(updateSetting.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.key === action.payload.data.key);
        if (index !== -1) state.items[index] = action.payload.data;
        if (state.current?.key === action.payload.data.key) state.current = action.payload.data;
      })
      .addCase(deleteSetting.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.key !== action.payload);
        if (state.current?.key === action.payload) state.current = null;
      });
  },
});

export const { clearCurrent, clearError } = settingsSlice.actions;
export const selectPublicSettings = (state) => state.settings.publicSettings;
export const fetchContent = fetchSettings;
export default settingsSlice.reducer;