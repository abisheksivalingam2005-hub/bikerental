import React from "react";
import { Container, Row, Col } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bikeride-footer" id="contact">
      <Container>
        <Row className="gy-4">
          {/* Brand Column */}
          <Col lg={4} md={6}>
            <div className="footer-brand">
              <span className="fs-3">🏍️</span>
              <span>BikeRide</span>
            </div>
            <p className="text-secondary-subtle small mb-4" style={{ maxWidth: "320px", color: "#94a3b8" }}>
              Your trusted bike rental partner. Rent premium motorcycles, sports bikes, and scooters at affordable daily rates with zero hassle.
            </p>
            <div className="d-flex gap-2">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Facebook" id="footer-fb-link">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Instagram" id="footer-ig-link">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="Twitter" id="footer-tw-link">
                <i className="bi bi-twitter-x"></i>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-btn" aria-label="LinkedIn" id="footer-li-link">
                <i className="bi bi-linkedin"></i>
              </a>
            </div>
          </Col>

          {/* Quick Links */}
          <Col lg={2} md={6} sm={6}>
            <h6 className="footer-heading">Quick Links</h6>
            <Link to="/" onClick={scrollToTop} className="footer-link" id="footer-link-home">
              <i className="bi bi-chevron-right small me-1"></i> Home
            </Link>
            <Link to="/bikes" onClick={scrollToTop} className="footer-link" id="footer-link-bikes">
              <i className="bi bi-chevron-right small me-1"></i> Bikes Fleet
            </Link>
            <Link to="/booking" onClick={scrollToTop} className="footer-link" id="footer-link-booking">
              <i className="bi bi-chevron-right small me-1"></i> Book Now
            </Link>
            <Link to="/my-bookings" onClick={scrollToTop} className="footer-link" id="footer-link-my-bookings">
              <i className="bi bi-chevron-right small me-1"></i> My Bookings
            </Link>
            <Link to="/login" onClick={scrollToTop} className="footer-link" id="footer-link-login">
              <i className="bi bi-chevron-right small me-1"></i> Rider Login
            </Link>
            <Link to="/signup" onClick={scrollToTop} className="footer-link" id="footer-link-signup">
              <i className="bi bi-chevron-right small me-1"></i> Create Account
            </Link>
          </Col>

          {/* Services */}
          <Col lg={3} md={6} sm={6}>
            <h6 className="footer-heading">Services</h6>
            <div className="footer-link"><i className="bi bi-check2 text-warning me-1"></i> Bike Rental</div>
            <div className="footer-link"><i className="bi bi-check2 text-warning me-1"></i> Daily Rental</div>
            <div className="footer-link"><i className="bi bi-check2 text-warning me-1"></i> Weekly Rental</div>
            <div className="footer-link"><i className="bi bi-check2 text-warning me-1"></i> Long-Term Rental</div>
            <div className="footer-link"><i className="bi bi-check2 text-warning me-1"></i> Helmet & Gear Included</div>
          </Col>

          {/* Contact Details */}
          <Col lg={3} md={6}>
            <h6 className="footer-heading">Contact Us</h6>
            <div className="d-flex align-items-start gap-2 mb-2 text-secondary-subtle small" style={{ color: "#94a3b8" }}>
              <i className="bi bi-geo-alt-fill text-warning mt-1"></i>
              <span>Coimbatore, Tamil Nadu, India - 641001</span>
            </div>
            <div className="d-flex align-items-center gap-2 mb-2 text-secondary-subtle small" style={{ color: "#94a3b8" }}>
              <i className="bi bi-telephone-fill text-warning"></i>
              <a href="tel:+919876543210" className="text-decoration-none text-reset" id="footer-phone-link">
                +91 98765 43210
              </a>
            </div>
            <div className="d-flex align-items-center gap-2 mb-3 text-secondary-subtle small" style={{ color: "#94a3b8" }}>
              <i className="bi bi-envelope-fill text-warning"></i>
              <a href="mailto:support@bikeride.com" className="text-decoration-none text-reset" id="footer-email-link">
                support@bikeride.com
              </a>
            </div>
            <div className="d-flex align-items-center gap-2 text-white-50 small">
              <i className="bi bi-clock-fill text-warning"></i>
              <span>Mon - Sun: 07:00 AM - 10:00 PM</span>
            </div>
          </Col>
        </Row>

        {/* Copyright */}
        <div className="footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center text-center text-md-start">
          <p className="mb-2 mb-md-0 text-secondary-subtle" style={{ color: "#94a3b8" }}>
            © 2026 <strong>BikeRide</strong>. All Rights Reserved.
          </p>
          <div className="d-flex gap-3 small text-secondary-subtle" style={{ color: "#94a3b8" }}>
            <span>Privacy Policy</span>
            <span>•</span>
            <span>Terms of Service</span>
            <span>•</span>
            <span>Safety Guidelines</span>
          </div>
        </div>
      </Container>
    </footer>
  );
}
