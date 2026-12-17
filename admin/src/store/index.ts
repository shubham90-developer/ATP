import { configureStore } from '@reduxjs/toolkit'

import authSlice from './authSlice'
import { apiSlice } from './apiSlice'
import { settingApi } from './settingApi'
import { bannerApi } from './bannerApi'
import { aboutUsApi } from './aboutUsApi'
import { privacyApi } from './privacyPolicyApi'
import ProductEnquiryApi from './productEnquiriesApi'
import { partnerApi } from './partnerApi'
import { faqSectionApi } from './faqSectionApi'
import { siteSettingsApi } from './siteSettingsApi'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [settingApi.reducerPath]: settingApi.reducer,
    [bannerApi.reducerPath]: bannerApi.reducer,
    [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    [privacyApi.reducerPath]: privacyApi.reducer,
    [ProductEnquiryApi.reducerPath]: ProductEnquiryApi.reducer,
    [partnerApi.reducerPath]: partnerApi.reducer,
    [faqSectionApi.reducerPath]: faqSectionApi.reducer,
    [siteSettingsApi.reducerPath]: siteSettingsApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }).concat(
      apiSlice.middleware,
      settingApi.middleware,
      bannerApi.middleware,
      aboutUsApi.middleware,
      privacyApi.middleware,
      ProductEnquiryApi.middleware,
      partnerApi.middleware,
      faqSectionApi.middleware,
      siteSettingsApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
