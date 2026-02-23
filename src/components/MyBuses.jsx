import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaBus, FaClock, FaHeart, FaBan, FaBell } from 'react-icons/fa';
import { IoLocationSharp } from "react-icons/io5";
import { IoTicketOutline } from "react-icons/io5";
import { myFavoritesAPI, toggleFavoriteAPI, setNotificationAPI } from '../api/fetchApi';
import { toast } from 'react-toastify';
import { Modal, Button, Form } from 'react-bootstrap';
import Header from './Header';
import Footer from './Footer';
import './SearchResults.css'; // Reusing styles

export default function MyBuses() {
    const navigate = useNavigate();
    const [buses, setBuses] = useState([]);
    const [loading, setLoading] = useState(true);

    // Notification Modal States
    const [showNotifyModal, setShowNotifyModal] = useState(false);
    const [selectedBusForNotify, setSelectedBusForNotify] = useState(null);
    const [notifyStop, setNotifyStop] = useState('');
    const [notifyMinutes, setNotifyMinutes] = useState(15);
    const [isSubmittingNotify, setIsSubmittingNotify] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.warning("Please login to view your favorite buses.");
            navigate('/login');
            return;
        }
        fetchFavorites();
    }, [navigate]);

    const fetchFavorites = async () => {
        setLoading(true);
        try {
            const response = await myFavoritesAPI();
            if (response.status === 200) {
                setBuses(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch favorites", error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFavorite = async (routeId) => {
        try {
            const res = await toggleFavoriteAPI(routeId);
            if (res.status === 200) {
                // If it was already a favorite, toggling removes it
                setBuses(prev => prev.filter(bus => bus.id !== routeId));
                toast.info("Removed from favorites.");
            }
        } catch (error) {
            toast.error("Failed to update favorites.");
            console.error(error);
        }
    };

    const handleBookClick = (bus) => {
        // Navigate to booking/tickets flow with predefined params
        navigate(`/tickets?from=${bus.start_location}&to=${bus.end_location}`);
    };

    const handleOpenNotify = (bus) => {
        setSelectedBusForNotify(bus);
        setNotifyStop(bus.start_location); // default to start
        setNotifyMinutes(15); // default to 15 mins
        setShowNotifyModal(true);
    };

    const handleCloseNotify = () => {
        setShowNotifyModal(false);
        setSelectedBusForNotify(null);
    };

    const handleSubmitNotify = async (e) => {
        e.preventDefault();
        setIsSubmittingNotify(true);
        try {
            const res = await setNotificationAPI(selectedBusForNotify.id, notifyStop, notifyMinutes);
            if (res.status === 200 || res.status === 201) {
                toast.success(res.data.message || "Notification preference saved!");
                handleCloseNotify();
            }
        } catch (error) {
            toast.error(error.response?.data?.error || "Failed to save notification preference.");
            console.error("Notify error:", error);
        } finally {
            setIsSubmittingNotify(false);
        }
    };

    return (
        <div className="search-results-page">
            <Header />

            <div className="search-summary-bar">
                <div className="custom-container">
                    <h5 className="search-summary-title">My Favorite Buses</h5>
                </div>
            </div>

            <div className="custom-container main-content mt-4">
                {loading ? (
                    <div className="loader-container"><div className="custom-spinner"></div></div>
                ) : buses.length > 0 ? (
                    <div className="bus-list">
                        {buses.map((route) => (
                            <div className="bus-card-custom" key={route.id}>
                                <div className="bus-info-grid">
                                    <div className="bus-name-section">
                                        <h5 className="bus-name-title">{route.bus_name}</h5>
                                        <small className="route-id">Route ID: #{route.id}</small>
                                    </div>

                                    <div className="journey-visual-section">
                                        <div className="journey-stop text-left">
                                            <div className="location-display">{route.start_location}</div>
                                            <small className="text-muted">{route.trips[0]?.start_time?.slice(0, 5)}</small>
                                        </div>
                                        <div className="bus-icon-wrapper-custom">
                                            <div className="visual-separator"></div>
                                            <FaBus className="bus-icon" />
                                        </div>
                                        <div className="journey-stop text-right">
                                            <div className="location-display">{route.end_location}</div>
                                            <small className="text-muted">{route.trips[0]?.end_time?.slice(0, 5)}</small>
                                        </div>
                                    </div>

                                    <div className="action-section">
                                        <button
                                            className={`live-timeline-btn-custom ${(!route.is_booking_open || route.effective_status !== 'active') ? 'disabled-btn' : ''}`}
                                            style={{ borderRadius: '29px', opacity: (!route.is_booking_open || route.effective_status !== 'active') ? 0.6 : 1 }}
                                            onClick={() => navigate(`/tickets?from=${route.start_location}&to=${route.end_location}`)}
                                            disabled={!route.is_booking_open || route.effective_status !== 'active'}
                                        >
                                            <IoLocationSharp className="btn-icon-inside" /> View Route
                                        </button>
                                        <div
                                            className='heart-button btn btn-light'
                                            onClick={() => handleToggleFavorite(route.id)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <FaHeart style={{ color: "red" }} />
                                        </div>
                                    </div>
                                </div>

                                <div className="schedules-footer">
                                    <div className="schedule-info-group">
                                        <small className="schedule-label">Schedules:</small>
                                        <div className="badge-group">
                                            {route.trips.map((t, i) => (
                                                <span key={i} className="schedule-badge-custom">
                                                    <FaClock /> {t.start_time?.slice(0, 5)}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="booking-btn-wrapper d-flex gap-2">
                                        <button
                                            className={`take-ticket-btn ${(!route.is_booking_open || route.effective_status !== 'active') ? 'disabled-btn' : ''}`}
                                            onClick={() => handleBookClick(route)}
                                            disabled={!route.is_booking_open || route.effective_status !== 'active'}
                                            style={{ borderRadius: '29px' }}
                                        >
                                            {route.effective_status === 'closed_today' ? <><FaBan /> Closed Today</> :
                                                route.effective_status === 'closed_permanently' ? <><FaBan /> Route Closed</> :
                                                    !route.is_booking_open ? <><FaBan /> Closed</> :
                                                        <><IoTicketOutline /> Take Ticket</>}
                                        </button>

                                        {/* Notify Me Button - Only active routes */}
                                        <button
                                            className={`btn btn-outline-danger fw-bold d-flex align-items-center gap-1 ${route.effective_status !== 'active' ? 'disabled' : ''}`}
                                            style={{ borderRadius: '29px', padding: '10px 20px' }}
                                            onClick={() => handleOpenNotify(route)}
                                            disabled={route.effective_status !== 'active'}
                                        >
                                            <FaBell /> Notify Me
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-results">
                        <FaHeart className="empty-icon" style={{ color: '#ccc' }} />
                        <h4>No favorite buses yet.</h4>
                        <Link className="back-btn" to={'/'}>Search Buses</Link>
                    </div>
                )}
            </div>

            {/* Notification Modal */}
            <Modal show={showNotifyModal} onHide={handleCloseNotify} centered>
                <Modal.Header closeButton className="bg-light">
                    <Modal.Title className="fw-bold d-flex align-items-center gap-2">
                        <FaBell className="text-danger" /> Setup Route Alert
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedBusForNotify && (
                        <Form onSubmit={handleSubmitNotify}>
                            <p className="text-muted small mb-4">
                                Receive an alert before <strong>{selectedBusForNotify.bus_name}</strong> reaches your selected stop.
                            </p>

                            <Form.Group className="mb-4">
                                <Form.Label className="fw-bold">Select Stop Location</Form.Label>
                                <Form.Select
                                    value={notifyStop}
                                    onChange={(e) => setNotifyStop(e.target.value)}
                                    required
                                >
                                    <option value={selectedBusForNotify.start_location}>{selectedBusForNotify.start_location} (Start)</option>
                                    {selectedBusForNotify.stop_list && selectedBusForNotify.stop_list.map((stop, idx) => (
                                        <option key={idx} value={stop.location_name}>{stop.location_name}</option>
                                    ))}
                                    <option value={selectedBusForNotify.end_location}>{selectedBusForNotify.end_location} (Destination)</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Group className="mb-4">
                                <Form.Label className="fw-bold">Notify me before (Minutes)</Form.Label>
                                <Form.Control
                                    type="number"
                                    min="1"
                                    max="120"
                                    value={notifyMinutes}
                                    onChange={(e) => setNotifyMinutes(e.target.value)}
                                    required
                                />
                                <Form.Text className="text-muted">
                                    Example: Enter 15 to be notified 15 minutes before the bus arrives.
                                </Form.Text>
                            </Form.Group>

                            <div className="d-flex justify-content-end gap-2 mt-4">
                                <Button variant="light rounded-pill" onClick={handleCloseNotify}>Cancel</Button>
                                <Button variant="danger rounded-pill" type="submit" disabled={isSubmittingNotify}>
                                    {isSubmittingNotify ? 'Saving...' : 'Save Alert'}
                                </Button>
                            </div>
                        </Form>
                    )}
                </Modal.Body>
            </Modal>

            <Footer />
        </div>
    );
}
