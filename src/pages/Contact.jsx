import React, { useState } from "react";
import { Container, Row, Col, Card, Form, Button, Alert } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function ContactPage({ onShowToast }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSending(true);

    setTimeout(() => {
      setIsSending(false);
      setSubmitted(true);
      if (onShowToast) {
        onShowToast({
          title: "Message Sent! ✉️",
          message: "Thank you for contacting BikeRide. Our team will get in touch shortly.",
          variant: "success"
        });
      }
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
      });
    }, 800);
  };

  return (
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)" }} id="contact-page-container">
      <Container>
        {/* Header */}
        <div className="text-center mb-5">
          <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
            <Link to="/" className="text-decoration-none text-muted small">
              <i className="bi bi-house-door me-1"></i> Home
            </Link>
            <span className="text-muted small">/</span>
            <span className="text-warning small fw-semibold">Contact Us</span>
          </div>
          <h2 className="section-title">Get in Touch with BikeRide</h2>
          <div className="accent-divider"></div>
          <p className="section-subtitle">
            Have questions about bike rentals, long-term plans, or pickup stations? We're here 24/7.
          </p>
        </div>

        <Row className="g-4 mb-5">
          {/* Contact Details Column */}
          <Col lg={4}>
            <Card className="border-0 shadow-sm rounded-3 h-100 p-4" style={{ backgroundColor: "#1A2B48", color: "#fff" }}>
              <h4 className="fw-bold text-white mb-4">Rental Hub Details</h4>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="bg-warning text-dark p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "42px", height: "42px" }}>
                  <i className="bi bi-geo-alt-fill fs-5"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Central Hub Address</h6>
                  <p className="text-white-50 small mb-0">
                    Gandhipuram Central Station,<br />
                    Near Cross Cut Road, Coimbatore, Tamil Nadu 641012
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="bg-warning text-dark p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "42px", height: "42px" }}>
                  <i className="bi bi-telephone-fill fs-5"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Direct Phone Lines</h6>
                  <p className="text-white-50 small mb-0">
                    Support: +91 98765 43210<br />
                    Helpline: +91 422 234 5678
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mb-4">
                <div className="bg-warning text-dark p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "42px", height: "42px" }}>
                  <i className="bi bi-envelope-fill fs-5"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Email Inquiries</h6>
                  <p className="text-white-50 small mb-0">
                    support@bikeride.in<br />
                    bookings@bikeride.in
                  </p>
                </div>
              </div>

              <div className="d-flex align-items-start gap-3 mt-auto pt-3 border-top border-secondary">
                <div className="bg-warning text-dark p-2 rounded-circle d-flex align-items-center justify-content-center" style={{ width: "42px", height: "42px" }}>
                  <i className="bi bi-clock-fill fs-5"></i>
                </div>
                <div>
                  <h6 className="fw-bold mb-1 text-white">Operating Hours</h6>
                  <p className="text-white-50 small mb-0">
                    Monday – Sunday: 6:00 AM – 11:00 PM<br />
                    24/7 Roadside Assistance
                  </p>
                </div>
              </div>
            </Card>
          </Col>

          {/* Contact Form Column */}
          <Col lg={8}>
            <Card className="border-0 shadow-sm rounded-3 p-4 bg-white">
              <h4 className="fw-bold mb-3" style={{ color: "var(--primary-color)" }}>
                Send Us a Message
              </h4>

              {submitted && (
                <Alert variant="success" dismissible onClose={() => setSubmitted(false)} className="mb-4">
                  <i className="bi bi-check-circle-fill me-2"></i>
                  Your message has been sent successfully. Our support desk will reach back within 2 hours.
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group controlId="contact-name">
                      <Form.Label className="small fw-semibold">Your Name <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        required
                        placeholder="e.g. Anand Kumar"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="contact-email">
                      <Form.Label className="small fw-semibold">Email Address <span className="text-danger">*</span></Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        required
                        placeholder="e.g. anand@example.com"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row className="g-3 mb-3">
                  <Col md={6}>
                    <Form.Group controlId="contact-phone">
                      <Form.Label className="small fw-semibold">Phone Number</Form.Label>
                      <Form.Control
                        type="tel"
                        name="phone"
                        placeholder="e.g. 9876543210"
                        value={formData.phone}
                        onChange={handleChange}
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="contact-subject">
                      <Form.Label className="small fw-semibold">Subject <span className="text-danger">*</span></Form.Label>
                      <Form.Select
                        name="subject"
                        required
                        value={formData.subject}
                        onChange={handleChange}
                      >
                        <option value="">Choose inquiry subject...</option>
                        <option value="Rental Query">Rental Booking Query</option>
                        <option value="Long Term Rental">Weekly / Monthly Plan</option>
                        <option value="Station Pickup">Station Pickup & Drop Info</option>
                        <option value="Damage / Breakdown">Roadside / Breakdown Support</option>
                        <option value="Other">Other Question</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4" controlId="contact-message">
                  <Form.Label className="small fw-semibold">Message <span className="text-danger">*</span></Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    name="message"
                    required
                    placeholder="Tell us how we can assist you with your bike booking..."
                    value={formData.message}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="accent"
                  className="btn-accent px-4 py-2 fw-bold d-inline-flex align-items-center gap-2"
                  disabled={isSending}
                >
                  {isSending ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-fill"></i>
                      <span>Send Message</span>
                    </>
                  )}
                </Button>
              </Form>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
