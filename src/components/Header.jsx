import React from 'react';
import { Navbar, Nav, Container, Button, Form } from 'react-bootstrap';
import { FaSearch, FaBus } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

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
            <Nav.Link href="/home" className="mx-2 text-dark">Home</Nav.Link>
            <Nav.Link href="#routes" className="mx-2 text-dark">Routes</Nav.Link>
            <Nav.Link href="#tracking" className="mx-2 text-dark">Live Tracking</Nav.Link>
            <Nav.Link href="#tickets" className="mx-2 text-dark">Tickets</Nav.Link>
            <Nav.Link href="#ai" className="mx-2 text-dark">AI-Assistant</Nav.Link>
          </Nav>
          <div className="d-flex align-items-center">
            <FaSearch className="me-3 text-secondary" style={{ cursor: 'pointer' }} />
            <Button variant="link" className="text-dark text-decoration-none me-2" onClick={() => navigate('/')}>
              Login
            </Button>
            <Button style={{ backgroundColor: BRAND_RED, border: 'none' }} className="px-4 rounded-pill">
              Get Started
            </Button>
          </div>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}