import {
  createSlice,
  createAsyncThunk,
  createEntityAdapter,
  createSelector
} from '@reduxjs/toolkit';

// Normalize product entities with createEntityAdapter
const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id
});

// Async thunk to fetch products from Fake Store API
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('https://fakestoreapi.com/products');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch products`);
      }
      return await response.json();
    } catch (error) {
      return rejectWithValue(error.message || 'Network error while fetching catalog.');
    }
  }
);

const initialState = productsAdapter.getInitialState({
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  selectedCategory: 'all',
  searchQuery: '',
  sortBy: 'default' // 'default' | 'price-asc' | 'price-desc' | 'rating-desc'
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload;
    },
    resetFilters: (state) => {
      state.selectedCategory = 'all';
      state.searchQuery = '';
      state.sortBy = 'default';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Unable to load products.';
      });
  }
});

export const {
  setSelectedCategory,
  setSearchQuery,
  setSortBy,
  resetFilters
} = productsSlice.actions;

// Entity Adapter Base Selectors
export const {
  selectAll: selectAllProducts,
  selectById: selectProductById
} = productsAdapter.getSelectors((state) => state.products);

// Memoized Selector: Unique Categories
export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((p) => p.category));
  return ['all', ...Array.from(unique)];
});

// Memoized Selector: Filtered & Sorted Products
export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    (state) => state.products.selectedCategory,
    (state) => state.products.searchQuery,
    (state) => state.products.sortBy
  ],
  (products, category, searchQuery, sortBy) => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category;
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
    }

    return sorted;
  }
);

export default productsSlice.reducer;