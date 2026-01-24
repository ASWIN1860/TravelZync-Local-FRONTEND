import React, { useState, useRef, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Button,
  Form,
  Card,
  InputGroup,
  Spinner,
} from "react-bootstrap";
import {
  FaSearch,
  FaMapMarkerAlt,
  FaBus,
  FaTicketAlt,
  FaRobot,
  FaPaperPlane,
  FaCrosshairs,
} from "react-icons/fa";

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

          <Col lg={6} className="text-center px-4">
            <img
              src="https://img.freepik.com/free-vector/bus-stop-concept-illustration_114360-1748.jpg?w=826"
              alt="Bus Map"
              className="img-fluid"
              style={{
                borderRadius: "20px",
                maxHeight: "400px",
                width: "100%",
                objectFit: "cover",
              }}
            />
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
            <div style={{ textAlign: "center" }}>
              <img
                src="https://img.freepik.com/free-vector/gps-navigation-concept-illustration_114360-4630.jpg?w=740"
                alt="Map"
                style={{
                  maxWidth: "300px",
                  width: "100%",
                  borderRadius: "15px",
                  boxShadow: "0 5px 15px rgba(0,0,0,0.15)",
                }}
              />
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
