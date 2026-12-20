import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { API_URL } from 'services/config';
import type { Category } from 'types/category';

interface CategoriesState {
  items: Category[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
}

const initialState: CategoriesState = { items: [], status: 'idle' };

export const fetchCategories = createAsyncThunk<Category[]>(
  'categories/fetch',
  async () => {
    // لو الـ endpoint عندك مختلف عدّلي السطر ده بس
    const { data } = await axios.get(`${API_URL}/categories`);
    return Array.isArray(data) ? data : data?.categories || data?.data || [];
  }
);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = [...action.payload].sort((a, b) => a.categoryId - b.categoryId);
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.status = 'failed';
      });
  },
});

export default categoriesSlice.reducer;