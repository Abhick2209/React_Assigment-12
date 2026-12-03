import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// Simulated async authentication thunk
export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password, name }, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    if (!email || !email.includes('@') || !password || password.length < 4) {
      return rejectWithValue('Invalid credentials. Enter a valid email and 4+ char password.');
    }

    return {
      id: 'usr_' + Date.now(),
      name: name?.trim() || email.split('@')[0],
      email: email.trim(),
      token: 'mock_jwt_' + Math.random().toString(36).substring(2)
    };
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.status = 'idle';
      state.error = null;
    },
    clearAuthError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed.';
      });
  }
});

export const { logoutUser, clearAuthError } = authSlice.actions;
export default authSlice.reducer;