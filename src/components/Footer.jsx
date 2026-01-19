import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { FaBus } from 'react-icons/fa';

const BRAND_RED = "#D32F2F"; 

export default function Footer() {
  return (
    <footer style={{ backgroundColor: BRAND_RED, color: 'white' }} className="pt-5 pb-3">
        <Container>
           <Row>
             <Col md={4} className="mb-4">
                <div className="d-flex align-items-center mb-3 fs-4 fw-bold">
                  <FaBus className="me-2" /> TravelSync
                </div>
                <p className="small opacity-75">
                  @ 2026 TravelSync. All Right Reserved <br /> privacy / Terms
                </p>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="fw-bold mb-3">Product</h6>
                <ul className="list-unstyled small opacity-75" style={{ lineHeight: '2' }}>
                   <li>Live Tracking</li>
                   <li>ETA prediction</li>
                   <li>Tickets</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="fw-bold mb-3">Company</h6>
                <ul className="list-unstyled small opacity-75" style={{ lineHeight: '2' }}>
                   <li>About us</li>
                   <li>Careers</li>
                   <li>Blog</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="fw-bold mb-3">Support</h6>
                <ul className="list-unstyled small opacity-75" style={{ lineHeight: '2' }}>
                   <li>Help Center</li>
                   <li>FAQs</li>
                   <li>Contact us</li>
                </ul>
             </Col>
             <Col md={2} className="mb-3">
                <h6 className="fw-bold mb-3">Legal</h6>
                <ul className="list-unstyled small opacity-75" style={{ lineHeight: '2' }}>
                   <li>Privacy Policy</li>
                   <li>Terms of service</li>
                   <li>Cookies policy</li>
                </ul>
             </Col>
           </Row>
           <hr className="opacity-50" />
           <div className="text-center small opacity-50 d-flex justify-content-between">
              <span></span>
              <span>privacy 2 | Terms</span>
           </div>
        </Container>
      </footer>
  );
}