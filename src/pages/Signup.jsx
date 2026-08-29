import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup } from "react-bootstrap";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Signup({ onShowToast }) {
  const { signup, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    dlNumber: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect to home
  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
    if (error) setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation checks
    if (!formData.name.trim() || formData.name.trim().length < 3) {
      setError("Please enter your full legal name (at least 3 characters).");
      return;
    }

    if (!formData.email.trim() || !formData.email.includes("@")) {
      setError("Please provide a valid email address.");
      return;
    }

    if (!formData.phone.trim() || formData.phone.trim().length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please re-enter your password.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("Please agree to the BikeRide Rental Terms & Safety Policy.");
      return;
    }

    setLoading(true);

    try {
      const res = await signup(formData);
      if (onShowToast) {
        onShowToast({
          title: "Account Saved in LocalStorage! 🎉",
          message: `Welcome, ${res.user.name}! Your account has been saved locally in your browser.`,
          variant: "success"
        });
      }
      navigate("/bikes", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)", minHeight: "85vh" }} id="signup-page-wrapper">
      <Container>
        <Row className="justify-content-center">
          <Col lg={6} md={8} sm={11}>
            {/* Top header */}
            <div className="text-center mb-4">
              <Link to="/" className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-2">
                <i className="bi bi-house-door"></i> Back to Home
              </Link>
              <div className="d-flex align-items-center justify-content-center gap-2 mb-1">
                <span className="fs-3">🏍️</span>
                <h3 className="fw-bold mb-0" style={{ color: "var(--primary-color)" }}>
                  Create BikeRide Account
                </h3>
              </div>
              <p className="text-muted small mb-0">
                Join thousands of riders in Coimbatore. Book bikes faster with stored rider profile and instant verification.
              </p>
            </div>

            <Card className="border-0 shadow-sm rounded-4 p-4 bg-white" id="signup-card">
              {error && (
                <Alert variant="danger" dismissible onClose={() => setError(null)} className="py-2 px-3 small">
                  <i className="bi bi-exclamation-octagon-fill me-2"></i>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit} id="signup-form">
                {/* Full Name */}
                <Form.Group className="mb-3" controlId="signup-name">
                  <Form.Label className="small fw-semibold">
                    Full Legal Name <span className="text-danger">*</span>
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 text-muted">
                      <i className="bi bi-person"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      name="name"
                      required
                      placeholder="e.g. Abishek Sivalingam"
                      value={formData.name}
                      onChange={handleChange}
                      className="border-start-0"
                    />
                  </InputGroup>
                </Form.Group>

                {/* Email and Phone */}
                <Row className="g-3 mb-3">
                  <Col sm={6}>
                    <Form.Group controlId="signup-email">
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
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>

                  <Col sm={6}>
                    <Form.Group controlId="signup-phone">
                      <Form.Label className="small fw-semibold">
                        Phone Number <span className="text-danger">*</span>
                      </Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-light border-end-0 text-muted">
                          <i className="bi bi-phone"></i>
                        </InputGroup.Text>
                        <Form.Control
                          type="tel"
                          name="phone"
                          required
                          placeholder="e.g. 9876543210"
                          value={formData.phone}
                          onChange={handleChange}
                          className="border-start-0"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Driving License Number */}
                <Form.Group className="mb-3" controlId="signup-dl">
                  <Form.Label className="small fw-semibold">
                    Driving License Number (DL No.) <span className="text-muted fw-normal">(Optional now, needed at pickup)</span>
                  </Form.Label>
                  <InputGroup>
                    <InputGroup.Text className="bg-light border-end-0 text-muted">
                      <i className="bi bi-card-heading"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      name="dlNumber"
                      placeholder="e.g. TN38 20220009876"
                      value={formData.dlNumber}
                      onChange={handleChange}
                      className="border-start-0"
                    />
                  </InputGroup>
                  <Form.Text className="text-muted small">
                    Helps speed up your bike handover at the pickup station.
                  </Form.Text>
                </Form.Group>

                {/* Password & Confirm Password */}
                <Row className="g-3 mb-3">
                  <Col sm={6}>
                    <Form.Group controlId="signup-password">
                      <Form.Label className="small fw-semibold">
                        Password <span className="text-danger">*</span>
                      </Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-light border-end-0 text-muted">
                          <i className="bi bi-lock"></i>
                        </InputGroup.Text>
                        <Form.Control
                          type={showPassword ? "text" : "password"}
                          name="password"
                          required
                          placeholder="Min 6 chars"
                          value={formData.password}
                          onChange={handleChange}
                          className="border-start-0"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>

                  <Col sm={6}>
                    <Form.Group controlId="signup-confirm-password">
                      <Form.Label className="small fw-semibold">
                        Confirm Password <span className="text-danger">*</span>
                      </Form.Label>
                      <InputGroup>
                        <InputGroup.Text className="bg-light border-end-0 text-muted">
                          <i className="bi bi-lock-fill"></i>
                        </InputGroup.Text>
                        <Form.Control
                          type={showPassword ? "text" : "password"}
                          name="confirmPassword"
                          required
                          placeholder="Re-enter password"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          className="border-start-0"
                        />
                      </InputGroup>
                    </Form.Group>
                  </Col>
                </Row>

                {/* Show Password Toggle & Terms */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <Form.Check
                    type="checkbox"
                    id="signup-agree-terms"
                    name="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={handleChange}
                    label={<span className="small text-muted">I agree to BikeRide terms & safety rules</span>}
                  />

                  <button
                    type="button"
                    className="btn btn-link p-0 text-muted small text-decoration-none"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`bi bi-eye${showPassword ? "-slash" : ""} me-1`}></i>
                    {showPassword ? "Hide password" : "Show password"}
                  </button>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  variant="accent"
                  className="btn-accent w-100 py-2 fw-bold d-flex align-items-center justify-content-center gap-2 mb-3"
                  disabled={loading}
                  id="btn-signup-submit"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span>
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-person-check-fill"></i>
                      <span>Create Account & Start Riding</span>
                    </>
                  )}
                </Button>
              </Form>

              {/* Link to Login */}
              <div className="text-center mt-3 pt-3 border-top">
                <p className="text-muted small mb-0">
                  Already have an account?{" "}
                  <Link to="/login" className="text-warning fw-bold text-decoration-none">
                    Log In Here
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
