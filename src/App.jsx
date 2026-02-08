import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { FaRobot } from "react-icons/fa6";
import { Link } from 'react-router-dom';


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

function App() {
  return (
    <>
      <BrowserRouter>
      <ToastContainer position="top-center" autoClose={3000} />
      <Routes>
        {/* --- CHANGE 1: Home is now the landing page --- */}
        <Route path="/" element={<Home />} />

        {/* --- CHANGE 2: AuthPage is moved to '/login' --- */}
        <Route path="/login" element={<AuthPage />} />
        
        {/* Other Routes remain the same */}
        <Route path="/bus-register" element={<BusRegister />} />
        <Route path="/bus-panel" element={<BusPanel />} />
        <Route path="/add-bus-routes" element={<AddBusRoutes />} />
        
        <Route path="/search-results" element={<SearchResults />} />
        <Route path="/tickets" element={<TicketPages />} />
        <Route path="/bus-tickets" element={<BusTickets />} />
        <Route path="/chatbot" element={<ChatBoat/>} />
        
      </Routes>
    </BrowserRouter>
      {/* <div className='bg-warning' style={{}}>
        <FaRobot  size={'40px'} color='red' style={{position:'fixed',left:'94%',top:'50%',zIndex:'9' }}/>
      </div> */}

    </>
    
  )
}

export default App;