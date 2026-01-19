import { useState } from 'react';
import { FaBusAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';

import { loginAPI, registerAPI } from '../api/fetchApi';

const BRAND_RED = "#D32F2F"; 

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',      
    email: '',         
    password: '',
    confirmPassword: '' 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isLogin && formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }

    try {
      let result;

      if (isLogin) {
          result = await loginAPI(formData);
      } else {
          result = await registerAPI(formData);
      }

      if (result.status === 200 || result.status === 201) {
          const data = result.data;
          
          if (data.token) {
              localStorage.setItem('token', data.token);
              if (data.role) localStorage.setItem('role', data.role);
              
              toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
              
              setTimeout(() => {
                 if (data.role === 'bus') {
                     navigate('/bus-panel');
                 } else {
                     navigate('/home');
                 }
              }, 1500);
          }
      } else {
          if (result.response && result.response.data) {
              toast.error(result.response.data.error || "Request failed.");
          } else {
              toast.error("Network Error or Server Unreachable.");
          }
      }
      
    } catch (error) {
      console.error("Unexpected Error:", error);
      toast.error("An unexpected error occurred.");
    }
  };

  return (
    <div style={{ backgroundColor: '#f5f5f5', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Container>
        <Row className="justify-content-center">
          <Col md={10} lg={9}>
            <Card className="shadow-lg border-0 rounded-4 overflow-hidden">
              <Row className="g-0">
                
                {/* LEFT SIDE */}
                <Col md={6} className="d-flex flex-column align-items-center justify-content-center text-white p-5" 
                     style={{ backgroundColor: BRAND_RED, minHeight: '450px' }}>
                    <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>
                        <FaBusAlt style={{ marginRight: '15px' }} /> 
                        <FaMapMarkerAlt />
                    </div>
                    <h1 style={{ fontFamily: 'cursive', fontWeight: 'bold' }}>TravelSync</h1>
                    <p className="text-white-50 mt-2 text-center">Your journey, perfectly synced.</p>
                </Col>

                {/* RIGHT SIDE */}
                <Col md={6} className="bg-white p-5">
                  <h2 className="text-center fw-bold mb-4" style={{ color: BRAND_RED }}>
                    {isLogin ? 'LOGIN' : 'SIGN UP'}
                  </h2>
                  
                  <Form onSubmit={handleSubmit}>
                    
                    {!isLogin && (
                       <Form.Group className="mb-3">
                         <Form.Label className="fw-bold small">Username</Form.Label>
                         <Form.Control type="text" name="username" placeholder="Daniel Gallego" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                       </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Email Address</Form.Label>
                      <Form.Control type="email" name="email" placeholder="hello@reallygreatsite.com" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Password</Form.Label>
                      <Form.Control type="password" name="password" placeholder="********" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                    </Form.Group>

                    {!isLogin && (
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Confirm Password</Form.Label>
                        <Form.Control type="password" name="confirmPassword" placeholder="********" className="rounded-pill bg-light border-0 px-3 py-2" onChange={handleChange} required />
                      </Form.Group>
                    )}

                    {isLogin && (
                        <div className="d-flex justify-content-between small mb-4">
                            <Form.Check type="checkbox" label="Remember Me" />
                            <span style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: '600' }}>Forgot Password?</span>
                        </div>
                    )}

                    <Button type="submit" className="w-100 rounded-pill fw-bold py-2 mt-2" style={{ backgroundColor: BRAND_RED, border: 'none' }}>
                      {isLogin ? 'Log in' : 'Create Account'}
                    </Button>
                  </Form>

                  <p className="text-center mt-4 small">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <span style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: 'bold' }} onClick={() => setIsLogin(!isLogin)}>
                      {isLogin ? 'Sign up' : 'Log in'}
                    </span>
                  </p>
                  
                  {isLogin && (
                    <p className="text-center small mt-2 fw-bold text-secondary" style={{cursor: 'pointer'}} onClick={() => navigate('/bus-register')}>
                        Register your Bus
                    </p>
                  )}

                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}