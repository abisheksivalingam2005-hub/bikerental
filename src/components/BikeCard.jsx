import React from "react";
import { Card, Button, Badge } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

export default function BikeCard({ bike }) {
  const navigate = useNavigate();

  const handleBooking = (e) => {
    e.stopPropagation();
    navigate(`/booking?id=${encodeURIComponent(bike.id)}`);
  };

  const handleViewDetails = () => {
    navigate(`/booking?id=${encodeURIComponent(bike.id)}`);
  };

  return (
    <Card className="bike-card" id={`bike-card-${bike.id}`}>
      {/* Image Container */}
      <div className="bike-card-img-wrapper" onClick={handleViewDetails} style={{ cursor: "pointer" }}>
        <img
          src={bike.image}
          alt={bike.name}
          className="bike-card-img"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80";
          }}
        />

        {/* Status Badge */}
        {bike.available ? (
          <Badge bg="success" className="bike-card-badge shadow-sm" id={`badge-available-${bike.id}`}>
            <i className="bi bi-check-circle-fill me-1"></i> Available
          </Badge>
        ) : (
          <Badge bg="danger" className="bike-card-badge shadow-sm" id={`badge-unavailable-${bike.id}`}>
            <i className="bi bi-x-circle-fill me-1"></i> Booked
          </Badge>
        )}

        {/* Bike Type Tag */}
        <span className="bike-card-type-tag">
          {bike.type || "Motorcycle"}
        </span>
      </div>

      {/* Card Body */}
      <Card.Body className="bike-card-body">
        <div className="d-flex justify-content-between align-items-start mb-1">
          <span className="text-uppercase fw-bold text-muted" style={{ fontSize: "0.72rem", letterSpacing: "0.5px" }}>
            {bike.brand || "BikeRide"}
          </span>
          {bike.rating && (
            <span className="badge bg-light text-dark border d-flex align-items-center gap-1 font-monospace" style={{ fontSize: "0.7rem" }}>
              <i className="bi bi-star-fill text-warning"></i> {bike.rating}
            </span>
          )}
        </div>

        <h5
          className="bike-title mb-2"
          title={bike.name}
          onClick={handleViewDetails}
          style={{ cursor: "pointer" }}
        >
          {bike.name}
        </h5>

        <div className="bike-specs flex-wrap mb-2">
          <span className="bike-spec-item" title="Engine Capacity">
            <i className="bi bi-speedometer2 text-warning"></i> {bike.engine || "150 CC"}
          </span>
          <span>•</span>
          <span className="bike-spec-item" title="Fuel Type">
            <i className="bi bi-fuel-pump text-warning"></i> {bike.fuel || "Petrol"}
          </span>
          {bike.mileage && (
            <>
              <span>•</span>
              <span className="bike-spec-item" title="Mileage">
                <i className="bi bi-lightning-charge text-warning"></i> {bike.mileage}
              </span>
            </>
          )}
          {bike.topSpeed && (
            <>
              <span>•</span>
              <span className="bike-spec-item" title="Top Speed">
                <i className="bi bi-speedometer text-danger"></i> {bike.topSpeed}
              </span>
            </>
          )}
        </div>

        {/* Pricing Box */}
        <div className="bike-price-box">
          <div>
            <span className="bike-price">₹{bike.pricePerDay}</span>
            <span className="bike-price-unit"> / day</span>
          </div>

          <div className="d-flex gap-2">
            <Button
              variant="outline-secondary"
              size="sm"
              className="px-2 py-1 small rounded-1 text-nowrap"
              onClick={handleViewDetails}
              id={`btn-view-${bike.id}`}
              title="View Bike Details"
            >
              Details
            </Button>

            <Button
              variant={bike.available ? "accent" : "secondary"}
              size="sm"
              disabled={!bike.available}
              className={bike.available ? "btn-accent px-3 py-1 rounded-1 text-nowrap" : "px-3 py-1 rounded-1 text-nowrap"}
              onClick={handleBooking}
              id={`btn-book-${bike.id}`}
            >
              {bike.available ? "Book Now" : "Sold Out"}
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}
