import { create } from "zustand";
import {
  authWithGoogle,
  approvePoint,
  createCollectionPoint,
  fetchAuditLogs,
  fetchCategories,
  fetchMe,
  fetchMyPoints,
  fetchPendingPoints,
  fetchPointsByCategory,
  login,
  register,
  rejectPoint,
} from "../lib/api";

export const useAppStore = create((set, get) => ({
  categories: [],
  categoriesLoading: false,
  categoriesError: null,
  pointsByCategory: {},
  pointsLoadingByCategory: {},
  pointsErrorByCategory: {},
  selectedCategorySlug: null,
  selectedPointId: null,
  selectedPointByCategory: {},
  authToken: localStorage.getItem("ecotrash_token"),
  currentUser: null,
  authLoading: false,
  authError: null,
  myPoints: [],
  myPointsLoading: false,
  pendingPoints: [],
  pendingPointsLoading: false,
  adminAuditLogs: [],
  adminAuditLoading: false,

  initializeAuth: async () => {
    const token = get().authToken;
    if (!token) return;
    set({ authLoading: true, authError: null });
    try {
      const payload = await fetchMe(token);
      set({ currentUser: payload.data.user, authLoading: false });
    } catch (error) {
      localStorage.removeItem("ecotrash_token");
      set({ authToken: null, currentUser: null, authLoading: false, authError: error.message });
    }
  },

  registerUser: async (form) => {
    set({ authLoading: true, authError: null });
    try {
      const payload = await register(form);
      const { user, accessToken } = payload.data;
      localStorage.setItem("ecotrash_token", accessToken);
      set({
        authToken: accessToken,
        currentUser: user,
        authLoading: false,
      });
      return { ok: true };
    } catch (error) {
      set({ authLoading: false, authError: error.message });
      return { ok: false, message: error.message };
    }
  },

  loginUser: async (form) => {
    set({ authLoading: true, authError: null });
    try {
      const payload = await login(form);
      const { user, accessToken } = payload.data;
      localStorage.setItem("ecotrash_token", accessToken);
      set({
        authToken: accessToken,
        currentUser: user,
        authLoading: false,
      });
      return { ok: true };
    } catch (error) {
      set({ authLoading: false, authError: error.message });
      return { ok: false, message: error.message };
    }
  },

  logout: () => {
    localStorage.removeItem("ecotrash_token");
    set({
      authToken: null,
      currentUser: null,
      authError: null,
      myPoints: [],
      pendingPoints: [],
      adminAuditLogs: [],
    });
  },

  clearAuthError: () => set({ authError: null }),
  setAuthError: (message) => set({ authError: message || null }),

  authWithGoogleCredential: async (credentialOrPayload) => {
    set({ authLoading: true, authError: null });
    try {
      const requestPayload =
        typeof credentialOrPayload === "string"
          ? { credential: credentialOrPayload }
          : credentialOrPayload;
      if (!requestPayload?.credential) {
        throw new Error("Credencial Google ausente.");
      }

      const payload = await authWithGoogle(requestPayload);
      const { user, accessToken } = payload.data;
      localStorage.setItem("ecotrash_token", accessToken);
      set({
        authToken: accessToken,
        currentUser: user,
        authLoading: false,
      });
      return { ok: true };
    } catch (error) {
      set({ authLoading: false, authError: error.message });
      return { ok: false, message: error.message };
    }
  },

  loadCategories: async () => {
    if (get().categoriesLoading) return;
    set({ categoriesLoading: true, categoriesError: null });

    try {
      const payload = await fetchCategories();
      set({
        categories: payload.data || [],
        categoriesLoading: false,
      });
    } catch (error) {
      set({
        categoriesLoading: false,
        categoriesError: error.message,
      });
    }
  },

  selectCategory: (slug) => {
    set({ selectedCategorySlug: slug });
  },

  loadPointsForCategory: async (slug) => {
    const state = get();
    if (state.pointsLoadingByCategory[slug]) return;

    set({
      pointsLoadingByCategory: { ...state.pointsLoadingByCategory, [slug]: true },
      pointsErrorByCategory: { ...state.pointsErrorByCategory, [slug]: null },
    });

    try {
      const payload = await fetchPointsByCategory(slug);
      const next = get();
      set({
        pointsByCategory: { ...next.pointsByCategory, [slug]: payload.data || [] },
        pointsLoadingByCategory: {
          ...next.pointsLoadingByCategory,
          [slug]: false,
        },
      });
    } catch (error) {
      const next = get();
      set({
        pointsLoadingByCategory: {
          ...next.pointsLoadingByCategory,
          [slug]: false,
        },
        pointsErrorByCategory: {
          ...next.pointsErrorByCategory,
          [slug]: error.message,
        },
      });
    }
  },

  retryPointsForCategory: async (slug) => {
    await get().loadPointsForCategory(slug);
  },

  selectPoint: (slug, pointId) => {
    const point = (get().pointsByCategory[slug] || []).find((item) => item.id === pointId);
    set({
      selectedCategorySlug: slug,
      selectedPointId: pointId,
      selectedPointByCategory: {
        ...get().selectedPointByCategory,
        [slug]: point || null,
      },
    });
  },

  submitPointForApproval: async (payload) => {
    const response = await createCollectionPoint(payload);
    return response.data;
  },

  loadMyPoints: async () => {
    set({ myPointsLoading: true });
    try {
      const payload = await fetchMyPoints();
      set({ myPoints: payload.data || [], myPointsLoading: false });
    } catch (error) {
      set({ myPointsLoading: false });
      throw error;
    }
  },

  loadPendingPoints: async () => {
    set({ pendingPointsLoading: true });
    try {
      const payload = await fetchPendingPoints();
      set({ pendingPoints: payload.data || [], pendingPointsLoading: false });
    } catch (error) {
      set({ pendingPointsLoading: false });
      throw error;
    }
  },

  approvePendingPoint: async (pointId) => {
    await approvePoint(pointId);
    await get().loadPendingPoints();
  },

  rejectPendingPoint: async (pointId) => {
    await rejectPoint(pointId);
    await get().loadPendingPoints();
  },

  loadAdminAuditLogs: async (limit = 100) => {
    set({ adminAuditLoading: true });
    try {
      const payload = await fetchAuditLogs(limit);
      set({ adminAuditLogs: payload.data || [], adminAuditLoading: false });
    } catch (error) {
      set({ adminAuditLoading: false });
      throw error;
    }
  },
}));
