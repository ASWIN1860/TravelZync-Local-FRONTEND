import React from 'react';
import { Navbar, Nav, Container, Button, Form } from 'react-bootstrap';
import { FaSearch, FaBus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const BRAND_RED = "#D32F2F"; 

export default function Header() {
  const navigate = useNavigate();

  return (
    <Navbar bg="white" expand="lg" className="py-3 shadow-sm" sticky="top">
      <Container>
        <Navbar.Brand href="#" className="d-flex align-items-center fw-bold" style={{ fontSize: '1.5rem' }}>
          <div style={{ background: BRAND_RED, color: 'white', padding: '5px 10px', borderRadius: '5px', marginRight: '10px' }}>
            <FaBus />
          </div>
          TravelSync
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="mx-auto fw-medium">
            <Link to={"/home"} className="mx-2 text-dark text-decoration-none">Home</Link>
            <Link to={""} className="mx-2 text-dark text-decoration-none">Routes</Link>
            <Link to={""} className="mx-2 text-dark text-decoration-none">Live Tracking</Link>
            <Link to={""} className="mx-2 text-dark text-decoration-none">Tickets</Link>
            <Link to={""} className="mx-2 text-dark text-decoration-none">AI-Assistant</Link>
          </Nav>
          <div className="d-flex align-items-center">
            <FaSearch className="me-3 text-secondary" style={{ cursor: 'pointer',fontSize:'20px' }} />
              <Link to={"/login"} className="mx-2 text-dark btn btn-danger text-white fw-bold"  onClick={() => navigate('/login')}>Login</Link>
              <Link to={"/bus-register"} className="mx-2 text-dark btn btn-danger text-white fw-bold">Bus Register</Link>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}