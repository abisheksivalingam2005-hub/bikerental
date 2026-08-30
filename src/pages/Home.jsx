import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Form, InputGroup, Button, Alert, Badge } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import Hero from "../components/Hero.jsx";
import BikeCard from "../components/BikeCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { getBikes } from "../services/api.js";

const BIKE_TYPES = ["All Types", "Cruiser", "Sports", "Scooter", "Commuter", "Adventure"];

export default function Home() {
  const navigate = useNavigate();
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [availabilityFilter, setAvailabilityFilter] = useState("all"); // 'all' | 'available' | 'booked'
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState("default"); // 'default' | 'price-low' | 'price-high' | 'name-asc' | 'rating'

  // Fetch bikes on mount
  const fetchBikeData = async () => {
    setLoading(true);
    setApiError(null);
    try {
      const response = await getBikes();
      setBikes(response.bikes);
      if (response.isFallback && response.error) {
        setApiError(response.error);
      }
    } catch (err) {
      console.error("Home page fetch error:", err);
      setApiError("Unable to load live bike data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBikeData();
  }, []);

  // Quick search handler from Hero component
  const handleQuickSearch = ({ location, pickupDate, returnDate }) => {
    // Scroll smoothly to bikes section
    const bikesElem = document.getElementById("bikes");
    if (bikesElem) {
      bikesElem.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filter and Sort Bikes
  const filteredBikes = useMemo(() => {
    let result = [...bikes];

    // Search by name / brand
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          (b.brand && b.brand.toLowerCase().includes(q)) ||
          (b.type && b.type.toLowerCase().includes(q))
      );
    }

    // Filter by type
    if (selectedType !== "All Types") {
      result = result.filter((b) => b.type === selectedType);
    }

    // Filter by availability
    if (availabilityFilter === "available") {
      result = result.filter((b) => b.available === true);
    } else if (availabilityFilter === "booked") {
      result = result.filter((b) => b.available === false);
    }

    // Filter by max price
    result = result.filter((b) => (b.pricePerDay || 0) <= maxPrice);

    // Sorting
    if (sortBy === "price-low") {
      result.sort((a, b) => (a.pricePerDay || 0) - (b.pricePerDay || 0));
    } else if (sortBy === "price-high") {
      result.sort((a, b) => (b.pricePerDay || 0) - (a.pricePerDay || 0));
    } else if (sortBy === "name-asc") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "rating") {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [bikes, searchQuery, selectedType, availabilityFilter, maxPrice, sortBy]);

  return (
    <div className="home-page-container">
      {/* 1. Hero Section */}
      <Hero onQuickSearch={handleQuickSearch} />

      {/* 2. Search, Filter & Popular Bikes Section */}
      <section className="py-5" id="bikes">
        <Container>
          <div className="text-center mb-4">
            <h2 className="section-title" id="bikes-section-title">
              Our Premium Fleet
            </h2>
            <div className="accent-divider"></div>
            <p className="section-subtitle">
              Choose from high-performance cruisers, supersports, and comfortable city commuters. All bikes are thoroughly sanitized and maintained.
            </p>
            <div className="mt-3">
              <Button
                as={Link}
                to="/bikes"
                variant="outline-warning"
                className="btn-sm px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
                id="btn-view-all-bikes-page"
              >
                <i className="bi bi-grid-fill"></i>
                <span>Open Dedicated Fleet Page</span>
                <i className="bi bi-arrow-right"></i>
              </Button>
            </div>
          </div>

          {/* API Error / Fallback Banner if applicable */}
          {apiError && (
            <Alert variant="warning" className="d-flex justify-content-between align-items-center mb-4 rounded-3 shadow-sm" id="api-error-alert">
              <div className="d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-triangle-fill text-warning fs-5"></i>
                <div>
                  <strong>Notice:</strong> {apiError} Showing verified local fleet inventory.
                </div>
              </div>
              <Button variant="outline-dark" size="sm" onClick={fetchBikeData} id="btn-retry-api">
                <i className="bi bi-arrow-clockwise me-1"></i> Retry Live Sync
              </Button>
            </Alert>
          )}

          {/* Filter & Search Bar */}
          <div className="filter-card mb-4" id="fleet-filter-bar">
            <Row className="g-3 align-items-center">
              {/* Search input */}
              <Col lg={4} md={6}>
                <InputGroup>
                  <InputGroup.Text className="bg-white border-end-0 text-muted">
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search bike by name or brand..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-start-0 ps-0"
                    id="search-bike-input"
                  />
                  {searchQuery && (
                    <Button
                      variant="outline-secondary"
                      className="border-start-0"
                      onClick={() => setSearchQuery("")}
                    >
                      <i className="bi bi-x"></i>
                    </Button>
                  )}
                </InputGroup>
              </Col>

              {/* Price Range Slider */}
              <Col lg={3} md={6}>
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>Max Price:</span>
                  <strong className="text-warning">₹{maxPrice}/day</strong>
                </div>
                <Form.Range
                  min={1000}
                  max={3000}
                  step={100}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  id="filter-price-range"
                />
              </Col>

              {/* Availability Filter */}
              <Col lg={2} sm={6}>
                <Form.Select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  className="form-select"
                  id="filter-availability-select"
                >
                  <option value="all">All Availability</option>
                  <option value="available">Available Only</option>
                  <option value="booked">Booked Only</option>
                </Form.Select>
              </Col>

              {/* Sort selector */}
              <Col lg={3} sm={6}>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                  id="filter-sort-select"
                >
                  <option value="default">Sort by: Featured</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="rating">Highest Rated</option>
                </Form.Select>
              </Col>
            </Row>

            {/* Type Quick Pills */}
            <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top align-items-center">
              <span className="small fw-semibold text-muted me-2">Category:</span>
              {BIKE_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`type-pill ${selectedType === type ? "active" : ""}`}
                  onClick={() => setSelectedType(type)}
                  id={`filter-pill-${type.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {type}
                </button>
              ))}

              <span className="ms-auto small text-muted font-monospace">
                Showing {filteredBikes.length} of {bikes.length} bikes
              </span>
            </div>
          </div>

          {/* Bike Cards Grid */}
          {loading ? (
            <LoadingSpinner message="Fetching verified bikes..." />
          ) : filteredBikes.length === 0 ? (
            <div className="text-center py-5 bg-white rounded-3 border">
              <i className="bi bi-search fs-1 text-muted d-block mb-3"></i>
              <h5 className="fw-bold text-dark">No bikes found matching your criteria</h5>
              <p className="text-muted small mb-3">
                Try adjusting your search query, price filter, or category selector.
              </p>
              <Button
                variant="outline-primary"
                size="sm"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedType("All Types");
                  setAvailabilityFilter("all");
                  setMaxPrice(3000);
                  setSortBy("default");
                }}
                id="btn-reset-filters"
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <Row className="g-4" id="bikes-grid">
              {filteredBikes.map((bike) => (
                <Col key={bike.id} lg={3} md={6} xs={12} className="d-flex">
                  <BikeCard bike={bike} />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* 3. Why Choose BikeRide */}
      <section className="py-5 bg-white border-top border-bottom" id="why-choose-us">
        <Container>
          <div className="text-center mb-5">
            <h2 className="section-title">Why Choose BikeRide</h2>
            <div className="accent-divider"></div>
            <p className="section-subtitle">
              We provide the most reliable, cost-effective, and hassle-free two-wheeler rental experience.
            </p>
          </div>

          <Row className="g-4">
            <Col lg={3} md={6}>
              <div className="feature-card" id="feature-card-pricing">
                <div className="feature-icon-wrapper">
                  <i className="bi bi-tag-fill"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Affordable Pricing</h5>
                <p className="text-muted small mb-0">
                  Transparent pricing with no hidden charges. Flexible hourly, daily, and weekly discount packages.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="feature-card" id="feature-card-verified">
                <div className="feature-icon-wrapper">
                  <i className="bi bi-shield-check"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Verified Bikes</h5>
                <p className="text-muted small mb-0">
                  Well-maintained, dealer-serviced bikes with complete safety certifications and roadside insurance.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="feature-card" id="feature-card-booking">
                <div className="feature-icon-wrapper">
                  <i className="bi bi-cursor-fill"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Easy Booking</h5>
                <p className="text-muted small mb-0">
                  Book your bike in just a few clicks with instant confirmation and minimal documentation.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="feature-card" id="feature-card-support">
                <div className="feature-icon-wrapper">
                  <i className="bi bi-headset"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">24/7 Support</h5>
                <p className="text-muted small mb-0">
                  Our dedicated roadside assistance and customer support team is always ready to assist you.
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* 4. How It Works */}
      <section className="py-5" id="how-it-works">
        <Container>
          <div className="text-center mb-5">
            <h2 className="section-title">How It Works</h2>
            <div className="accent-divider"></div>
            <p className="section-subtitle">
              Rent your dream ride in 4 simple and intuitive steps.
            </p>
          </div>

          <Row className="g-4">
            <Col lg={3} md={6}>
              <div className="step-card" id="step-card-1">
                <div className="step-number">01</div>
                <div className="step-icon">
                  <i className="bi bi-bicycle"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Choose Your Bike</h5>
                <p className="text-muted small mb-0">
                  Browse our extensive collection of bikes and pick the model that best matches your trip requirements.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="step-card" id="step-card-2">
                <div className="step-number">02</div>
                <div className="step-icon">
                  <i className="bi bi-geo-alt"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Select Date & Location</h5>
                <p className="text-muted small mb-0">
                  Specify your preferred pickup station, pickup date, and expected return time.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="step-card" id="step-card-3">
                <div className="step-number">03</div>
                <div className="step-icon">
                  <i className="bi bi-file-earmark-check"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Confirm Booking</h5>
                <p className="text-muted small mb-0">
                  Fill in rider details and confirm reservation. You will instantly receive your booking reference and email.
                </p>
              </div>
            </Col>

            <Col lg={3} md={6}>
              <div className="step-card" id="step-card-4">
                <div className="step-number">04</div>
                <div className="step-icon">
                  <i className="bi bi-emoji-smile"></i>
                </div>
                <h5 className="fw-bold mb-2 text-dark">Enjoy Your Ride</h5>
                <p className="text-muted small mb-0">
                  Collect the sanitized bike along with complimentary helmet from the station and hit the open road!
                </p>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* 5. Call To Action (CTA) */}
      <section className="py-5">
        <Container>
          <div className="cta-section text-center text-lg-start" id="home-cta">
            <Row className="align-items-center gy-4">
              <Col lg={8}>
                <h2 className="fw-bold mb-2 text-white" style={{ fontSize: "2.2rem" }}>
                  Ready to Start Your Ride?
                </h2>
                <p className="text-white-50 mb-0 fs-6">
                  Choose your perfect bike and explore without limits. Special discounts available on weekend bookings.
                </p>
              </Col>
              <Col lg={4} className="text-lg-end">
                <Button
                  as={Link}
                  to="/booking"
                  variant="accent"
                  className="btn-accent px-4 py-3 fw-bold fs-6 d-inline-flex align-items-center gap-2"
                  id="btn-cta-book-now"
                >
                  <i className="bi bi-key-fill"></i>
                  <span>Book Your Bike</span>
                </Button>
              </Col>
            </Row>
          </div>
        </Container>
      </section>
    </div>
  );
}
