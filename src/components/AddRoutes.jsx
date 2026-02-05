import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, ListGroup, InputGroup } from 'react-bootstrap';
import { FaBus, FaMapMarkerAlt, FaRoad } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { addRouteAPI, getSuggestionsAPI, getTemplateViasAPI } from '../api/fetchApi'; 
import './AddRoutes.css';

const BRAND_RED = "#D32F2F"; 

export default function AddRoutes() {
  const navigate = useNavigate();

  const [startLoc, setStartLoc] = useState('');
  const [endLoc, setEndLoc] = useState('');
  const [viaRoute, setViaRoute] = useState(''); 
  const [viaOptions, setViaOptions] = useState([]); 

  const [isStartValid, setIsStartValid] = useState(false);
  const [isEndValid, setIsEndValid] = useState(false);

  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null);

  // --- DEBUGGING LOGIC HERE ---
  useEffect(() => {
    const fetchVias = async () => {
        // Log status to console
        console.log(`Checking Vias for: ${startLoc} -> ${endLoc} | Valid? ${isStartValid && isEndValid}`);

        if (isStartValid && isEndValid && startLoc && endLoc) {
            try {
                const response = await getTemplateViasAPI(startLoc, endLoc);
                console.log("API Response:", response); // <--- CHECK THIS IN CONSOLE

                if (response.status === 200 && response.data.length > 0) {
                    console.log("Found Vias:", response.data);
                    setViaOptions(response.data);
                    setViaRoute(response.data[0]); 
                } else {
                    console.warn("No 'Via' options found in DB for this route.");
                    setViaOptions([]); 
                    setViaRoute('');
                }
            } catch (error) {
                console.error("API Error fetching vias:", error);
            }
        } else {
            setViaOptions([]);
        }
    };
    
    const timeoutId = setTimeout(fetchVias, 500);
    return () => clearTimeout(timeoutId);
    
  }, [startLoc, endLoc, isStartValid, isEndValid]);
  // ---------------------------

  const handleInputChange = async (value, field) => {
    if (field === 'start') {
        setStartLoc(value);
        setIsStartValid(false);
        setActiveField('start');
    } else {
        setEndLoc(value);
        setIsEndValid(false);
        setActiveField('end');
    }

    if (value.length < 1) {
        setSuggestions([]);
        return;
    }

    try {
        const response = await getSuggestionsAPI(value);
        if (response.status === 200) {
            setSuggestions(response.data);
        }
    } catch (error) {
        console.error("Error:", error);
    }
  };

  const handleSelectSuggestion = (placeName) => {
    if (activeField === 'start') {
        setStartLoc(placeName);
        setIsStartValid(true);
    } else {
        setEndLoc(placeName);
        setIsEndValid(true);
    }
    setSuggestions([]);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!isStartValid || !isEndValid) {
        toast.error("Please select valid locations.");
        return;
    }
    if (startLoc.trim().toLowerCase() === endLoc.trim().toLowerCase()) {
        toast.error("Start and End cannot be the same!");
        return;
    }

    const finalVia = viaOptions.length > 0 ? viaRoute : "";

    const payload = {
        start_location: startLoc,
        end_location: endLoc,
        via: finalVia, 
        stops: [], 
        trips: [{ start_time: startTime, end_time: endTime }]
    };

    try {
        const response = await addRouteAPI(payload);
        if (response && response.status === 201) {
            toast.success("Route Saved!");
            setTimeout(() => navigate('/bus-panel'), 1500);
        } else {
            toast.error("Failed to save.");
        }
    } catch (error) {
        toast.error("Server error.");
    }
  };

  return (
    <div className="add-route-wrapper">
      
      <div className="ar-header">
        <div className="ar-brand">
            <div className="ar-brand-icon">
              <FaBus />
            </div>
            Bus Operator Panel
        </div>
        <Button variant="outline-secondary" size="sm" onClick={() => navigate('/bus-panel')}>Dashboard</Button>
      </div>

      <Container className="flex-grow-1 d-flex align-items-center justify-content-center mb-5">
        <Card className="ar-card">
          <div className="text-center mb-4">
            <h2 className="fw-bold">Add Bus Route</h2>
            <p className="text-muted">Select Start, End, and Path.</p>
          </div>

          <Form onSubmit={handleSave}>
            <Row className="mb-3">
              <Col md={6} className="position-relative mb-3 mb-md-0">
                <Form.Label className="fw-bold small">Start Location</Form.Label>
                <InputGroup>
                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isStartValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                    <Form.Control type="text" placeholder="Type..." className={`ar-input ${isStartValid ? "is-valid" : ""}`} value={startLoc} onChange={(e) => handleInputChange(e.target.value, 'start')} />
                </InputGroup>
                {activeField === 'start' && suggestions.length > 0 && (
                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                        {suggestions.map((p, i) => <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>)}
                    </ListGroup>
                )}
              </Col>

              <Col md={6} className="position-relative">
                <Form.Label className="fw-bold small">End Location</Form.Label>
                <InputGroup>
                    <InputGroup.Text className="ar-input-group-text"><FaMapMarkerAlt className={isEndValid ? "text-success" : "text-muted"} /></InputGroup.Text>
                    <Form.Control type="text" placeholder="Type..." className={`ar-input ${isEndValid ? "is-valid" : ""}`} value={endLoc} onChange={(e) => handleInputChange(e.target.value, 'end')} />
                </InputGroup>
                {activeField === 'end' && suggestions.length > 0 && (
                    <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000 }}>
                        {suggestions.map((p, i) => <ListGroup.Item key={i} action onClick={() => handleSelectSuggestion(p)}>{p}</ListGroup.Item>)}
                    </ListGroup>
                )}
              </Col>
            </Row>

            {/* --- DROPDOWN SECTION --- */}
            {viaOptions.length > 0 && (
                <div className="mb-4 ar-via-box">
                    <Form.Label className="fw-bold small text-dark">
                        <FaRoad className="me-2 text-warning"/>
                        Select Route Path (Via)
                    </Form.Label>
                    <Form.Select 
                        className="border-0 shadow-sm"
                        value={viaRoute}
                        onChange={(e) => setViaRoute(e.target.value)}
                    >
                        {viaOptions.map((opt, idx) => (
                            <option key={idx} value={opt}>{opt}</option>
                        ))}
                    </Form.Select>
                    <Form.Text className="text-muted small">
                        This route has multiple paths. Please select the correct one.
                    </Form.Text>
                </div>
            )}

            <hr className="my-4 opacity-25" />

            <h5 className="fw-bold mb-3">Trip Times</h5>
            <Row className="mb-4 bg-light p-3 rounded-3">
              <Col md={6}><Form.Label className="small fw-bold">Start</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={startTime} onChange={(e) => setStartTime(e.target.value)} required /></Col>
              <Col md={6}><Form.Label className="small fw-bold">End</Form.Label><Form.Control type="time" className="rounded-pill border-0 shadow-sm" value={endTime} onChange={(e) => setEndTime(e.target.value)} required /></Col>
            </Row>

            <Button type="submit" className="ar-save-btn" style={{ backgroundColor: isStartValid && isEndValid ? BRAND_RED : '#ccc', color: 'white' }} disabled={!isStartValid || !isEndValid}>
                Save Route
            </Button>
          </Form>
        </Card>
      </Container>
    </div>
  );
}