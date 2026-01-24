import { BrowserRouter, Routes, Route } from 'react-router-dom';
import AuthPage from './components/AuthPage';
import BusRegister from './components/BusRegister';
import BusPanel from './components/BusPanel'; 
import Home from './components/Home';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import AddRoutes from './components/AddRoutes';

function App() {
  return (
    <BrowserRouter>
      <ToastContainer position="top-center" autoClose={3000} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bus-register" element={<BusRegister />} />
        <Route path="/bus-panel" element={<BusPanel />} /> 
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<AuthPage/>} />
        <Route path="/addroutes" element={<AddRoutes/>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App;