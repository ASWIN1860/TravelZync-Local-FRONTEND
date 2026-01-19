import React, { useState, useRef, useEffect } from 'react';
import { Container, Row, Col, Button, Form, Card, InputGroup, Spinner } from 'react-bootstrap';
import { FaSearch, FaMicrophone, FaMapMarkerAlt, FaBus, FaTicketAlt, FaRobot, FaPaperPlane, FaCrosshairs } from 'react-icons/fa';

import Header from './Header';
import Footer from './Footer';

const BRAND_RED = "#D32F2F"; 

export default function Home() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [fromLocation, setFromLocation] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [searchRef]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser");
        return;
    }

    setIsLoadingLocation(true);
    setFromLocation("Locating..."); 
    setIsExpanded(true); 

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;

            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                const data = await response.json();
                
                const city = data.address.city || data.address.town || data.address.village || "Current Location";
                
                setFromLocation(city);
                setIsLoadingLocation(false);
            } catch (error) {
                console.error("Error fetching address:", error);
                setFromLocation(""); 
                setIsLoadingLocation(false);
            }
        },
        (error) => {
            console.error("Location Error:", error);
            setFromLocation(""); 
            setIsLoadingLocation(false);
        }
    );
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', overflowX: 'hidden' }}>
      <Header />

      <Container className="py-5 my-4">
        <Row className="align-items-center">
          <Col lg={6} className="mb-4 mb-lg-0">
            <h1 className="display-4 fw-bold mb-3">
              Track Your Bus <br /> Travel Smarter.
            </h1>
            <p className="text-muted lead mb-4">
              Real-time bus tracking, ETA, tickets & AI assistance.
            </p>

            <div 
                ref={searchRef}
                className="bg-white shadow-sm border position-relative"
                style={{ 
                    borderRadius: '30px', 
                    maxWidth: '450px',
                    transition: 'all 0.3s ease',
                    borderRadius: isExpanded ? '20px' : '50px',
                    padding: '10px'
                }}
            >
              
              <div className="d-flex align-items-center">
                <FaSearch className="ms-2 text-muted" />
                
                <Form.Control 
                  type="text" 
                  placeholder="From..." 
                  className="border-0 shadow-none bg-transparent"
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  onFocus={() => setIsExpanded(true)} 
                />
                
                {isLoadingLocation ? (
                    <Spinner animation="border" size="sm" variant="danger" className="mx-2" />
                ) : (
                    <FaCrosshairs 
                        className="text-muted mx-2" 
                        style={{ cursor: 'pointer' }} 
                        title="Use my current location"
                        onClick={detectLocation} 
                    />
                )}
                
                {!isExpanded && (
                    <Button 
                        style={{ backgroundColor: BRAND_RED, border: 'none' }} 
                        className="rounded-pill px-4 py-2"
                        onClick={detectLocation}
                    >
                        Search
                    </Button>
                )}
              </div>

              <div 
                style={{ 
                    maxHeight: isExpanded ? '100px' : '0', 
                    opacity: isExpanded ? 1 : 0,
                    overflow: 'hidden',
                    transition: 'all 0.4s ease-in-out',
                    marginTop: isExpanded ? '10px' : '0'
                }}
              >
                <hr className="my-2 text-muted opacity-25" />

                <div className="d-flex align-items-center mb-2">
                    <FaMapMarkerAlt className="ms-2 text-danger" />
                    <Form.Control 
                        type="text" 
                        placeholder="To..." 
                        className="border-0 shadow-none bg-transparent"
                    />
                </div>

                <Button 
                    style={{ backgroundColor: BRAND_RED, border: 'none' }} 
                    className="w-100 rounded-pill py-2"
                >
                    Search Buses
                </Button>
              </div>

            </div>

          </Col>

          <Col lg={6} className="text-center position-relative">
            <img 
              src="https://img.freepik.com/free-vector/bus-stop-concept-illustration_114360-1748.jpg?w=826" 
              alt="Bus Map" 
              className="img-fluid"
              style={{ borderRadius: '20px' }}
            />
          </Col>
        </Row>
      </Container>
      
      <div style={{ backgroundColor: BRAND_RED, color: 'white' }} className="py-5 mt-5">
        <Container className="text-center">
          <h2 className="mb-5 fw-bold">what we offer</h2>
          <Row>
            <Col md={3} className="mb-4">
              <div className="p-3 border rounded-3 h-100" style={{ borderColor: 'rgba(255,255,255,0.3)' }}>
                <div className="fs-1 mb-3"><FaMapMarkerAlt /></div>
                <h5 className="fw-bold">Live Bus Tracking</h5>
                <p className="small opacity-75">Track your bus in real-time with live updates on its location</p>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="p-3 border rounded-3 h-100">
                <div className="fs-1 mb-3"><FaBus /></div>
                <h5 className="fw-bold">ETA prediction</h5>
                <p className="small opacity-75">Get accurate estimated arrival time so you can plan your trip well</p>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="p-3 border rounded-3 h-100">
                <div className="fs-1 mb-3"><FaTicketAlt /></div>
                <h5 className="fw-bold">Digital Tickets</h5>
                <p className="small opacity-75">Purchase and store bus tickets digitally for convenient travel experience</p>
              </div>
            </Col>
            <Col md={3} className="mb-4">
              <div className="p-3 border rounded-3 h-100">
                <div className="fs-1 mb-3"><FaRobot /></div>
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

      <Container className="py-5">
        <Row className="align-items-center">
          <Col lg={4} className="mb-4">
            <h2 className="fw-bold mb-3">Live Bus Tracking</h2>
            <p className="text-muted">
              Your most automated track alerts buses, and updates what minute travel.
            </p>
            <Button style={{ backgroundColor: BRAND_RED, border: 'none' }} className="rounded-pill px-4">
              View Routes
            </Button>
          </Col>
          <Col lg={4}>
            <img 
               src="https://img.freepik.com/free-vector/gps-navigation-concept-illustration_114360-4630.jpg?w=740" 
               className="img-fluid rounded shadow" 
               alt="Map" 
            />
          </Col>
          <Col lg={4} className="mt-4 mt-lg-0">
             <Card className="shadow-lg border-0 rounded-4" style={{ overflow: 'hidden' }}>
               <Card.Header className="bg-white border-0 d-flex align-items-center p-3">
                  <div className="bg-danger text-white rounded-circle p-2 me-2"><FaRobot /></div>
                  <strong className="me-auto">TravelSync AI</strong>
                  <span className="text-warning">●</span>
               </Card.Header>
               <Card.Body className="bg-light" style={{ minHeight: '200px' }}>
                  <div className="bg-white p-2 rounded mb-2 shadow-sm" style={{ maxWidth: '80%' }}>
                     hello! how can I assist you today?
                  </div>
                  <div className="text-end">
                    <Button variant="danger" size="sm" className="rounded-pill opacity-50">
                        Ask a question
                    </Button>
                  </div>
               </Card.Body>
               <Card.Footer className="bg-white p-2">
                 <InputGroup>
                    <Form.Control placeholder="Ask a question" className="border-0" />
                    <Button variant="white"><FaPaperPlane className="text-muted" /></Button>
                 </InputGroup>
               </Card.Footer>
             </Card>
          </Col>
        </Row>
      </Container>
      
      <Footer />
    </div>
  );
}