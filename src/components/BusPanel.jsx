import React, { useState, useEffect } from 'react';
import { FaBus, FaPlus, FaClock, FaArrowRight, FaMapMarkerAlt, FaTicketAlt, FaTrash } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getRoutesAPI, deleteRouteAPI, toggleRouteStatusAPI, updateBusLocationAPI } from '../api/fetchApi';
import './BusPanel.css';

export default function BusPanel() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false); 
  const [activeTab, setActiveTab] = useState('my-routes');

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedRouteForStatus, setSelectedRouteForStatus] = useState(null);
  const [selectedStatusOption, setSelectedStatusOption] = useState('');

  // Helper to format 24h to 12h AM/PM
  const formatTime12Hour = (timeStr) => {
    if (!timeStr) return "";
    let [hours, minutes] = timeStr.split(':');
    hours = parseInt(hours);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  useEffect(() => {
    fetchRoutes();

    const locationInterval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            try {
              const { latitude, longitude } = position.coords;
              await updateBusLocationAPI(latitude, longitude);
            } catch (error) {
              console.error("Error broadcasting live location:", error);
            }
          },
          (error) => {
            console.error("Geolocation error:", error);
          },
          { enableHighAccuracy: true }
        );
      }
    }, 10000);

    return () => clearInterval(locationInterval);
  }, []);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const response = await getRoutesAPI();
      if (response && response.status === 200) {
        // SORT LOGIC: Sort trips inside each route by start_time string
        const sortedRoutes = response.data.map(route => ({
          ...route,
          trips: [...route.trips].sort((a, b) => a.start_time.localeCompare(b.start_time))
        }));
        setRoutes(sortedRoutes);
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
    navigate('/login', { replace: true });
  };

  return (
    <div className="panel-wrapper">
      <header className="panel-header">
        <div className="custom-container py-3">
          <div className="panel-header-content">
            <h3 className="panel-title fw-bold">
              <span className="bus-icon "><FaBus /></span>
              Bus Operator Panel
            </h3>
            <div className="panel-controls">
              <button className="btn-outline-primary sm" onClick={() => navigate('/bus-tickets')}>
                <FaTicketAlt className="me-1" /> Tickets
              </button>
              <button className="btn-outline-dark sm" onClick={handleLogout}>Logout</button>
            </div>
          </div>

          <div className="tabs-wrapper">
            <div className="tabs-container shadow-sm">
              <button
                className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                onClick={() => setActiveTab('dashboard')}
              >
                Dashboard
              </button>
              <button
                className={`tab-btn ${activeTab === 'my-routes' ? 'active' : ''}`}
                onClick={() => setActiveTab('my-routes')}
              >
                My Routes ({routes.length})
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="custom-container pb-5">
        {activeTab === 'my-routes' ? (
          <>
            <div className="section-header mb-4">
              <h4 className="fw-bold text-secondary">Managed Routes</h4>
              <button className="btn-danger rounded-pill px-4" onClick={() => navigate('/add-bus-routes')}>
                <FaPlus className="me-2" /> Add Route
              </button>
            </div>

            {loading ? (
              <div className="loader-container">
                <div className="custom-spinner"></div>
              </div>
            ) : routes.length > 0 ? (
              <div className="routes-list-container">
                <div className="route-header-row d-none-mobile">
                  <div className="col-4 text-start">Route Info</div>
                  <div className="col-4">Trip Timings</div>
                  <div className="col-2">Status</div>
                  <div className="col-2 text-end">Actions</div>
                </div>

                {routes.map((route) => (
                  <div key={route.id} className="route-item-card shadow-sm">
                    <div className="card-grid">
                      <div className="grid-col info-col">
                        <div className="route-flex">
                          <div className="route-icon-box d-none-mobile">
                            <FaMapMarkerAlt />
                          </div>
                          <div className="route-main-info">
                            <div className="route-locations">
                              {route.start_location} <FaArrowRight size={12} className="mx-2 text-muted" /> {route.end_location}
                            </div>
                            {route.via && <div className="text-info-small">Via: {route.via}</div>}
                            <div className="text-muted extra-small">Route ID: #{route.id}</div>
                          </div>
                        </div>
                      </div>

                      <div className="grid-col timings-col">
                        <div className="mobile-label">Trip Timings</div>
                        <div className="timing-badges">
                          {route.trips.map((trip, idx) => (
                            <span key={idx} className="timing-badge">
                              <FaClock className="me-1 text-danger" size={12} /> {formatTime12Hour(trip.start_time?.slice(0, 5))}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid-col status-col">
                        <div className="mobile-label">Status</div>
                        <span
                          className={`status-pill ${route.effective_status}`}
                          onClick={() => {
                            setSelectedRouteForStatus(route);
                            setSelectedStatusOption(route.effective_status === 'active' ? 'closed_today' : 'active');
                            setShowStatusModal(true);
                          }}
                        >
                          {route.effective_status === 'active' ? 'Active' : (route.effective_status === 'closed_today' ? 'Closed Today' : 'Closed Permanently')}
                        </span>
                      </div>

                      <div className="grid-col action-col">
                        <div className="mobile-label">Manage</div>
                        <button className="delete-btn" onClick={() => handleDelete(route.id)}>
                          <FaTrash className="me-1" /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state shadow-sm">
                <h4 className="text-muted">No Routes Found</h4>
              </div>
            )}
          </>
        ) : (
          <div className="dashboard-content mt-4">
            <h4 className="fw-bold text-secondary mb-4">Dashboard Overview</h4>
            <div className="stats-grid">
              <div className="stat-card shadow-sm">
                <h1 className="text-primary fw-bold">{routes.length}</h1>
                <div className="stat-label">Total Managed Routes</div>
              </div>
              <div className="stat-card shadow-sm">
                <h1 className="text-success fw-bold">{routes.filter(r => r.effective_status === 'active').length}</h1>
                <div className="stat-label">Currently Active</div>
              </div>
              <div className="stat-card shadow-sm">
                <h1 className="text-danger fw-bold">{routes.filter(r => r.effective_status !== 'active').length}</h1>
                <div className="stat-label">Currently Closed</div>
              </div>
            </div>
          </div>
        )}
      </main>

      {showStatusModal && (
        <div className="custom-modal-overlay">
          <div className="custom-modal-content shadow">
            <div className="modal-header">
              <h5>Update Route Status</h5>
              <button className="close-btn" onClick={() => setShowStatusModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {selectedRouteForStatus && (
                <div className="status-form">
                  <div className="route-preview">
                    {selectedRouteForStatus.start_location} <FaArrowRight size={12} className="mx-2" /> {selectedRouteForStatus.end_location}
                  </div>

                  {selectedRouteForStatus.effective_status === 'active' ? (
                    <div className="radio-group">
                      <p className="small text-muted mb-2">Choose an option to close this route:</p>
                      <label className={`radio-card ${selectedStatusOption === 'closed_today' ? 'selected' : ''}`}>
                        <input type="radio" name="status" value="closed_today" checked={selectedStatusOption === 'closed_today'} onChange={(e) => setSelectedStatusOption(e.target.value)} />
                        <div>
                          <strong>Turn off for today</strong>
                          <small>Route will automatically reopen tomorrow.</small>
                        </div>
                      </label>
                      <label className={`radio-card ${selectedStatusOption === 'closed_permanently' ? 'selected' : ''}`}>
                        <input type="radio" name="status" value="closed_permanently" checked={selectedStatusOption === 'closed_permanently'} onChange={(e) => setSelectedStatusOption(e.target.value)} />
                        <div>
                          <strong className="text-danger">Turn off permanently</strong>
                          <small>Route will stay closed until you turn it back on.</small>
                        </div>
                      </label>
                    </div>
                  ) : (
                    <div className="radio-group">
                      <div className="alert-warning mb-3">
                        Currently: {selectedRouteForStatus.effective_status.replace('_', ' ')}
                      </div>
                      <label className={`radio-card ${selectedStatusOption === 'active' ? 'selected' : ''}`}>
                        <input type="radio" name="status" value="active" checked={selectedStatusOption === 'active'} onChange={(e) => setSelectedStatusOption(e.target.value)} />
                        <div>
                          <strong className="text-success">Turn on (Activate)</strong>
                          <small>Route will instantly become bookable again.</small>
                        </div>
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-light" onClick={() => setShowStatusModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleStatusUpdate}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}