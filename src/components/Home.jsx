import React, { useState, useRef, useEffect } from 'react';
import { Container, Row, Col, Button, Form, Card, InputGroup, Spinner } from 'react-bootstrap';
import { FaSearch, FaMapMarkerAlt, FaBus, FaTicketAlt, FaRobot, FaPaperPlane, FaCrosshairs } from 'react-icons/fa';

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
    <div style={{ fontFamily: 'Segoe UI, sans-serif', overflowX: 'hidden', backgroundColor: '#fff' }}>
      <Header />

      {/* Hero Section */}
      <Container className="py-4 py-md-5 my-md-4">
        <Row className="align-items-center g-4">
          <Col lg={6} className="text-center text-lg-start px-4 px-md-3">
            <h1 className="display-5 display-md-4 fw-bold mb-3" style={{ lineHeight: '1.2' }}>
              Track Your Bus <br /> Travel Smarter.
            </h1>
            <p className="text-muted lead mb-4" style={{ fontSize: '1.1rem' }}>
              Real-time bus tracking, ETA, tickets & AI assistance.
            </p>

            <div 
                ref={searchRef}
                className="bg-white shadow border mx-auto mx-lg-0 position-relative"
                style={{ 
                    borderRadius: isExpanded ? '20px' : '50px', 
                    maxWidth: '450px',
                    transition: 'all 0.3s ease',
                    padding: '8px'
                }}
            >
              <div className="d-flex align-items-center">
                <FaSearch className="ms-3 text-muted" />
                <Form.Control 
                  type="text" 
                  placeholder="From..." 
                  className="border-0 shadow-none bg-transparent py-2"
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
                        className="rounded-pill px-4 py-2 d-none d-sm-block"
                        onClick={detectLocation}
                    >
                        Search
                    </Button>
                )}
              </div>

              <div 
                style={{ 
                    maxHeight: isExpanded ? '150px' : '0', 
                    opacity: isExpanded ? 1 : 0,
                    overflow: 'hidden',
                    transition: 'all 0.4s ease-in-out',
                    padding: isExpanded ? '0 10px 10px 10px' : '0 10px'
                }}
              >
                <hr className="my-2 text-muted opacity-25" />
                <div className="d-flex align-items-center mb-3">
                    <FaMapMarkerAlt className="ms-2 text-danger" />
                    <Form.Control 
                        type="text" 
                        placeholder="To..." 
                        className="border-0 shadow-none bg-transparent"
                    />
                </div>
                <Button 
                    style={{ backgroundColor: BRAND_RED, border: 'none' }} 
                    className="w-100 rounded-pill py-2 fw-bold"
                >
                    Search Buses
                </Button>
              </div>
            </div>
          </Col>

          <Col lg={6} className="text-center px-4">
            <img 
              src="https://img.freepik.com/free-vector/bus-stop-concept-illustration_114360-1748.jpg?w=826" 
              alt="Bus Map" 
              className="img-fluid"
              style={{ borderRadius: '20px', maxHeight: '400px', width: '100%', objectFit: 'cover' }}
            />
          </Col>
        </Row>
      </Container>
      
      {/* Services Section */}
      <div style={{ backgroundColor: BRAND_RED, color: 'white' }} className="py-5 mt-4">
        <Container className="text-center px-4">
          <h2 className="mb-5 fw-bold text-uppercase" style={{ letterSpacing: '1px' }}>What we offer</h2>
          <Row className="g-4">
            <Col md={6} lg={3}>
              <div className="p-4 border rounded-4 h-100 transition-hover" style={{ borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <div className="fs-1 mb-3"><FaMapMarkerAlt /></div>
                <h5 className="fw-bold">Live Bus Tracking</h5>
                <p className="small opacity-75">Track your bus in real-time with live updates on its location</p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div className="p-4 border rounded-4 h-100" style={{ borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <div className="fs-1 mb-3"><FaBus /></div>
                <h5 className="fw-bold">ETA prediction</h5>
                <p className="small opacity-75">Get accurate estimated arrival time so you can plan your trip well</p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div className="p-4 border rounded-4 h-100" style={{ borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <div className="fs-1 mb-3"><FaTicketAlt /></div>
                <h5 className="fw-bold">Digital Tickets</h5>
                <p className="small opacity-75">Purchase and store bus tickets digitally for convenient travel experience</p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div className="p-4 border rounded-4 h-100" style={{ borderColor: 'rgba(255,255,255,0.3)', backgroundColor: 'rgba(255,255,255,0.05)' }}>
                <div className="fs-1 mb-3"><FaRobot /></div>
                <h5 className="fw-bold">AI Travel Assistant</h5>
                <p className="small opacity-75">Ask our AI-assistant for help with routes, timing and travel tips.</p>
              </div>
            </Col>
          </Row>
          <Button variant="light" className="mt-5 rounded-pill px-5 py-2 fw-bold text-danger shadow">
            View Routes
          </Button>
        </Container>
      </div>

      {/* AI & Tracking Info Section */}
      <Container className="py-5 my-4">
        <Row className="align-items-center g-5 px-3">
          <Col lg={4} className="text-center text-lg-start">
            <h2 className="fw-bold mb-3">Live Bus Tracking</h2>
            <p className="text-muted mb-4">
              Your most automated track alerts buses, and updates what minute travel.
            </p>
            <Button style={{ backgroundColor: BRAND_RED, border: 'none' }} className="rounded-pill px-4 py-2 shadow-sm">
              View Routes
            </Button>
          </Col>
          <Col lg={4} className="text-center">
            <img 
               src="https://img.freepik.com/free-vector/gps-navigation-concept-illustration_114360-4630.jpg?w=740" 
               className="img-fluid rounded-4 shadow-sm" 
               alt="Map" 
               style={{ maxWidth: '300px' }}
            />
          </Col>
          <Col lg={4}>
             <Card className="shadow-lg border-0 rounded-4" style={{ overflow: 'hidden' }}>
               <Card.Header className="bg-white border-0 d-flex align-items-center p-3">
                  <div className="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px' }}><FaRobot /></div>
                  <div className="ms-3">
                    <div className="fw-bold">TravelSync AI</div>
                    <small className="text-success">● Online</small>
                  </div>
               </Card.Header>
               <Card.Body className="bg-light p-3" style={{ minHeight: '180px' }}>
                  <div className="bg-white p-3 rounded-3 mb-2 shadow-sm border-0" style={{ maxWidth: '85%', fontSize: '0.9rem' }}>
                      Hello! How can I assist you with your journey today?
                  </div>
                  <div className="text-end mt-3">
                    <Button variant="outline-danger" size="sm" className="rounded-pill px-3">
                        Ask a question
                    </Button>
                  </div>
               </Card.Body>
               <Card.Footer className="bg-white p-2 border-0">
                 <InputGroup className="bg-light rounded-pill px-2">
                    <Form.Control placeholder="Type here..." className="border-0 bg-transparent shadow-none py-2" />
                    <Button variant="link" className="text-danger p-0 px-2"><FaPaperPlane /></Button>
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