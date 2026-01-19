import React from 'react';
import { Container, Row, Col, Card, Button, Navbar, Nav } from 'react-bootstrap';
import { FaBus, FaRoute, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const BRAND_RED = "#D32F2F"; 

export default function BusPanel() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  return (
    <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      
      <Navbar bg="white" expand="lg" className="shadow-sm py-3 px-4">
        <Navbar.Brand href="#" className="fw-bold d-flex align-items-center">
            <div style={{ background: BRAND_RED, color: 'white', padding: '5px 10px', borderRadius: '5px', marginRight: '10px' }}>
              <FaBus />
            </div>
            Bus Operator Panel
        </Navbar.Brand>
        <Nav className="ms-auto">
            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
                <FaSignOutAlt className="me-2" /> Logout
            </Button>
        </Nav>
      </Navbar>

      <Container className="py-5">
        <h2 className="mb-4 text-secondary">Dashboard Overview</h2>
        
        <Row className="mb-4">
            <Col md={4}>
                <Card className="border-0 shadow-sm p-3 mb-3 text-center">
                    <div className="fs-1 text-primary mb-2"><FaBus /></div>
                    <h5>My Buses</h5>
                    <h3>1</h3>
                </Card>
            </Col>
            <Col md={4}>
                <Card className="border-0 shadow-sm p-3 mb-3 text-center">
                    <div className="fs-1 text-success mb-2"><FaRoute /></div>
                    <h5>Active Routes</h5>
                    <h3>0</h3>
                </Card>
            </Col>
            <Col md={4}>
                <Card className="border-0 shadow-sm p-3 mb-3 text-center">
                    <div className="fs-1 text-warning mb-2"><FaUser /></div>
                    <h5>Total Passengers</h5>
                    <h3>0</h3>
                </Card>
            </Col>
        </Row>

        <Card className="border-0 shadow-sm p-5 text-center text-muted">
            <h4>Welcome to your Admin Panel!</h4>
            <p>Your bus is successfully registered. Once approved, you can manage routes and tickets here.</p>
            <Button style={{ backgroundColor: BRAND_RED, border: 'none' }}>
                Add Route Details
            </Button>
        </Card>

      </Container>
    </div>
  );
}