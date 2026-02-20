import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { FaBusAlt, FaMapMarkerAlt, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';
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

  // --- NEW: Availability States ---
  const [usernameStatus, setUsernameStatus] = useState(null);
  const [emailStatus, setEmailStatus] = useState(null);
  const [regNumberStatus, setRegNumberStatus] = useState(null);

  // --- NEW: Debounce Logic ---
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
      // Validation: Min Length > 5 (at least 6 characters)
      if (formData.regNumber.length > 5) {
        // Validation: Must contain both letters and numbers
        const hasLetter = /[A-Z]/.test(formData.regNumber);
        const hasNumber = /[0-9]/.test(formData.regNumber);

        if (!hasLetter || !hasNumber) {
          setRegNumberStatus('invalid_format');
        } else {
          checkAvailability('reg_number', formData.regNumber);
        }
      } else if (formData.regNumber.length > 0) {
        // Too short state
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

  const handleChange = (e) => {
    let { name, value } = e.target;

    // Enforce Uppercase for Registration Number
    if (name === 'regNumber') {
      value = value.toUpperCase();
      // Only allow Uppercase Letters and Numbers
      if (!/^[A-Z0-9]*$/.test(value)) {
        return; // Ignore invalid characters
      }
      // Enforce Max Length of 12
      if (value.length > 12) {
        return;
      }
    }

    setFormData({ ...formData, [name]: value });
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
      console.log(result)

      // 4. Handle Success
      if (result.status === 200 || result.status === 201) {
        toast.success("Registration Successful! Please Log in.");
        setTimeout(() => {
          navigate('/');
        }, 2000);
      } else {
        // 5. Handle Errors
        if (result.response && result.response.data) {
          const errorData = result.response.data;

          // Check if it's a validation error object
          if (typeof errorData === 'object' && !errorData.error && !errorData.message) {
            const messages = Object.keys(errorData).map(key => {
              const msg = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
              // Convert snake_case to Title Case (e.g., bus_name -> Bus Name)
              const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
              return `${fieldName}: ${msg}`;
            });
            toast.error(messages.join('\n'));
          } else {
            // Standard error message or fallback
            const errorMsg = errorData.error || errorData.message || JSON.stringify(errorData);
            toast.error("Error: " + errorMsg);
          }
        } else {
          toast.error("Network Error: Is the Backend running?");
        }
      }
    } catch (error) {
      console.error("Registration Error:", error);

      // Improved Error Handling in Catch Block
      if (error.response && error.response.data) {
        const errorData = error.response.data;

        // Check if it's a validation error object
        if (typeof errorData === 'object' && !errorData.error && !errorData.message) {
          const messages = Object.keys(errorData).map(key => {
            const msg = Array.isArray(errorData[key]) ? errorData[key][0] : errorData[key];
            // Convert snake_case to Title Case (e.g., bus_name -> Bus Name)
            const fieldName = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            return `${fieldName}: ${msg}`;
          });
          toast.error(messages.join('\n'));
        } else {
          // Standard error message or fallback
          const errorMsg = errorData.error || errorData.message || JSON.stringify(errorData);
          toast.error("Error: " + errorMsg);
        }
      } else {
        toast.error("An unexpected error occurred.");
      }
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
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Username {renderStatusIcon(usernameStatus)}
                        {usernameStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control type="text" name="username" value={formData.username} title="Username must start with a letter and be 4-15 characters long. Only letters and numbers allowed." pattern="^[A-Za-z][A-Za-z0-9]{3,14}$" className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small">Bus Name</Form.Label>
                      <Form.Control type="text" name="busName" value={formData.busName} pattern="^[A-Za-z]{2,15}$" title="Username must be 2-15 characters long and contain only uppercase and lowercase letters." className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Registration Number {renderStatusIcon(regNumberStatus)}
                        {regNumberStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                        {regNumberStatus === 'invalid_format' && <span className="text-danger small ms-2">Must mix letters & numbers</span>}
                        {regNumberStatus === 'too_short' && <span className="text-danger small ms-2">Must be at least 6 characters</span>}
                      </Form.Label>
                      <Form.Control type="text" name="regNumber" value={formData.regNumber} placeholder="KLXX1234" maxLength={12} pattern="^[A-Z0-9]+$" title="Only uppercase letters and numbers are allowed." className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label className="fw-bold small d-flex align-items-center">
                        Email {renderStatusIcon(emailStatus)}
                        {emailStatus === 'taken' && <span className="text-danger small ms-2">Taken</span>}
                      </Form.Label>
                      <Form.Control type="email" name="email" value={formData.email} className="bus-reg-input" onChange={handleChange} required />
                    </Form.Group>
                    <Row>
                      <Col md={6}><Form.Group className="mb-3"><Form.Label className="fw-bold small">Password</Form.Label><Form.Control type="password" name="password" value={formData.password} pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$" title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character." onPaste={(e) => e.preventDefault()} className="bus-reg-input" onChange={handleChange} required /></Form.Group></Col>
                      <Col md={6}><Form.Group className="mb-3"><Form.Label className="fw-bold small">Confirm Password</Form.Label><Form.Control type="password" pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$" title="Password must be 8-16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character." onPaste={(e) => e.preventDefault()} name="confirmPassword" value={formData.confirmPassword} className="bus-reg-input" onChange={handleChange} required /></Form.Group></Col>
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