import React, { useState, useEffect } from "react";
import { Form, Button, Row, Col, Alert } from "react-bootstrap";
import { useAuth } from "../context/AuthContext.jsx";

const LOCATIONS = [
  "Coimbatore - Gandhipuram Hub",
  "Coimbatore - RS Puram Central",
  "Coimbatore - Airport Terminal (CJB)",
  "Coimbatore - Railway Station Junction",
  "Chennai - T. Nagar Station",
  "Bangalore - Koramangala Hub"
];

const TIME_SLOTS = [
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "04:00 PM",
  "06:00 PM",
  "08:00 PM"
];

export default function BookingForm({ bike, initialData = {}, isSubmitting, onSubmit }) {
  const { currentUser } = useAuth();
  const todayStr = new Date().toISOString().split("T")[0];

  const tomorrowStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  })();

  const [formData, setFormData] = useState({
    customerName: initialData.customerName || currentUser?.name || "",
    email: initialData.email || currentUser?.email || "",
    phone: initialData.phone || currentUser?.phone || "",
    pickupLocation: initialData.pickupLocation || LOCATIONS[0],
    pickupDate: initialData.pickupDate || todayStr,
    returnDate: initialData.returnDate || tomorrowStr,
    pickupTime: initialData.pickupTime || "09:00 AM",
    licenseNumber: initialData.licenseNumber || currentUser?.dlNumber || "",
    message: initialData.message || ""
  });

  // When currentUser changes, update unfilled fields
  useEffect(() => {
    if (currentUser) {
      setFormData((prev) => ({
        ...prev,
        customerName: prev.customerName || currentUser.name || "",
        email: prev.email || currentUser.email || "",
        phone: prev.phone || currentUser.phone || "",
        licenseNumber: prev.licenseNumber || currentUser.dlNumber || ""
      }));
    }
  }, [currentUser]);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Calculate rental days
  const calculateDays = (pDate, rDate) => {
    if (!pDate || !rDate) return 1;
    const start = new Date(pDate);
    const end = new Date(rDate);
    const diffTime = end.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 1;
  };

  const rentalDays = calculateDays(formData.pickupDate, formData.returnDate);
  const totalAmount = rentalDays * (bike?.pricePerDay || 800);

  // Field validation
  const validateField = (name, value) => {
    let error = "";

    switch (name) {
      case "customerName":
        if (!value.trim()) {
          error = "Customer name is required.";
        } else if (value.trim().length < 3) {
          error = "Name must be at least 3 characters.";
        }
        break;

      case "email":
        if (!value.trim()) {
          error = "Email address is required.";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          error = "Please enter a valid email address.";
        }
        break;

      case "phone":
        if (!value.trim()) {
          error = "Phone number is required.";
        } else if (!/^[6-9]\d{9}$/.test(value.replace(/[\s-+]/g, ""))) {
          error = "Enter a valid 10-digit Indian phone number (e.g. 9876543210).";
        }
        break;

      case "pickupLocation":
        if (!value) {
          error = "Pickup location is required.";
        }
        break;

      case "pickupDate":
        if (!value) {
          error = "Pickup date is required.";
        } else if (value < todayStr) {
          error = "Pickup date cannot be in the past.";
        }
        break;

      case "returnDate":
        if (!value) {
          error = "Return date is required.";
        } else if (value <= formData.pickupDate) {
          error = "Return date must be after pickup date.";
        }
        break;

      case "pickupTime":
        if (!value) {
          error = "Pickup time is required.";
        }
        break;

      case "licenseNumber":
        if (!value.trim()) {
          error = "Driving license number is mandatory for bike rental.";
        } else if (value.trim().length < 6) {
          error = "Please enter a valid driving license number.";
        }
        break;

      default:
        break;
    }

    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (touched[name]) {
      const err = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: err }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const err = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: err }));
  };

  const validateAll = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);
    setTouched(
      Object.keys(formData).reduce((acc, curr) => ({ ...acc, [curr]: true }), {})
    );

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateAll()) {
      onSubmit({
        ...formData,
        rentalDays,
        pricePerDay: bike.pricePerDay,
        totalAmount,
        bikeId: bike.id,
        bikeName: bike.name,
        bikeImage: bike.image
      });
    }
  };

  return (
    <div className="booking-form-card" id="booking-form-container">
      <div className="d-flex align-items-center justify-content-between pb-3 mb-4 border-bottom">
        <div>
          <h4 className="fw-bold mb-1" style={{ color: "var(--primary-color)" }}>
            Rider & Booking Details
          </h4>
          <p className="text-muted small mb-0">Fill in your information to confirm the reservation</p>
        </div>
        <span className="badge bg-primary-subtle text-primary border px-3 py-2">
          Step 2 of 2
        </span>
      </div>

      <Form noValidate onSubmit={handleSubmit} id="bike-booking-form">
        {/* Customer Name */}
        <Form.Group className="mb-3" controlId="input-customer-name">
          <Form.Label>
            Full Name <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="customerName"
            placeholder="e.g. Rahul Sharma"
            value={formData.customerName}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={touched.customerName && !!errors.customerName}
            isValid={touched.customerName && !errors.customerName && formData.customerName.length >= 3}
          />
          <Form.Control.Feedback type="invalid">
            {errors.customerName}
          </Form.Control.Feedback>
        </Form.Group>

        {/* Email and Phone */}
        <Row className="g-3 mb-3">
          <Col md={6}>
            <Form.Group controlId="input-email">
              <Form.Label>
                Email Address <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="email"
                name="email"
                placeholder="e.g. rahul@example.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleBlur}
                isInvalid={touched.email && !!errors.email}
                isValid={touched.email && !errors.email}
              />
              <Form.Control.Feedback type="invalid">
                {errors.email}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="input-phone">
              <Form.Label>
                Phone Number <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="tel"
                name="phone"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                isInvalid={touched.phone && !!errors.phone}
                isValid={touched.phone && !errors.phone}
              />
              <Form.Control.Feedback type="invalid">
                {errors.phone}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>
        </Row>

        {/* Pickup Location */}
        <Form.Group className="mb-3" controlId="select-pickup-location">
          <Form.Label>
            Pickup & Return Station <span className="text-danger">*</span>
          </Form.Label>
          <Form.Select
            name="pickupLocation"
            value={formData.pickupLocation}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={touched.pickupLocation && !!errors.pickupLocation}
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Form.Select>
          <Form.Control.Feedback type="invalid">
            {errors.pickupLocation}
          </Form.Control.Feedback>
        </Form.Group>

        {/* Dates and Time */}
        <Row className="g-3 mb-3">
          <Col md={4}>
            <Form.Group controlId="input-pickup-date">
              <Form.Label>
                Pickup Date <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="date"
                name="pickupDate"
                min={todayStr}
                value={formData.pickupDate}
                onChange={handleChange}
                onBlur={handleBlur}
                isInvalid={touched.pickupDate && !!errors.pickupDate}
              />
              <Form.Control.Feedback type="invalid">
                {errors.pickupDate}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="input-return-date">
              <Form.Label>
                Return Date <span className="text-danger">*</span>
              </Form.Label>
              <Form.Control
                type="date"
                name="returnDate"
                min={formData.pickupDate || todayStr}
                value={formData.returnDate}
                onChange={handleChange}
                onBlur={handleBlur}
                isInvalid={touched.returnDate && !!errors.returnDate}
              />
              <Form.Control.Feedback type="invalid">
                {errors.returnDate}
              </Form.Control.Feedback>
            </Form.Group>
          </Col>

          <Col md={4}>
            <Form.Group controlId="select-pickup-time">
              <Form.Label>
                Pickup Time <span className="text-danger">*</span>
              </Form.Label>
              <Form.Select
                name="pickupTime"
                value={formData.pickupTime}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Form.Select>
            </Form.Group>
          </Col>
        </Row>

        {/* Driving License */}
        <Form.Group className="mb-3" controlId="input-license-number">
          <Form.Label>
            Driving License Number (DL No.) <span className="text-danger">*</span>
          </Form.Label>
          <Form.Control
            type="text"
            name="licenseNumber"
            placeholder="e.g. TN38 20210001234"
            value={formData.licenseNumber}
            onChange={handleChange}
            onBlur={handleBlur}
            isInvalid={touched.licenseNumber && !!errors.licenseNumber}
            isValid={touched.licenseNumber && !errors.licenseNumber && formData.licenseNumber.length >= 6}
          />
          <Form.Text className="text-muted small">
            Original driving license must be presented at the time of bike collection.
          </Form.Text>
          <Form.Control.Feedback type="invalid">
            {errors.licenseNumber}
          </Form.Control.Feedback>
        </Form.Group>

        {/* Optional Message */}
        <Form.Group className="mb-4" controlId="input-optional-message">
          <Form.Label>Special Instructions / Optional Message</Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            name="message"
            placeholder="Need extra helmet, luggage carrier, or early pickup request..."
            value={formData.message}
            onChange={handleChange}
          />
        </Form.Group>

        {/* Dynamic Rental Price Calculation Box */}
        <div className="summary-box mb-4" id="booking-calc-box">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <span className="fw-bold text-dark">
              <i className="bi bi-calculator text-warning me-1"></i> Rental Fare Breakdown
            </span>
            <span className="badge bg-secondary-subtle text-dark">
              {rentalDays} {rentalDays === 1 ? "Day" : "Days"}
            </span>
          </div>

          <div className="summary-row">
            <span className="text-muted">Daily Rental Rate:</span>
            <span className="fw-semibold">₹{bike?.pricePerDay} / day</span>
          </div>

          <div className="summary-row">
            <span className="text-muted">Rental Duration:</span>
            <span>
              {formData.pickupDate} to {formData.returnDate} ({rentalDays} {rentalDays === 1 ? "day" : "days"})
            </span>
          </div>

          <div className="summary-row">
            <span className="text-muted">Complimentary Helmet & Insurance:</span>
            <span className="text-success fw-semibold">FREE Included</span>
          </div>

          <div className="summary-row summary-total">
            <span>Total Payable Amount:</span>
            <span className="text-warning fs-5">₹{totalAmount}</span>
          </div>
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          variant="accent"
          disabled={isSubmitting || !bike?.available}
          className="w-100 btn-accent py-3 fw-bold fs-6 text-uppercase letter-spacing-1 d-flex align-items-center justify-content-center gap-2"
          id="btn-confirm-booking-submit"
        >
          {isSubmitting ? (
            <>
              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              <span>Processing Booking...</span>
            </>
          ) : (
            <>
              <i className="bi bi-shield-lock-fill"></i>
              <span>Confirm Booking (₹{totalAmount})</span>
            </>
          )}
        </Button>

        <p className="text-center text-muted small mt-3 mb-0" style={{ fontSize: "0.8rem" }}>
          <i className="bi bi-lock-fill text-success me-1"></i> No advance payment required online. Pay upon vehicle inspection.
        </p>
      </Form>
    </div>
  );
}
