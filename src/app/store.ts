import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import cartReducer from '../features/cart/cartSlice';
import favReducer from '../features/favorites/favSlice';
import categoriesReducer from '../features/categories/categoriesSlice';

// جوه configureStore({ reducer: { ... } }) ضيفي:
//   categories: categoriesReducer,
const Store = configureStore({
    reducer: {
        auth: authReducer,
        cart: cartReducer,
        favorites: favReducer,
        categories: categoriesReducer,
    },
});

export type RootState = ReturnType<typeof Store.getState>;
export type AppDispatch = typeof Store.dispatch;
export default Store;