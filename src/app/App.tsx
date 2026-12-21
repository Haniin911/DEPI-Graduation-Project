import { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Header from '../components/layout/Header/Header';
import Footer from '../components/layout/Footer';
import Contact from '../pages/Contact/Contact';
import HomePage from '../pages/HomePage/HomePage';
import CategoryPage from '../pages/CategoryPage/CategoryPage';
import ProductDetails from '../pages/ProductDetails/ProductDetails';
import Login from '../pages/Login/Login';
import Register from '../pages/Register/Register';
import OrderedForm from '../pages/OrderedForm/OrderedForm';
import Offers from '../pages/Offers/Offers';
import FavPage from '../pages/FavPage/FavPage';
import Account from '../pages/Account/Account';
import AccountDetails from '../pages/AccountDetails/AccountDetails';
import Address from '../pages/Address/Address';
import Orders from '../pages/Orders/Orders';
import AdminLayout from '../pages/admin/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import Categories from '../pages/admin/Categories';
import Products from '../pages/admin/Products';
import AdminOffers from '../pages/admin/AdminOffers';
import Users from '../pages/admin/Users';
import Sales from '../pages/admin/Sales';
import OrderAdmin from '../pages/admin/OrderAdmin';
import ProtectedRoute from '../components/common/ProtectedRoute';
import { useAppDispatch, useAppSelector } from './hooks';
import { fetchUser } from '../features/auth/authSlice';

function App() {
  const dispatch = useAppDispatch();
  const { token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchUser());
    }
  }, [dispatch, token]);

  return (
    <Router>
      <div className="App">
        <Header />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:categoryNumber" element={<CategoryPage />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/offers" element={<Offers />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/fav" element={<FavPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* الأدمن */}
          <Route path="/admin-dashboard" element={<ProtectedRoute requiredRole="admin" />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="category" element={<Categories />} />
              <Route path="product" element={<Products />} />
              <Route path="user" element={<Users />} />
              <Route path="sales" element={<Sales />} />
              <Route path="ordersAdmin" element={<OrderAdmin />} />
              <Route path="offers" element={<AdminOffers />} />
            </Route>
          </Route>

          {/* صفحات اليوزر المسجّل */}
          <Route element={<ProtectedRoute />}>
            <Route path="/OrderedForm" element={<OrderedForm />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/orders" element={<Orders />} />
            <Route path="/account/AccountDetails" element={<AccountDetails />} />
            <Route path="/account/address" element={<Address />} />
          </Route>
        </Routes>

        <Footer />
      </div>
    </Router>
  );
}

export default App;