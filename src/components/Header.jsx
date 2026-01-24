import React from 'react';
import { Navbar, Nav, Container } from 'react-bootstrap';
import { FaSearch } from 'react-icons/fa';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import logoImg from '../assets/images/TravelSyncLogo.png';

const BRAND_RED = "#D32F2F";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  // Active link check cheyyan (Home highlight cheyyan)
  const isActive = (path) => location.pathname === path;

  return (
    <Navbar bg="white" expand="lg" className="py-2 shadow-sm" sticky="top">
      <Container fluid="md">
        {/* Brand Section */}
        <Navbar.Brand 
          as={Link} 
          to="/home" 
          className="d-flex align-items-center fw-bold" 
          style={{ fontSize: '1.5rem', color: '#333' }}
        >
          <img 
            src={logoImg} 
            alt="TravelSync Logo" 
            style={{ width: '70px', marginRight: '10px' }} 
          />
          TravelSync
        </Navbar.Brand>

        {/* Responsive Toggle */}
        <Navbar.Toggle aria-controls="responsive-navbar-nav" />

        <Navbar.Collapse id="responsive-navbar-nav">
          {/* Main Navigation - Center Alignment */}
          <Nav className="mx-auto fw-semibold">
            <Nav.Link as={Link} to="/home" className={`mx-2 ${isActive('/home') ? 'text-danger' : 'text-dark'}`}>Home</Nav.Link>
            <Nav.Link as={Link} to="/routes" className="mx-2 text-dark">Routes</Nav.Link>
            <Nav.Link as={Link} to="/tracking" className="mx-2 text-dark">Live Tracking</Nav.Link>
            <Nav.Link as={Link} to="/tickets" className="mx-2 text-dark">Tickets</Nav.Link>
            <Nav.Link as={Link} to="/ai-assistant" className="mx-2 text-dark">AI-Assistant</Nav.Link>
          </Nav>

          {/* Right Action Buttons */}
          <div className="d-flex flex-column flex-lg-row align-items-center gap-2 mt-3 mt-lg-0">
            {/* Search Icon */}
            <div className="me-lg-3 d-none d-lg-block">
              <FaSearch className="text-secondary" style={{ cursor: 'pointer', fontSize: '18px' }} />
            </div>

            <Link to={"/login"} className="mx-2 text-dark btn btn-danger text-white fw-bold"  onClick={() => navigate('/login')}>Login</Link>

              <Link to={"/bus-register"} className="mx-2 text-dark btn btn-danger text-white fw-bold">Bus Register</Link>

              <Link to={"/bus-panel"} className="mx-2 text-dark btn btn-danger text-white fw-bold">Bus Panel</Link>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}