import { useState } from 'react';
import { FaBusAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';

// IMPORT API FUNCTIONS
import { loginAPI, registerAPI } from '../api/fetchApi';

const BRAND_RED = "#D32F2F"; 

import './AuthPage.css';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  
  // Form States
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
    
    // 1. Validation for Signup
    if (!isLogin && formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }

    try {
      let result;

      // 2. Call the correct API function
      if (isLogin) {
          result = await loginAPI(formData);
      } else {
          result = await registerAPI(formData);
      }

      // 3. Check Status (200 OK or 201 Created)
      if (result.status === 200 || result.status === 201) {
          const data = result.data;
          
          // Save token and role
          if (data.token) {
              localStorage.setItem('token', data.token);
              if (data.role) localStorage.setItem('role', data.role);
              
              // --- ONLY CHANGE: Save User Name for Header ---
              // Uses data.username from backend, or falls back to the form input
              localStorage.setItem('user_name', data.username || formData.username);
              // ----------------------------------------------
              
              toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
              
              // Dynamic Redirect
              setTimeout(() => {
                 if (data.role === 'bus') {
                     navigate('/bus-panel');
                 } else {
                     navigate('/');
                 }
              }, 1500);
          }
      } else {
          // 4. Handle API Errors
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
    <div className="auth-wrapper">
      <Container>
        <Row className="justify-content-center">
          <Col md={10} lg={9}>
            <Card className="auth-card shadow-lg">
              <Row className="g-0">
                
                {/* LEFT SIDE */}
                <Col md={6} className="auth-brand-section">
                    <div className="auth-brand-icon-wrapper">
                        <FaBusAlt /> 
                        <FaMapMarkerAlt />
                    </div>
                    <h1 className="auth-brand-title">TravelSync</h1>
                    <p className="auth-brand-subtitle">Your journey, perfectly synced.</p>
                </Col>

                {/* RIGHT SIDE */}
                <Col md={6} className="auth-form-section">
                  <h2 className="auth-form-title">
                    {isLogin ? 'LOGIN' : 'SIGN UP'}
                  </h2>
                  
                  <Form onSubmit={handleSubmit}>
                    
                    {!isLogin && (
                       <Form.Group className="mb-3">
                         <Form.Label className="fw-bold small">Username</Form.Label>
                         <Form.Control type="text" name="username" placeholder="Daniel Gallego" className="auth-input" onChange={handleChange} required />
                       </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Email Address</Form.Label>
                      <Form.Control type="email" name="email" placeholder="hello@reallygreatsite.com" className="auth-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Password</Form.Label>
                      <Form.Control type="password" name="password" placeholder="********" className="auth-input" onChange={handleChange} required />
                    </Form.Group>

                    {!isLogin && (
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Confirm Password</Form.Label>
                        <Form.Control type="password" name="confirmPassword" placeholder="********" className="auth-input" onChange={handleChange} required />
                      </Form.Group>
                    )}

                    {isLogin && (
                        <div className="d-flex justify-content-between small mb-4">
                            <Form.Check type="checkbox" label="Remember Me" />
                            <span className="auth-link">Forgot Password?</span>
                        </div>
                    )}

                    <Button type="submit" className="auth-btn">
                      {isLogin ? 'Log in' : 'Create Account'}
                    </Button>
                  </Form>

                  <p className="text-center mt-4 small">
                    {isLogin ? "Don't have an account? " : "Already have an account? "}
                    <span className="auth-link" onClick={() => setIsLogin(!isLogin)}>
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