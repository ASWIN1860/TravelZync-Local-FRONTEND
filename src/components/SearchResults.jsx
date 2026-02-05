import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Spinner, Modal } from 'react-bootstrap';
import { FaBus, FaArrowRight, FaClock, FaLongArrowAltRight } from 'react-icons/fa';
import { searchBusAPI } from '../api/fetchApi';
import Header from './Header'; 
import Footer from './Footer'; 
import './SearchResults.css';

const BRAND_RED = "#D32F2F";

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const fromQuery = searchParams.get('from');
  const toQuery = searchParams.get('to');

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [timelineData, setTimelineData] = useState([]);

  useEffect(() => {
    fetchBuses();
  }, [fromQuery, toQuery]);

  const fetchBuses = async () => {
    setLoading(true);
    try {
        const response = await searchBusAPI(fromQuery, toQuery);
        if (response.status === 200) {
            setBuses(response.data);
        }
    } catch (error) {
        console.error("Search failed", error);
    } finally {
        setLoading(false);
    }
  };

  const handleShowTimeline = (route) => {
    setSelectedRoute(route);
    const start = { name: route.start_location, type: 'start', time: route.trips[0]?.start_time.slice(0,5) };
    const intermediates = (route.stop_list || []).map(stop => ({
        name: stop.location_name,
        type: 'stop',
        time: '' 
    }));
    const end = { name: route.end_location, type: 'end', time: route.trips[0]?.end_time.slice(0,5) };

    setTimelineData([start, ...intermediates, end]);
    setShowModal(true);
  };

  return (
    <div className="search-results-page">
      <Header />

      {/* Header Summary */}
      <div className="search-summary-bar">
        <Container>
            <h5 className="search-summary-title text-center text-md-start">
                Results: <span className="location-text">{fromQuery}</span> 
                <FaLongArrowAltRight className="arrow-icon" /> 
                <span className="location-text">{toQuery}</span>
            </h5>
        </Container>
      </div>

      <Container className="py-4">
        {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="danger" /></div>
        ) : buses.length > 0 ? (
            <Row className="g-3">
                {buses.map((route) => (
                    <Col xs={12} key={route.id}>
                        <Card className="bus-card">
                            <Card.Body className="p-3 p-md-4">
                                <Row className="align-items-center">
                                    {/* Bus Name Section */}
                                    <Col xs={12} md={3} className="text-center text-md-start mb-3 mb-md-0">
                                        <h5 className="bus-name-title">{route.bus_name}</h5>
                                        <small className="route-id">Route ID: #{route.id}</small>
                                    </Col>

                                    {/* Journey Visual Section */}
                                    <Col xs={12} md={6} className="mb-3 mb-md-0">
                                        <div className="journey-visual">
                                            <div className="text-start" style={{ flex: 1 }}>
                                                <div className="location-display">{route.start_location}</div>
                                                <small className="text-muted d-block">{route.trips[0]?.start_time.slice(0,5)}</small>
                                            </div>

                                            <div className="bus-icon-wrapper">
                                                <div className="visual-separator"></div>
                                                <FaBus className="bus-icon" />
                                            </div>

                                            <div className="text-end" style={{ flex: 1 }}>
                                                <div className="location-display ms-auto">{route.end_location}</div>
                                                <small className="text-muted d-block">{route.trips[0]?.end_time.slice(0,5)}</small>
                                            </div>
                                        </div>
                                    </Col>

                                    {/* Button Section */}
                                    <Col xs={12} md={3} className="text-center text-md-end">
                                        <Button 
                                            className="w-100 rounded-pill fw-bold live-timeline-btn"
                                            onClick={() => handleShowTimeline(route)}
                                        >
                                            Live Timeline
                                        </Button>
                                    </Col>
                                </Row>

                                {/* Schedules Badges */}
                                <div className="mt-3 pt-3 border-top">
                                    <div className="d-flex flex-wrap gap-2 align-items-center">
                                        <small className="fw-bold text-muted me-2">Schedules:</small>
                                        {route.trips.map((t, i) => (
                                            <Badge key={i} bg="light" className="schedule-badge px-3 py-2">
                                                <FaClock className="me-1" /> {t.start_time.slice(0,5)}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        ) : (
            <div className="text-center py-5">
                <FaBus className="display-1 mb-3 opacity-25" />
                <h4 className="text-muted">No buses found.</h4>
                <Button variant="danger" className="mt-3 px-4 rounded-pill" onClick={() => navigate('/home')}>Go Back</Button>
            </div>
        )}
      </Container>
      
      {/* === TIMELINE MODAL === */}
      <Modal show={showModal} onHide={() => setShowModal(false)} centered fullscreen="sm-down">
        <Modal.Header closeButton className="border-0">
            <Modal.Title className="fw-bold h5">{selectedRoute?.bus_name} <small className="d-block text-muted fw-normal" style={{ fontSize: '0.7rem' }}>Route Timeline</small></Modal.Title>
        </Modal.Header>
        <Modal.Body className="px-4">
            <div className="position-relative">
                {timelineData.map((stop, index) => (
                    <div key={index} className="d-flex mb-4">
                        <div className="d-flex flex-column align-items-center me-3">
                            <div className="timeline-dot" style={{ 
                                backgroundColor: stop.type === 'start' ? 'green' : stop.type === 'end' ? BRAND_RED : '#6c757d'
                            }}></div>
                            {index !== timelineData.length - 1 && <div className="timeline-line"></div>}
                        </div>
                        <div>
                            <h6 className={`mb-0 fw-bold ${stop.type === 'stop' ? 'text-secondary' : ''}`}>{stop.name}</h6>
                            {stop.time && <small className="text-muted"><FaClock className="me-1"/>{stop.time}</small>}
                        </div>
                    </div>
                ))}
            </div>
        </Modal.Body>
        <Modal.Footer className="border-0">
             <Button variant="light" className="w-100 mb-2" onClick={() => setShowModal(false)}>Close</Button>
             <Button className="w-100" style={{ backgroundColor: BRAND_RED, border: 'none' }}>Track on Map</Button>
        </Modal.Footer>
      </Modal>

      <Footer />
    </div>
  );
}