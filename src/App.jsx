import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { useState, useEffect } from 'react';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';


// IMPORTS
import AuthPage from './components/AuthPage';
import BusRegister from './components/BusRegister';
import BusPanel from './components/BusPanel';
import Home from './components/Home';
import AddBusRoutes from './components/AddRoutes';
import SearchResults from './components/SearchResults';
import TicketPages from './components/TicketPages';
import BusTickets from './components/BusTickets';
import ChatBoat from './components/ChatBoat';
import ChatBotIcon from './components/ChatBotIcon';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Preload from './components/Preload';
import MyTickets from './components/MyTickets';
import MyBuses from './components/MyBuses';
import PrivateRoute from './components/PrivateRoute';

// ADMIN PANEL IMPORTS
import AdminLayout from './components/admin/AdminLayout';
import AdminDashboard from './components/admin/AdminDashboard';
import AdminUsers from './components/admin/AdminUsers';
import AdminBuses from './components/admin/AdminBuses';
import AdminBusApprovals from './components/admin/AdminBusApprovals';
import AdminRoutes from './components/admin/AdminRoutes';
import AdminLocations from './components/admin/AdminLocations';
import AdminTemplates from './components/admin/AdminTemplates';
import AdminBookings from './components/admin/AdminBookings';

// This helper component allows us to use the useLocation hook
function AppContent({ preload }) {
  const location = useLocation();

  // Define logic to hide ChatBotIcon on specific pages
  const hideChatBot = 
    (location.pathname === '/' && preload) || 
    location.pathname === '/forgot-password' || 
    location.pathname.startsWith('/reset-password')|| 
    location.pathname === ('/bus-panel'); 

  return (
    <>
      <ToastContainer position="top-center" autoClose={3000} />
      
      {/* Conditional rendering of ChatBotIcon */}
      {!hideChatBot && <ChatBotIcon />}

      <Routes>
        {/* --- CHANGE 1: Home is now the landing page --- */}
        <Route path="/" element={preload ? <Preload /> : <Home />} />

        {/* --- CHANGE 2: AuthPage is moved to '/login' --- */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />

        {/* Other Routes remain the same */}
        <Route path="/bus-register" element={<BusRegister />} />
        <Route path="/bus-panel" element={<PrivateRoute requiredRole="bus"><BusPanel /></PrivateRoute>} />
        <Route path="/add-bus-routes" element={<PrivateRoute requiredRole="bus"><AddBusRoutes /></PrivateRoute>} />

        <Route path="/search-results" element={<SearchResults />} />
        <Route path="/tickets" element={<TicketPages />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/my-buses" element={<PrivateRoute><MyBuses /></PrivateRoute>} />
        <Route path="/bus-tickets" element={<PrivateRoute requiredRole="bus"><BusTickets /></PrivateRoute>} />
        <Route path="/chatbot" element={<ChatBoat />} />

        {/* --- ADMIN PANEL ROUTES --- */}
        <Route path="/admin-panel" element={<PrivateRoute requiredRole="admin"><AdminLayout /></PrivateRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="buses" element={<AdminBuses />} />
          <Route path="bus-approvals" element={<AdminBusApprovals />} />
          <Route path="routes" element={<AdminRoutes />} />
          <Route path="locations" element={<AdminLocations />} />
          <Route path="templates" element={<AdminTemplates />} />
          <Route path="bookings" element={<AdminBookings />} />
        </Route>
      </Routes>
    </>
  );
}

function App() {
  const [preload, setPreload] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setPreload(false);
    }, 2000);
  }, []);

  return (
    <BrowserRouter>
      <AppContent preload={preload} />
    </BrowserRouter>
  );
}

export default App;