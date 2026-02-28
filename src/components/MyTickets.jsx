import React, { useEffect, useState } from 'react';
import { Container, Row, Col, Spinner, Button } from 'react-bootstrap';
import { FaBus, FaMapMarkerAlt, FaCalendarAlt, FaCheckCircle, FaTimesCircle, FaLongArrowAltRight, FaTicketAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { getUserTicketsAPI } from '../api/fetchApi';
import { toast } from 'react-toastify';
import './MyTickets.css';

export default function MyTickets() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token) {
            setIsAuthenticated(false);
            setLoading(false);
            return;
        }

        setIsAuthenticated(true);

        if (role === 'bus') {
            navigate('/bus-panel');
            return;
        }

        fetchTickets();
    }, [navigate]);

    const fetchTickets = async () => {
        setLoading(true);
        try {
            const response = await getUserTicketsAPI();
            if (response.status === 200) {
                setTickets(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch tickets", error);
            toast.error("Could not load tickets.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="my-tickets-page">
            <Header />

            <div className="tickets-container custom-container">
                <Container>
                    <h2 className="tickets-title mb-5">My Tickets</h2>

                    {loading ? (
                        <div className="text-center py-5">
                            <Spinner animation="border" variant="danger" />
                            <p className="mt-3 text-muted">Loading your tickets...</p>
                        </div>
                    ) : !isAuthenticated ? (
                        <div className="d-flex flex-column align-items-center justify-content-center py-5">
                            <div className="text-center p-5 shadow-sm bg-white rounded" style={{ maxWidth: '500px' }}>
                                <FaTicketAlt className="text-danger mb-3" size={50} />
                                <h3 className="fw-bold mb-3">Login Required</h3>
                                <p className="text-muted mb-4">You need to be logged in to view your booked tickets. Please sign in to access your itinerary.</p>
                                <div>
                                    <Button className="btn btn-danger px-4 py-2 fw-bold rounded-pill" onClick={() => navigate('/login')}>
                                    Login to Continue
                                </Button>
                                </div>
                            </div>
                        </div>
                    ) : tickets.length > 0 ? (
                        <Row className="justify-content-center">
                            <Col lg={10}>
                                {tickets.map((ticket, index) => (
                                    <div className="ticket-card" key={index}>
                                        {/* Header: Bus Name & ID */}
                                        <div className="ticket-header">
                                            <h4 className="ticket-bus-name">
                                                <FaBus className="text-danger" /> {ticket.bus_name}
                                            </h4>
                                            <span className="ticket-id">#{ticket.ticket_id}</span>
                                        </div>

                                        {/* Body: Route & Details */}
                                        <div className="ticket-body">
                                            <div className="route-info">
                                                <div className="location-box text-start">
                                                    <div className="location-name">{ticket.from_loc}</div>
                                                </div>
                                                <FaLongArrowAltRight className="route-arrow" />
                                                <div className="location-box text-end">
                                                    <div className="location-name">{ticket.to_loc}</div>
                                                </div>
                                            </div>

                                            <div className="ticket-details">
                                                <div className="detail-item text-end">
                                                    <span className="detail-label">Total Fare</span>
                                                    <span className="detail-value text-success">₹{ticket.price}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer: Date & Status */}
                                        <div className="ticket-footer">
                                            <div className="purchase-date">
                                                <FaCalendarAlt /> Booked on: {ticket.date}
                                            </div>
                                            <div className={`status-badge ${ticket.is_verified ? 'status-used' : 'status-valid'}`}>
                                                {ticket.is_verified ? (
                                                    <><FaTimesCircle /> Used / Verified</>
                                                ) : (
                                                    <><FaCheckCircle /> Valid / Unused</>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </Col>
                        </Row>
                    ) : (
                        <div className="empty-tickets">
                            <FaTicketAlt className="empty-icon" />
                            <h3 className="empty-title">No Tickets Found</h3>
                            <p className="text-muted mb-4">You haven't booked any bus tickets yet.</p>
                            <Link to="/" className="btn btn-danger px-4 py-2 fw-bold" style={{ borderRadius: '50px' }}>
                                Search Buses Now
                            </Link>
                        </div>
                    )}
                </Container>
            </div>

            <Footer />
        </div>
    );
}
