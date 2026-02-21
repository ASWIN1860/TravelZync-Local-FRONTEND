import React, { useState, useEffect } from 'react';
import { FaArrowLeft, FaQrcode, FaWallet, FaCheckCircle, FaCamera, FaRupeeSign, FaLock } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; 

import { updateUpiAPI, getBusProfileAPI, verifyTicketAPI, toggleBookingStatusAPI } from '../api/fetchApi'; 
import './BusTickets.css';

export default function BusTickets() {
  const navigate = useNavigate();
  
  const [upiId, setUpiId] = useState('');
  const [earnings, setEarnings] = useState(0);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [manualTicketId, setManualTicketId] = useState('');
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
        const res = await getBusProfileAPI();
        if(res.status === 200) {
            setUpiId(res.data.upi_id || '');
            setEarnings(res.data.total_earnings || 0);
            setIsBookingOpen(res.data.is_booking_open); 
        }
    } catch (err) {
        console.error("Profile load error", err);
    }
  };

  const handleToggleStatus = async () => {
    try {
        const res = await toggleBookingStatusAPI();
        if(res.status === 200) {
            setIsBookingOpen(res.data.status);
            if(res.data.status) {
                toast.success("Online Booking ENABLED 🟢");
            } else {
                toast.warn("Online Booking DISABLED 🔴");
            }
        }
    } catch (err) {
        toast.error("Failed to update status");
    }
  };

  const handleSaveUPI = async (e) => {
    e.preventDefault();
    if (!upiId.includes('@')) {
        toast.error("Invalid UPI ID format");
        return;
    }
    try {
        const res = await updateUpiAPI(upiId);
        if(res.status === 200) {
            toast.success("UPI ID Linked Successfully!");
        }
    } catch (err) {
        toast.error("Failed to link UPI.");
    }
  };

  const handleVerifyTicket = async (e) => {
    e.preventDefault();
    if(manualTicketId.length < 5) {
        toast.error("Invalid Ticket ID");
        return;
    }
    try {
        const res = await verifyTicketAPI(manualTicketId);
        if (res.status === 200) {
            toast.success("✅ Verified Successfully!");
            setManualTicketId('');
            loadProfile(); 
        } else {
             toast.error("⚠️ Verification Failed");
        }
    } catch (error) {
        toast.error("❌ Error");
    }
  };

  return (
    <div className="tickets-page-container">
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Header Section */}
      <header className="custom-tickets-header">
        <div className="header-inner">
          <div className="header-left">
            <button className="back-circle-btn" onClick={() => navigate('/bus-panel')}>
              <FaArrowLeft />
            </button>
            <div className="title-area">
              <h2 className="main-title">Ticket Management</h2>
              <div className="status-toggle">
                <label className="switch">
                  <input 
                    type="checkbox" 
                    checked={isBookingOpen} 
                    onChange={handleToggleStatus} 
                  />
                  <span className="slider round"></span>
                </label>
                <span className={`status-text ${isBookingOpen ? 'active' : 'paused'}`}>
                  {isBookingOpen ? 'Booking Active' : 'Booking Paused'}
                </span>
              </div>
            </div>
          </div>
          
          <div className="header-right">
            <div className="earnings-pill">
              <span className="pill-label">Total Earnings</span>
              <div className="pill-value"><FaRupeeSign /> {earnings}</div>
            </div>
          </div>
        </div>
      </header>

      <main className="tickets-main-content">
        
        {/* UPI Linking Section */}
        <section className="custom-card">
          <div className="card-header-info">
            <div className="icon-wrapper success-bg">
              <FaWallet />
            </div>
            <div className="text-wrapper">
              <h3>Link UPI</h3>
              <p>Required to receive ticket payments.</p>
            </div>
          </div>

          <form className="inline-form" onSubmit={handleSaveUPI}>
            <div className="input-group">
              <label className='mt-3'>Your UPI ID</label>
              <div className="flex-row ms-3">
                <input 
                  type="text" 
                  placeholder="e.g. bus@okicici" 
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                />
                <button type="submit" className="btn-primary-green">Link ID</button>
              </div>
            </div>
          </form>

          {upiId && (
            <div className="info-alert">
              <FaCheckCircle /> 
              <span>Receiving at: <strong>{upiId}</strong></span>
            </div>
          )}
        </section>

        {/* Verification Section */}
        <section className="custom-card">
          <div className="card-header-info">
            <div className={`icon-wrapper ${!upiId ? 'muted-bg' : 'primary-bg'}`}>
              {!upiId ? <FaLock /> : <FaQrcode />}
            </div>
            <div className="text-wrapper">
              <h3 className={!upiId ? 'muted-text' : ''}>Scan & Earn</h3>
              <p>Verify passenger QR to release funds.</p>
            </div>
          </div>

          {!upiId ? (
            <div className="locked-state">
              <FaLock className="lock-icon" />
              <h4>Feature Locked</h4>
              <p>Link your UPI ID above to unlock the scanner.</p>
            </div>
          ) : (
            <div className="verification-area">
              <div className="scanner-placeholder" onClick={() => setIsScannerOpen(!isScannerOpen)}>
                {!isScannerOpen ? (
                  <>
                    <FaCamera className="camera-icon" />
                    <span>Tap to Activate Scanner</span>
                  </>
                ) : (
                  <div className="loader-container">
                    <div className="dot-loader"></div>
                    <span>Scanning...</span>
                  </div>
                )}
              </div>

              <form className="manual-verify-form" onSubmit={handleVerifyTicket}>
                <label className="input-label">Manual Verification</label>
                <div className="flex-row">
                  <input 
                    type="text" 
                    placeholder="Enter Ticket ID" 
                    value={manualTicketId}
                    onChange={(e) => setManualTicketId(e.target.value)}
                  />
                  <button type="submit" className="btn-primary-blue">Verify</button>
                </div>
              </form>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}