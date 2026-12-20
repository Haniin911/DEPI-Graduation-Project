import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { toast } from 'utils/toast';
import { getItemPrice } from 'utils/cart';
import type { CartItem, CartProductInput } from 'types/cart';

export interface CartState {
  cartItems: CartItem[];
  total: number;
}

const initialState: CartState = { cartItems: [], total: 0 };

const calculateTotal = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    loadCart: (state, action: PayloadAction<CartItem[] | null | undefined>) => {
      state.cartItems = action.payload || [];
      state.total = calculateTotal(state.cartItems);
    },
    addProduct: (state, action: PayloadAction<CartProductInput>) => {
      const product = action.payload;
      const productId = product.id ?? product._id; // يدعم id أو _id (MongoDB)
      if (!productId) return;

      const existing = state.cartItems.find((item) => item.id === productId);
      if (existing) {
        existing.quantity += 1;
      } else {
        toast('success', `${product.name} added to your cart`);
        state.cartItems.push({ ...product, id: productId, quantity: 1 });
      }
      state.total = calculateTotal(state.cartItems);
    },
    removeProduct: (state, action: PayloadAction<string>) => {
      state.cartItems = state.cartItems.filter((item) => item.id !== action.payload);
      state.total = calculateTotal(state.cartItems);
    },
    increaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartItems.find((i) => i.id === action.payload);
      if (item) {
        item.quantity += 1;
        state.total = calculateTotal(state.cartItems);
      }
    },
    decreaseQuantity: (state, action: PayloadAction<string>) => {
      const item = state.cartItems.find((i) => i.id === action.payload);
      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          state.cartItems = state.cartItems.filter((i) => i.id !== action.payload);
        }
        state.total = calculateTotal(state.cartItems);
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.total = 0;
    },
  },
  extraReducers: (builder) => {
    // تفضية السلة عند تسجيل الخروج. بنستخدم الـ type كنص عشان نتجنب circular import مع authSlice
    builder.addCase('auth/logout', (state) => {
      state.cartItems = [];
      state.total = 0;
    });
  },
});

export const {
  loadCart,
  addProduct,
  removeProduct,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;