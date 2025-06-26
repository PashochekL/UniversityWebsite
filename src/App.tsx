import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Authorize from "./pages/Authorize/Authorize";
import Profile from "./pages/Profile/Profile";
import UsefulServices from "./pages/UsefulServices/UsefulServices";
import Certificates from "./pages/Certificates/Certificates";
import Events from "./pages/Events/Events";
import CurrentEvent from "./pages/CurrentEvent/CurrentEvent";
import Admin from "./pages/Admin/Admin";
import UserManagement from "./pages/UserManagement/UserManagement";
import { AuthProvider } from "./pages/CheckAuth/AuthProvider";
import "./i18n";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute/AdminRoute";
import UserDetails from "./pages/UserDetails/UserDetails";
import AdminServices from "./pages/AdminServices/AdminServices";
import AdminEvents from "./pages/AdminEvents/AdminEvents";
import AdminEventCreate from "./pages/AdminEventCreate/AdminEventCreate";
import EventAdminPage from "./pages/EventAdminPage/EventAdminPage";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";
import { NotificationProvider } from "./components/Notification/NotificationProvider";

const App: React.FC = () => {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Router>
          <Routes>
            <Route path="/events" element={<Events />} />
            <Route path="/events/:id" element={<CurrentEvent />} />
            <Route path="/login" element={<Authorize />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/useful-services"
              element={
                <ProtectedRoute>
                  <UsefulServices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/certificates"
              element={
                <ProtectedRoute>
                  <Certificates />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <Admin />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <UserManagement />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users/:id"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <UserDetails />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/usefulservices"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <AdminServices />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <AdminEvents />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events/create"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <AdminEventCreate />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/events/:id"
              element={
                <ProtectedRoute>
                  <AdminRoute>
                    <EventAdminPage />
                  </AdminRoute>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
            <Route path="/404" element={<NotFoundPage />} />
          </Routes>
        </Router>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default App;
