import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { clearCart } from './cartSlice';

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ customer, shippingAddress, items, totals }, { dispatch, rejectWithValue }) => {
    try {
      // Simulate payment & order processing delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      if (!items || items.length === 0) {
        throw new Error('Cannot place an order with an empty cart.');
      }

      const newOrder = {
        orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleString(),
        customer,
        shippingAddress,
        items,
        totals,
        status: 'Confirmed'
      };

      // Clear the cart after successful order placement
      dispatch(clearCart());
      return newOrder;
    } catch (error) {
      return rejectWithValue(error.message || 'Order processing failed.');
    }
  }
);

const initialState = {
  history: [],
  latestOrder: null,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetOrderStatus: (state) => {
      state.status = 'idle';
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.latestOrder = action.payload;
        state.history.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Checkout failed.';
      });
  }
});

export const { resetOrderStatus } = ordersSlice.actions;
export default ordersSlice.reducer;