import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FaBusAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const BRAND_RED = "#D32F2F"; 

export default function BusRegister() {
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',
    busName: '',
    regNumber: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }
    
    // Mock Success
    toast.success("Registration Successful! Please Log in.");
    setTimeout(() => {
        navigate('/');
    }, 2000);
  };

  return (
    <div style={{ backgroundColor: '#f5f5f5', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '15px' }}>
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} md={10} lg={9}>
            <Card className="shadow-lg border-0 rounded-4 overflow-hidden">
              <Row className="g-0">
                
                <Col md={5} className="d-none d-md-flex flex-column align-items-center justify-content-center text-white p-5" style={{ backgroundColor: BRAND_RED }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                        <FaBusAlt style={{ marginRight: '15px' }} />
                        <FaMapMarkerAlt />
                    </div>
                    <h1 style={{ fontFamily: 'cursive', fontWeight: 'bold' }}>TravelSync</h1>
                    <p className="text-white-50 mt-2 text-center">Partner with us.</p>
                </Col>

                <Col md={7} xs={12} className="bg-white p-4 p-md-5">
                  <div className="d-md-none text-center mb-4">
                     <h2 className="fw-bold" style={{ color: BRAND_RED, fontFamily: 'cursive' }}>TravelSync</h2>
                  </div>

                  <h3 className="fw-bold mb-2 text-center text-md-start" style={{ color: BRAND_RED }}>Register your Bus</h3>
                  
                  <Form onSubmit={handleSubmit} className="mt-4">
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Username</Form.Label>
                        <Form.Control type="text" name="username" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Bus Name</Form.Label>
                        <Form.Control type="text" name="busName" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Registration Number</Form.Label>
                        <Form.Control type="text" name="regNumber" placeholder="KL-XX-XXXX" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>
                    
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Email</Form.Label>
                        <Form.Control type="email" name="email" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>
                    
                    <Row>
                        <Col xs={12} md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-bold small">Password</Form.Label>
                            <Form.Control type="password" name="password" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                          </Form.Group>
                        </Col>
                        <Col xs={12} md={6}>
                          <Form.Group className="mb-3">
                            <Form.Label className="fw-bold small">Confirm Password</Form.Label>
                            <Form.Control type="password" name="confirmPassword" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                          </Form.Group>
                        </Col>
                    </Row>
                    
                    <Button type="submit" className="w-100 rounded-pill fw-bold py-2 mt-3 shadow-sm" style={{ backgroundColor: BRAND_RED, border: 'none' }}>
                      Register your Bus
                    </Button>
                  </Form>
                  
                  <p className="text-center mt-4 small">
                    or <span style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/')}>Log in</span>
                  </p>
                </Col>

              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}