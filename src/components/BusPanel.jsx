import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Badge, Spinner, Row, Col, Modal, Form } from 'react-bootstrap';
import { FaBus, FaPlus, FaClock, FaArrowRight, FaMapMarkerAlt, FaTicketAlt, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getRoutesAPI, deleteRouteAPI, toggleRouteStatusAPI } from '../api/fetchApi';
import './BusPanel.css';

export default function BusPanel() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('my-routes');

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedRouteForStatus, setSelectedRouteForStatus] = useState(null);
  const [selectedStatusOption, setSelectedStatusOption] = useState('');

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

  const handleStatusUpdate = async () => {
    if (!selectedRouteForStatus || !selectedStatusOption) return;
    try {
      const response = await toggleRouteStatusAPI(selectedRouteForStatus.id, selectedStatusOption);
      if (response.status === 200) {
        toast.success(response.data.message);
        setRoutes(routes.map(r => r.id === selectedRouteForStatus.id ? { ...r, effective_status: response.data.effective_status } : r));
        setShowStatusModal(false);
      }
    } catch (error) {
      toast.error("Failed to update status.");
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
                <FaTicketAlt className="me-1" /> Tickets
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
        {activeTab === 'my-routes' ? (
          <>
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
                <div className="route-header-row d-none d-lg-block mb-3 px-4">
                  <Row>
                    <Col lg={4} className="fw-bold text-secondary">Route Info</Col>
                    <Col lg={4} className="fw-bold text-secondary ps-4">Trip Timings</Col>
                    <Col lg={2} className="fw-bold text-secondary text-center">Status</Col>
                    <Col lg={2} className="fw-bold text-secondary text-end">Actions</Col>
                  </Row>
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
                              {route.start_location} <FaArrowRight size={12} className="mx-2 text-muted" /> {route.end_location}
                            </div>
                            {route.via && <div className="text-info small fw-bold mt-1">Via: {route.via}</div>}
                            <div className="text-muted extra-small">Route ID: #{route.id}</div>
                          </div>
                        </div>
                      </Col>

                      <Col lg={4} md={6} sm={12} className="ps-lg-4">
                        <div className="mobile-label d-lg-none">Trip Timings</div>
                        <div className="d-flex flex-wrap gap-2 timing-container">
                          {route.trips.map((trip, idx) => (
                            <Badge key={idx} bg="light" text="dark" className="border rounded-pill px-3 py-2 fw-normal">
                              <FaClock className="me-1 text-danger" size={12} /> {trip.start_time?.slice(0, 5)}
                            </Badge>
                          ))}
                        </div>
                      </Col>

                      <Col lg={2} md={3} sm={6} className="text-lg-center">
                        <div className="mobile-label d-lg-none">Status</div>
                        <Badge
                          bg={route.effective_status === 'active' ? 'success' : 'secondary'}
                          className="rounded-pill px-4 py-2"
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            setSelectedRouteForStatus(route);
                            setSelectedStatusOption(route.effective_status === 'active' ? 'closed_today' : 'active');
                            setShowStatusModal(true);
                          }}
                        >
                          {route.effective_status === 'active' ? 'Active' : (route.effective_status === 'closed_today' ? 'Closed Today' : 'Closed Permanently')}
                        </Badge>
                      </Col>

                      <Col lg={2} md={3} sm={6} className="text-lg-end">
                        <div className="mobile-label d-lg-none">Manage</div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="delete-btn rounded-pill border-0 px-3"
                          onClick={() => handleDelete(route.id)}
                        >
                          <FaTrash className="me-1" /> Delete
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
          </>
        ) : (
          <div className="dashboard-content mt-4">
            <h4 className="fw-bold text-secondary mb-4">Dashboard Overview</h4>
            <div className="d-flex flex-column flex-lg-row gap-4 justify-content-between align-items-stretch">
              <Card className="shadow-sm border-0 text-center py-5 flex-fill" style={{ minWidth: '30%' }}>
                <h1 className="text-primary fw-bold" style={{ fontSize: '3rem' }}>{routes.length}</h1>
                <div className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Total Managed Routes</div>
              </Card>

              <Card className="shadow-sm border-0 text-center py-5 flex-fill" style={{ minWidth: '30%' }}>
                <h1 className="text-success fw-bold" style={{ fontSize: '3rem' }}>{routes.filter(r => r.effective_status === 'active').length}</h1>
                <div className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Currently Active</div>
              </Card>

              <Card className="shadow-sm border-0 text-center py-5 flex-fill" style={{ minWidth: '30%' }}>
                <h1 className="text-danger fw-bold" style={{ fontSize: '3rem' }}>{routes.filter(r => r.effective_status !== 'active').length}</h1>
                <div className="text-muted text-uppercase fw-bold" style={{ letterSpacing: '1px' }}>Currently Closed</div>
              </Card>
            </div>
          </div>
        )}
      </Container>

      {/* STATUS TOGGLE MODAL */}
      <Modal show={showStatusModal} onHide={() => setShowStatusModal(false)} centered>
        <Modal.Header closeButton className="border-0">
          <Modal.Title className="fw-bold">Update Route Status</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRouteForStatus && (
            <Form>
              <div className="p-3 bg-light rounded mb-3 text-center">
                <strong>{selectedRouteForStatus.start_location}</strong> <FaArrowRight size={12} className="mx-2 text-muted" /> <strong>{selectedRouteForStatus.end_location}</strong>
              </div>

              {selectedRouteForStatus.effective_status === 'active' ? (
                <>
                  <p className="mb-3 text-muted px-2">Choose an option to close this route:</p>
                  <div className="border rounded p-3 mb-2" style={{ cursor: 'pointer' }} onClick={() => setSelectedStatusOption('closed_today')}>
                    <Form.Check
                      type="radio"
                      id="status-closed-today"
                      label={<span className="fw-bold">Turn off for today</span>}
                      name="statusOptions"
                      value="closed_today"
                      checked={selectedStatusOption === 'closed_today'}
                      onChange={(e) => setSelectedStatusOption(e.target.value)}
                    />
                    <small className="text-muted ms-4 d-block">Route will automatically reopen tomorrow.</small>
                  </div>

                  <div className="border rounded p-3" style={{ cursor: 'pointer' }} onClick={() => setSelectedStatusOption('closed_permanently')}>
                    <Form.Check
                      type="radio"
                      id="status-closed-perm"
                      label={<span className="fw-bold text-danger">Turn off permanently</span>}
                      name="statusOptions"
                      value="closed_permanently"
                      checked={selectedStatusOption === 'closed_permanently'}
                      onChange={(e) => setSelectedStatusOption(e.target.value)}
                    />
                    <small className="text-muted ms-4 d-block">Route will stay closed until you turn it back on.</small>
                  </div>
                </>
              ) : (
                <>
                  <div className="alert alert-warning text-center">
                    This route is currently <strong>{selectedRouteForStatus.effective_status === 'closed_today' ? 'Closed Today' : 'Closed Permanently'}</strong>.
                  </div>
                  <div className="border rounded p-3" style={{ cursor: 'pointer' }} onClick={() => setSelectedStatusOption('active')}>
                    <Form.Check
                      type="radio"
                      id="status-active"
                      label={<span className="fw-bold text-success">Turn on (Activate)</span>}
                      name="statusOptions"
                      value="active"
                      checked={selectedStatusOption === 'active'}
                      onChange={(e) => setSelectedStatusOption(e.target.value)}
                    />
                    <small className="text-muted ms-4 d-block">Route will instantly become bookable again.</small>
                  </div>
                </>
              )}
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer className="border-0">
          <Button variant="light" onClick={() => setShowStatusModal(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleStatusUpdate}>Save Changes</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}