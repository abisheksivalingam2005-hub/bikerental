import React, { useState, useEffect } from "react";
import { Navbar, Nav, Container, Badge, Button, Dropdown } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../../images/logo.jpeg";

export default function CustomNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, isLoggedIn, logout } = useAuth();
  const [bookingCount, setBookingCount] = useState(0);
  const [expanded, setExpanded] = useState(false);

  // Read active bookings count
  useEffect(() => {
    const updateCount = () => {
      try {
        const stored = localStorage.getItem("bikeRideBookings");
        if (stored) {
          const bookings = JSON.parse(stored);
          if (Array.isArray(bookings)) {
            setBookingCount(bookings.filter((b) => b.status === "Confirmed").length);
          }
        }
      } catch (err) {
        console.error("Failed to read bookings count", err);
      }
    };

    updateCount();
    window.addEventListener("storage", updateCount);
    // Custom event trigger
    window.addEventListener("bookingsUpdated", updateCount);

    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("bookingsUpdated", updateCount);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setExpanded(false);
    navigate("/");
  };

  const handleNavClick = (hash) => {
    setExpanded(false);
    if (hash) {
      if (location.pathname !== "/") {
        navigate("/" + hash);
      } else {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
      }
    }
  };

  return (
    <Navbar
      expand="lg"
      sticky="top"
      className="bikeride-navbar py-3"
      expanded={expanded}
      onToggle={setExpanded}
      id="main-navbar"
    >
      <Container>
        <Navbar.Brand
          as={Link}
          to="/"
          className="bikeride-brand d-flex align-items-center gap-2"
          id="navbar-brand-logo"
          onClick={() => setExpanded(false)}
        >
          <img src={logo} alt="BikeRide Logo" style={{ height: "40px", borderRadius: "8px" }} />
          <span>BikeRide</span>
          <span className="brand-badge d-none d-sm-inline-block">Rental</span>
        </Navbar.Brand>

        <Navbar.Toggle
          aria-controls="bikeride-nav"
          id="navbar-toggle-btn"
          className="border-0 text-white"
        >
          <i className="bi bi-list fs-2 text-white"></i>
        </Navbar.Toggle>

        <Navbar.Collapse id="bikeride-nav">
          <Nav className="mx-auto my-2 my-lg-0 gap-1 align-items-lg-center">
            <Nav.Link
              as={Link}
              to="/"
              id="nav-link-home"
              className={`nav-link-custom ${location.pathname === "/" ? "active" : ""}`}
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-house-door me-1"></i> Home
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/bikes"
              id="nav-link-bikes"
              className={`nav-link-custom ${location.pathname === "/bikes" ? "active" : ""}`}
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-bicycle me-1"></i> Bikes
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/booking"
              id="nav-link-book"
              className={`nav-link-custom ${location.pathname === "/booking" ? "active" : ""}`}
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-calendar-check me-1"></i> Book Now
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/my-bookings"
              id="nav-link-my-bookings"
              className={`nav-link-custom position-relative ${location.pathname === "/my-bookings" ? "active" : ""}`}
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-journal-text me-1"></i> My Bookings
              {bookingCount > 0 && (
                <Badge
                  pill
                  bg="warning"
                  text="dark"
                  className="ms-2 font-monospace"
                  id="navbar-bookings-badge"
                >
                  {bookingCount}
                </Badge>
              )}
            </Nav.Link>

            <Nav.Link
              as={Link}
              to="/contact"
              id="nav-link-contact"
              className={`nav-link-custom ${location.pathname === "/contact" ? "active" : ""}`}
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-telephone me-1"></i> Contact
            </Nav.Link>
          </Nav>

          <div className="d-flex flex-column flex-lg-row align-items-lg-center gap-2 pt-3 pt-lg-0 border-top border-lg-0 border-secondary">
            {isLoggedIn ? (
              <Dropdown align="end" className="w-100 w-lg-auto" id="nav-user-dropdown">
                <Dropdown.Toggle
                  variant="outline-light"
                  size="sm"
                  className="d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-pill w-100 border-secondary"
                  id="user-menu-btn"
                >
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="rounded-circle bg-warning text-dark d-flex align-items-center justify-content-center fw-bold"
                      style={{ width: "24px", height: "24px", fontSize: "0.75rem" }}
                    >
                      {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : "U"}
                    </div>
                    <span className="text-truncate text-white" style={{ maxWidth: "120px" }}>
                      {currentUser?.name?.split(" ")[0] || "Rider"}
                    </span>
                  </div>
                </Dropdown.Toggle>

                <Dropdown.Menu className="shadow-lg border-0 rounded-3 mt-2" style={{ minWidth: "210px" }}>
                  <div className="px-3 py-2 border-bottom bg-light rounded-top">
                    <div className="fw-bold text-dark small">{currentUser?.name}</div>
                    <div className="text-muted small text-truncate" style={{ fontSize: "0.75rem" }}>
                      {currentUser?.email}
                    </div>
                  </div>

                  <Dropdown.Item as={Link} to="/my-bookings" onClick={() => setExpanded(false)} className="py-2 small">
                    <i className="bi bi-journal-text me-2 text-warning"></i> My Bookings ({bookingCount})
                  </Dropdown.Item>

                  <Dropdown.Item as={Link} to="/bikes" onClick={() => setExpanded(false)} className="py-2 small">
                    <i className="bi bi-bicycle me-2 text-warning"></i> Explore Fleet
                  </Dropdown.Item>

                  <Dropdown.Divider />

                  <Dropdown.Item onClick={handleLogout} className="py-2 small text-danger">
                    <i className="bi bi-box-arrow-right me-2"></i> Log Out
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex align-items-center gap-2 w-100 w-lg-auto">
                <Button
                  as={Link}
                  to="/login"
                  variant="outline-light"
                  size="sm"
                  className="px-3 py-2 fw-semibold w-50 w-lg-auto text-decoration-none d-flex align-items-center justify-content-center gap-1"
                  id="navbar-login-btn"
                  onClick={() => setExpanded(false)}
                >
                  <i className="bi bi-box-arrow-in-right"></i>
                  <span>Log In</span>
                </Button>

                <Button
                  as={Link}
                  to="/signup"
                  variant="warning"
                  size="sm"
                  className="px-3 py-2 fw-bold text-dark w-50 w-lg-auto text-decoration-none d-flex align-items-center justify-content-center gap-1"
                  id="navbar-signup-btn"
                  onClick={() => setExpanded(false)}
                >
                  <i className="bi bi-person-plus"></i>
                  <span>Sign Up</span>
                </Button>
              </div>
            )}

            <Button
              as={Link}
              to="/booking"
              variant="accent"
              className="btn-accent px-3 py-2 text-white text-decoration-none d-flex align-items-center gap-2 w-100 w-lg-auto justify-content-center"
              id="navbar-cta-btn"
              onClick={() => setExpanded(false)}
            >
              <i className="bi bi-lightning-charge-fill"></i>
              <span>Book a Ride</span>
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
