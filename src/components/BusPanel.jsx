import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Badge, Spinner, Row, Col } from 'react-bootstrap';
import { FaBus, FaPlus, FaClock, FaArrowRight, FaMapMarkerAlt, FaTicketAlt, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getRoutesAPI, deleteRouteAPI } from '../api/fetchApi'; 
import './BusPanel.css';

export default function BusPanel() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-routes');

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const response = await getRoutesAPI();
      if (response.status === 200) {
        setRoutes(response.data);
      }
    } catch (error) {
      console.error("Error fetching routes:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (routeId) => {
    if (!window.confirm("Are you sure you want to delete this route?")) return;
    try {
      const response = await deleteRouteAPI(routeId);
      if (response.status === 200) {
        toast.success("Route deleted successfully");
        setRoutes(routes.filter(route => route.id !== routeId));
      }
    } catch (error) {
      toast.error("Server error while deleting.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success("Logged out successfully");
    navigate('/login');
  };

  return (
    <div className="panel-wrapper">
      <div className="panel-header">
        <Container className="py-3">
          <div className="panel-header-content">
            <h4 className="panel-title">
              <span className="text-danger me-2"><FaBus /></span> 
              Bus Operator Panel
            </h4>
            <div className="panel-controls">
              <Button variant="outline-primary" size="sm" className="fw-bold" onClick={() => navigate('/bus-tickets')}>
                <FaTicketAlt className="me-1"/> Tickets
              </Button>
              <Button variant="outline-dark" size="sm" onClick={handleLogout}>Logout</Button>
            </div>
          </div>

          <div className="d-flex justify-content-center">
            <div className="tabs-container shadow-sm">
              <Button 
                variant={activeTab === 'dashboard' ? 'white' : 'light'} 
                className={`tab-btn ${activeTab === 'dashboard' ? 'tab-btn-active' : 'text-muted'}`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </Button>
              <Button 
                variant={activeTab === 'my-routes' ? 'primary' : 'light'} 
                className={`tab-btn ${activeTab === 'my-routes' ? 'bg-primary text-white' : 'text-muted'}`}
                onClick={() => setActiveTab('my-routes')}
              >
                My Routes ({routes.length})
              </Button>
            </div>
          </div>
        </Container>
      </div>

      <Container className="pb-5">
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <h4 className="fw-bold text-secondary mb-0">Managed Routes</h4>
          <Button variant="danger" className="rounded-pill px-4 fw-bold" onClick={() => navigate('/add-bus-routes')}>
            <FaPlus className="me-2" /> Add Route
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <Spinner animation="border" variant="danger" />
          </div>
        ) : routes.length > 0 ? (
          <div className="routes-list-container">
            {/* Desktop Header Label - Hidden on screens < 990px */}
            <div className="route-header-row d-none d-lg-flex">
              <div className="col-info">Route Info</div>
              <div className="col-time">Trip Timings</div>
              <div className="col-status">Status</div>
              <div className="col-action">Actions</div>
            </div>

            {/* Route Cards */}
            {routes.map((route) => (
              <div key={route.id} className="route-item-card shadow-sm">
                <Row className="align-items-center g-3">
                  <Col lg={4} md={12}>
                    <div className="d-flex align-items-center">
                      <div className="route-icon-box d-none d-lg-flex">
                        <FaMapMarkerAlt />
                      </div>
                      <div className="route-main-info">
                        <div className="fw-bold text-dark fs-5">
                          {route.start_location} <FaArrowRight size={12} className="mx-2 text-muted"/> {route.end_location}
                        </div>
                        {route.via && <div className="text-info small fw-bold mt-1">Via: {route.via}</div>}
                        <div className="text-muted extra-small">Route ID: #{route.id}</div>
                      </div>
                    </div>
                  </Col>

                  <Col lg={4} md={6} sm={12}>
                    <div className="mobile-label d-lg-none">Trip Timings</div>
                    <div className="d-flex flex-wrap gap-2 timing-container">
                      {route.trips.map((trip, idx) => (
                        <Badge key={idx} bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-normal">
                          <FaClock className="me-1 text-danger" size={12}/> {trip.start_time?.slice(0,5)}
                        </Badge>
                      ))}
                    </div>
                  </Col>

                  <Col lg={2} md={3} sm={6} className="text-lg-center">
                    <div className="mobile-label d-lg-none">Status</div>
                    <Badge bg="success" className="rounded-pill px-4 py-2">Active</Badge>
                  </Col>

                  <Col lg={2} md={3} sm={6} className="text-lg-end">
                    <div className="mobile-label d-lg-none">Manage</div>
                    <Button 
                      variant="outline-danger" 
                      size="sm" 
                      className="delete-btn rounded-pill border-0 px-3"
                      onClick={() => handleDelete(route.id)}
                    >
                      <FaTrash className="me-1"/> Delete
                    </Button>
                  </Col>
                </Row>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-5 bg-white rounded shadow-sm">
            <h4 className="text-muted">No Routes Found</h4>
            <Button variant="danger" className="mt-2" onClick={() => navigate('/add-bus-routes')}>Add Now</Button>
          </div>
        )}
      </Container>
    </div>
  );
}