import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home/Home.jsx";
import Products from "../pages/Products/Products.jsx";
import ProductDetail from "../pages/ProductDetail/ProductDetail.jsx";
import Search from "../pages/Search/Search.jsx";
import Category from "../pages/Category/Category.jsx";
import Cart from "../pages/Cart/Cart.jsx";
import Checkout from "../pages/Checkout/Checkout.jsx";
import Orders from "../pages/Orders/Orders.jsx";
import OrderDetail from "../pages/OrderDetail/OrderDetail.jsx";
import OrderConfirmation from "../pages/OrderConfirmation/OrderConfirmation.jsx";
import Invoice from "../pages/Invoice/Invoice.jsx";
import Wishlist from "../pages/Wishlist/Wishlist.jsx";
import Login from "../pages/Auth/Login.jsx";
import Signup from "../pages/Auth/Signup.jsx";
import ForgotPassword from "../pages/Auth/ForgotPassword.jsx";
import ResetPassword from "../pages/Auth/ResetPassword.jsx";
import Profile from "../pages/Account/Profile.jsx";
import Addresses from "../pages/Account/Addresses.jsx";
import Security from "../pages/Account/Security.jsx";
import AccountLayout from "../pages/Account/AccountLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import GuestRoute from "./GuestRoute.jsx";
import NotFound from "../pages/NotFound/NotFound.jsx";
import HelpCenter from "../pages/Help/HelpCenter.jsx";
import HelpTopic from "../pages/Help/HelpTopic.jsx";
import Contact from "../pages/Contact/Contact.jsx";
import FAQ from "../pages/FAQ/FAQ.jsx";
import About from "../pages/About/About.jsx";
import PolicyPage from "../pages/Policies/PolicyPage.jsx";
import ScrollToTop from "../components/common/ScrollToTop/ScrollToTop.jsx";
import AdminRoute from "./AdminRoute.jsx";
import AdminLayout from "../components/admin/AdminLayout/AdminLayout.jsx";
import AdminDashboard from "../pages/admin/Dashboard/Dashboard.jsx";
import ProductList from "../pages/admin/Products/ProductList.jsx";
import ProductForm from "../pages/admin/Products/ProductForm.jsx";
import Inventory from "../pages/admin/Inventory/Inventory.jsx";
import CategoryList from "../pages/admin/Categories/CategoryList.jsx";
import BrandList from "../pages/admin/Brands/BrandList.jsx";
import AdminOrderList from "../pages/admin/Orders/OrderList.jsx";
import AdminOrderDetail from "../pages/admin/Orders/OrderDetail.jsx";
import CouponList from "../pages/admin/Coupons/CouponList.jsx";
import UserList from "../pages/admin/Users/UserList.jsx";
import UserDetail from "../pages/admin/Users/UserDetail.jsx";
import ReviewList from "../pages/admin/Reviews/ReviewList.jsx";
import ContactList from "../pages/admin/Contact/ContactList.jsx";
import ContactDetail from "../pages/admin/Contact/ContactDetail.jsx";

function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />
      <Route path="/products/:slug" element={<ProductDetail />} />
      <Route path="/categories/:slug" element={<Category />} />
      <Route path="/search" element={<Search />} />

      <Route path="/help" element={<HelpCenter />} />
      <Route path="/help/:topic" element={<HelpTopic />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/faq" element={<FAQ />} />
      <Route path="/about" element={<About />} />
      <Route path="/policies/:slug" element={<PolicyPage />} />

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:orderId/confirmation" element={<OrderConfirmation />} />
        <Route path="/orders/:orderId/invoice" element={<Invoice />} />
        <Route path="/orders/:orderId" element={<OrderDetail />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/account" element={<AccountLayout />}>
          <Route index element={<Profile />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="orders" element={<Orders />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="security" element={<Security />} />
        </Route>
      </Route>

      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<ProductList />} />
          <Route path="/admin/products/new" element={<ProductForm />} />
          <Route path="/admin/products/:id/edit" element={<ProductForm />} />
          <Route path="/admin/inventory" element={<Inventory />} />
          <Route path="/admin/categories" element={<CategoryList />} />
          <Route path="/admin/brands" element={<BrandList />} />
          <Route path="/admin/orders" element={<AdminOrderList />} />
          <Route path="/admin/orders/:id" element={<AdminOrderDetail />} />
          <Route path="/admin/coupons" element={<CouponList />} />
          <Route path="/admin/users" element={<UserList />} />
          <Route path="/admin/users/:id" element={<UserDetail />} />
          <Route path="/admin/reviews" element={<ReviewList />} />
          <Route path="/admin/contact" element={<ContactList />} />
          <Route path="/admin/contact/:id" element={<ContactDetail />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </>
  );
}

export default AppRoutes;
