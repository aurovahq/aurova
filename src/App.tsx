import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
 import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { CurrencyProvider } from "@/providers/CurrencyProvider";
import { AdminDataProvider } from "@/providers/AdminDataProvider";
import { UserProvider } from "@/providers/UserProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Palettes from "./pages/Palettes";
import Trends from "./pages/Trends";
import Auth from "./pages/Auth";
import Welcome from "./pages/Welcome";
import AdminLayout from "./components/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminContent from "./pages/admin/AdminContent";
import AdminAds from "./pages/admin/AdminAds";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminDesign from "./pages/admin/AdminDesign";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminSurveillance from "./pages/admin/AdminSurveillance";
import AdminPlaceholder from "./pages/admin/AdminPlaceholder";
import AdminAuth from "./pages/AdminAuth";
import NotFound from "./pages/NotFound";
import Wishlist from "./pages/Wishlist";

import { useUser } from "@/providers/UserProvider";
import { Navigate } from "react-router-dom";

const queryClient = new QueryClient();

const ProtectedAdmin = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isAdmin } = useUser();
  if (!isAuthenticated) {
    return <Navigate to="/admin/auth" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/admin/auth" replace />;
  }
  return <>{children}</>;
};

const ProtectedStorefront = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useUser();
  const location = useLocation();
  const path = location.pathname;
  const isPublic =
    path === "/" ||
    path === "/welcome" ||
    path === "/auth" ||
    path === "/home" ||
    path === "/shop" ||
    path.startsWith("/product/") ||
    path.startsWith("/trends") ||
    path === "/palettes";
  const isRestricted =
    path.startsWith("/cart") || path.startsWith("/wishlist");
  if (isRestricted && !isAuthenticated) return <Navigate to="/auth" replace />;
  if (!isPublic && !isAuthenticated) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AdminDataProvider>
      <UserProvider>
        <CurrencyProvider>
          <TooltipProvider>
            <Analytics />
            <SpeedInsights />
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <ScrollToTop />
              <Routes>
                {/* Admin Auth */}
                <Route path="/admin/auth" element={<AdminAuth />} />

                {/* Admin routes */}
                <Route path="/admin" element={<ProtectedAdmin><AdminLayout /></ProtectedAdmin>}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="trends" element={<AdminContent />} />
                  <Route path="design" element={<AdminDesign />} />
                  <Route path="ads" element={<AdminAds />} />
                  <Route path="settings" element={<AdminSettings />} />
                  <Route path="analytics" element={<AdminAnalytics />} />
                  <Route path="surveillance" element={<AdminSurveillance />} />
                  <Route path="users" element={<AdminPlaceholder title="User Management" />} />
                </Route>

                {/* Trends – standalone dark layout (no Navbar/Footer) */}
                <Route path="/trends" element={<Trends />} />
                <Route path="/trends/:id" element={<Trends />} />

                {/* Storefront routes */}
                <Route
                  path="*"
                  element={
                    <ProtectedStorefront>
                      <>
                        <Navbar />
                        <Routes>
                          <Route path="/" element={<Welcome />} />
                          <Route path="/home" element={<Index />} />
                          <Route path="/shop" element={<Shop />} />
                          <Route path="/product/:id" element={<ProductDetail />} />
                          <Route path="/cart" element={<Cart />} />
                          <Route path="/wishlist" element={<Wishlist />} />
                          <Route path="/palettes" element={<Palettes />} />
                          <Route path="/welcome" element={<Welcome />} />
                          <Route path="/auth" element={<Auth />} />
                          <Route path="*" element={<NotFound />} />
                        </Routes>
                        <Footer />
                      </>
                    </ProtectedStorefront>
                  }
                />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </CurrencyProvider>
      </UserProvider>
    </AdminDataProvider>
  </QueryClientProvider>
);

export default App;
