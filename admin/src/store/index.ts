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
import { servicesApi } from './servicesApi'
import { developersApi } from './developerApi'
import { projectsApi } from './projectsApi'
import { locationApi } from './locationApi'
import { whyAtpApi } from './why-atpApi'
import { blogApi } from './blogApi'
import { legalPageApi } from './legalPageApi'
import { careersApi } from './careersApi'
import { enquiriesApi } from './enquiryApi'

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
    [servicesApi.reducerPath]: servicesApi.reducer,
    [developersApi.reducerPath]: developersApi.reducer,
    [projectsApi.reducerPath]: projectsApi.reducer,
    [locationApi.reducerPath]: locationApi.reducer,
    [whyAtpApi.reducerPath]: whyAtpApi.reducer,
    [blogApi.reducerPath]: blogApi.reducer,
    [legalPageApi.reducerPath]: legalPageApi.reducer,
    [careersApi.reducerPath]: careersApi.reducer,
    [enquiriesApi.reducerPath]: enquiriesApi.reducer,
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
      servicesApi.middleware,
      developersApi.middleware,
      projectsApi.middleware,
      locationApi.middleware,
      whyAtpApi.middleware,
      blogApi.middleware,
      legalPageApi.middleware,
      careersApi.middleware,
      enquiriesApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
