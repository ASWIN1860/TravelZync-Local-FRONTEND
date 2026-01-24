import React, { useState, useRef, useEffect } from "react";
import { Container, Row, Col, Button, Form, Spinner } from "react-bootstrap";
import {
  FaSearch,
  FaMapMarkerAlt,
  FaBus,
  FaTicketAlt,
  FaRobot,
  FaPaperPlane,
  FaCrosshairs,
} from "react-icons/fa";
import mapImg from "../assets/images/TravelSyncMap.jpeg";
import busImg from "../assets/images/busImage.png";

import Header from "./Header";
import Footer from "./Footer";

const BRAND_RED = "#D32F2F";

export default function Home() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [fromLocation, setFromLocation] = useState("");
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
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
          );
          const data = await response.json();

          const city =
            data.address.city ||
            data.address.town ||
            data.address.village ||
            "Current Location";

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
      },
    );
  };

  return (
    <div
      style={{
        fontFamily: "Segoe UI, sans-serif",
        overflowX: "hidden",
        backgroundColor: "#fff",
      }}
    >
      <Header />

      {/* Hero Section */}
      <Container className="py-4 py-md-5 my-md-4">
        <Row className="align-items-center g-4">
          <Col lg={6} className="text-center text-lg-start px-4 px-md-3">
            <h1
              className="display-5 display-md-4 fw-bold mb-3"
              style={{ lineHeight: "1.2" }}
            >
              Track Your Bus <br /> Travel Smarter.
            </h1>
            <p className="text-muted lead mb-4" style={{ fontSize: "1.1rem" }}>
              Real-time bus tracking, ETA, tickets & AI assistance.
            </p>

            <div
              ref={searchRef}
              className="bg-white shadow border mx-auto mx-lg-0 position-relative"
              style={{
                borderRadius: isExpanded ? "20px" : "50px",
                maxWidth: "450px",
                transition: "all 0.3s ease",
                padding: "8px",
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
                  <Spinner
                    animation="border"
                    size="sm"
                    variant="danger"
                    className="mx-2"
                  />
                ) : (
                  <FaCrosshairs
                    className="text-muted mx-2"
                    style={{ cursor: "pointer" }}
                    title="Use my current location"
                    onClick={detectLocation}
                  />
                )}

                {!isExpanded && (
                  <Button
                    style={{ backgroundColor: BRAND_RED, border: "none" }}
                    className="rounded-pill px-4 py-2 d-none d-sm-block"
                    onClick={detectLocation}
                  >
                    Search
                  </Button>
                )}
              </div>

              <div
                style={{
                  maxHeight: isExpanded ? "150px" : "0",
                  opacity: isExpanded ? 1 : 0,
                  overflow: "hidden",
                  transition: "all 0.4s ease-in-out",
                  padding: isExpanded ? "0 10px 10px 10px" : "0 10px",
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
                  style={{ backgroundColor: BRAND_RED, border: "none" }}
                  className="w-100 rounded-pill py-2 fw-bold"
                >
                  Search Buses
                </Button>
              </div>
            </div>
          </Col>

          <Col
            lg={6}
            className="text-center px-4 d-flex align-items-center justify-content-center"
          >
            <div
              className="premium-vibrant-container"
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "500px",
                margin: "0 auto",
                padding: "30px",
                zIndex: 1,
              }}
            >
              {/* 1. BACKGROUND BLOBS (Blue tint added to shadows) */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 0,
                }}
              >
                {/* Primary Red Blob - still present for vibrant feel */}
                <div
                  style={{
                    position: "absolute",
                    top: "5%",
                    left: "-5%",
                    width: "180px",
                    height: "180px",
                    background: BRAND_RED,
                    opacity: "0.3",
                    borderRadius: "50%",
                    filter: "blur(60px)",
                    animation: "moveAround 10s infinite alternate",
                  }}
                />
                {/* Vibrant Yellow Blob for contrast */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "5%",
                    right: "-5%",
                    width: "160px",
                    height: "160px",
                    background: "#FFEB3B",
                    opacity: "0.25",
                    borderRadius: "50%",
                    filter: "blur(55px)",
                    animation: "moveAround 8s infinite alternate-reverse",
                  }}
                />
                {/* Cool Blue Blob - now more prominent for blue theme */}
                <div
                  style={{
                    position: "absolute",
                    top: "40%",
                    right: "20%",
                    width: "100px",
                    height: "100px",
                    background: "#2196F3",
                    opacity: "0.3",
                    borderRadius: "50%",
                    filter: "blur(40px)" /* Opacity increased */,
                    animation: "moveAround 12s infinite alternate",
                  }}
                />
              </div>

              {/* 2. MAP CONTAINER (Vibrant Look with Blue Shadow) */}
              <div
                className="map-box-vibrant"
                style={{
                  position: "relative",
                  border: "15px solid white",
                  borderRadius: "35px",
                  overflow: "hidden",
                  backgroundColor: "white",
                  /* BLUE SHADOW HERE */
                  boxShadow: "0 25px 60px rgba(33, 150, 243, 0.25)", // Blue shadow
                  zIndex: 2,
                  transition: "all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}
              >
                <img
                  src={mapImg}
                  alt="Bus Map"
                  className="img-fluid"
                  style={{
                    width: "100%",
                    height: "280px",
                    objectFit: "cover",
                    display: "block",
                    filter: "saturate(2.2) contrast(1.2) brightness(1.1)",
                  }}
                />

                {/* GOOGLE MAPS STYLE DESTINATION ICON WITH ANIMATION (Blue Shadow) */}
                <div
                  className="google-marker"
                  style={{
                    position: "absolute",
                    top: "25%",
                    left: "40%",
                    transform: "translate(-50%, -100%)",
                    zIndex: 3,
                    color: BRAND_RED,
                    fontSize: "55px",
                    /* BLUE SHADOW HERE */
                    filter: "drop-shadow(0 5px 8px rgba(33, 150, 243, 0.4))", // Blue shadow for marker
                    animation: "markerPop 1.5s ease-out infinite alternate",
                  }}
                >
                  <FaMapMarkerAlt />
                  {/* White circle for the Google Maps pin look */}
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "18px",
                      height: "18px",
                      backgroundColor: "white",
                      borderRadius: "50%",
                      zIndex: 4,
                      border: `2px solid ${BRAND_RED}`,
                    }}
                  />
                </div>
              </div>

              {/* 3. BUS IMAGE (Blue Shadow) */}
              <img
                src={busImg}
                alt="Bus"
                className="floating-bus-vibrant"
                style={{
                  position: "absolute",
                  width: "clamp(250px, 105%, 520px)",
                  bottom: "-20px",
                  right: "-40px",
                  zIndex: 10,
                  /* BLUE SHADOW HERE */
                  filter: "drop-shadow(20px 20px 40px rgba(33, 150, 243, 0.5))", // Blue shadow for bus
                  transition: "all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                }}
              />

              {/* CSS ANIMATIONS (No change needed here, just for reference) */}
              <style>
                {`
        .map-box-vibrant:hover {
          transform: scale(1.03) rotate(-1deg);
          /* HOVER BLUE SHADOW */
          box-shadow: 0 35px 70px rgba(33, 150, 243, 0.35); 
        }
        .floating-bus-vibrant:hover {
          transform: scale(1.1) translateX(10px) rotate(2deg);
          /* HOVER BLUE SHADOW */
          filter: drop-shadow(30px 30px 50px rgba(33, 150, 243, 0.6)); 
        }
        .google-marker:hover {
          transform: translate(-50%, -120%) scale(1.1) rotate(5deg);
        }
        @keyframes markerPop {
          0%, 100% { transform: translate(-50%, -100%) scale(1) rotate(0deg); }
          50% { transform: translate(-50%, -130%) scale(1.1) rotate(-5deg); } 
        }
        @keyframes moveAround {
          0% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(30px, 40px) scale(1.05); }
          100% { transform: translate(0, 0) scale(1); }
        }
        .floating-bus-vibrant {
          animation: smoothFloat 5s ease-in-out infinite alternate;
        }
        @keyframes smoothFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px) translateX(5px); }
        }
      `}
              </style>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Services Section */}
      <div
        style={{ backgroundColor: BRAND_RED, color: "white" }}
        className="py-5 mt-4"
      >
        <Container className="text-center px-4">
          <h2
            className="mb-5 fw-bold text-uppercase"
            style={{ letterSpacing: "1px" }}
          >
            What we offer
          </h2>
          <Row className="g-4">
            <Col md={6} lg={3}>
              <div
                className="p-4 border rounded-4 h-100 transition-hover"
                style={{
                  borderColor: "rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                <div className="fs-1 mb-3">
                  <FaMapMarkerAlt />
                </div>
                <h5 className="fw-bold">Live Bus Tracking</h5>
                <p className="small opacity-75">
                  Track your bus in real-time with live updates on its location
                </p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div
                className="p-4 border rounded-4 h-100"
                style={{
                  borderColor: "rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                <div className="fs-1 mb-3">
                  <FaBus />
                </div>
                <h5 className="fw-bold">ETA prediction</h5>
                <p className="small opacity-75">
                  Get accurate estimated arrival time so you can plan your trip
                  well
                </p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div
                className="p-4 border rounded-4 h-100"
                style={{
                  borderColor: "rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                <div className="fs-1 mb-3">
                  <FaTicketAlt />
                </div>
                <h5 className="fw-bold">Digital Tickets</h5>
                <p className="small opacity-75">
                  Purchase and store bus tickets digitally for convenient travel
                  experience
                </p>
              </div>
            </Col>
            <Col md={6} lg={3}>
              <div
                className="p-4 border rounded-4 h-100"
                style={{
                  borderColor: "rgba(255,255,255,0.3)",
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
              >
                <div className="fs-1 mb-3">
                  <FaRobot />
                </div>
                <h5 className="fw-bold">AI Travel Assistant</h5>
                <p className="small opacity-75">
                  Ask our AI-assistant for help with routes, timing and travel
                  tips.
                </p>
              </div>
            </Col>
          </Row>
          <Button
            variant="light"
            className="mt-5 rounded-pill px-5 py-2 fw-bold text-danger shadow"
          >
            View Routes
          </Button>
        </Container>
      </div>

      {/* AI & Tracking Info Section */}
      <div
        style={{
          width: "100%",
          padding: "60px 15px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div style={{ maxWidth: "1200px", width: "100%" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "40px",
              alignItems: "center",
            }}
          >
            {/* LEFT TEXT */}
            <div style={{ textAlign: "center" }} className="text-lg-start">
              <h2 style={{ fontWeight: "bold", marginBottom: "15px" }}>
                Live Bus Tracking
              </h2>
              <p style={{ color: "#6c757d", marginBottom: "20px" }}>
                Your most automated track alerts buses, and updates what minute
                travel.
              </p>
              <button
                style={{
                  backgroundColor: BRAND_RED,
                  border: "none",
                  borderRadius: "25px",
                  padding: "10px 25px",
                  color: "white",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                  cursor: "pointer",
                }}
              >
                View Routes
              </button>
            </div>

            {/* CENTER IMAGE */}
            <div
              className="premium-vibrant-section"
              style={{
                position: "relative",
                width: "100%",
                maxWidth: "550px",
                margin: "0 auto",
                padding: "40px",
                zIndex: 1,
              }}
            >
              {/* 1. BACKGROUND DECORATION (Multi-color & Dynamic) */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 0,
                }}
              >
                {/* Soft Blue Glow Background */}
                <div
                  style={{
                    position: "absolute",
                    top: "10%",
                    left: "-10%",
                    width: "250px",
                    height: "250px",
                    background: "#2196F3",
                    opacity: "0.2",
                    borderRadius: "50%",
                    filter: "blur(60px)",
                    animation: "floatSlow 8s infinite alternate",
                  }}
                />
                {/* Subtle Red Glow to match Brand */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "10%",
                    right: "-5%",
                    width: "200px",
                    height: "200px",
                    background: BRAND_RED,
                    opacity: "0.15",
                    borderRadius: "50%",
                    filter: "blur(50px)",
                    animation: "floatSlow 6s infinite alternate-reverse",
                  }}
                />
              </div>

              {/* 2. MAP CONTAINER (Vibrant with Blue Shadow) */}
              <div
                className="map-container-premium"
                style={{
                  position: "relative",
                  border: "12px solid white",
                  borderRadius: "35px",
                  overflow: "hidden",
                  backgroundColor: "white",
                  /* PREMIUM BLUE SHADOW */
                  boxShadow: "0 20px 50px rgba(33, 150, 243, 0.3)",
                  zIndex: 2,
                  transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              >
                <img
                  src={mapImg}
                  alt="Bus Map"
                  className="img-fluid"
                  style={{
                    width: "100%",
                    height: "auto",
                    maxHeight: "400px",
                    objectFit: "cover",
                    display: "block",
                    /* COLOR BOOST: Map kooduthal colorful aakan */
                    filter: "saturate(2.2) contrast(1.2) brightness(1.1)",
                  }}
                />

                {/* GOOGLE MAPS STYLE DESTINATION ICON */}
                <div
                  className="google-marker"
                  style={{
                    position: "absolute",
                    top: "30%",
                    left: "45%",
                    transform: "translate(-50%, -100%)",
                    zIndex: 3,
                    color: BRAND_RED,
                    fontSize: "50px",
                    filter: "drop-shadow(0 5px 10px rgba(33, 150, 243, 0.4))",
                    animation: "markerPop 1.5s ease-out infinite alternate",
                  }}
                >
                  <FaMapMarkerAlt />
                  {/* White circle for the Google Maps pin look */}
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "16px",
                      height: "16px",
                      backgroundColor: "white",
                      borderRadius: "50%",
                      zIndex: 4,
                      border: `2px solid ${BRAND_RED}`,
                    }}
                  />
                </div>
              </div>

              {/* 3. BUS IMAGE (Bottom and Right Overflow with Blue Shadow) */}
              <img
                src={busImg}
                alt="Bus"
                className="floating-bus-premium"
                style={{
                  position: "absolute",
                  width: "clamp(200px, 95%, 480px)",
                  right: "-10%",
                  bottom: "-70px",
                  zIndex: 10,
                  /* BLUE DROP SHADOW */
                  filter: "drop-shadow(20px 20px 40px rgba(33, 150, 243, 0.5))",
                  transition: "all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
                }}
              />

              {/* CSS ANIMATIONS & HOVER EFFECTS */}
              <style>
                {`
      .premium-vibrant-section:hover .map-container-premium {
        transform: translateY(-15px) scale(1.02) rotate(-1deg);
        box-shadow: 0 30px 70px rgba(33, 150, 243, 0.45);
      }

      .premium-vibrant-section:hover .floating-bus-premium {
        transform: scale(1.1) translateX(15px) translateY(-10px);
        filter: drop-shadow(30px 30px 50px rgba(33, 150, 243, 0.6));
      }

      @keyframes markerPop {
        0%, 100% { transform: translate(-50%, -100%) scale(1); }
        50% { transform: translate(-50%, -120%) scale(1.1); }
      }

      .floating-bus-premium {
        animation: busIdle 4s ease-in-out infinite;
      }

      @keyframes busIdle {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        50% { transform: translateY(-12px) rotate(1deg); }
      }

      @keyframes floatSlow {
        0% { transform: translate(0, 0); }
        100% { transform: translate(30px, 20px); }
      }
    `}
              </style>
            </div>

            {/* RIGHT AI CARD */}
            <div
              style={{
                background: "white",
                borderRadius: "20px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                overflow: "hidden",
              }}
            >
              {/* HEADER */}
              <div
                style={{
                  padding: "15px",
                  display: "flex",
                  alignItems: "center",
                  borderBottom: "1px solid #eee",
                }}
              >
                <div
                  style={{
                    background: BRAND_RED,
                    color: "white",
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FaRobot />
                </div>
                <div style={{ marginLeft: "10px" }}>
                  <div style={{ fontWeight: "bold" }}>TravelSync AI</div>
                  <small style={{ color: "green" }}>● Online</small>
                </div>
              </div>

              {/* BODY */}
              <div
                style={{
                  background: "#f8f9fa",
                  padding: "15px",
                  minHeight: "180px",
                }}
              >
                <div
                  style={{
                    background: "white",
                    padding: "12px",
                    borderRadius: "10px",
                    maxWidth: "85%",
                    fontSize: "14px",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  }}
                >
                  Hello! How can I assist you with your journey today?
                </div>

                <div style={{ textAlign: "right", marginTop: "15px" }}>
                  <button
                    style={{
                      border: `1px solid ${BRAND_RED}`,
                      color: BRAND_RED,
                      background: "transparent",
                      borderRadius: "20px",
                      padding: "5px 15px",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Ask a question
                  </button>
                </div>
              </div>

              {/* FOOTER */}
              <div style={{ padding: "10px", background: "white" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    background: "#f1f3f5",
                    borderRadius: "25px",
                    padding: "5px 10px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Type here..."
                    style={{
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      flex: 1,
                      padding: "8px",
                    }}
                  />
                  <button
                    style={{
                      background: "transparent",
                      border: "none",
                      color: BRAND_RED,
                      cursor: "pointer",
                      fontSize: "16px",
                    }}
                  >
                    <FaPaperPlane />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
