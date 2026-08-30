import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Form, InputGroup, Button, Alert, Badge } from "react-bootstrap";
import { Link } from "react-router-dom";
import BikeCard from "../components/BikeCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { getBikes } from "../services/api.js";

const BIKE_TYPES = ["All Types", "Cruiser", "Sports", "Scooter", "Commuter", "Adventure"];

export default function BikesPage() {
  const [bikes, setBikes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [sortBy, setSortBy] = useState("default");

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
      console.error("Bikes page fetch error:", err);
      setApiError("Unable to load live bike data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBikeData();
  }, []);

  const filteredBikes = useMemo(() => {
    let result = [...bikes];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          (b.brand && b.brand.toLowerCase().includes(q)) ||
          (b.type && b.type.toLowerCase().includes(q))
      );
    }

    if (selectedType !== "All Types") {
      result = result.filter((b) => b.type === selectedType);
    }

    if (availabilityFilter === "available") {
      result = result.filter((b) => b.available === true);
    } else if (availabilityFilter === "booked") {
      result = result.filter((b) => b.available === false);
    }

    result = result.filter((b) => (b.pricePerDay || 0) <= maxPrice);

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
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)" }} id="bikes-page-container">
      <Container>
        {/* Page Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <Link to="/" className="text-decoration-none text-muted small">
                <i className="bi bi-house-door me-1"></i> Home
              </Link>
              <span className="text-muted small">/</span>
              <span className="text-warning small fw-semibold">Bikes Fleet</span>
            </div>
            <h2 className="fw-bold mb-1" style={{ color: "var(--primary-color)" }}>
              Explore Available Bikes
            </h2>
            <p className="text-muted small mb-0">
              Pick from our collection of cruisers, sports bikes, and fuel-efficient scooters with instant booking.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="badge bg-warning text-dark px-3 py-2 fw-semibold">
              <i className="bi bi-shield-check me-1"></i> 100% Verified Fleet
            </span>
          </div>
        </div>

        {/* API Error / Fallback Banner */}
        {apiError && (
          <Alert variant="warning" className="d-flex justify-content-between align-items-center mb-4 rounded-3 shadow-sm" id="bikes-api-error-alert">
            <div className="d-flex align-items-center gap-2">
              <i className="bi bi-exclamation-triangle-fill text-warning fs-5"></i>
              <div>
                <strong>Notice:</strong> {apiError} Showing verified local fleet inventory.
              </div>
            </div>
            <Button variant="outline-dark" size="sm" onClick={fetchBikeData}>
              <i className="bi bi-arrow-clockwise me-1"></i> Retry Live Sync
            </Button>
          </Alert>
        )}

        {/* Filter & Search Bar */}
        <div className="filter-card mb-4" id="bikes-page-filter-bar">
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
                  id="search-bike-input-page"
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
                id="filter-price-range-page"
              />
            </Col>

            {/* Availability Filter */}
            <Col lg={2} sm={6}>
              <Form.Select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="form-select"
                id="filter-availability-select-page"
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
                id="filter-sort-select-page"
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
                id={`filter-pill-page-${type.toLowerCase().replace(/\s+/g, "-")}`}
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
          <LoadingSpinner message="Fetching bikes fleet..." />
        ) : filteredBikes.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-3 border shadow-sm">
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
            >
              Reset All Filters
            </Button>
          </div>
        ) : (
          <Row className="g-4" id="bikes-grid-page">
            {filteredBikes.map((bike) => (
              <Col key={bike.id} lg={3} md={6} xs={12} className="d-flex">
                <BikeCard bike={bike} />
              </Col>
            ))}
          </Row>
        )}
      </Container>
    </div>
  );
}
