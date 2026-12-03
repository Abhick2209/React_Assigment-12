export const PERSISTENCE_KEY = 'redux_shop_state_v1';

// Custom Middleware: Action Logger + Analytics Tracker + State Persistence
export const loggerAndPersistenceMiddleware = (store) => (next) => (action) => {
  const prevState = store.getState();
  const timestamp = new Date().toLocaleTimeString();

  // 1. Action Logging & Analytics Inspection
  console.groupCollapsed(`[Redux Action @ ${timestamp}] ${action.type}`);
  console.log('Payload:', action.payload);
  console.log('Prev Cart Count:', prevState.cart.items.length);

  // Execute reducer
  const result = next(action);
  const nextState = store.getState();

  console.log('Next Cart Count:', nextState.cart.items.length);
  console.groupEnd();

  // 2. Persist cart, preferences, session, and order history to localStorage
  try {
    const stateToPersist = {
      cart: nextState.cart,
      auth: {
        user: nextState.auth.user,
        isAuthenticated: nextState.auth.isAuthenticated,
        status: 'idle',
        error: null
      },
      orders: {
        history: nextState.orders.history,
        latestOrder: nextState.orders.latestOrder,
        status: 'idle',
        error: null
      },
      preferences: {
        selectedCategory: nextState.products.selectedCategory,
        sortBy: nextState.products.sortBy
      }
    };
    localStorage.setItem(PERSISTENCE_KEY, JSON.stringify(stateToPersist));
  } catch (err) {
    console.error('State persistence failed:', err);
  }

  return result;
};

// Rehydrate state from localStorage on startup
export const loadPersistedState = () => {
  try {
    const raw = localStorage.getItem(PERSISTENCE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);

    return {
      cart: parsed.cart,
      auth: parsed.auth,
      orders: parsed.orders
    };
  } catch {
    return undefined;
  }
};