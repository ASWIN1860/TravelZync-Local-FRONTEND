import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Modal, Form } from 'react-bootstrap';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FaArrowRight, FaTicketAlt, FaRupeeSign, FaCheckCircle, FaDownload, FaBan } from 'react-icons/fa';
import { toast } from 'react-toastify'; 
import { searchBusAPI, initiatePaymentAPI, verifyPaymentAPI } from '../api/fetchApi'; 
import Header from './Header';
import Footer from './Footer';
import './TicketPages.css';

const BRAND_RED = "#D32F2F";

export default function TicketPages() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const fromQuery = searchParams.get('from');
  const toQuery = searchParams.get('to');

  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- BOOKING MODAL STATE ---
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingStep, setBookingStep] = useState('select'); // 'select' or 'success'
  const [selectedBus, setSelectedBus] = useState(null);
  const [bookingStops, setBookingStops] = useState([]); 
  
  // Selection States
  const [bookFrom, setBookFrom] = useState('');
  const [bookTo, setBookTo] = useState('');
  const [ticketPrice, setTicketPrice] = useState(0);
  
  // Generated Ticket Data
  const [generatedTicket, setGeneratedTicket] = useState(null);

  // 1. Fetch Buses on Load (WITH SECURITY CHECK)
  useEffect(() => {
    const token = localStorage.getItem('token');
    
    // --- SECURITY REDIRECT ---
    if (!token) {
        toast.warning("⚠️ Please login to view tickets.");
        navigate('/login');
        return;
    }

    if (fromQuery && toQuery) {
        fetchBuses();
    }
  }, [fromQuery, toQuery, navigate]);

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

  // 2. Open Booking Modal (WITH OPERATOR STATUS CHECK)
  const handleBookClick = (bus) => {
    if (bus.is_booking_open === false) {
        toast.error("Booking is currently closed for this bus.");
        return;
    }

    setSelectedBus(bus);
    setBookingStep('select');
    
    const startNode = { name: bus.start_location, type: 'start' };
    const endNode = { name: bus.end_location, type: 'end' };
    
    // Simplified stop list logic
    const intermediateNodes = (bus.stop_list || []).map(s => ({ name: s.location_name, type: 'stop' }));
    const fullPath = [startNode, ...intermediateNodes, endNode];
    
    setBookingStops(fullPath);
    setBookFrom(fromQuery || bus.start_location);
    setBookTo(toQuery || bus.end_location);
    
    setShowBookModal(true);
  };

  // 3. Dynamic Price Calculation
  useEffect(() => {
    if(bookFrom && bookTo && bookingStops.length > 0) {
        const fromIdx = bookingStops.findIndex(s => s.name === bookFrom);
        const toIdx = bookingStops.findIndex(s => s.name === bookTo);
        const stopsCount = Math.abs(toIdx - fromIdx);
        setTicketPrice(stopsCount * 15 + 20); // Base Fare + 15 per stop
    }
  }, [bookFrom, bookTo, bookingStops]);

  // 4. Razorpay Payment Flow
  const handleConfirmPay = async () => {
    if (!bookFrom || !bookTo) return toast.error("Please select boarding/dropping points.");

    try {
        const orderResponse = await initiatePaymentAPI(ticketPrice);
        
        if (orderResponse.status !== 200) return toast.error("Error initiating payment.");

        const { order_id, amount, key } = orderResponse.data;

        const options = {
            key: key, 
            amount: amount,
            currency: "INR",
            name: "TravelSync Bus",
            description: `Ticket: ${selectedBus.bus_name}`,
            order_id: order_id, 
            handler: async function (response) {
                const verificationPayload = {
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    route_id: selectedBus.id,
                    from: bookFrom,
                    to: bookTo,
                    price: ticketPrice
                };

                try {
                    const verifyResponse = await verifyPaymentAPI(verificationPayload);
                    if (verifyResponse.status === 201) {
                        setGeneratedTicket({
                            id: verifyResponse.data.ticket_id,
                            bus: verifyResponse.data.bus_name,
                            from: verifyResponse.data.from,
                            to: verifyResponse.data.to,
                            price: ticketPrice,
                            date: verifyResponse.data.date
                        });
                        setBookingStep('success'); 
                    } 
                } catch (error) {
                    toast.error("Payment Verification Failed.");
                }
            },
            theme: { color: BRAND_RED }
        };

        const rzp1 = new window.Razorpay(options);
        rzp1.open();

    } catch (error) {
        toast.error("Payment Gateway Error");
    }
  };

  return (
    <div className="ticket-page-wrapper">
      <Header />

      <div className="ticket-header-strip">
        <Container>
            <h4 className="fw-light mb-0">
                Tickets: <span className="fw-bold text-danger">{fromQuery}</span> <FaArrowRight className="mx-2 small" /> <span className="fw-bold text-danger">{toQuery}</span>
            </h4>
        </Container>
      </div>

      <Container className="py-5">
        {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="danger" /></div>
        ) : buses.length > 0 ? (
            <Row>
                {buses.map((bus) => (
                    <Col md={12} className="mb-4" key={bus.id}>
                        <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
                            <Card.Body className="p-4">
                                <Row className="align-items-center">
                                    <Col md={3}>
                                        <h4 className="fw-bold mb-1">{bus.bus_name}</h4>
                                        <Badge bg={bus.via ? "warning" : "light"} text="dark" className="fw-normal">
                                            {bus.via ? `Via ${bus.via}` : 'Direct'}
                                        </Badge>
                                    </Col>

                                    <Col md={6} className="text-center">
                                        <div className="d-flex justify-content-between align-items-center px-4">
                                            <div className="text-start">
                                                <div className="fw-bold fs-5">{bus.start_location}</div>
                                                <small className="text-muted">{bus.trips[0]?.start_time.slice(0,5)}</small>
                                            </div>
                                            <FaArrowRight className="text-muted opacity-50" />
                                            <div className="text-end">
                                                <div className="fw-bold fs-5">{bus.end_location}</div>
                                                <small className="text-muted">{bus.trips[0]?.end_time.slice(0,5)}</small>
                                            </div>
                                        </div>
                                    </Col>

                                    <Col md={3} className="text-end">
                                        <Button 
                                            style={{ 
                                                backgroundColor: bus.is_booking_open ? BRAND_RED : '#e0e0e0', 
                                                border: 'none',
                                                color: bus.is_booking_open ? 'white' : '#666'
                                            }} 
                                            className="booking-btn"
                                            onClick={() => handleBookClick(bus)}
                                            disabled={!bus.is_booking_open}
                                        >
                                            {bus.is_booking_open ? (
                                                <><FaTicketAlt className="me-2"/> Book Ticket</>
                                            ) : (
                                                <><FaBan className="me-2"/> Booking Closed</>
                                            )}
                                        </Button>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        ) : (
            <div className="text-center py-5 text-muted">
                <h4>No buses found for this route.</h4>
            </div>
        )}
      </Container>

      {/* === BOOKING MODAL === */}
      <Modal show={showBookModal} onHide={() => setShowBookModal(false)} centered size="lg" backdrop="static">
        <Modal.Header closeButton className="border-0 pb-0">
            <div>
                <Modal.Title className="fw-bold">
                    {bookingStep === 'select' ? 'Generate Ticket' : 'Booking Confirmed!'}
                </Modal.Title>
                <div className="text-muted small">{selectedBus?.bus_name}</div>
            </div>
        </Modal.Header>
        <Modal.Body className="p-4">
            
            {/* STEP 1: SELECT SEATS */}
            {bookingStep === 'select' && (
                <>
                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold small">Boarding Point (From)</Form.Label>
                                <Form.Select 
                                    value={bookFrom} 
                                    onChange={(e) => setBookFrom(e.target.value)}
                                    className="shadow-sm"
                                >
                                    {bookingStops.map((stop, idx) => (
                                        <option key={idx} value={stop.name} disabled={stop.name === bookTo}>
                                            {stop.name}
                                        </option>
                                    ))}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label className="fw-bold small">Dropping Point (To)</Form.Label>
                                <Form.Select 
                                    value={bookTo} 
                                    onChange={(e) => setBookTo(e.target.value)}
                                    className="shadow-sm"
                                >
                                    {bookingStops.map((stop, idx) => {
                                        const fromIndex = bookingStops.findIndex(s => s.name === bookFrom);
                                        const isDisabled = idx <= fromIndex;
                                        return (
                                            <option key={idx} value={stop.name} disabled={isDisabled}>
                                                {stop.name}
                                            </option>
                                        )
                                    })}
                                </Form.Select>
                            </Form.Group>
                        </Col>
                    </Row>

                    <div className="bg-light p-3 rounded-3 mt-3 d-flex justify-content-between align-items-center">
                        <div>
                            <small className="text-muted d-block">Total Fare</small>
                            <h3 className="fw-bold m-0 text-success"><FaRupeeSign size={20}/>{ticketPrice}</h3>
                        </div>
                        <Button 
                            variant="success" 
                            size="lg" 
                            className="px-5 fw-bold rounded-pill"
                            onClick={handleConfirmPay} 
                        >
                            Pay & Book
                        </Button>
                    </div>
                </>
            )}

            {/* STEP 2: SUCCESS & QR */}
            {bookingStep === 'success' && generatedTicket && (
                <div className="text-center">
                    <div className="mb-4">
                        <FaCheckCircle className="text-success display-1 mb-3" />
                        <h4 className="fw-bold">Payment Successful</h4>
                        <p className="text-muted">Your ticket has been booked securely.</p>
                    </div>

                    <Card className="generated-ticket-card">
                        <div className="bg-white p-3 rounded-3 mb-3 shadow-sm">
                            <img 
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${generatedTicket.id}`} 
                                alt="Ticket QR"
                                className="img-fluid"
                            />
                        </div>
                        <h5 className="fw-bold mb-1">Ticket ID: <span className="text-danger">{generatedTicket.id}</span></h5>
                        <div className="small text-muted mb-3">{generatedTicket.date}</div>
                        
                        <div className="d-flex justify-content-between border-top pt-3">
                            <div className="text-start">
                                <small className="text-muted d-block">Route</small>
                                <strong>{generatedTicket.from} <FaArrowRight size={10}/> {generatedTicket.to}</strong>
                            </div>
                            <div className="text-end">
                                <small className="text-muted d-block">Paid</small>
                                <strong className="text-success">₹{generatedTicket.price}</strong>
                            </div>
                        </div>
                    </Card>

                    <div className="mt-4">
                        <Button variant="outline-dark" className="me-2" onClick={() => setShowBookModal(false)}>Close</Button>
                        <Button variant="danger"><FaDownload className="me-2"/>Download PDF</Button>
                    </div>
                </div>
            )}

        </Modal.Body>
      </Modal>

      <Footer />
    </div>
  );
}