import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sidebarOpen: false,
  mobileMenuOpen: false,
  modals: {
    login: false,
    register: false,
    donation: false,
    memberForm: false,
    contentForm: false,
    confirmDelete: false,
  },
  notifications: [],
  loading: {
    global: false,
    page: false,
  },
  theme: 'light',
  locale: 'ar',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    closeSidebar: (state) => { state.sidebarOpen = false; },
    openSidebar: (state) => { state.sidebarOpen = true; },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeMobileMenu: (state) => { state.mobileMenuOpen = false; },
    openModal: (state, action) => { state.modals[action.payload] = true; },
    closeModal: (state, action) => { state.modals[action.payload] = false; },
    closeAllModals: (state) => {
      Object.keys(state.modals).forEach(key => { state.modals[key] = false; });
    },
    addNotification: (state, action) => {
      const id = Date.now() + Math.random();
      state.notifications.push({ id, ...action.payload, timestamp: Date.now() });
    },
    showNotification: (state, action) => {
      const id = Date.now() + Math.random();
      state.notifications.push({ id, ...action.payload, timestamp: Date.now() });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload);
    },
    clearNotifications: (state) => { state.notifications = []; },
    setGlobalLoading: (state, action) => { state.loading.global = action.payload; },
    setPageLoading: (state, action) => { state.loading.page = action.payload; },
    setTheme: (state, action) => { state.theme = action.payload; },
    setLocale: (state, action) => { state.locale = action.payload; },
  },
});

export const {
  toggleSidebar,
  closeSidebar,
  openSidebar,
  toggleMobileMenu,
  closeMobileMenu,
  openModal,
  closeModal,
  closeAllModals,
  addNotification,
  showNotification,
  removeNotification,
  clearNotifications,
  setGlobalLoading,
  setPageLoading,
  setTheme,
  setLocale,
} = uiSlice.actions;

export default uiSlice.reducer;