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

export const fetchContent = createAsyncThunk('content/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const response = await axiosInstance.get(`/content?${query}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchContentBySlug = createAsyncThunk('content/fetchBySlug', async (slug, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/content/slug/${slug}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchFeaturedContent = createAsyncThunk('content/fetchFeatured', async (limit = 5, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/content/featured?limit=${limit}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const fetchContentById = createAsyncThunk('content/fetchById', async (id, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/content/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const createContent = createAsyncThunk('content/create', async (data, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/content', data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const updateContent = createAsyncThunk('content/update', async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.put(`/content/${id}`, data);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

export const uploadImage = createAsyncThunk('content/uploadImage', async (formData, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response?.data || { message: 'Upload failed' });
  }
});

export const deleteContent = createAsyncThunk('content/delete', async (id, { rejectWithValue }) => {
  try {
    await axiosInstance.delete(`/content/${id}`);
    return id;
  } catch (error) {
    return rejectWithValue(error.response.data);
  }
});

const initialState = {
  items: [],
  featured: [],
  current: null,
  pagination: { page: 1, limit: 10, total: 0, pages: 0 },
  loading: false,
  error: null,
};

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    clearCurrent: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchContent.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchContent.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data;
        state.pagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
          pages: action.payload.pages,
        };
      })
      .addCase(fetchContent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'فشل تحميل المحتوى';
      })
      .addCase(fetchContentBySlug.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchContentBySlug.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload.data;
      })
      .addCase(fetchContentBySlug.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message || 'المحتوى غير موجود';
      })
      .addCase(fetchFeaturedContent.fulfilled, (state, action) => {
        state.featured = action.payload.data;
      })
      .addCase(fetchContentById.fulfilled, (state, action) => {
        state.current = action.payload.data;
      })
      .addCase(createContent.fulfilled, (state, action) => {
        state.items.unshift(action.payload.data);
      })
      .addCase(updateContent.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item._id === action.payload.data._id);
        if (index !== -1) state.items[index] = action.payload.data;
        if (state.current?._id === action.payload.data._id) state.current = action.payload.data;
      })
      .addCase(deleteContent.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item._id !== action.payload);
        if (state.current?._id === action.payload) state.current = null;
      });
  },
});

export const { clearCurrent, clearError } = contentSlice.actions;
export default contentSlice.reducer;