import React, { useEffect, useState } from 'react';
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
  const [bookingStep, setBookingStep] = useState('select'); 
  const [selectedBus, setSelectedBus] = useState(null);
  const [bookingStops, setBookingStops] = useState([]); 
  
  const [bookFrom, setBookFrom] = useState('');
  const [bookTo, setBookTo] = useState('');
  const [ticketPrice, setTicketPrice] = useState(0);
  const [generatedTicket, setGeneratedTicket] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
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

  const handleBookClick = (bus) => {
    if (bus.is_booking_open === false) {
        toast.error("Booking is currently closed for this bus.");
        return;
    }
    setSelectedBus(bus);
    setBookingStep('select');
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
    if(bookFrom && bookTo && bookingStops.length > 0) {
        const fromIdx = bookingStops.findIndex(s => s.name === bookFrom);
        const toIdx = bookingStops.findIndex(s => s.name === bookTo);
        const stopsCount = Math.abs(toIdx - fromIdx);
        setTicketPrice(stopsCount * 15 + 20);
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

  return (
    <div className="ticket-page-root">
      <Header />

      <div className="ticket-summary-bar">
        <div className="custom-container">
            <h4 className="summary-text">
                Tickets: <span className="loc-hl">{fromQuery}</span> <FaArrowRight className="mx-2 icon-sm" /> <span className="loc-hl">{toQuery}</span>
            </h4>
        </div>
      </div>

      <div className="custom-container main-content">
        {loading ? (
            <div className="center-loader"><div className="loader-ring"></div></div>
        ) : buses.length > 0 ? (
            <div className="bus-cards-list">
                {buses.map((bus) => (
                    <div className="bus-ticket-card" key={bus.id}>
                        <div className="bus-card-main">
                            <div className="bus-identity">
                                <h4 className="bus-name">{bus.bus_name}</h4>
                                <span className={`via-badge ${bus.via ? 'has-via' : 'direct'}`}>
                                    {bus.via ? `Via ${bus.via}` : 'Direct'}
                                </span>
                            </div>

                            <div className="bus-route-visual">
                                <div className="route-node">
                                    <div className="node-city">{bus.start_location}</div>
                                    <small className="node-time">{bus.trips[0]?.start_time?.slice(0,5)}</small>
                                </div>
                                <FaArrowRight className="route-arrow" />
                                <div className="route-node text-right">
                                    <div className="node-city">{bus.end_location}</div>
                                    <small className="node-time">{bus.trips[0]?.end_time?.slice(0,5)}</small>
                                </div>
                            </div>

                            <div className="bus-action">
                                <button 
                                    className={`book-now-btn ${!bus.is_booking_open ? 'disabled' : ''}`}
                                    onClick={() => handleBookClick(bus)}
                                    disabled={!bus.is_booking_open}
                                >
                                    {bus.is_booking_open ? (
                                        <><FaTicketAlt /> Book Ticket</>
                                    ) : (
                                        <><FaBan /> Closed</>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        ) : (
            <div className="no-data"><h4>No buses found for this route.</h4></div>
        )}
      </div>

      {/* === CUSTOM MODAL === */}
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
                            <div className="fare-footer">
                                <div className="fare-info">
                                    <small>Total Fare</small>
                                    <div className="price-tag"><FaRupeeSign />{ticketPrice}</div>
                                </div>
                                <button className="pay-btn" onClick={handleConfirmPay}>Pay & Book</button>
                            </div>
                        </div>
                    ) : (
                        <div className="success-step text-center">
                            <FaCheckCircle className="success-icon" />
                            <h4>Payment Successful</h4>
                            <div className="final-ticket">
                                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${generatedTicket.id}`} alt="QR" />
                                <div className="ticket-details">
                                    <h5>Ticket ID: <span>{generatedTicket.id}</span></h5>
                                    <p>{generatedTicket.from} → {generatedTicket.to}</p>
                                    <div className="ticket-bottom">
                                        <span>Date: {generatedTicket.date}</span>
                                        <strong className="text-success">₹{generatedTicket.price}</strong>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-actions">
                                <button className="btn-outline" onClick={() => setShowBookModal(false)}>Close</button>
                                <button className="btn-danger"><FaDownload /> PDF</button>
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