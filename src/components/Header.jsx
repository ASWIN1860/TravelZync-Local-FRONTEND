import React from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import { FaSearch } from "react-icons/fa";
import { useNavigate, Link, useLocation } from "react-router-dom";
import logoImg from "../assets/images/TravelSyncLogo.png";

const BRAND_RED = "#D32F2F";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <Navbar bg="white" expand="lg" className="py-2 shadow-sm" sticky="top">
      <Container fluid="md">
        {/* Brand Section */}
        <Navbar.Brand
          as={Link}
          to="/home"
          className="d-flex align-items-center fw-bold"
          style={{ fontSize: "1.5rem", color: "#333" }}
        >
          <img
            src={logoImg}
            alt="TravelSync Logo"
            style={{ width: "60px", marginRight: "10px" }}
          />
          <span style={{ letterSpacing: "1px" }}>TravelSync</span>
        </Navbar.Brand>

        {/* Responsive Toggle */}
        <Navbar.Toggle
          aria-controls="responsive-navbar-nav"
          className="border-0 shadow-none"
        />

        <Navbar.Collapse id="responsive-navbar-nav">
          {/* Main Navigation - Mobile-il Text Center aakan text-center class add cheythu */}
          <Nav className="mx-auto fw-semibold text-center py-3 py-lg-0">
            <Link
              to={''}
              className={`mx-2 text-decoration-none py-2 py-lg-0 ${isActive("/home") ? "text-danger" : "text-dark"}`}
            >
              Home
            </Link>
            <Link
              to={''}
              className="mx-2 text-decoration-none py-2 py-lg-0 text-dark"
            >
              Routes
            </Link>
            <Link
              to={''}
              className="mx-2 text-decoration-none py-2 py-lg-0 text-dark"
            >
              Live Tracking
            </Link>
            <Link
              to={''}
              className="mx-2 text-decoration-none py-2 py-lg-0 text-dark"
            >
              Tickets
            </Link>
          </Nav>

          {/* Right Action Buttons */}
          <div className="d-flex flex-column flex-lg-row align-items-center gap-2 gap-lg-3 mt-3 mt-lg-0 pb-3 pb-lg-0">
            {/* Search Icon */}
            <div className="d-flex btn btn-white bg-light border  align-items-center justify-content-center me-lg-2 mb-2 mb-lg-0">
              <FaSearch
                className="text-secondary"
                style={{ cursor: "pointer", fontSize: "18px" }}
              />
            </div>

            {/* Login Button */}
            <Link
              to="/login"
              className="btn text-white fw-bold w-100 w-lg-auto px-3"
              style={{
                backgroundColor: BRAND_RED,
                fontSize: "14px",
                whiteSpace: "nowrap", // Text thazhekk varathe horizontally nirkkan
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "38px", // Desktop-il normal height kittan
                borderRadius: "8px",
              }}
            >
              Login
            </Link>

            {/* Bus Register Button */}
            <Link
              to="/bus-register"
              className="btn text-white fw-bold w-100 w-lg-auto px-3"
              style={{
                backgroundColor: BRAND_RED,
                fontSize: "14px",
                whiteSpace: "nowrap",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "38px",
                borderRadius: "8px",
              }}
            >
              Bus Register
            </Link>

            {/* Bus Panel Button */}
            <Link
              to="/bus-panel"
              className="btn text-white fw-bold w-100 w-lg-auto px-3"
              style={{
                backgroundColor: BRAND_RED,
                fontSize: "14px",
                whiteSpace: "nowrap",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                height: "38px",
                borderRadius: "8px",
              }}
            >
              Bus Panel
            </Link>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
