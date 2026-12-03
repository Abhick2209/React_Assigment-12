import { describe, it, expect } from 'vitest';
import { createAppStore } from './store';
import {
  addToCart,
  updateQuantity,
  applyPromoCode,
  selectCartTotals
} from './cartSlice';
import { loginUser, logoutUser } from './authSlice';
import { placeOrder } from './ordersSlice';

describe('Redux Toolkit E-Commerce Store', () => {
  it('calculates subtotal, promo discount, 8% tax, and final total via memoized selectors', () => {
    const testStore = createAppStore();

    testStore.dispatch(addToCart({ id: 1, title: 'Laptop Bag', price: 100 }));
    testStore.dispatch(updateQuantity({ id: 1, quantity: 2 })); // Subtotal = $200
    testStore.dispatch(applyPromoCode('SAVE10')); // 10% off = $20 -> Taxable = $180 -> Tax = $14.40 -> Final = $194.40

    const totals = selectCartTotals(testStore.getState());
    expect(totals.subtotal).toBe(200);
    expect(totals.discount).toBe(20);
    expect(totals.tax).toBeCloseTo(14.4);
    expect(totals.finalTotal).toBeCloseTo(194.4);
  });

  it('handles async loginUser and logoutUser session transitions', async () => {
    const testStore = createAppStore();

    await testStore.dispatch(
      loginUser({ name: 'Test User', email: 'test@example.com', password: 'secret' })
    );
    expect(testStore.getState().auth.isAuthenticated).toBe(true);
    expect(testStore.getState().auth.user.email).toBe('test@example.com');

    testStore.dispatch(logoutUser());
    expect(testStore.getState().auth.isAuthenticated).toBe(false);
  });

  it('places an order asynchronously and clears the cart on fulfillment', async () => {
    const testStore = createAppStore();
    testStore.dispatch(addToCart({ id: 2, title: 'Watch', price: 50 }));

    const totals = selectCartTotals(testStore.getState());
    await testStore.dispatch(
      placeOrder({
        customer: { name: 'Test User', email: 'test@example.com' },
        shippingAddress: { address: '123 Main St', city: 'Kolkata', zip: '700001' },
        items: testStore.getState().cart.items,
        totals
      })
    );

    expect(testStore.getState().orders.history.length).toBe(1);
    expect(testStore.getState().cart.items.length).toBe(0);
  });
});