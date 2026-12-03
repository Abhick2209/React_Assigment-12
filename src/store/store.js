import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './productsSlice';
import cartReducer from './cartSlice';
import authReducer from './authSlice';
import ordersReducer from './ordersSlice';
import {
  loggerAndPersistenceMiddleware,
  loadPersistedState
} from './middleware';

export const createAppStore = (preloadedState) =>
  configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer
    },
    preloadedState: preloadedState || loadPersistedState(),
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(loggerAndPersistenceMiddleware)
  });

export const store = createAppStore();