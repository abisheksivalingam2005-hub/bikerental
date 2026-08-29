import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from "react-bootstrap";
import { Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login({ onShowToast }) {
  const { login, loginDemo, registeredUsers = [], isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectPath = location.state?.from || "/";

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to home or destination
  if (isLoggedIn) {
    return <Navigate to={redirectPath} replace />;
  }

  const handleSelectAccount = (user) => {
    setFormData({
      email: user.email,
      password: user.password || ""
    });
    setError(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await login(formData.email, formData.password);
      if (onShowToast) {
        onShowToast({
          title: "Welcome Back! 👋",
          message: `Logged in successfully as ${res.user.name}`,
          variant: "success"
        });
      }
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await loginDemo();
      if (onShowToast) {
        onShowToast({
          title: "Demo Login ⚡",
          message: `Logged in as demo user (${res.user.name})`,
          variant: "success"
        });
      }
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)", minHeight: "80vh" }} id="login-page-wrapper">
      <Container>
        <Row className="justify-content-center">
          <Col lg={5} md={7} sm={10}>
            {/* Breadcrumb / Top label */}
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-2">
                <i className="bi bi-house-door"></i> Back to Home
              </Link>
              <div className="d-flex align-items-center justify-content-center gap-2 mb-1">
                <span className="fs-3">🏍️</span>
                <h3 className="fw-bold mb-0" style={{ color: "var(--primary-color)" }}>
                  BikeRide Login
                </h3>
              </div>
              <p className="text-muted small mb-0">
                Log in to manage your bike rentals, view active trips, and access quick booking.
              </p>
            </div>

            <Card className="border-0 shadow-sm rounded-4 p-4 bg-white" id="login-card">
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)} className="py-2 px-3 small">
                  <i className="bi bi-exclamation-octagon-fill me-2"></i>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit} id="login-form">
                {/* Email Address */}
                <Form.Group className="mb-3" controlId="login-email">
                  <Form.Label className="small fw-semibold">
                    Email Address <span className="text-danger">*</span>
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 text-muted">
                      <i className="bi bi-envelope"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="email"
                      name="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      className="border-start-0"
                      autoComplete="username"
                    />
                  </InputGroup>
                </Form.Group>

                {/* Password */}
                <Form.Group className="mb-3" controlId="login-password">
                  <div className="d-flex justify-content-between align-items-center">
                    <Form.Label className="small fw-semibold mb-1">
                      Password <span className="text-danger">*</span>
                    </Form.Label>
                    <span className="text-muted small" style={{ fontSize: "0.8rem", cursor: "pointer" }}>
                      Forgot password?
                    </span>
                  </div>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 text-muted">
                      <i className="bi bi-lock"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="password"
                      required
                      placeholder="Enter your password"
                      value={formData.password}
                      onChange={handleChange}
                      className="border-start-0 border-end-0"
                      autoComplete="current-password"
                    />
                    <Button
                      variant="outline-secondary"
                      className="border-start-0 bg-light text-muted"
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={`bi bi-eye${showPassword ? "-slash" : ""}`}></i>
                    </Button>
                  </InputGroup>
                </Form.Group>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="accent"
                  className="btn-accent w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 mb-3"
                  disabled={loading}
                  id="btn-login-submit"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span>
                      <span>Logging in...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right"></i>
                      <span>Sign In to Account</span>
                    </>
                  )}
                </Button>
              </Form>

              {/* Demo Account Quick Access & Credentials helper */}
              <div className="pt-3 border-top">
                {/* Stored Accounts in LocalStorage */}
                {registeredUsers.length > 0 && (
                  <div className="bg-light p-3 rounded-3 mb-3 border">
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-bold small text-dark">
                        <i className="bi bi-hdd-network-fill text-warning me-1"></i> Saved Accounts in LocalStorage ({registeredUsers.length})
                      </span>
                      <span className="badge bg-success text-white small" style={{ fontSize: "0.65rem" }}>LocalStorage</span>
                    </div>

                    <div className="d-flex flex-column gap-2 mb-2" style={{ maxHeight: "140px", overflowY: "auto" }}>
                      {registeredUsers.map((user) => (
                        <div
                          key={user.id}
                          onClick={() => handleSelectAccount(user)}
                          className="d-flex align-items-center justify-content-between p-2 rounded bg-white border cursor-pointer hover-shadow small"
                          style={{ cursor: "pointer", transition: "all 0.2s" }}
                          title="Click to fill credentials"
                        >
                          <div className="text-truncate me-2">
                            <div className="fw-bold text-dark text-truncate" style={{ fontSize: "0.82rem" }}>
                              {user.name}
                            </div>
                            <div className="text-muted text-truncate" style={{ fontSize: "0.75rem" }}>
                              {user.email}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-outline-warning btn-sm py-0 px-2 fw-semibold"
                            style={{ fontSize: "0.7rem", whiteSpace: "nowrap" }}
                          >
                            Auto-Fill
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  variant="outline-primary"
                  size="sm"
                  className="w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  onClick={handleQuickDemo}
                  disabled={loading}
                  id="btn-demo-login"
                >
                  <i className="bi bi-lightning-charge text-warning"></i>
                  <span>1-Click Primary Demo Login</span>
                </Button>
              </div>

              {/* Link to Signup */}
              <div className="text-center mt-4 pt-3 border-top">
                <p className="text-muted small mb-0">
                  Don't have a BikeRide account?{" "}
                  <Link to="/signup" className="text-warning fw-bold text-decoration-none">
                    Create New Account
                  </Link>
                </p>
              </div>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
