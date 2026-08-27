import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

const baseUrl = import.meta.env.VITE_API_BASE || "http://localhost:3000/api";

export const api = createApi({
  reducerPath: "api",
  tagTypes: ["Products", "Features", "Dashboard", "Docs", "Notifications", "Users"],
  baseQuery: fetchBaseQuery({
    baseUrl,
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }
      return headers;
    }
  }),
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (body) => ({ url: "/auth/login", method: "POST", body })
    }),
    getProducts: builder.query({
      query: () => "/products",
      providesTags: ["Products"]
    }),
    createProduct: builder.mutation({
      query: (body) => ({ url: "/products", method: "POST", body }),
      invalidatesTags: ["Products"]
    }),
    updateProduct: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/products/${id}`, method: "PUT", body }),
      invalidatesTags: ["Products"]
    }),
    getDashboard: builder.query({
      query: (productId) => `/products/${productId}/dashboard`,
      providesTags: ["Dashboard"]
    }),
    getFeatures: builder.query({
      query: (productId) => `/products/${productId}/features`,
      providesTags: ["Features"]
    }),
    getFeatureTree: builder.query({
      query: (productId) => `/products/${productId}/features/tree`,
      providesTags: ["Features"]
    }),
    createFeature: builder.mutation({
      query: ({ productId, ...body }) => ({
        url: `/products/${productId}/features`,
        method: "POST",
        body
      }),
      invalidatesTags: ["Features", "Dashboard", "Notifications"]
    }),
    updateFeature: builder.mutation({
      query: ({ productId, id, ...body }) => ({
        url: `/products/${productId}/features/${id}`,
        method: "PUT",
        body
      }),
      invalidatesTags: ["Features", "Dashboard", "Notifications"]
    }),
    archiveFeature: builder.mutation({
      query: ({ productId, id }) => ({
        url: `/products/${productId}/features/${id}`,
        method: "DELETE"
      }),
      invalidatesTags: ["Features", "Dashboard", "Notifications"]
    }),
    getDocs: builder.query({
      query: (productId) => `/products/${productId}/docs`,
      providesTags: ["Docs"]
    }),
    getPendingDocs: builder.query({
      query: (productId) => `/products/${productId}/docs/pending`,
      providesTags: ["Docs"]
    }),
    generateDoc: builder.mutation({
      query: ({ productId, ...body }) => ({
        url: `/products/${productId}/docs/generate`,
        method: "POST",
        body
      }),
      invalidatesTags: ["Docs", "Notifications"]
    }),
    approveDoc: builder.mutation({
      query: ({ productId, id }) => ({
        url: `/products/${productId}/docs/${id}/approve`,
        method: "PUT"
      }),
      invalidatesTags: ["Docs", "Notifications"]
    }),
    rejectDoc: builder.mutation({
      query: ({ productId, id, reason }) => ({
        url: `/products/${productId}/docs/${id}/reject`,
        method: "PUT",
        body: { reason }
      }),
      invalidatesTags: ["Docs", "Notifications"]
    }),
    getNotifications: builder.query({
      query: () => "/notifications",
      providesTags: ["Notifications"]
    }),
    markNotificationRead: builder.mutation({
      query: (id) => ({ url: `/notifications/${id}/read`, method: "PUT" }),
      invalidatesTags: ["Notifications"]
    }),
    markAllNotificationsRead: builder.mutation({
      query: () => ({ url: "/notifications/read-all", method: "PUT" }),
      invalidatesTags: ["Notifications"]
    }),
    getUsers: builder.query({
      query: () => "/auth/users",
      providesTags: ["Users"]
    }),
    createUser: builder.mutation({
      query: (body) => ({ url: "/auth/users", method: "POST", body }),
      invalidatesTags: ["Users"]
    }),
    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({ url: `/auth/users/${id}/role`, method: "PUT", body: { role } }),
      invalidatesTags: ["Users"]
    })
  })
});

export const {
  useLoginMutation,
  useGetProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useGetDashboardQuery,
  useGetFeaturesQuery,
  useGetFeatureTreeQuery,
  useCreateFeatureMutation,
  useUpdateFeatureMutation,
  useArchiveFeatureMutation,
  useGetDocsQuery,
  useGetPendingDocsQuery,
  useGenerateDocMutation,
  useApproveDocMutation,
  useRejectDocMutation,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserRoleMutation
} = api;
