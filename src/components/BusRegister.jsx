import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, InputGroup } from 'react-bootstrap';
import { FaBusAlt, FaMapMarkerAlt, FaCheckCircle, FaTimesCircle, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

// IMPORT API FUNCTION
import { registerBusAPI, checkAvailabilityAPI } from '../api/fetchApi';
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

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [passwordCriteria, setPasswordCriteria] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  const [usernameStatus, setUsernameStatus] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [regNumberStatus, setRegNumberStatus] = useState(null);

  // Availability Debounce Logic
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.username.length >= 4) checkAvailability('username', formData.username);
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.username]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.email.includes('@')) checkAvailability('email', formData.email);
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.email]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.regNumber.length > 5) {
        const hasLetter = /[A-Z]/.test(formData.regNumber);
        const hasNumber = /[0-9]/.test(formData.regNumber);

        if (!hasLetter || !hasNumber) {
          setRegNumberStatus('invalid_format');
        } else {
          checkAvailability('reg_number', formData.regNumber);
        }
      } else if (formData.regNumber.length > 0) {
        setRegNumberStatus('too_short');
      } else {
        setRegNumberStatus(null);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.regNumber]);

  const checkAvailability = async (field, value) => {
    if (field === 'username') setUsernameStatus('checking');
    if (field === 'email') setEmailStatus('checking');
    if (field === 'reg_number') setRegNumberStatus('checking');

    try {
      const res = await checkAvailabilityAPI(field, value);
      const isAvailable = res.data.available;

      if (field === 'username') setUsernameStatus(isAvailable ? 'available' : 'taken');
      if (field === 'email') setEmailStatus(isAvailable ? 'available' : 'taken');
      if (field === 'reg_number') setRegNumberStatus(isAvailable ? 'available' : 'taken');
    } catch (err) {
      console.error("Availability Check Failed", err);
    }
  };

  const renderStatusIcon = (status) => {
    if (status === 'checking') return <span className="text-muted small ms-2">...</span>;
    if (status === 'available') return <FaCheckCircle className="text-success ms-2" />;
    if (status === 'taken' || status === 'invalid_format' || status === 'too_short') return <FaTimesCircle className="text-danger ms-2" />;
    return null;
  };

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
    let { name, value } = e.target;
    if (name === 'regNumber') {
      value = value.toUpperCase();
      if (!/^[A-Z0-9]*$/.test(value)) return;
      if (value.length > 12) return;
    }
    setFormData({ ...formData, [name]: value });
    if (name === 'password') {
      validatePassword(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    const payload = {
      username: formData.username,
      email: formData.email,
      password: formData.password,
      bus_name: formData.busName,
      reg_number: formData.regNumber
    };

    try {
      const result = await registerBusAPI(payload);
      if (result.status === 200 || result.status === 201) {
        toast.success("Registration Successful! Please Log in.");
        setTimeout(() => navigate('/'), 2000);
      } else {
        handleApiError(result);
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleApiError = (error) => {
    const errorData = error.response?.data || error.data;
    if (errorData && typeof errorData === 'object' && !errorData.error && !errorData.message) {
      const messages = Object.keys(errorData).map(key => {
        const msg = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
        const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        return `${fieldName}: ${msg}`;
      });
      toast.error(messages.join('\n'));
    } else {
      const errorMsg = errorData?.error || errorData?.message || "An unexpected error occurred.";
      toast.error(errorMsg);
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
                  <h1 style={{ fontFamily: 'cursive', fontWeight: 'bold' }}>TravelZync</h1>
                  <p className="text-white-50 mt-2 text-center">Partner with us.</p>
                </Col>

                <Col md={7} className="bus-reg-form-section">
                  <h3 className="bus-reg-title">Register your Bus</h3>
                  <Form onSubmit={handleSubmit} className="mt-2">
                    <Form.Group className="mb-2">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Username<span style={{color:'red'}}>*</span> {renderStatusIcon(usernameStatus)}
                        {usernameStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control type="text" name="username" value={formData.username} pattern="^[A-Za-z][A-Za-z0-9]{3,14}$" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-2">
                      <Form.Label className="fw-bold small">Bus Name<span style={{color:'red'}}>*</span></Form.Label>
                      <Form.Control type="text" name="busName" value={formData.busName} pattern="^[A-Za-z]{2,15}$" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-2">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Registration Number<span style={{color:'red'}}>*</span> {renderStatusIcon(regNumberStatus)}
                        {regNumberStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                        {regNumberStatus === 'invalid_format' && <span className="text-danger small ms-2">Must mix letters & numbers</span>}
                        {regNumberStatus === 'too_short' && <span className="text-danger small ms-2">Must be at least 6 characters</span>}
                      </Form.Label>
                      <Form.Control type="text" name="regNumber" value={formData.regNumber} placeholder="KLXX1234" maxLength={12} pattern="^[A-Z0-9]+$" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-2">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Email<span style={{color:'red'}}>*</span> {renderStatusIcon(emailStatus)}
                        {emailStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control type="email" name="email" value={formData.email} className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    {/* --- Password Fields Stacked Vertically --- */}
                    <Row>
                      <Col xs={12}>
                        <Form.Group className="mb-2">
                          <Form.Label className="fw-bold small">Password<span style={{color:'red'}}>*</span></Form.Label>
                          <InputGroup>
                            <Form.Control
                              type={showPassword ? "text" : "password"}
                              name="password"
                              value={formData.password}
                              pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
                              onPaste={(e) => e.preventDefault()}
                              className="bus-reg-input"
                              onChange={handleChange}
                              required
                              style={{ borderTopRightRadius: 0, borderBottomRightRadius: 0 }}
                            />
                            <InputGroup.Text
                              onClick={() => setShowPassword(!showPassword)}
                              style={{ cursor: 'pointer', background: '#f8f9fa', border: 'none', borderTopRightRadius: '50px', borderBottomRightRadius: '50px' }}
                            >
                              {showPassword ? <FaEyeSlash /> : <FaEye />}
                            </InputGroup.Text>
                          </InputGroup>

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
                        </Form.Group>
                      </Col>

                      <Col xs={12}>
                        <Form.Group className="mb-3">
                          <Form.Label className="fw-bold small">Confirm Password<span style={{color:'red'}}>*</span></Form.Label>
                          <InputGroup>
                            <Form.Control
                              type={showConfirmPassword ? "text" : "password"}
                              name="confirmPassword"
                              value={formData.confirmPassword}
                              pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,16}$"
                              onPaste={(e) => e.preventDefault()}
                              className="bus-reg-input"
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
                      </Col>
                    </Row>

                    <Button
                      type="submit"
                      className="bus-reg-btn"
                      disabled={!Object.values(passwordCriteria).every(Boolean)}
                    >
                      Register your Bus
                    </Button>
                  </Form>
                  <p className="text-center mt-2 small">or <span style={{ color: BRAND_RED, cursor: 'pointer', fontWeight: 'bold' }} onClick={() => navigate('/login')}>Log in</span></p>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}