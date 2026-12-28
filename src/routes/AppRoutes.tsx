import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout";

import CustomersPage from "../features/customers/pages/CustomersPage";
import OrdersPage from "../features/orders/pages/OrdersPage";
import CreateOrderPage from "../features/orders/pages/CreateOrderPage";
import OrderDetailsPage from "../features/orders/pages/OrderDetailsPage";
import ComicBooksPage from "../features/comics/pages/ComicBooksPage";
import DashboardPage from "../features/dashboard/pages/DashboardPage";
import LoginPage from "../pages/auth/LoginPage";
import ProfilePage from "../features/profile/pages/ProfilePage";
import SettingsPage from "../features/settings/pages/SettingsPage";
import ProtectedRoute from "./ProtectedRoute";
import { useTheme } from "../features/settings/hooks/useTheme";



export default function AppRoutes() {
  useTheme();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/comics" element={<ComicBooksPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/create" element={<CreateOrderPage />} />
            <Route path="/orders/:orderId" element={<OrderDetailsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<h1>404 Page not Found</h1>} />
      </Routes>
    </BrowserRouter>
  );
}


