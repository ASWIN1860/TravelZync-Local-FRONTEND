import { Navigate, useLocation } from 'react-router-dom';

export default function PrivateRoute({ children, requiredRole = null }) {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    const location = useLocation();

    // 1. Not logged in at all -> Send to Login
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 2. Role validation (if specific role is required)
    if (requiredRole) {
        // Admin routes check
        if (requiredRole === 'admin' && role !== 'admin') {
            return <Navigate to="/" replace />;
        }
        // Bus Operator routes check
        if (requiredRole === 'bus' && role !== 'bus') {
            return <Navigate to="/" replace />;
        }
        // Standard User routes check (Optional, since bus/admin can usually act as users too unless restricted)
        if (requiredRole === 'user' && role !== 'user' && role !== 'bus' && role !== 'admin') {
            return <Navigate to="/" replace />;
        }
    }

    // 3. User passes validation -> Render the requested component
    return children;
}
