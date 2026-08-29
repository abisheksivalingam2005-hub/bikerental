import React from "react";
import { Button } from "react-bootstrap";
import { Link } from "react-router-dom";

export default function EmptyState({
  title = "No bookings yet",
  subtitle = "Start your ride by booking a bike from our premium fleet.",
  buttonText = "Browse Bikes",
  buttonLink = "/",
  icon = "bi-journal-x"
}) {
  return (
    <div className="text-center py-5 px-3 my-4 bg-white rounded-3 border border-light-subtle shadow-sm" id="empty-state-box">
      <div
        className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
        style={{
          width: "80px",
          height: "80px",
          backgroundColor: "var(--accent-light)",
          color: "var(--accent-color)"
        }}
      >
        <i className={`bi ${icon} fs-1`}></i>
      </div>

      <h4 className="fw-bold mb-2" style={{ color: "var(--primary-color)" }}>
        {title}
      </h4>

      <p className="text-muted mb-4 mx-auto" style={{ maxWidth: "420px" }}>
        {subtitle}
      </p>

      {buttonLink && (
        <Button
          as={Link}
          to={buttonLink}
          variant="accent"
          className="btn-accent px-4 py-2 fw-semibold d-inline-flex align-items-center gap-2"
          id="empty-state-action-btn"
        >
          <i className="bi bi-bicycle"></i>
          <span>{buttonText}</span>
        </Button>
      )}
    </div>
  );
}
