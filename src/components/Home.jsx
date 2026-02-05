import React, { useState, useRef, useEffect } from 'react';
import { Container, Row, Col, Button, Form, Card, InputGroup, Spinner, ListGroup } from 'react-bootstrap';
import { FaSearch, FaMapMarkerAlt, FaBus, FaTicketAlt, FaRobot, FaPaperPlane, FaCrosshairs } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

// Import the internal API function
import { getSuggestionsAPI } from '../api/fetchApi'; 

import Header from './Header';
import Footer from './Footer';

import heroMap from '../assets/images/TravelSyncMap.jpeg';
import heroBus from '../assets/images/busImage.png';

import './Home.css';

const BRAND_RED = "#D32F2F"; 

export default function Home() {
  const navigate = useNavigate();
  
  // UI State
  const [isExpanded, setIsExpanded] = useState(false);
  const searchRef = useRef(null);
  
  // Search Data State
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Suggestions State
  const [suggestions, setSuggestions] = useState([]);
  const [activeField, setActiveField] = useState(null); // 'from' or 'to'
  
  // Debounce State
  const [inputValue, setInputValue] = useState("");

  // --- 1. DEBOUNCED SEARCH EFFECT ---
  useEffect(() => {
    const timer = setTimeout(() => {
        if (inputValue.length > 1) {
            getSuggestionsAPI(inputValue)
                .then(res => { 
                    if (res.status === 200) setSuggestions(res.data); 
                })
                .catch(err => console.error("Suggestion Error:", err));
        }
    }, 400); // Wait 400ms after typing stops

    return () => clearTimeout(timer); // Cleanup on new keystroke
  }, [inputValue]);

  // Close dropdowns if clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsExpanded(false);
        setSuggestions([]); 
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [searchRef]);

  // --- 2. HANDLE INPUT CHANGE ---
  const handleInputChange = (value, field) => {
    if (field === 'from') setFromLocation(value);
    else setToLocation(value);
    
    setActiveField(field);
    setInputValue(value); // Triggers the debounce effect
    
    if (value.length < 1) setSuggestions([]);
  };

  // --- 3. SELECT SUGGESTION ---
  const handleSelectSuggestion = (placeName) => {
      if (activeField === 'from') {
          setFromLocation(placeName);
      } else {
          setToLocation(placeName);
      }
      setSuggestions([]); 
      setInputValue(""); // Clear debounce trigger
      if (activeField === 'from') setIsExpanded(true);
  };

  // --- 4. GET GPS LOCATION ---
  const detectLocation = () => {
    if (!navigator.geolocation) {
        alert("Geolocation not supported");
        return;
    }
    setIsLoadingLocation(true);
    setFromLocation("Locating..."); 
    setIsExpanded(true); 

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                // Using OpenStreetMap Nominatim for Reverse Geocoding
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await response.json();
                const city = data.address.city || data.address.town || data.address.village || "Current Location";
                setFromLocation(city);
            } catch (error) {
                setFromLocation(""); 
                console.error("Location Error:", error);
            } finally {
                setIsLoadingLocation(false);
            }
        },
        () => { setIsLoadingLocation(false); setFromLocation(""); }
    );
  };

  // --- 5. SEARCH NAVIGATION ---
  const handleSearch = () => {
      if (!fromLocation || !toLocation) {
          alert("Please enter both Start and End locations.");
          return;
      }
      navigate(`/search-results?from=${encodeURIComponent(fromLocation)}&to=${encodeURIComponent(toLocation)}`);
  };

  return (
    <div className="home-container">
      <Header />

      {/* ================= HERO SECTION ================= */}
      <div className="hero-section">
        <Container>
        <Row className="align-items-center">
          <Col lg={6} className="mb-4 mb-lg-0">
            <h1 className="hero-title">
              Track Your Bus <br /> Travel Smarter.
            </h1>
            <p className="hero-subtitle">
              Real-time bus tracking, ETA, tickets & AI assistance.
            </p>

            {/* === SEARCH BAR === */}
            <div 
                ref={searchRef}
                className="search-bar-container"
                style={{ 
                    borderRadius: isExpanded ? '20px' : '50px'
                }}
            >
              
              {/* FROM INPUT */}
              <div className="search-input-wrapper">
                <FaSearch className="ms-2 text-muted" />
                <Form.Control 
                  type="text" 
                  placeholder="From..." 
                  className="search-input"
                  value={fromLocation}
                  onChange={(e) => handleInputChange(e.target.value, 'from')}
                  onFocus={() => { setIsExpanded(true); setActiveField('from'); }}
                  autoComplete="off"
                />
                
                {isLoadingLocation ? (
                    <Spinner animation="border" size="sm" variant="danger" className="mx-2" />
                ) : (
                    <FaCrosshairs 
                        className="text-muted mx-2" 
                        style={{ cursor: 'pointer' }} 
                        onClick={detectLocation} 
                        title="Use Current Location"
                    />
                )}
                
                {!isExpanded && (
                    <Button className="search-btn" onClick={detectLocation}>
                        Search
                    </Button>
                )}
              </div>

              {/* FROM SUGGESTIONS */}
              {activeField === 'from' && suggestions.length > 0 && (
                  <ListGroup className="position-absolute w-100 shadow mt-1" style={{ zIndex: 1000, top: '45px', left: 0 }}>
                      {suggestions.map((place, idx) => (
                          <ListGroup.Item key={idx} action onClick={() => handleSelectSuggestion(place)} className="border-0 border-bottom small">
                             <FaMapMarkerAlt className="text-muted me-2"/> {place}
                          </ListGroup.Item>
                      ))}
                  </ListGroup>
              )}

              {/* TO INPUT */}
              <div 
                style={{ 
                    maxHeight: isExpanded ? '200px' : '0', 
                    opacity: isExpanded ? 1 : 0,
                    overflow: 'visible',
                    transition: 'all 0.4s ease-in-out',
                    marginTop: isExpanded ? '10px' : '0'
                }}
              >
                <hr className="my-2 text-muted opacity-25" />

                <div className="search-input-wrapper mb-3">
                    <FaMapMarkerAlt className="ms-2 text-danger" />
                    <Form.Control 
                        type="text" 
                        placeholder="To..." 
                        className="search-input"
                        value={toLocation}
                        onChange={(e) => handleInputChange(e.target.value, 'to')}
                        onFocus={() => setActiveField('to')}
                        autoComplete="off"
                    />

                    {/* TO SUGGESTIONS */}
                    {activeField === 'to' && suggestions.length > 0 && (
                        <ListGroup className="position-absolute w-100 shadow" style={{ zIndex: 1000, top: '40px', left: 0 }}>
                            {suggestions.map((place, idx) => (
                                <ListGroup.Item key={idx} action onClick={() => handleSelectSuggestion(place)} className="border-0 border-bottom small">
                                    <FaMapMarkerAlt className="text-danger me-2"/> {place}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </div>

                <Button className="w-100 search-btn py-2" onClick={handleSearch}>
                    Search Buses
                </Button>
              </div>

            </div>
            {/* === END SEARCH BAR === */}

          </Col>
          
          <Col lg={6} className="text-center position-relative hero-image-wrapper">
            <div className="hero-visual">
              <img 
                src={heroMap}
                alt="TravelSync map"
                className="hero-map-image img-fluid"
              />
              <img 
                src={heroBus}
                alt="TravelSync bus"
                className="hero-bus-image img-fluid"
              />
            </div>
          </Col>
        </Row>
        </Container>
      </div>
      
      
      {/* ================= FEATURES SECTION ================= */}
      <div className="features-section" id="routes">
        <Container className="text-center">
          <h2 className="mb-5 fw-bold">what we offer</h2>
          <Row>
            <Col md={3} sm={6} className="mb-4">
              <div className="feature-box">
                <div className="feature-icon"><FaMapMarkerAlt /></div>
                <h5 className="fw-bold">Live Bus Tracking</h5>
                <p className="small opacity-75">Track your bus in real-time with live updates on its location</p>
              </div>
            </Col>
            <Col md={3} sm={6} className="mb-4">
              <div className="feature-box">
                <div className="feature-icon"><FaBus /></div>
                <h5 className="fw-bold">ETA prediction</h5>
                <p className="small opacity-75">Get accurate estimated arrival time so you can plan your trip well</p>
              </div>
            </Col>
            <Col md={3} sm={6} className="mb-4">
              <div className="feature-box">
                <div className="feature-icon"><FaTicketAlt /></div>
                <h5 className="fw-bold">Digital Tickets</h5>
                <p className="small opacity-75">Purchase and store bus tickets digitally for convenient travel experience</p>
              </div>
            </Col>
            <Col md={3} sm={6} className="mb-4">
              <div className="feature-box">
                <div className="feature-icon"><FaRobot /></div>
                <h5 className="fw-bold">AI Travel Assistant</h5>
                <p className="small opacity-75">Ask our AI-assistant for help with routes, timing and travel tips.</p>
              </div>
            </Col>
          </Row>
          <Button variant="light" className="mt-4 rounded-pill px-5 fw-bold text-danger">
            View Routes
          </Button>
        </Container>
      </div>

      {/* ================= LOWER SECTION ================= */}
      <div className="lower-section" id="tracking">
      <Container className="py-5">
        <Row className="align-items-center">
          <Col lg={4} className="mb-4">
            <h2 className="fw-bold mb-3">Live Bus Tracking</h2>
            <p className="text-muted">
              Your most automated track alerts buses, and updates what minute travel.
            </p>
            <Button className="search-btn">
              View Routes
            </Button>
          </Col>
          <Col lg={4} className="text-center">
            <img 
               src={heroBus}
               className="img-fluid lower-bus-image" 
               alt="Bus" 
            />
          </Col>
          {/* Ai chatbot */}
        </Row>
      </Container>
      </div>
      
      <Footer />
    </div>
  );
}