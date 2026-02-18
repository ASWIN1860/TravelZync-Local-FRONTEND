import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FaBusAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

// IMPORT API FUNCTION
import { registerBusAPI } from '../api/fetchApi';
import './BusRegister.css';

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // 1. Password Check
    if (formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }
    
    // 2. Prepare Data (snake_case)
    const payload = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        bus_name: formData.busName,       
        reg_number: formData.regNumber    
    };

    try {
        // 3. Call API
        const result = await registerBusAPI(payload);
        
        // 4. Handle Success
        if (result.status === 200 || result.status === 201) {
            toast.success("Registration Successful! Please Log in.");
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } else {
            // 5. Handle Errors
            if (result.response && result.response.data) {
                // Show specific backend error
                toast.error("Server Error: " + JSON.stringify(result.response.data));
            } else {
                toast.error("Network Error: Is the Backend running?");
            }
        }
    } catch (error) {
        console.error("Registration Error:", error);
        toast.error("An unexpected error occurred.");
    }
  };

  return (
    <div className="bus-reg-wrapper">
      <Container>
        <Row className="justify-content-center">
          <Col md={10} lg={9}>
            <Card className="bus-reg-card">
              <Row className="g-0">
                <Col md={5} className="d-none d-md-flex bus-reg-brand">
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}><FaBusAlt style={{ marginRight: '15px' }} /><FaMapMarkerAlt /></div>
                    <h1 style={{ fontFamily: 'cursive', fontWeight: 'bold' }}>TravelSync</h1>
                    <p className="text-white-50 mt-2 text-center">Partner with us.</p>
                </Col>

                <Col md={7} className="bus-reg-form-section">
                  <h3 className="bus-reg-title">Register your Bus</h3>
                  <Form onSubmit={handleSubmit} className="mt-4">
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Username</Form.Label>
                        <Form.Control type="text" name="username" title="Username must start with a letter and be 4-15 characters long. Only letters and numbers allowed." pattern="^[A-Za-z][A-Za-z0-9]{3,14}$" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Bus Name</Form.Label>
                        <Form.Control type="text" name="busName" pattern="^[A-Za-z]{2,15}$" title="Username must be 2-15 characters long and contain only uppercase and lowercase letters." className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Registration Number</Form.Label>
                        <Form.Control type="text" name="regNumber" placeholder="KL-XX-1234"  pattern="^[A-Z0-9-]+$" title="Only uppercase letters, numbers and '-' are allowed. Lowercase letters and other special characters are not permitted." className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Email</Form.Label>
                        <Form.Control type="email" name="email" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Row>
                        <Col md={6}><Form.Group className="mb-3"><Form.Label className="fw-bold small">Password</Form.Label><Form.Control type="password" name="password"  pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$" title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character." onPaste={(e) => e.preventDefault()} className="bus-reg-input" onChange={handleChange} required /></Form.Group></Col>
                        <Col md={6}><Form.Group className="mb-3"><Form.Label className="fw-bold small">Confirm Password</Form.Label><Form.Control type="password" pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$" title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character." onPaste={(e) => e.preventDefault()}  name="confirmPassword" className="bus-reg-input" onChange={handleChange} required /></Form.Group></Col>
                    </Row>
                    <Button type="submit" className="bus-reg-btn ">Register your Bus</Button>
                  </Form>
                  <p className="text-center mt-4 small">or <span style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/login')}>Log in</span></p>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}