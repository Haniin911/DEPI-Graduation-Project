// src/Rtk/Slices/CartSlice.js
import { createSlice } from '@reduxjs/toolkit';
import Swal from 'sweetalert2';

// Initial cart state
const initialState = {
  cartItems: [], // Start with an empty cart
  total: 0,
};

// السعر: بيدعم price أو currentPrice (الكروت بتبعت currentPrice)
const getPrice = (item) => Number(item.price ?? item.currentPrice ?? 0);

// Utility function to calculate total price
const calculateTotal = (cartItems = []) =>
  cartItems.reduce((total, item) => total + getPrice(item) * item.quantity, 0);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    loadCart: (state, action) => {
      state.cartItems = action.payload || [];
      state.total = calculateTotal(state.cartItems);
    },
    addProduct: (state, action) => {
      const product = action.payload;
      // يدعم id أو _id (MongoDB)
      const productId = product.id ?? product._id;
      const existingProduct = state.cartItems.find((item) => item.id === productId);

      if (existingProduct) {
        existingProduct.quantity += 1;
      } else {
        Swal.fire({
          icon: 'success',
          title: 'Product added!',
          text: `${product.name} has been added to your cart.`,
          timer: 1500,
          showConfirmButton: false,
        });
        state.cartItems.push({ ...product, id: productId, quantity: 1 });
      }

      state.total = calculateTotal(state.cartItems);
    },
    removeProduct: (state, action) => {
      const productId = action.payload;
      state.cartItems = state.cartItems.filter((item) => item.id !== productId);
      state.total = calculateTotal(state.cartItems);
    },
    increaseQuantity: (state, action) => {
      const productId = action.payload;
      const product = state.cartItems.find((item) => item.id === productId);
      if (product) {
        product.quantity += 1;
        state.total = calculateTotal(state.cartItems);
      }
    },
    decreaseQuantity: (state, action) => {
      const productId = action.payload;
      const product = state.cartItems.find((item) => item.id === productId);
      if (product) {
        if (product.quantity > 1) {
          product.quantity -= 1;
        } else {
          // Remove product if quantity is 1
          state.cartItems = state.cartItems.filter((item) => item.id !== productId);
        }
        state.total = calculateTotal(state.cartItems);
      }
    },
    clearCart: (state) => {
      state.cartItems = [];
      state.total = 0;
      Swal.fire({
        icon: 'info',
        title: 'Cart cleared!',
        text: 'Your shopping cart has been emptied.',
        timer: 1500,
        showConfirmButton: false,
      });
    },
  },
  extraReducers: (builder) => {
    // تفضية السلة تلقائياً عند تسجيل الخروج (من غير إشعار).
    // بنستخدم الـ type كنص عشان نتجنب circular import مع Auth.js
    builder.addCase('auth/logout', (state) => {
      state.cartItems = [];
      state.total = 0;
    });
  },
});

// Export actions and reducer
export const {
  loadCart,
  addProduct,
  removeProduct,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} = cartSlice.actions;
export default cartSlice.reducer;