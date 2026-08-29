import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Card, Badge, Button, Form, InputGroup, Modal, Table } from "react-bootstrap";
import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState.jsx";
import BookingSummary from "../components/BookingSummary.jsx";

export default function MyBookings({ onShowToast }) {
  const [bookings, setBookings] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("latest");

  // Modal States
  const [selectedBookingForDetails, setSelectedBookingForDetails] = useState(null);
  const [bookingToCancel, setBookingToCancel] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [viewMode, setViewMode] = useState("cards"); // 'cards' | 'table'

  // Load bookings from localStorage
  const loadBookings = () => {
    try {
      const stored = localStorage.getItem("bikeRideBookings");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setBookings(parsed);
          return;
        }
      }
      setBookings([]);
    } catch (e) {
      console.error("Failed to parse bookings from storage", e);
      setBookings([]);
    }
  };

  useEffect(() => {
    loadBookings();

    const handleStorageChange = () => loadBookings();
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("bookingsUpdated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("bookingsUpdated", handleStorageChange);
    };
  }, []);

  // Filter & Sort Bookings
  const filteredBookings = useMemo(() => {
    let list = [...bookings];

    // Search by Booking ID or Bike Name or Customer Name
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (b) =>
          (b.bookingId && b.bookingId.toLowerCase().includes(q)) ||
          (b.bikeName && b.bikeName.toLowerCase().includes(q)) ||
          (b.customerName && b.customerName.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (statusFilter !== "All") {
      list = list.filter((b) => b.status === statusFilter);
    }

    // Sort
    if (sortBy === "latest") {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortBy === "oldest") {
      list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    } else if (sortBy === "highest") {
      list.sort((a, b) => (b.totalAmount || 0) - (a.totalAmount || 0));
    } else if (sortBy === "lowest") {
      list.sort((a, b) => (a.totalAmount || 0) - (b.totalAmount || 0));
    }

    return list;
  }, [bookings, searchQuery, statusFilter, sortBy]);

  // Initiate cancellation confirmation
  const handleOpenCancelModal = (booking) => {
    setBookingToCancel(booking);
    setShowCancelModal(true);
  };

  // Confirm cancellation
  const handleConfirmCancel = () => {
    if (!bookingToCancel) return;

    try {
      const updatedBookings = bookings.map((item) => {
        if (item.bookingId === bookingToCancel.bookingId) {
          return { ...item, status: "Cancelled", cancelledAt: new Date().toISOString() };
        }
        return item;
      });

      setBookings(updatedBookings);
      localStorage.setItem("bikeRideBookings", JSON.stringify(updatedBookings));

      // Trigger custom navbar update event
      window.dispatchEvent(new Event("bookingsUpdated"));

      if (onShowToast) {
        onShowToast({
          title: "Booking Cancelled",
          message: `Booking #${bookingToCancel.bookingId} has been cancelled.`,
          variant: "info"
        });
      }
    } catch (e) {
      console.error("Cancellation error:", e);
      if (onShowToast) {
        onShowToast({
          title: "Cancellation Error",
          message: "Failed to update booking status in local storage.",
          variant: "danger"
        });
      }
    } finally {
      setShowCancelModal(false);
      setBookingToCancel(null);
    }
  };

  return (
    <div className="py-5" style={{ backgroundColor: "var(--light-bg)" }} id="my-bookings-page">
      <Container>
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
          <div>
            <h2 className="fw-bold mb-1" style={{ color: "var(--primary-color)" }}>
              My Bookings & Reservations
            </h2>
            <p className="text-muted small mb-0">
              Manage your active reservations, view details, or review past trips.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <div className="btn-group" role="group" aria-label="View switch">
              <Button
                variant={viewMode === "cards" ? "primary" : "outline-secondary"}
                size="sm"
                onClick={() => setViewMode("cards")}
                id="btn-view-cards"
                title="Card View"
              >
                <i className="bi bi-grid-fill"></i>
              </Button>
              <Button
                variant={viewMode === "table" ? "primary" : "outline-secondary"}
                size="sm"
                onClick={() => setViewMode("table")}
                id="btn-view-table"
                title="Table View"
              >
                <i className="bi bi-table"></i>
              </Button>
            </div>

            <Button
              as={Link}
              to="/booking"
              variant="accent"
              className="btn-accent px-3 py-2 fw-semibold d-flex align-items-center gap-2"
              id="btn-new-booking-top"
            >
              <i className="bi bi-plus-circle"></i>
              <span>Book New Bike</span>
            </Button>
          </div>
        </div>

        {/* Filter / Search Bar */}
        {bookings.length > 0 && (
          <div className="bg-white p-3 rounded-3 border shadow-sm mb-4" id="bookings-search-filter-bar">
            <Row className="g-3 align-items-center">
              {/* Search */}
              <Col lg={5} md={6}>
                <InputGroup>
                  <InputGroup.Text className="bg-white border-end-0 text-muted">
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="text"
                    placeholder="Search by Booking ID (e.g. BR175...), bike, or customer name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="border-start-0 ps-0"
                    id="search-my-bookings-input"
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

              {/* Status Filter */}
              <Col lg={3} sm={6}>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="form-select"
                  id="filter-booking-status"
                >
                  <option value="All">All Statuses ({bookings.length})</option>
                  <option value="Confirmed">
                    Confirmed Only ({bookings.filter((b) => b.status === "Confirmed").length})
                  </option>
                  <option value="Cancelled">
                    Cancelled Only ({bookings.filter((b) => b.status === "Cancelled").length})
                  </option>
                </Form.Select>
              </Col>

              {/* Sort selector */}
              <Col lg={4} sm={6}>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="form-select"
                  id="sort-my-bookings"
                >
                  <option value="latest">Sort: Latest Booking First</option>
                  <option value="oldest">Sort: Oldest Booking First</option>
                  <option value="highest">Sort: Highest Amount</option>
                  <option value="lowest">Sort: Lowest Amount</option>
                </Form.Select>
              </Col>
            </Row>
          </div>
        )}

        {/* Content list */}
        {bookings.length === 0 ? (
          <EmptyState
            title="No bookings yet"
            subtitle="Start your ride by booking a bike from our fleet."
            buttonText="Browse Bikes"
            buttonLink="/"
            icon="bi-journal-x"
          />
        ) : filteredBookings.length === 0 ? (
          <div className="text-center py-5 bg-white rounded-3 border shadow-sm my-4">
            <i className="bi bi-search fs-1 text-muted d-block mb-3"></i>
            <h5 className="fw-bold">No Matching Bookings Found</h5>
            <p className="text-muted small mb-3">
              No reservations matched your search query or status filter.
            </p>
            <Button
              variant="outline-primary"
              size="sm"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setSortBy("latest");
              }}
            >
              Reset Search & Filters
            </Button>
          </div>
        ) : viewMode === "table" ? (
          /* Table View */
          <div className="bg-white rounded-3 border shadow-sm overflow-hidden mb-4" id="bookings-table-container">
            <div className="table-responsive">
              <Table hover align="middle" className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Booking ID</th>
                    <th>Bike</th>
                    <th>Customer</th>
                    <th>Pickup Station</th>
                    <th>Dates (Days)</th>
                    <th>Total Fare</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => (
                    <tr key={b.bookingId}>
                      <td>
                        <span className="font-monospace fw-bold small text-dark">
                          {b.bookingId}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={b.bikeImage}
                            alt={b.bikeName}
                            style={{ width: "45px", height: "32px", objectFit: "cover", borderRadius: "4px" }}
                          />
                          <span className="fw-semibold small">{b.bikeName}</span>
                        </div>
                      </td>
                      <td>
                        <div className="small">
                          <span className="fw-semibold d-block">{b.customerName}</span>
                          <span className="text-muted">{b.phone}</span>
                        </div>
                      </td>
                      <td>
                        <span className="small text-truncate d-inline-block" style={{ maxWidth: "160px" }}>
                          {b.pickupLocation}
                        </span>
                      </td>
                      <td>
                        <div className="small">
                          <span>{b.pickupDate} → {b.returnDate}</span>
                          <span className="text-muted d-block">({b.rentalDays} {b.rentalDays === 1 ? "day" : "days"})</span>
                        </div>
                      </td>
                      <td>
                        <strong className="text-warning">₹{b.totalAmount}</strong>
                      </td>
                      <td>
                        <Badge bg={b.status === "Cancelled" ? "danger" : "success"} className="px-2 py-1">
                          {b.status}
                        </Badge>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            className="px-2 py-1"
                            onClick={() => setSelectedBookingForDetails(b)}
                            title="View Full Details"
                            id={`btn-table-view-${b.bookingId}`}
                          >
                            <i className="bi bi-eye"></i>
                          </Button>
                          {b.status === "Confirmed" && (
                            <Button
                              variant="outline-danger"
                              size="sm"
                              className="px-2 py-1"
                              onClick={() => handleOpenCancelModal(b)}
                              title="Cancel Booking"
                              id={`btn-table-cancel-${b.bookingId}`}
                            >
                              <i className="bi bi-x-circle"></i>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </div>
        ) : (
          /* Cards View */
          <Row className="g-4" id="bookings-cards-grid">
            {filteredBookings.map((booking) => (
              <Col key={booking.bookingId} lg={6} xs={12}>
                <Card className="booking-history-card h-100" id={`booking-card-${booking.bookingId}`}>
                  {/* Card Header with ID and Status */}
                  <div className="p-3 bg-light border-bottom d-flex justify-content-between align-items-center">
                    <div>
                      <span className="text-muted small d-block" style={{ fontSize: "0.75rem" }}>BOOKING ID</span>
                      <span className="fw-bold font-monospace text-dark" id={`booking-id-text-${booking.bookingId}`}>
                        {booking.bookingId}
                      </span>
                    </div>
                    <Badge
                      bg={booking.status === "Cancelled" ? "danger" : "success"}
                      className="px-3 py-2 text-uppercase letter-spacing-1"
                      id={`booking-status-badge-${booking.bookingId}`}
                    >
                      {booking.status}
                    </Badge>
                  </div>

                  <Card.Body className="p-3 p-md-4">
                    {/* Bike Information */}
                    <div className="d-flex align-items-start gap-3 pb-3 mb-3 border-bottom">
                      <img
                        src={booking.bikeImage}
                        alt={booking.bikeName}
                        style={{ width: "90px", height: "65px", objectFit: "cover", borderRadius: "8px" }}
                        className="shadow-sm border"
                      />
                      <div className="flex-grow-1">
                        <h5 className="fw-bold mb-1 text-dark">{booking.bikeName}</h5>
                        <p className="text-muted small mb-0">
                          <i className="bi bi-geo-alt-fill text-warning me-1"></i>
                          {booking.pickupLocation}
                        </p>
                      </div>
                    </div>

                    {/* Meta information */}
                    <Row className="g-2 small mb-3">
                      <Col sm={6}>
                        <span className="text-muted d-block">Rider:</span>
                        <strong className="text-dark">{booking.customerName}</strong>
                      </Col>
                      <Col sm={6}>
                        <span className="text-muted d-block">Phone:</span>
                        <span className="text-dark">{booking.phone}</span>
                      </Col>
                      <Col sm={6}>
                        <span className="text-muted d-block">Pickup Date:</span>
                        <span className="text-dark">{booking.pickupDate} ({booking.pickupTime || "09:00 AM"})</span>
                      </Col>
                      <Col sm={6}>
                        <span className="text-muted d-block">Return Date:</span>
                        <span className="text-dark">{booking.returnDate}</span>
                      </Col>
                      <Col sm={6}>
                        <span className="text-muted d-block">Duration:</span>
                        <span className="text-dark">{booking.rentalDays} {booking.rentalDays === 1 ? "Day" : "Days"}</span>
                      </Col>
                      <Col sm={6}>
                        <span className="text-muted d-block">Daily Rate:</span>
                        <span className="text-dark">₹{booking.pricePerDay} / day</span>
                      </Col>
                    </Row>

                    {/* Total & Action Buttons */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center pt-3 border-top gap-2">
                      <div>
                        <span className="text-muted small d-block" style={{ fontSize: "0.75rem" }}>TOTAL FARE</span>
                        <span className="fw-bold fs-4 text-warning">₹{booking.totalAmount}</span>
                      </div>

                      <div className="d-flex gap-2">
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="px-3 py-2 fw-semibold"
                          onClick={() => setSelectedBookingForDetails(booking)}
                          id={`btn-view-details-${booking.bookingId}`}
                        >
                          <i className="bi bi-eye me-1"></i> View Details
                        </Button>

                        {booking.status === "Confirmed" && (
                          <Button
                            variant="outline-danger"
                            size="sm"
                            className="px-3 py-2 fw-semibold"
                            onClick={() => handleOpenCancelModal(booking)}
                            id={`btn-cancel-booking-${booking.bookingId}`}
                          >
                            <i className="bi bi-x-circle me-1"></i> Cancel Booking
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </Container>

      {/* 1. Complete Booking Details Modal */}
      <Modal
        show={!!selectedBookingForDetails}
        onHide={() => setSelectedBookingForDetails(null)}
        centered
        id="booking-details-modal"
      >
        <Modal.Header closeButton className="bg-dark text-white border-0 py-3" style={{ backgroundColor: "var(--primary-color)" }}>
          <Modal.Title className="fs-5 fw-bold d-flex align-items-center gap-2">
            <i className="bi bi-card-checklist text-warning"></i>
            Booking Information
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="p-4">
          {selectedBookingForDetails && (
            <BookingSummary booking={selectedBookingForDetails} />
          )}
        </Modal.Body>

        <Modal.Footer className="border-0 pt-0">
          <Button
            variant="secondary"
            onClick={() => setSelectedBookingForDetails(null)}
            className="w-100 py-2"
          >
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* 2. Cancel Confirmation Modal */}
      <Modal
        show={showCancelModal}
        onHide={() => setShowCancelModal(false)}
        centered
        id="cancel-confirmation-modal"
      >
        <Modal.Header closeButton className="border-0 pb-0">
          <Modal.Title className="fs-5 fw-bold text-danger d-flex align-items-center gap-2">
            <i className="bi bi-exclamation-triangle-fill"></i>
            Cancel Reservation
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="py-4">
          <p className="mb-2 fs-6">
            Are you sure you want to cancel this booking for{" "}
            <strong>{bookingToCancel?.bikeName}</strong>?
          </p>
          <div className="p-3 bg-light rounded text-muted small">
            <div><strong>Booking ID:</strong> {bookingToCancel?.bookingId}</div>
            <div><strong>Dates:</strong> {bookingToCancel?.pickupDate} to {bookingToCancel?.returnDate}</div>
            <div><strong>Refund Policy:</strong> No cancellation penalty applies before vehicle handover.</div>
          </div>
        </Modal.Body>

        <Modal.Footer className="border-0 pt-0">
          <Button
            variant="outline-secondary"
            onClick={() => setShowCancelModal(false)}
            id="btn-cancel-modal-dismiss"
          >
            Keep Booking
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmCancel}
            id="btn-cancel-modal-confirm"
          >
            Yes, Cancel Booking
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
