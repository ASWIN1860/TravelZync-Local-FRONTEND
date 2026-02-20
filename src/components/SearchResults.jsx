import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { FaBus, FaClock, FaLongArrowAltRight } from 'react-icons/fa';
import { searchBusAPI, initiatePaymentAPI, verifyPaymentAPI } from '../api/fetchApi';
import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import { toast } from 'react-toastify';
import { FaHeart, FaRupeeSign, FaTicketAlt, FaCheckCircle, FaDownload, FaBan } from "react-icons/fa";
import { IoTicketOutline } from "react-icons/io5";
import { IoLocationSharp } from "react-icons/io5";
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
    const [showModal, setShowModal] = useState(false); // Map Modal
    const [selectedRoute, setSelectedRoute] = useState(null); // Map Route
    const [timelineData, setTimelineData] = useState([]); // Map Details

    // --- BOOKING MODAL STATE ---
    const [showBookModal, setShowBookModal] = useState(false);
    const [bookingStep, setBookingStep] = useState('select');
    const [selectedBus, setSelectedBus] = useState(null);
    const [bookingStops, setBookingStops] = useState([]);

    const [bookFrom, setBookFrom] = useState('');
    const [bookTo, setBookTo] = useState('');
    const [ticketPrice, setTicketPrice] = useState(0);
    const [generatedTicket, setGeneratedTicket] = useState(null);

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
        const start = { name: route.start_location, type: 'start', time: route.trips[0]?.start_time?.slice(0, 5) };
        const intermediates = (route.stop_list || []).map(stop => ({
            name: stop.location_name,
            type: 'stop',
            time: ''
        }));
        const end = { name: route.end_location, type: 'end', time: route.trips[0]?.end_time?.slice(0, 5) };

        setTimelineData([start, ...intermediates, end]);
        setShowModal(true);
    };

    const handleBookClick = (bus) => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token) {
            toast.warning("⚠️ Please login to book tickets.");
            navigate('/login');
            return;
        }
        if (role === 'bus') {
            toast.warning("Bus operators cannot book tickets.");
            return;
        }

        if (bus.is_booking_open === false) {
            toast.error("Booking is currently closed for this bus.");
            return;
        }
        setSelectedBus(bus);
        setBookingStep('select');

        // Construct stops path for dropdown
        const startNode = { name: bus.start_location, type: 'start' };
        const endNode = { name: bus.end_location, type: 'end' };
        const intermediateNodes = (bus.stop_list || []).map(s => ({ name: s.location_name, type: 'stop' }));
        const fullPath = [startNode, ...intermediateNodes, endNode];

        setBookingStops(fullPath);
        setBookFrom(fromQuery || bus.start_location);
        setBookTo(toQuery || bus.end_location);
        setShowBookModal(true);
    };

    useEffect(() => {
        if (bookFrom && bookTo && bookingStops.length > 0) {
            const fromIdx = bookingStops.findIndex(s => s.name === bookFrom);
            const toIdx = bookingStops.findIndex(s => s.name === bookTo);
            const stopsCount = Math.abs(toIdx - fromIdx);
            setTicketPrice(stopsCount * 15 + 20); // Base calculation
        }
    }, [bookFrom, bookTo, bookingStops]);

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
                    } catch (error) { toast.error("Payment Verification Failed."); }
                },
                theme: { color: BRAND_RED }
            };
            const rzp1 = new window.Razorpay(options);
            rzp1.open();
        } catch (error) { toast.error("Payment Gateway Error"); }
    };

    const handleDownloadPDF = async () => {
        if (!generatedTicket) return;
        try {
            const doc = new jsPDF();
            // --- BRANDING HEADER ---
            doc.setFillColor(211, 47, 47); // BRAND_RED
            doc.rect(0, 0, 210, 40, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont("helvetica", "bold");
            doc.text("TravelSync Bus Ticket", 105, 25, { align: "center" });

            // --- TICKET DETAILS ---
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(14);
            doc.setFont("helvetica", "normal");
            let yPos = 60;
            doc.text(`Ticket ID: ${generatedTicket.id}`, 20, yPos);
            yPos += 10;
            doc.text(`Date: ${generatedTicket.date}`, 20, yPos);
            yPos += 10;
            doc.text(`Bus: ${generatedTicket.bus}`, 20, yPos);

            yPos += 20;
            doc.setFont("helvetica", "bold");
            doc.text("Route Details:", 20, yPos);
            yPos += 10;
            doc.setFont("helvetica", "normal");
            doc.text(`From: ${generatedTicket.from}`, 20, yPos);
            yPos += 10;
            doc.text(`To: ${generatedTicket.to}`, 20, yPos);

            yPos += 20;
            doc.setFontSize(16);
            doc.setTextColor(0, 128, 0); // Green
            doc.text(`Amount Paid: ₹${generatedTicket.price}`, 20, yPos);

            // --- QR CODE GENERATION ---
            const qrDataUrl = await QRCode.toDataURL(generatedTicket.id, { width: 150, margin: 1 });
            doc.addImage(qrDataUrl, 'PNG', 130, 50, 60, 60);

            // Footer
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text("Thank you for traveling with TravelSync!", 105, 280, { align: "center" });

            doc.save(`Ticket_${generatedTicket.id}.pdf`);
            toast.success("Ticket Downloaded!");
        } catch (err) {
            console.error("PDF Error:", err);
            toast.error("Failed to generate PDF.");
        }
    };

    return (
        <div className="search-results-page">
            <Header />

            <div className="search-summary-bar">
                <div className="custom-container">
                    <h5 className="search-summary-title">
                        Results: <span className="location-text">{fromQuery}</span>
                        <FaLongArrowAltRight className="arrow-icon" />
                        <span className="location-text">{toQuery}</span>
                    </h5>
                </div>
            </div>

            <div className="custom-container main-content">
                {loading ? (
                    <div className="loader-container">
                        <div className="custom-spinner"></div>
                    </div>
                ) : buses.length > 0 ? (
                    <div className="bus-list">
                        {buses.map((route) => (
                            <div className="bus-card-custom" key={route.id}>
                                <div className="bus-info-grid">
                                    {/* Bus Name Section */}
                                    <div className="bus-name-section">
                                        <h5 className="bus-name-title">{route.bus_name}</h5>
                                        <small className="route-id">Route ID: #{route.id}</small>
                                    </div>

                                    {/* Journey Visual Section */}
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

                                    {/* Button Section */}
                                    <div className="action-section ">
                                        <button
                                            className="live-timeline-btn-custom"
                                            onClick={() => handleShowTimeline(route)}
                                        >
                                            <IoLocationSharp style={{ paddingBottom: '5px', fontSize: '23px' }} /> Track Bus
                                        </button>
                                        <div className='heart-button' data-bs-toggle="tooltip" data-bs-placement="top" title="Add to mybus"><FaHeart style={{ color: 'red' }} /></div>
                                    </div>
                                </div>

                                {/* Schedules */}
                                <div className="schedules-footer  justify-between ">
                                    <small className="schedule-label">Schedules:</small>
                                    <div className="badge-group">
                                        {route.trips.map((t, i) => (
                                            <span key={i} className="schedule-badge-custom">
                                                <FaClock /> {t.start_time?.slice(0, 5)}
                                            </span>
                                        ))}
                                    </div>
                                    <div >
                                        <button
                                            className={`btn btn-danger rounded-pill fw-bold ${!route.is_booking_open ? 'disabled' : ''}`}
                                            style={{ marginLeft: '625px' }}
                                            onClick={() => handleBookClick(route)}
                                            disabled={!route.is_booking_open}
                                        >
                                            {route.is_booking_open ? (
                                                <><IoTicketOutline />Take Ticket</>
                                            ) : (
                                                <><FaBan />Closed</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="no-results">
                        <FaBus className="empty-icon" />
                        <h4>No buses found.</h4>
                        <Link className="back-btn text-decoration-none" to={'/'}>Go Back</Link>
                    </div>
                )}
            </div>

            {/* Custom Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content-custom" onClick={e => e.stopPropagation()}>
                        <div className="modal-header-custom">
                            <h5>{selectedRoute?.bus_name} <small>Route Timeline</small></h5>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <div className="modal-body-custom">
                            {timelineData.map((stop, index) => (
                                <div key={index} className="timeline-item">
                                    <div className="timeline-visual">
                                        <div className="dot" style={{
                                            backgroundColor: stop.type === 'start' ? 'green' : stop.type === 'end' ? BRAND_RED : '#6c757d'
                                        }}></div>
                                        {index !== timelineData.length - 1 && <div className="line"></div>}
                                    </div>
                                    <div className="timeline-text">
                                        <div className={`stop-name ${stop.type === 'stop' ? 'secondary' : ''}`}>{stop.name}</div>
                                        {stop.time && <small className="stop-time"><FaClock /> {stop.time}</small>}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="modal-footer-custom">
                            <button className="btn-secondary-custom" onClick={() => setShowModal(false)}>Close</button>
                            <button className="btn-primary-custom" onClick={() => { setShowModal(false); handleBookClick(selectedRoute); }}>Book Ticket</button>
                        </div>
                    </div>
                </div>
            )}

            {/* === BOOKING MODAL === */}
            {showBookModal && (
                <div className="modal-overlay">
                    <div className="modal-box">
                        <div className="modal-header-custom">
                            <h3>{bookingStep === 'select' ? 'Generate Ticket' : 'Booking Confirmed!'}</h3>
                            <button className="close-x" onClick={() => setShowBookModal(false)}>&times;</button>
                        </div>
                        <div className="modal-body-custom">
                            {bookingStep === 'select' ? (
                                <div className="selection-step">
                                    <h5 className="text-center text-danger fw-bold mb-4">{selectedBus?.bus_name}</h5>
                                    <div className="input-grid">
                                        <div className="input-group">
                                            <label>Boarding Point</label>
                                            <select value={bookFrom} onChange={(e) => setBookFrom(e.target.value)}>
                                                {bookingStops.map((stop, idx) => (
                                                    <option key={idx} value={stop.name} disabled={stop.name === bookTo}>{stop.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="input-group">
                                            <label>Dropping Point</label>
                                            <select value={bookTo} onChange={(e) => setBookTo(e.target.value)}>
                                                {bookingStops.map((stop, idx) => {
                                                    const fromIndex = bookingStops.findIndex(s => s.name === bookFrom);
                                                    return <option key={idx} value={stop.name} disabled={idx <= fromIndex}>{stop.name}</option>
                                                })}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="fare-footer mt-4">
                                        <div className="fare-info">
                                            <small>Total Fare</small>
                                            <div className="price-tag"><FaRupeeSign />{ticketPrice}</div>
                                        </div>
                                        <button className="pay-btn" onClick={handleConfirmPay}>Pay & Book</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="success-step text-center py-4">
                                    <FaCheckCircle className="text-success mb-3" style={{ fontSize: '3rem' }} />
                                    <h4>Payment Successful</h4>
                                    <div className="ticket-success-card">
                                        <div className="ticket-success-header">
                                            <h5 className="mb-0 fw-bold">{generatedTicket.bus}</h5>
                                            <span className="badge bg-secondary">ID: {generatedTicket.id}</span>
                                        </div>
                                        <div className="ticket-success-body">
                                            <div className="ticket-info">
                                                <div className="info-row">
                                                    <span className="text-muted small">From:</span>
                                                    <span className="fw-bold text-dark">{generatedTicket.from}</span>
                                                </div>
                                                <div className="info-row info-row-border">
                                                    <span className="text-muted small">To:</span>
                                                    <span className="fw-bold text-dark">{generatedTicket.to}</span>
                                                </div>
                                                <div className="info-row">
                                                    <span className="text-muted small">Paid:</span>
                                                    <strong className="text-success fs-5">₹{generatedTicket.price}</strong>
                                                </div>
                                            </div>
                                            <div className="ticket-qr">
                                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${generatedTicket.id}`} alt="QR Code" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="d-flex justify-content-center gap-3 mt-4">
                                        <button className="btn btn-outline-secondary px-4 py-2" style={{ borderRadius: '25px' }} onClick={() => setShowBookModal(false)}>Close</button>
                                        <button className="btn btn-danger px-4 py-2" style={{ borderRadius: '25px', backgroundColor: BRAND_RED }} onClick={handleDownloadPDF}><FaDownload className="me-2" /> Download PDF</button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
}