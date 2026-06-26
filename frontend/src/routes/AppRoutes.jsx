import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home/Home.jsx";
import Products from "../pages/Products/Products.jsx";
import ProductDetail from "../pages/ProductDetail/ProductDetail.jsx";
import Search from "../pages/Search/Search.jsx";
import Category from "../pages/Category/Category.jsx";
import Cart from "../pages/Cart/Cart.jsx";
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
import Loader from "../components/common/Loader/Loader.jsx";
import AdminRoute from "./AdminRoute.jsx";

const Checkout = lazy(() => import("../pages/Checkout/Checkout.jsx"));
const Orders = lazy(() => import("../pages/Orders/Orders.jsx"));
const OrderDetail = lazy(() => import("../pages/OrderDetail/OrderDetail.jsx"));
const OrderConfirmation = lazy(() => import("../pages/OrderConfirmation/OrderConfirmation.jsx"));
const Invoice = lazy(() => import("../pages/Invoice/Invoice.jsx"));
const Wishlist = lazy(() => import("../pages/Wishlist/Wishlist.jsx"));
const AdminLayout = lazy(() => import("../components/admin/AdminLayout/AdminLayout.jsx"));
const AdminDashboard = lazy(() => import("../pages/admin/Dashboard/Dashboard.jsx"));
const ProductList = lazy(() => import("../pages/admin/Products/ProductList.jsx"));
const ProductForm = lazy(() => import("../pages/admin/Products/ProductForm.jsx"));
const Inventory = lazy(() => import("../pages/admin/Inventory/Inventory.jsx"));
const CategoryList = lazy(() => import("../pages/admin/Categories/CategoryList.jsx"));
const BrandList = lazy(() => import("../pages/admin/Brands/BrandList.jsx"));
const AdminOrderList = lazy(() => import("../pages/admin/Orders/OrderList.jsx"));
const AdminOrderDetail = lazy(() => import("../pages/admin/Orders/OrderDetail.jsx"));
const CouponList = lazy(() => import("../pages/admin/Coupons/CouponList.jsx"));
const UserList = lazy(() => import("../pages/admin/Users/UserList.jsx"));
const UserDetail = lazy(() => import("../pages/admin/Users/UserDetail.jsx"));
const ReviewList = lazy(() => import("../pages/admin/Reviews/ReviewList.jsx"));
const ContactList = lazy(() => import("../pages/admin/Contact/ContactList.jsx"));
const ContactDetail = lazy(() => import("../pages/admin/Contact/ContactDetail.jsx"));

function LazyPage({ children }) {
  return <Suspense fallback={<Loader fullPage message="Loading..." />}>{children}</Suspense>;
}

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
          <Route
            path="/cart"
            element={
              <LazyPage>
                <Cart />
              </LazyPage>
            }
          />
          <Route
            path="/checkout"
            element={
              <LazyPage>
                <Checkout />
              </LazyPage>
            }
          />
          <Route
            path="/orders"
            element={
              <LazyPage>
                <Orders />
              </LazyPage>
            }
          />
          <Route
            path="/orders/:orderId/confirmation"
            element={
              <LazyPage>
                <OrderConfirmation />
              </LazyPage>
            }
          />
          <Route
            path="/orders/:orderId/invoice"
            element={
              <LazyPage>
                <Invoice />
              </LazyPage>
            }
          />
          <Route
            path="/orders/:orderId"
            element={
              <LazyPage>
                <OrderDetail />
              </LazyPage>
            }
          />
          <Route
            path="/wishlist"
            element={
              <LazyPage>
                <Wishlist />
              </LazyPage>
            }
          />
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<Profile />} />
            <Route path="addresses" element={<Addresses />} />
            <Route
              path="orders"
              element={
                <LazyPage>
                  <Orders />
                </LazyPage>
              }
            />
            <Route
              path="wishlist"
              element={
                <LazyPage>
                  <Wishlist />
                </LazyPage>
              }
            />
            <Route path="security" element={<Security />} />
          </Route>
        </Route>

        <Route element={<AdminRoute />}>
          <Route
            element={
              <LazyPage>
                <AdminLayout />
              </LazyPage>
            }
          >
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
