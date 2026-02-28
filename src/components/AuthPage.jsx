import { useState, useEffect } from 'react';
import { FaBusAlt, FaMapMarkerAlt, FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Container, Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';

// IMPORT API FUNCTIONS
import { loginAPI, registerAPI, checkAvailabilityAPI } from '../api/fetchApi';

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

  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  // Password Visibility States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  // Availability States
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);

  // Debounce Logic for Username
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isLogin && formData.username.length >= 4) {
        checkAvailability('username', formData.username);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.username, isLogin]);

  // Debounce Logic for Email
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

  const renderStatusIcon = (status) => {
    if (status === 'checking') return <span className="text-muted small ms-2">...</span>;
    if (status === 'available') return <FaCheckCircle className="text-success ms-2" />;
    if (status === 'taken') return <FaTimesCircle className="text-danger ms-2" />;
    return null;
  };

  useEffect(() => {
    const remembered = localStorage.getItem('rememberedEmail');
    if (remembered) {
      setFormData(prev => ({ ...prev, email: remembered }));
      setRememberMe(true);
    }
  }, []);

  const validatePassword = (password) => {
    setPasswordCriteria({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[^A-Za-z0-9]/.test(password)
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (name === 'password' && !isLogin) {
      validatePassword(value);
    }
  };

  const handleForgotPassword = () => {
    navigate('/forgot-password');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isLogin && formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    if (isLogin && rememberMe) {
      localStorage.setItem('rememberedEmail', formData.email);
    } else {
      localStorage.removeItem('rememberedEmail');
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
          const nameToStore = data.user?.username || data.username || formData.username;
          localStorage.setItem('user_name', nameToStore);

          toast.success(isLogin ? "Welcome back!" : "Account created successfully!");

          setTimeout(() => {
            if (data.role === 'bus') {
              navigate('/bus-panel');
            } else if (data.role === 'admin') {
              navigate('/admin-panel');
            } else {
              navigate('/');
            }
          }, 1500);
        }
      } else {
        toast.error("Request failed with status: " + result.status);
      }
    } catch (error) {
      console.error("Login Error:", error);
      if (error.response && error.response.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'object' && !errorData.error && !errorData.message) {
          const messages = Object.keys(errorData).map(key => {
            const msg = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
            return `${key.charAt(0).toUpperCase() + key.slice(1)}: ${msg}`;
          });
          toast.error(messages.join('\n'));
        } else {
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
                  <h1 className="auth-brand-title">TravelZync</h1>
                  <p className="auth-brand-subtitle">Your journey, perfectly synced.</p>
                </Col>

                {/* RIGHT SIDE */}
                <Col md={6} className="auth-form-section">
                  <h2 className="auth-form-title">
                    {isLogin ? 'LOGIN' : 'SIGN UP'}
                  </h2>

                  {/* Added autoComplete="on" to the form */}
                  <Form onSubmit={handleSubmit} autoComplete="on">
                    {!isLogin && (
                      <Form.Group className="mb-3">
                        <Form.Label className="fw-bold small d-flex align-items-center">
                          Username <span style={{color:'red'}}>*</span>{renderStatusIcon(usernameStatus)}
                          {usernameStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                        </Form.Label>
                        <Form.Control type="text" name="username" placeholder="Adamjohn" pattern="^[A-Za-z][A-Za-z0-9]{3,14}$" className="auth-input" onChange={handleChange} required />
                      </Form.Group>
                    )}

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Email Address  <span style={{color:'red'}}>*</span> {!isLogin && renderStatusIcon(emailStatus)}
                        {!isLogin && emailStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control 
                        type="email" 
                        name="email" 
                        autoComplete="username" 
                        value={formData.email} 
                        placeholder="john@gmail.com" 
                        className="auth-input" 
                        onChange={handleChange} 
                        required 
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Password<span style={{color:'red'}}>*</span></Form.Label>
                      <InputGroup>
                        <Form.Control
                          type={showPassword ? "text" : "password"}
                          name="password"
                          autoComplete={isLogin ? "current-password" : "new-password"}
                          placeholder="********"
                          className="auth-input"
                          onChange={handleChange}
                          required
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

                      {!isLogin && (
                        <div className="password-criteria mt-2 px-2">
                          <small className="d-block text-muted mb-2 fw-bold" style={{ fontSize: '0.75rem' }}>Password must contain:</small>
                          <div className="d-flex flex-wrap gap-2" style={{ fontSize: '0.7rem' }}>
                            {Object.values(passwordCriteria).every(Boolean) ? (
                              <span className="text-success fw-bold">
                                <FaCheckCircle className="me-1" /> All conditions met
                              </span>
                            ) : (
                              <>
                                <span className={passwordCriteria.length ? "text-success fw-bold" : "text-muted"}>
                                  {passwordCriteria.length ? <FaCheckCircle className="me-1" /> : <FaTimesCircle className="me-1 opacity-50" />} 8+ Chars
                                </span>
                                <span className={passwordCriteria.upper ? "text-success fw-bold" : "text-muted"}>
                                  {passwordCriteria.upper ? <FaCheckCircle className="me-1" /> : <FaTimesCircle className="me-1 opacity-50" />} Uppercase
                                </span>
                                <span className={passwordCriteria.lower ? "text-success fw-bold" : "text-muted"}>
                                  {passwordCriteria.lower ? <FaCheckCircle className="me-1" /> : <FaTimesCircle className="me-1 opacity-50" />} Lowercase
                                </span>
                                <span className={passwordCriteria.number ? "text-success fw-bold" : "text-muted"}>
                                  {passwordCriteria.number ? <FaCheckCircle className="me-1" /> : <FaTimesCircle className="me-1 opacity-50" />} Number
                                </span>
                                <span className={passwordCriteria.special ? "text-success fw-bold" : "text-muted"}>
                                  {passwordCriteria.special ? <FaCheckCircle className="me-1" /> : <FaTimesCircle className="me-1 opacity-50" />} Special Char
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </Form.Group>

                    {!isLogin && (
                      <Form.Group className="mb-2">
                        <Form.Label className="fw-bold small">Confirm Password<span style={{color:'red'}}>*</span></Form.Label>
                        <InputGroup>
                          <Form.Control
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            autoComplete="new-password"
                            onPaste={(e) => e.preventDefault()}
                            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
                            placeholder="********"
                            className="auth-input"
                            onChange={handleChange}
                            required
                            style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
                          />
                          <InputGroup.Text
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            style={{ cursor: 'pointer', background: '#f8f9fa', border: 'none', borderTopRightRadius: '50px', borderBottomRightRadius: '50px' }}
                          >
                            {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                          </InputGroup.Text>
                        </InputGroup>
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

                    <Button
                      type="submit"
                      className="auth-btn"
                      disabled={!isLogin && !Object.values(passwordCriteria).every(Boolean)}
                    >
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
                    <p className="text-center small mt-2 fw-bold text-danger" style={{ cursor: 'pointer' }} onClick={() => navigate('/bus-register')}>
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