import { useState, useEffect } from 'react';
import { FaBusAlt, FaMapMarkerAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';

// IMPORT API FUNCTIONS
import { loginAPI, registerAPI, checkAvailabilityAPI } from '../api/fetchApi';  // <--- IMPORTED CHECK API
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'; // <--- Icons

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
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // --- NEW: Availability States ---
  const [usernameStatus, setUsernameStatus] = useState(null); // null, 'checking', 'available', 'taken'
  const [emailStatus, setEmailStatus] = useState(null);

  // --- NEW: Debounce Logic ---
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isLogin && formData.username.length >= 4) {
        checkAvailability('username', formData.username);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.username, isLogin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isLogin && formData.email.includes('@')) {
        checkAvailability('email', formData.email);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.email, isLogin]);

  const checkAvailability = async (field, value) => {
    if (field === 'username') setUsernameStatus('checking');
    if (field === 'email') setEmailStatus('checking');

    try {
      const res = await checkAvailabilityAPI(field, value);
      const isAvailable = res.data.available;

      if (field === 'username') setUsernameStatus(isAvailable ? 'available' : 'taken');
      if (field === 'email') setEmailStatus(isAvailable ? 'available' : 'taken');
    } catch (err) {
      console.error("Availability Check Failed", err);
    }
  };

  // --- Helper to render status icon ---
  const renderStatusIcon = (status) => {
    if (status === 'checking') return <span className="text-muted small ms-2">...</span>;
    if (status === 'available') return <FaCheckCircle className="text-success ms-2" />;
    if (status === 'taken') return <FaTimesCircle className="text-danger ms-2" />;
    return null;
  };

  // --- Load Remembered Email ---
  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEmail');
    if (remembered) {
      setFormData(prev => ({ ...prev, email: remembered }));
      setRememberMe(true);
    }
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Validation for Signup
    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    // Remember Me Logic
    if (isLogin && rememberMe) {
      localStorage.setItem('rememberedEmail', formData.email);
    } else {
      localStorage.removeItem('rememberedEmail');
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

          // Correctly access username from nesting if it exists, or fallback to formData
          const nameToStore = data.user?.username || data.username || formData.username;
          localStorage.setItem('user_name', nameToStore);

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
        // This block is for non-200/201 success codes if axios doesn't throw
        toast.error("Request failed with status: " + result.status);
      }

    } catch (error) {
      console.error("Login Error:", error);
      // Handle Axios Error specifically to show backend message
      if (error.response && error.response.data) {
        // If it's a validation error object (e.g., {"username": ["Exists"], "email": ["Exists"]})
        const errorData = error.response.data;
        if (typeof errorData === 'object' && !errorData.error && !errorData.message) {
          // Create a list of messages from the object values
          const messages = Object.keys(errorData).map(key => {
            const msg = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
            return `${key.charAt(0).toUpperCase() + key.slice(1)}: ${msg}`;
          });
          toast.error(messages.join('\n'));
        } else {
          // Standard error message
          const errorMsg = errorData.error || errorData.message || "An unexpected error occurred.";
          toast.error(typeof errorMsg === 'object' ? JSON.stringify(errorMsg) : errorMsg);
        }
      } else {
        toast.error("Network Error: Is the Backend running?");
      }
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
                        <Form.Label className="fw-bold small d-flex align-items-center">
                          Username {renderStatusIcon(usernameStatus)}
                          {usernameStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                        </Form.Label>
                        <Form.Control type="text" name="username" placeholder="Adamjohn" title="Username must start with a letter and be 4-15 characters long. Only letters and numbers allowed." pattern="^[A-Za-z][A-Za-z0-9]{3,14}$" className="auth-input" onChange={handleChange} required />
                      </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Email Address {!isLogin && renderStatusIcon(emailStatus)}
                        {!isLogin && emailStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control type="email" name="email" value={formData.email} placeholder="john@gmail.com" className="auth-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Password</Form.Label>
                      <InputGroup>
                        <Form.Control
                          type={showPassword ? "text" : "password"}
                          name="password"
                          placeholder="********"
                          className="auth-input"
                          onChange={handleChange}
                          required
                          pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$"
                          title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character."
                          onPaste={(e) => e.preventDefault()}
                          style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
                        />
                        <InputGroup.Text
                          onClick={() => setShowPassword(!showPassword)}
                          style={{ cursor: 'pointer', background: '#f8f9fa', border: 'none', borderTopRightRadius: '50px', borderBottomRightRadius: '50px' }}
                        >
                          {showPassword ? <FaEyeSlash /> : <FaEye />}
                        </InputGroup.Text>
                      </InputGroup>
                    </Form.Group>

                    {!isLogin && (
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small">Confirm Password</Form.Label>
                        <Form.Control type="password" name="confirmPassword" title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character." onPaste={(e) => e.preventDefault()} pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$" placeholder="********" className="auth-input" onChange={handleChange} required />
                      </Form.Group>
                    )}

                    {isLogin && (
                      <div className="d-flex justify-content-between small mb-4">
                        <Form.Check
                          type="checkbox"
                          label="Remember Me"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                        />
                        <span className="auth-link" onClick={handleForgotPassword}>Forgot Password?</span>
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
                    <p className="text-center small mt-2 fw-bold text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/bus-register')}>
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