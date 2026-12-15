// src/Rtk/Slices/Auth.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { loadCart } from './CartSlice';
import { BASE_URL } from '../../config';

// الرابط بييجي من REACT_APP_API_URL (من غير /api)
axios.defaults.baseURL = BASE_URL;

// Initial state
const initialState = {
    user: null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null,
};

// Helper: يرجّع رسالة الخطأ سواء كانت string أو object
const getErrorMessage = (payload, fallback) =>
    typeof payload === 'string' ? payload : payload?.message || fallback;

// Define registerUser action
export const registerUser = createAsyncThunk(
    'auth/registerUser',
    async (userData, { rejectWithValue }) => {
        try {
            const response = await axios.post('/api/register', userData);
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Registration error' });
        }
    }
);

// Define loginUser action
export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials, { rejectWithValue, dispatch }) => {
        try {
            const response = await axios.post('/api/login', credentials);
            const { token, user, cart } = response.data;

            // Save token to localStorage
            localStorage.setItem('token', token);

            // Load the user's cart after login
            dispatch(loadCart(cart));

            return { token, user };
        } catch (error) {
            console.error('Login error:', error);
            return rejectWithValue(
                error.response?.data?.message || 'Login failed. Please try again.'
            );
        }
    }
);

// Define fetchUser action
export const fetchUser = createAsyncThunk(
    'auth/fetchUser',
    async (_, { getState, rejectWithValue }) => {
        try {
            const { auth } = getState();
            const response = await axios.get('/api/me', {
                headers: {
                    Authorization: `Bearer ${auth.token}`,
                },
            });
            return response.data;
        } catch (err) {
            return rejectWithValue(err.response?.data || { message: 'Failed to fetch user' });
        }
    }
);

// Create Slice
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        // Logout action to clear user and token
        // (السلة بتتفضى تلقائياً من CartSlice لأنه بيسمع على 'auth/logout')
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
        builder.addCase(registerUser.fulfilled, (state, action) => {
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
        builder.addCase(loginUser.fulfilled, (state, action) => {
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
        builder.addCase(fetchUser.fulfilled, (state, action) => {
            state.loading = false;
            state.user = action.payload;
        });
        builder.addCase(fetchUser.rejected, (state, action) => {
            state.loading = false;
            state.error = getErrorMessage(action.payload, 'Failed to fetch user');
        });
    },
});

// Export actions and reducer
export const { logout } = authSlice.actions;
export default authSlice.reducer;