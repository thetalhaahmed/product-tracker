import { configureStore, createSlice } from "@reduxjs/toolkit";
import { setupListeners } from "@reduxjs/toolkit/query";
import { api } from "./services/api";

const initialAuth = (() => {
  const token = localStorage.getItem("pft_token");
  const userRaw = localStorage.getItem("pft_user");
  return {
    token: token || null,
    user: userRaw ? JSON.parse(userRaw) : null
  };
})();

const authSlice = createSlice({
  name: "auth",
  initialState: initialAuth,
  reducers: {
    setCredentials(state, action) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      localStorage.setItem("pft_token", action.payload.token);
      localStorage.setItem("pft_user", JSON.stringify(action.payload.user));
    },
    logout(state) {
      state.token = null;
      state.user = null;
      localStorage.removeItem("pft_token");
      localStorage.removeItem("pft_user");
    }
  }
});

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    selectedProductId: localStorage.getItem("pft_product_id") || ""
  },
  reducers: {
    setSelectedProductId(state, action) {
      state.selectedProductId = action.payload;
      localStorage.setItem("pft_product_id", action.payload || "");
    }
  }
});

export const { setCredentials, logout } = authSlice.actions;
export const { setSelectedProductId } = uiSlice.actions;

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
    [api.reducerPath]: api.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware)
});

setupListeners(store.dispatch);
