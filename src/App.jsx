import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toast, ToastContainer } from "react-bootstrap";
import { AuthProvider } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import CustomNavbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Home from "./pages/Home.jsx";
import Bikes from "./pages/Bikes.jsx";
import Booking from "./pages/Booking.jsx";
import MyBookings from "./pages/MyBookings.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";

export default function App() {
  const [toast, setToast] = useState({
    show: false,
    title: "",
    message: "",
    variant: "success"
  });

  const showToast = ({ title, message, variant = "success" }) => {
    setToast({
      show: true,
      title,
      message,
      variant
    });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, show: false }));
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="d-flex flex-column min-vh-100" id="app-root-layout">
          {/* Navigation */}
          <CustomNavbar />

          {/* Main Content View */}
          <main className="flex-grow-1">
            <Routes>
              {/* Public Authentication Routes */}
              <Route path="/login" element={<Login onShowToast={showToast} />} />
              <Route path="/signup" element={<Signup onShowToast={showToast} />} />

              {/* Protected App Routes - Only accessible after Login / Signup */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bikes"
                element={
                  <ProtectedRoute>
                    <Bikes />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/booking"
                element={
                  <ProtectedRoute>
                    <Booking onShowToast={showToast} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-bookings"
                element={
                  <ProtectedRoute>
                    <MyBookings onShowToast={showToast} />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/contact"
                element={
                  <ProtectedRoute>
                    <Contact onShowToast={showToast} />
                  </ProtectedRoute>
                }
              />

              {/* Fallback to Home (which triggers ProtectedRoute login check) */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          {/* Shared Footer */}
          <Footer />

          {/* Global Toast Notifications */}
          <ToastContainer position="top-end" className="p-3 position-fixed" style={{ zIndex: 9999 }}>
            <Toast
              show={toast.show}
              onClose={hideToast}
              delay={5000}
              autohide
              bg={toast.variant}
              className="text-white shadow-lg"
            >
              <Toast.Header closeButton className="text-dark">
                <strong className="me-auto">
                  <i className="bi bi-bell-fill text-warning me-1"></i>
                  {toast.title || "BikeRide Notification"}
                </strong>
                <small>Just now</small>
              </Toast.Header>
              <Toast.Body className="fw-semibold">
                {toast.message}
              </Toast.Body>
            </Toast>
          </ToastContainer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
