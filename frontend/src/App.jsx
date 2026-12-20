import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute, { GuestRoute } from "./components/auth/ProtectedRoute";

import AppLayout from "./components/layout/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Inbox from "./pages/Inbox";
import Customers from "./pages/Customers";
import CustomerDetail from "./pages/CustomerDetail";
import Pipeline from "./pages/Pipeline";
import FollowUps from "./pages/FollowUps";
import Integrations from "./pages/Integrations";
import PublicEnquiry from "./pages/PublicEnquiry";

export default function App() {
  return (
    <Routes>
      {/* Guest routes */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />

      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      {/* Public enquiry form */}
      <Route path="/enquire/:publicId" element={<PublicEnquiry />} />

      {/* Protected dashboard routes */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />

        <Route path="inbox" element={<Inbox />} />

        <Route path="inbox/:conversationId" element={<Inbox />} />

        <Route path="customers" element={<Customers />} />

        <Route path="customers/:customerId" element={<CustomerDetail />} />

        <Route path="pipeline" element={<Pipeline />} />

        <Route path="follow-ups" element={<FollowUps />} />

        <Route path="integrations" element={<Integrations />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
