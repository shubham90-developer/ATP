import { configureStore } from "@reduxjs/toolkit";
import { aboutUsApi } from "./aboutUsApi";
import { servicesApi } from "./servicesApi";
import { developersApi } from "./developersAPi";
import { projectsApi } from "./projectsApi";
import { locationApi } from "./locationApi";
import { whyAtpApi } from "./why-atpApi";
import { bannerApi } from "./bannerApi";
import { blogApi } from "./blogApi";
import { legalPageApi } from "./legalPageApi";
import { careersApi } from "./careersApi";
import { enquiriesApi } from "./enquiriesApi";
import { siteSettingsApi } from "./siteSettingApi";

export const makeStore = () =>
  configureStore({
    reducer: {
      [aboutUsApi.reducerPath]: aboutUsApi.reducer,
      [servicesApi.reducerPath]: servicesApi.reducer,
      [developersApi.reducerPath]: developersApi.reducer,
      [projectsApi.reducerPath]: projectsApi.reducer,
      [locationApi.reducerPath]: locationApi.reducer,
      [whyAtpApi.reducerPath]: whyAtpApi.reducer,
      [bannerApi.reducerPath]: bannerApi.reducer,
      [blogApi.reducerPath]: blogApi.reducer,
      [legalPageApi.reducerPath]: legalPageApi.reducer,
      [careersApi.reducerPath]: careersApi.reducer,
      [enquiriesApi.reducerPath]: enquiriesApi.reducer,
      [siteSettingsApi.reducerPath]: siteSettingsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(
        aboutUsApi.middleware,
        servicesApi.middleware,
        developersApi.middleware,
        projectsApi.middleware,
        locationApi.middleware,
        whyAtpApi.middleware,
        bannerApi.middleware,
        blogApi.middleware,
        legalPageApi.middleware,
        careersApi.middleware,
        enquiriesApi.middleware,
        siteSettingsApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
