import React from "react";
import "./AddRoutes.css";
import { useNavigate } from "react-router-dom";
import logoImg from "../assets/images/TravelSyncLogo.png";

const AddRoutes = () => {
  const navigate = useNavigate();
  const handleLogout = () => {
    navigate("/");
  };

  return (
    <div className="main-wrapper">
      {/* Navbar - Keep it simple and clean */}
      <nav className="custom-navbar">
        <div className="nav-brand">
          <img src={logoImg} alt="Logo" className="nav-logo" />
          <span>Add routes</span>
        </div>
        <button onClick={handleLogout} className="btn btn-danger btn-sm">
          Logout
        </button>
      </nav>

      {/* Main Content Area */}
      <div className="add-routes-page">
        <div className="content-container">
          <div className="card add-route-card border-0 shadow-lg">
            <div className="card-body p-4 p-md-5">
              {/* Header */}
              <div className="mb-3">
                <h2 className="fw-bold mb-1 text-center title-text">Add Bus Route</h2>
                <p className="text-muted small text-center fw-bold mb-0">
                  Select Start, End, and Path.
                </p>
              </div>

              <form>
                {/* Location Row */}
                <div className="row g-2 g-md-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-bold small">Start Location</label>
                    <input
                      type="text"
                      className="form-control custom-input"
                      placeholder="Start location"
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label fw-bold small">End Location</label>
                    <input
                      type="text"
                      className="form-control custom-input"
                      placeholder="End location"
                    />
                  </div>
                </div>

                {/* Trip Times Section */}
                <h5 className="fw-bold mb-2 text-center section-title">Trip Times</h5>
                <div className="row g-2 g-md-3 mb-4">
                  <div className="col-6 col-md-6">
                    <label className="form-label fw-bold small">Start</label>
                    <input type="time" className="form-control custom-input" />
                  </div>
                  <div className="col-6 col-md-6">
                    <label className="form-label fw-bold small">End</label>
                    <input type="time" className="form-control custom-input" />
                  </div>
                </div>

                {/* Save Button */}
                <button
                  type="submit"
                  className="btn btn-danger w-100 py-2 fw-bold save-route-btn"
                >
                  Save Route
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddRoutes;