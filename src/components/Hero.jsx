import React, { useState } from "react";
import { Container, Row, Col, Form, Button } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";

export default function Hero({ onQuickSearch }) {
  const navigate = useNavigate();
  const [location, setLocation] = useState("Coimbatore, Tamil Nadu");
  const [pickupDate, setPickupDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [returnDate, setReturnDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    return tomorrow.toISOString().split("T")[0];
  });

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onQuickSearch) {
      onQuickSearch({ location, pickupDate, returnDate });
    }
    navigate("/bikes");
  };

  return (
    <div className="hero-wrapper" id="home-hero">
      <div className="hero-pattern"></div>
      <Container className="position-relative">
        <Row className="align-items-center gy-5">
          {/* Left Column: Heading & CTA */}
          <Col lg={7}>
            <div className="hero-badge animate-fade-in">
              <i className="bi bi-shield-fill-check"></i>
              <span>Verified Fleet • Instant Booking • No Hidden Charges</span>
            </div>

            <h1 className="hero-title animate-fade-in" id="hero-heading">
              Ride Your Way, <br />
              <span style={{ color: "var(--accent-color)" }}>Anytime, Anywhere</span>
            </h1>

            <p className="hero-subtitle animate-fade-in" id="hero-subtitle">
              Rent premium bikes at affordable prices and explore the city freely. Choose from our verified fleet of cruisers, sports bikes, and scooters with doorstep delivery options.
            </p>

            <div className="d-flex flex-wrap gap-3 mb-4 animate-fade-in">
              <Button
                as={Link}
                to="/bikes"
                variant="accent"
                className="btn-accent px-4 py-3 d-flex align-items-center gap-2"
                id="hero-explore-btn"
              >
                <i className="bi bi-compass-fill"></i>
                <span>Explore Bikes</span>
              </Button>

              <Button
                as={Link}
                to="/booking"
                variant="outline-light"
                className="px-4 py-3 fw-bold rounded-2 d-flex align-items-center gap-2"
                id="hero-book-ride-btn"
              >
                <i className="bi bi-calendar-plus-fill"></i>
                <span>Book Your Ride</span>
              </Button>
            </div>

            {/* Micro stats banner */}
            <div className="d-flex flex-wrap gap-4 pt-2 border-top border-secondary-subtle border-opacity-25 text-white-50 small">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-warning"></i>
                <span>50+ Bike Models</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-warning"></i>
                <span>Complimentary Helmet</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-warning"></i>
                <span>24/7 Roadside Assistance</span>
              </div>
            </div>
          </Col>

          {/* Right Column: Quick Booking/Search Panel */}
          <Col lg={5}>
            <div className="hero-search-card animate-fade-in" id="hero-search-box">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <div className="d-flex align-items-center gap-2">
                  <span className="fs-4 text-warning">🔍</span>
                  <h4 className="mb-0 fw-bold" style={{ color: "var(--primary-color)", fontSize: "1.2rem" }}>
                    Quick Search & Book
                  </h4>
                </div>
                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                  Instant Availability
                </span>
              </div>

              <Form onSubmit={handleSearchSubmit}>
                <Form.Group className="mb-3" controlId="hero-location-select">
                  <Form.Label>
                    <i className="bi bi-geo-alt me-1 text-warning"></i> Pickup Location
                  </Form.Label>
                  <Form.Select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="form-select"
                  >
                    <option value="Coimbatore - Gandhipuram Hub">Coimbatore - Gandhipuram Hub</option>
                    <option value="Coimbatore - RS Puram Central">Coimbatore - RS Puram Central</option>
                    <option value="Coimbatore - Airport Terminal (CJB)">Coimbatore - Airport Terminal (CJB)</option>
                    <option value="Coimbatore - Railway Station Junction">Coimbatore - Railway Station Junction</option>
                    <option value="Chennai - T. Nagar Station">Chennai - T. Nagar Station</option>
                    <option value="Bangalore - Koramangala Hub">Bangalore - Koramangala Hub</option>
                  </Form.Select>
                </Form.Group>

                <Row className="g-2 mb-3">
                  <Col sm={6}>
                    <Form.Group controlId="hero-pickup-date-input">
                      <Form.Label>
                        <i className="bi bi-calendar-event me-1 text-warning"></i> Pickup Date
                      </Form.Label>
                      <Form.Control
                        type="date"
                        value={pickupDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="form-control"
                      />
                    </Form.Group>
                  </Col>
                  <Col sm={6}>
                    <Form.Group controlId="hero-return-date-input">
                      <Form.Label>
                        <i className="bi bi-calendar-check me-1 text-warning"></i> Return Date
                      </Form.Label>
                      <Form.Control
                        type="date"
                        value={returnDate}
                        min={pickupDate || new Date().toISOString().split("T")[0]}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="form-control"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Button
                  type="submit"
                  variant="primary"
                  className="w-100 btn-primary-custom py-2 fw-bold text-uppercase letter-spacing-1 d-flex align-items-center justify-content-center gap-2"
                  id="hero-search-submit-btn"
                >
                  <i className="bi bi-search"></i>
                  <span>Search Bikes</span>
                </Button>

                <p className="text-center text-muted small mt-2 mb-0" style={{ fontSize: "0.75rem" }}>
                  <i className="bi bi-info-circle me-1"></i> Lowest rate guarantee starting at ₹500/day
                </p>
              </Form>
            </div>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
