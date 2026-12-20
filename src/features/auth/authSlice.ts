import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import { loadCart } from '../cart/cartSlice';
import { BASE_URL } from '../../services/config';
import type { User } from '../../types/user';

// الرابط بييجي من REACT_APP_API_URL (من غير /api)
axios.defaults.baseURL = BASE_URL;

/* ---------- Types ---------- */

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
}

interface AuthResponse {
  user: User;
  token: string;
}

type RejectPayload = string | { message?: string };

type ThunkConfig = {
  state: { auth: AuthState };
  rejectValue: RejectPayload;
};

/* ---------- Helpers ---------- */

const initialState: AuthState = {
  user: null,
  token: localStorage.getItem('token') || null,
  loading: false,
  error: null,
};

// يرجّع رسالة الخطأ سواء كانت string أو object
const getErrorMessage = (payload: RejectPayload | undefined, fallback: string): string =>
  typeof payload === 'string' ? payload : payload?.message || fallback;

// يطلّع الداتا من خطأ axios بشكل آمن
const getResponseData = (err: unknown, fallback: string): RejectPayload => {
  if (axios.isAxiosError(err)) {
    return err.response?.data || { message: fallback };
  }
  return { message: fallback };
};

/* ---------- Thunks ---------- */

export const registerUser = createAsyncThunk<AuthResponse, RegisterData, ThunkConfig>(
  'auth/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axios.post<AuthResponse>('/api/register', userData);
      return response.data;
    } catch (err) {
      return rejectWithValue(getResponseData(err, 'Registration error'));
    }
  }
);

export const loginUser = createAsyncThunk<AuthResponse, LoginCredentials, ThunkConfig>(
  'auth/loginUser',
  async (credentials, { rejectWithValue, dispatch }) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const response = await axios.post<AuthResponse & { cart: any }>('/api/login', credentials);
      const { token, user, cart } = response.data;

      localStorage.setItem('token', token);

      // نحمّل سلة اليوزر بعد الدخول
      dispatch(loadCart(cart));

      return { token, user };
    } catch (err) {
      console.error('Login error:', err);
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : undefined;
      return rejectWithValue(message || 'Login failed. Please try again.');
    }
  }
);

export const fetchUser = createAsyncThunk<User, void, ThunkConfig>(
  'auth/fetchUser',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const response = await axios.get<User>('/api/me', {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(getResponseData(err, 'Failed to fetch user'));
    }
  }
);

/* ---------- Slice ---------- */

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // السلة بتتفضى تلقائياً من cartSlice لأنه بيسمع على 'auth/logout'
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem('token');
    },
  },
  extraReducers: (builder) => {
    // registerUser
    builder.addCase(registerUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(registerUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
    });
    builder.addCase(registerUser.rejected, (state, action) => {
      state.loading = false;
      state.error = getErrorMessage(action.payload, 'Registration failed');
    });

    // loginUser
    builder.addCase(loginUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginUser.fulfilled, (state, action: PayloadAction<AuthResponse>) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('token', action.payload.token);
    });
    builder.addCase(loginUser.rejected, (state, action) => {
      state.loading = false;
      state.error = getErrorMessage(action.payload, 'Login failed');
    });

    // fetchUser
    builder.addCase(fetchUser.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(fetchUser.fulfilled, (state, action: PayloadAction<User>) => {
      state.loading = false;
      state.user = action.payload;
    });
    builder.addCase(fetchUser.rejected, (state, action) => {
      state.loading = false;
      state.error = getErrorMessage(action.payload, 'Failed to fetch user');
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;