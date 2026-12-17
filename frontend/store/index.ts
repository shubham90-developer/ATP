import { configureStore } from "@reduxjs/toolkit";
import { aboutUsApi } from "./aboutUsApi";

export const makeStore = () =>
  configureStore({
    reducer: {
      [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(aboutUsApi.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
