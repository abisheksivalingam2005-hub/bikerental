import React, { useState, useEffect } from "react";
import { Container, Row, Col, Card, Badge, Modal, Button, Alert } from "react-bootstrap";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import BookingForm from "../components/BookingForm.jsx";
import BookingSummary from "../components/BookingSummary.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { getBikes, getBikeById } from "../services/api.js";
import { sendBookingEmail } from "../services/emailService.js";
import confetti from "canvas-confetti";

export default function Booking({ onShowToast }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bikeIdFromUrl = searchParams.get("id");

  const [bikesList, setBikesList] = useState([]);
  const [selectedBike, setSelectedBike] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // Load bikes list and set active selected bike
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      setLoading(true);
      try {
        const response = await getBikes();
        if (!isMounted) return;

        setBikesList(response.bikes);

        if (bikeIdFromUrl) {
          const found = response.bikes.find((b) => String(b.id) === String(bikeIdFromUrl));
          if (found) {
            setSelectedBike(found);
          } else {
            // fallback to first bike
            setSelectedBike(response.bikes[0]);
          }
        } else {
          // Default to first available bike
          const availableFirst = response.bikes.find((b) => b.available) || response.bikes[0];
          setSelectedBike(availableFirst);
        }
      } catch (err) {
        console.error("Failed to load bike details:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, [bikeIdFromUrl]);

  // Handle bike selection switch
  const handleSelectDifferentBike = (bike) => {
    setSelectedBike(bike);
    navigate(`/booking?id=${encodeURIComponent(bike.id)}`, { replace: true });
  };

  // Form submission & Booking Confirmation
  const handleBookingSubmit = async (formData) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // 1. Generate unique booking ID: BR + timestamp
      const timestamp = Date.now();
      const bookingId = `BR${timestamp}`;

      // 2. Build complete booking object
      const newBooking = {
        bookingId,
        customerName: formData.customerName,
        email: formData.email,
        phone: formData.phone,
        bikeId: selectedBike.id,
        bikeName: selectedBike.name,
        bikeImage: selectedBike.image,
        pickupLocation: formData.pickupLocation,
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        pickupTime: formData.pickupTime,
        licenseNumber: formData.licenseNumber,
        message: formData.message || "",
        rentalDays: formData.rentalDays,
        pricePerDay: formData.pricePerDay,
        totalAmount: formData.totalAmount,
        status: "Confirmed",
        createdAt: new Date().toISOString()
      };

      // 3. Save to localStorage (bikeRideBookings)
      const existingRaw = localStorage.getItem("bikeRideBookings");
      let bookings = [];
      try {
        if (existingRaw) {
          const parsed = JSON.parse(existingRaw);
          if (Array.isArray(parsed)) bookings = parsed;
        }
      } catch (e) {
        bookings = [];
      }

      // Prepend new booking
      bookings.unshift(newBooking);
      localStorage.setItem("bikeRideBookings", JSON.stringify(bookings));

      // Trigger custom update event for navbar badge
      window.dispatchEvent(new Event("bookingsUpdated"));

      // 4. Send Confirmation Email via EmailJS
      const emailResult = await sendBookingEmail(newBooking);

      // Trigger confetti celebration
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore if not supported
      }

      // 5. Notify user via toast and state
      if (emailResult.success) {
        if (onShowToast) {
          onShowToast({
            title: "Booking Confirmed! 🎉",
            message: "Booking confirmed and confirmation email sent successfully.",
            variant: "success"
          });
        }
      } else {
        if (onShowToast) {
          onShowToast({
            title: "Booking Confirmed! 🏍️",
            message: emailResult.message || "Booking confirmed, but confirmation email could not be sent.",
            variant: "warning"
          });
        }
      }

      setCompletedBooking(newBooking);
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Booking error:", error);
      if (onShowToast) {
        onShowToast({
          title: "Booking Error",
          message: "Something went wrong while processing your booking. Please try again.",
          variant: "danger"
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-5">
        <LoadingSpinner message="Loading bike reservation details..." />
      </Container>
    );
  }

  if (!selectedBike) {
    return (
      <Container className="py-5 text-center">
        <div className="bg-white p-5 rounded-3 border shadow-sm mx-auto" style={{ maxWidth: "500px" }}>
          <i className="bi bi-exclamation-octagon text-danger fs-1 mb-3"></i>
          <h4 className="fw-bold">Bike Not Found</h4>
          <p className="text-muted small mb-4">The selected bike model could not be found or is unavailable.</p>
          <Button as={Link} to="/" variant="accent" className="btn-accent">
            Back to Fleet
          </Button>
        </div>
      </Container>
    );
  }

  return (
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)" }} id="booking-page-container">
      <Container>
        {/* Page Breadcrumb / Header */}
        <div className="d-flex flex-wrap align-items-center justify-content-between mb-4 pb-2 border-bottom">
          <div>
            <Link to="/" className="text-decoration-none text-muted small d-inline-flex align-items-center gap-1 mb-1">
              <i className="bi bi-arrow-left"></i> Back to All Bikes
            </Link>
            <h2 className="fw-bold mb-0" style={{ color: "var(--primary-color)" }}>
              Reserve Your Bike
            </h2>
          </div>
          <span className="badge bg-warning text-dark px-3 py-2 fw-semibold fs-6">
            Pay on Pickup Station
          </span>
        </div>

        <Row className="gy-4">
          {/* LEFT SIDE: Large Bike Details */}
          <Col lg={5}>
            <div className="booking-bike-details-card mb-4" id="booking-bike-card">
              {/* Bike Image */}
              <div className="position-relative" style={{ height: "280px", backgroundColor: "#f1f5f9", overflow: "hidden" }}>
                <img
                  src={selectedBike.image}
                  alt={selectedBike.name}
                  className="w-100 h-100 object-fit-cover"
                />
                <Badge
                  bg={selectedBike.available ? "success" : "danger"}
                  className="position-absolute top-0 end-0 m-3 px-3 py-2 fs-6 shadow-sm"
                >
                  {selectedBike.available ? "Ready for Pickup" : "Currently Booked"}
                </Badge>
                <span className="position-absolute bottom-0 start-0 m-3 badge bg-dark bg-opacity-75 text-white px-2 py-1">
                  {selectedBike.type}
                </span>
              </div>

              {/* Bike Information */}
              <div className="p-4 bg-white">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="text-uppercase fw-bold text-muted small">{selectedBike.brand}</span>
                    <h3 className="fw-bold mb-0" style={{ color: "var(--primary-color)" }}>
                      {selectedBike.name}
                    </h3>
                  </div>
                  <div className="text-end">
                    <span className="fs-3 fw-bold" style={{ color: "var(--accent-color)" }}>
                      ₹{selectedBike.pricePerDay}
                    </span>
                    <span className="text-muted small d-block">/ 24 Hours</span>
                  </div>
                </div>

                <p className="text-muted small mb-4 mt-2" style={{ lineHeight: "1.6" }}>
                  {selectedBike.description}
                </p>

                {/* Specs Grid */}
                <h6 className="fw-bold text-uppercase small text-muted mb-3">Vehicle Specifications</h6>
                <Row className="g-2 mb-4">
                  <Col sm={6}>
                    <div className="p-2 bg-light rounded d-flex align-items-center gap-2">
                      <i className="bi bi-speedometer2 text-warning fs-5"></i>
                      <div>
                        <small className="text-muted d-block" style={{ fontSize: "0.7rem" }}>ENGINE CAPACITY</small>
                        <strong className="small text-dark">{selectedBike.engine || "150 CC"}</strong>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6}>
                    <div className="p-2 bg-light rounded d-flex align-items-center gap-2">
                      <i className="bi bi-fuel-pump text-warning fs-5"></i>
                      <div>
                        <small className="text-muted d-block" style={{ fontSize: "0.7rem" }}>FUEL SYSTEM</small>
                        <strong className="small text-dark">{selectedBike.fuel || "Petrol"}</strong>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6}>
                    <div className="p-2 bg-light rounded d-flex align-items-center gap-2">
                      <i className="bi bi-lightning-charge text-warning fs-5"></i>
                      <div>
                        <small className="text-muted d-block" style={{ fontSize: "0.7rem" }}>EST. MILEAGE</small>
                        <strong className="small text-dark">{selectedBike.mileage || "40 km/l"}</strong>
                      </div>
                    </div>
                  </Col>

                  <Col sm={6}>
                    <div className="p-2 bg-light rounded d-flex align-items-center gap-2">
                      <i className="bi bi-shield-check text-warning fs-5"></i>
                      <div>
                        <small className="text-muted d-block" style={{ fontSize: "0.7rem" }}>SAFETY RATING</small>
                        <strong className="small text-dark">★ {selectedBike.rating || 4.8} / 5.0</strong>
                      </div>
                    </div>
                  </Col>
                </Row>

                {/* Inclusions list */}
                <div className="p-3 rounded-2" style={{ backgroundColor: "var(--accent-light)", border: "1px dashed var(--accent-color)" }}>
                  <h6 className="fw-bold mb-2 text-dark small">
                    <i className="bi bi-gift-fill text-warning me-1"></i> Rental Inclusions:
                  </h6>
                  <ul className="small text-muted mb-0 ps-3">
                    <li>1 Complimentary ISI Certified Helmet</li>
                    <li>Comprehensive Third Party Insurance Cover</li>
                    <li>24/7 Roadside breakdown support</li>
                    <li>Clean Sanitized vehicle with full tank available</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Quick Switch Bike Panel */}
            <div className="bg-white p-3 rounded-3 border shadow-sm">
              <h6 className="fw-bold small text-muted text-uppercase mb-2">Switch Bike Model</h6>
              <div className="d-flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: "thin" }}>
                {bikesList.slice(0, 6).map((bike) => (
                  <div
                    key={bike.id}
                    onClick={() => handleSelectDifferentBike(bike)}
                    className={`p-1 rounded text-center border ${selectedBike.id === bike.id ? "border-primary bg-primary-subtle" : "border-light-subtle"}`}
                    style={{ minWidth: "90px", cursor: "pointer" }}
                  >
                    <img
                      src={bike.image}
                      alt={bike.name}
                      style={{ width: "70px", height: "45px", objectFit: "cover", borderRadius: "4px" }}
                    />
                    <div className="small fw-semibold text-truncate mt-1" style={{ fontSize: "0.7rem", maxWidth: "80px" }}>
                      {bike.name}
                    </div>
                    <div className="text-warning fw-bold" style={{ fontSize: "0.7rem" }}>
                      ₹{bike.pricePerDay}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Col>

          {/* RIGHT SIDE: Booking Form */}
          <Col lg={7}>
            <BookingForm
              bike={selectedBike}
              isSubmitting={isSubmitting}
              onSubmit={handleBookingSubmit}
            />
          </Col>
        </Row>
      </Container>

      {/* Confirmation Success Modal */}
      <Modal
        show={showSuccessModal}
        onHide={() => {
          setShowSuccessModal(false);
          navigate("/my-bookings");
        }}
        centered
        backdrop="static"
        id="booking-success-modal"
      >
        <Modal.Header className="bg-success text-white border-0 py-3">
          <Modal.Title className="fs-5 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-check-circle-fill fs-4"></i>
            Booking Confirmed Successfully!
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4">
          <Alert variant="success" className="d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-envelope-check fs-4"></i>
            <div>
              <strong>Reservation Active!</strong> Your booking reference has been generated and saved.
            </div>
          </Alert>

          {completedBooking && (
            <BookingSummary booking={completedBooking} />
          )}

          <div className="p-3 bg-light rounded mt-3 small text-muted">
            <i className="bi bi-geo-alt-fill text-warning me-1"></i>
            <strong>Pickup Instructions:</strong> Please present your Driving License (DL) and original ID proof at the designated station during your chosen pickup time.
          </div>
        </Modal.Body>

        <Modal.Footer className="border-0 pt-0">
          <Button
            variant="primary"
            className="w-100 btn-accent py-2 fw-bold"
            id="btn-goto-my-bookings"
            onClick={() => {
              setShowSuccessModal(false);
              navigate("/my-bookings");
            }}
          >
            <i className="bi bi-arrow-right-circle me-1"></i> Go to My Bookings
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
