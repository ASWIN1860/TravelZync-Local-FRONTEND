import { Link, Navigate, useLocation } from "react-router-dom";
import {FaTicketAlt} from 'react-icons/fa';
import Header from "./Header";
import Footer from "./Footer";
import './PrivateRoute.css'

export default function PrivateRoute({ children, requiredRole = null }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  // 1. Not logged in at all -> Send to Login
  if (!token) {
    return (
      <>
        <Header/>
        <div className="tickets-title2">
            <h2 className="fw-bold">My Buses</h2>
        </div>
        <div className="login-required-section2">
          <div className="login-card">
            <FaTicketAlt className="text-danger mb-3" size={50} />
            <h3 className="fw-bold mb-3">Login Required</h3>
            <p className="text-muted mb-4">
              You need to be logged in to view your booked tickets.
            </p>
            <Link className="custom-btn-red" to={'/login'}>
              Login to Continue
            </Link>
          </div>
        </div>
        <Footer/>
      </>
    );
  }

  // 2. Role validation (if specific role is required)
  if (requiredRole) {
    // Admin routes check
    if (requiredRole === "admin" && role !== "admin") {
      return <Navigate to="/" replace />;
    }
    // Bus Operator routes check
    if (requiredRole === "bus" && role !== "bus") {
      return <Navigate to="/" replace />;
    }
    // Standard User routes check (Optional, since bus/admin can usually act as users too unless restricted)
    if (
      requiredRole === "user" &&
      role !== "user" &&
      role !== "bus" &&
      role !== "admin"
    ) {
      return <Navigate to="/" replace />;
    }
  }

  // 3. User passes validation -> Render the requested component
  return children;
}
