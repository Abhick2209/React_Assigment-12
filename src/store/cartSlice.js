import { createSlice, createSelector } from '@reduxjs/toolkit';

const PROMO_CODES = {
  SAVE10: 0.10, // 10% off
  WELCOME20: 0.20 // 20% off
};

const initialState = {
  items: [], // [{ id, title, price, image, category, quantity }]
  promoCode: ''
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) {
        existing.quantity += 1;
      } else {
        state.items.push({ ...action.payload, quantity: 1 });
      }
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        const item = state.items.find((i) => i.id === id);
        if (item) item.quantity = quantity;
      }
    },
    removeFromCart: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    applyPromoCode: (state, action) => {
      state.promoCode = action.payload.trim().toUpperCase();
    },
    clearCart: (state) => {
      state.items = [];
      state.promoCode = '';
    }
  }
});

export const {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  clearCart
} = cartSlice.actions;

// Base Selectors
export const selectCartItems = (state) => state.cart.items;
export const selectPromoCode = (state) => state.cart.promoCode;

// Memoized Selector: Total Item Count
export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0)
);

// Memoized Selector: Subtotal, Discount, Tax (8%), and Final Price
export const selectCartTotals = createSelector(
  [selectCartItems, selectPromoCode],
  (items, promoCode) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const discountRate = PROMO_CODES[promoCode] || 0;
    const discount = subtotal * discountRate;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = taxableAmount * 0.08; // 8% sales tax
    const finalTotal = taxableAmount + tax;

    return {
      subtotal,
      discountRate,
      discount,
      tax,
      finalTotal,
      isValidPromo: Boolean(PROMO_CODES[promoCode])
    };
  }
);

export default cartSlice.reducer;