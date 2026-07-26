import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthState, User } from '@/types/user';
import Cookies from 'js-cookie';
import { parseErrorMessage } from '@/lib/utils';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5065';

// API call helper
const apiCall = async (endpoint: string, data: any) => {
  try {
     const response = await fetch(`${API_BASE_URL}/api/auth${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
     });
     if (!response.ok) {
        let errData: any;
        try {
          errData = await response.json();
        } catch {
          errData = await response.text();
        }
        throw errData;
     }
     return await response.json(); // Expected { user, token }
  } catch (error: any) {
     throw error;
  }
};

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async (credentials: any, { rejectWithValue }) => {
    try {
      const data = await apiCall('/login', credentials);
      return data;
    } catch (error: any) {
      return rejectWithValue(parseErrorMessage(error, 'Email atau kata sandi yang Anda masukkan salah.'));
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (credentials: any, { rejectWithValue }) => {
    try {
      const data = await apiCall('/register', credentials);
      return data;
    } catch (error: any) {
      return rejectWithValue(parseErrorMessage(error, 'Pendaftaran gagal. Silakan periksa kembali data Anda.'));
    }
  }
);


const initialState: AuthState = {
  user: null,
  token: null, // Initial check should be done in a separate "initializeAuth" or similar
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      Cookies.remove('token');
    },
    // Hydrate state from local storage on app mount
    hydrateAuth(state) {
       const token = localStorage.getItem('token');
       const userStr = localStorage.getItem('user');
       if (token && userStr) {
          // Check if token is still valid (not expired)
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            if (payload.exp && payload.exp * 1000 <= Date.now()) {
              // Token expired — clear everything instead of restoring
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              Cookies.remove('token');
              return;
            }
          } catch {
            // Invalid token — clear everything
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            Cookies.remove('token');
            return;
          }

          state.token = token;
          state.user = JSON.parse(userStr);
          state.isAuthenticated = true;
          // Ensure cookie is synced (1 day = match JWT 24h expiry)
          Cookies.set('token', token, { expires: 1 });
       }
    }
  },
  extraReducers: (builder) => {
    // Login
    builder.addCase(loginUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      Cookies.set('token', action.payload.token, { expires: 1 });
    },);
    builder.addCase(loginUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });

    // Register
    builder.addCase(registerUser.pending, (state) => {
      state.isLoading = true;
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      Cookies.set('token', action.payload.token, { expires: 1 });
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.payload as string;
    });
  }
});

export const { logout, hydrateAuth } = authSlice.actions;
export default authSlice.reducer;
