import React from "react";
import { Spinner } from "react-bootstrap";

export default function LoadingSpinner({ message = "Loading available bikes..." }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-5 my-4" id="loading-spinner-container">
      <div className="position-relative d-flex align-items-center justify-content-center mb-3">
        <Spinner animation="border" variant="warning" style={{ width: "3.5rem", height: "3.5rem" }} />
        <span className="position-absolute fs-5">🏍️</span>
      </div>
      <h6 className="fw-semibold text-dark mb-1">{message}</h6>
      <p className="text-muted small">Fetching latest fleet inventory and pricing...</p>
    </div>
  );
}
