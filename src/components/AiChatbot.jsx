import React from 'react'
import { Container, Row, Col, Button, Form, Card, InputGroup, Spinner, ListGroup } from 'react-bootstrap';
import { FaSearch, FaMapMarkerAlt, FaBus, FaTicketAlt, FaRobot, FaPaperPlane, FaCrosshairs } from 'react-icons/fa';

function AiChatbot() {
  return (
    <>
      <Col lg={4} className="mt-4 mt-lg-0" id="ai">
             <Card className="ai-card">
               <Card.Header className="bg-white border-0 d-flex align-items-center p-3">
                  <div className="bg-danger text-white rounded-circle p-2 me-2"><FaRobot /></div>
                  <div>
                    <div className="me-auto fw-bold">TravelSync AI</div>
                  <div className="text-success fw-bold">online ●</div>
                  </div>
               </Card.Header>
               <Card.Body className="bg-light" style={{ minHeight: '200px' }}>
                  {/* --- FIX IS HERE: Added 'text-break' to handle long text overflow --- */}
                  <div className="ai-message-bubble text-break">
                     hello! how can I assist you today?
                  </div>
                  <div className="text-end">
                    <Button variant="danger" size="sm" className="rounded-pill opacity-50">
                        Ask a question
                    </Button>
                  </div>
               </Card.Body>
               <Card.Footer className="bg-white p-2">
                 <InputGroup>
                    <Form.Control placeholder="Ask a question" className="border-0" />
                    <Button variant="white"><FaPaperPlane className="text-muted" /></Button>
                 </InputGroup>
               </Card.Footer>
             </Card>
          </Col>
    </>
  )
}

export default AiChatbot