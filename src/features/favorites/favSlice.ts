import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'utils/toast';

export interface FavoriteItem {
  id: string;
  name?: string;
  image?: string;
  currentPrice?: number;
  addedAt?: string;
  [key: string]: unknown;
}

export interface FavState {
  favoriteItems: FavoriteItem[];
}

const STORAGE_KEY = 'favoriteItems';

const load = (): FavoriteItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FavoriteItem[]) : [];
  } catch (e) {
    console.warn('Could not load favorites from localStorage', e);
    return [];
  }
};

const save = (items: FavoriteItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn('Could not save favorites to localStorage', e);
  }
};

const initialState: FavState = { favoriteItems: load() };

const favSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    addFavorite: (state, action: PayloadAction<FavoriteItem>) => {
      const product = action.payload;
      if (state.favoriteItems.some((item) => item.id === product.id)) {
        toast('info', 'Already in your favorites');
        return;
      }
      state.favoriteItems.push(product);
      save(state.favoriteItems);
      toast('success', 'Added to favorites');
    },
    removeFavorite: (state, action: PayloadAction<string>) => {
      state.favoriteItems = state.favoriteItems.filter((item) => item.id !== action.payload);
      save(state.favoriteItems);
      toast('info', 'Removed from favorites');
    },
    clearFavorites: (state) => {
      state.favoriteItems = [];
      save([]);
      toast('info', 'Favorites cleared');
    },
  },
});

export const { addFavorite, removeFavorite, clearFavorites } = favSlice.actions;
export default favSlice.reducer;