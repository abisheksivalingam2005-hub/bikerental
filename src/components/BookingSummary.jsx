import React from "react";
import { Card, Badge, Row, Col } from "react-bootstrap";

export default function BookingSummary({ booking }) {
  if (!booking) return null;

  return (
    <Card className="border-0 shadow-sm rounded-3 overflow-hidden" id={`booking-summary-${booking.bookingId || "preview"}`}>
      <div className="p-3 bg-dark text-white d-flex justify-content-between align-items-center" style={{ backgroundColor: "var(--primary-color)" }}>
        <div>
          <span className="small text-white-50 text-uppercase d-block">Booking Reference</span>
          <span className="fw-bold font-monospace fs-6 text-warning">
            {booking.bookingId || "BR-PENDING"}
          </span>
        </div>
        <Badge bg={booking.status === "Cancelled" ? "danger" : "success"} className="px-3 py-2 text-uppercase">
          {booking.status || "Confirmed"}
        </Badge>
      </div>

      <Card.Body className="p-4 bg-white">
        {/* Bike Overview */}
        <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
          {booking.bikeImage && (
            <img
              src={booking.bikeImage}
              alt={booking.bikeName}
              style={{ width: "80px", height: "60px", objectFit: "cover", borderRadius: "8px" }}
            />
          )}
          <div>
            <h6 className="fw-bold mb-1 text-dark">{booking.bikeName}</h6>
            <span className="text-muted small">
              <i className="bi bi-geo-alt me-1 text-warning"></i>
              {booking.pickupLocation}
            </span>
          </div>
        </div>

        {/* Detailed Rows */}
        <div className="small">
          <Row className="gy-2 mb-3">
            <Col sm={6}>
              <span className="text-muted d-block">Customer Name</span>
              <strong className="text-dark">{booking.customerName || "N/A"}</strong>
            </Col>
            <Col sm={6}>
              <span className="text-muted d-block">Contact Info</span>
              <span className="text-dark">{booking.phone} • {booking.email}</span>
            </Col>
          </Row>

          <Row className="gy-2 mb-3">
            <Col sm={6}>
              <span className="text-muted d-block">Pickup Date & Time</span>
              <strong className="text-dark">
                {booking.pickupDate} ({booking.pickupTime || "09:00 AM"})
              </strong>
            </Col>
            <Col sm={6}>
              <span className="text-muted d-block">Return Date</span>
              <strong className="text-dark">{booking.returnDate}</strong>
            </Col>
          </Row>

          <Row className="gy-2 mb-3">
            <Col sm={6}>
              <span className="text-muted d-block">Rental Duration</span>
              <span className="text-dark">
                {booking.rentalDays} {booking.rentalDays === 1 ? "Day" : "Days"}
              </span>
            </Col>
            <Col sm={6}>
              <span className="text-muted d-block">Rate per Day</span>
              <span className="text-dark">₹{booking.pricePerDay} / day</span>
            </Col>
          </Row>

          {booking.licenseNumber && (
            <div className="mb-3">
              <span className="text-muted d-block">Driving License</span>
              <span className="font-monospace text-dark bg-light px-2 py-1 rounded">
                {booking.licenseNumber}
              </span>
            </div>
          )}

          {booking.message && (
            <div className="mb-3 p-2 bg-light rounded text-muted">
              <span className="fw-semibold d-block">Note / Instructions:</span>
              <span>"{booking.message}"</span>
            </div>
          )}
        </div>

        {/* Total Price Bar */}
        <div className="d-flex justify-content-between align-items-center pt-3 border-top mt-3">
          <div>
            <span className="text-muted small d-block">Total Payable Amount</span>
            <span className="fw-bold fs-4 text-warning">₹{booking.totalAmount}</span>
          </div>
          <span className="badge bg-light text-secondary border px-2 py-2">
            <i className="bi bi-shield-check text-success me-1"></i> Pay on Pickup
          </span>
        </div>
      </Card.Body>
    </Card>
  );
}
