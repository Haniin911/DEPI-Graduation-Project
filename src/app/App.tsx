import { useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Header from '../components/layout/Header/Header';
import Footer from '../components/layout/Footer';
import Contact from '../Pages/Contact/Contact';
import HomePage from '../Pages/HomePage/HomePage';
import CategoryPage from '../Pages/CategoryPage/CategoryPage';
import ProductDetails from '../Pages/ProductDetails/ProductDetails';
import Login from '../Pages/Login/Login';
import Register from '../Pages/Register/Register';
import OrderedForm from '../Pages/OrderedForm/OrderedForm';
import Offers from '../Pages/Offers/Offers';
import FavPage from '../Pages/FavPage/FavPage';
import Account from '../Pages/Account/Account';
import AccountDetails from '../Pages/AccountDetails/AccountDetails';
import Address from '../Pages/Address/Address';
import Orders from '../Pages/Orders/Orders';
import AdminLayout from '../Pages/admin/AdminLayout';
import AdminDashboard from '../Pages/admin/AdminDashboard';
import Categories from '../Pages/admin/Categories';
import Products from '../Pages/admin/Products';
import AdminOffers from '../Pages/admin/AdminOffers';
import Users from '../Pages/admin/Users';
import Sales from '../Pages/admin/Sales';
import OrderAdmin from '../Pages/admin/OrderAdmin';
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