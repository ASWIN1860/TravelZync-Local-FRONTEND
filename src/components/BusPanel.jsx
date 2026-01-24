import React from 'react';
import { FaBus, FaRoute, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import logoImg from '../assets/images/TravelSyncLogo.png';

const BRAND_RED = "#D32F2F"; 

export default function BusPanel() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/');
  };

  const panelCard = {
  background: "white",
  padding: "25px",
  borderRadius: "10px",
  textAlign: "center",
  boxShadow: "0 3px 10px rgba(0,0,0,0.1)"
};


  return (
    <div style={{ backgroundColor: "#f4f6f9", minHeight: "100vh" }}>

  {/* TOP BAR */}
  <div
    style={{
      background: "white",
      boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
      padding: "15px 25px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap"
    }}
  >
    <div style={{ display: "flex", alignItems: "center", fontWeight: "bold", fontSize: "18px" }}>
      <img src={logoImg} alt=""  style={{width:'70px'}}/>
      Bus Panel
    </div>

    <button onClick={handleLogout} className='btn btn-danger'>
      <FaSignOutAlt /> Logout
    </button>
  </div>

  {/* CONTENT WRAPPER */}
  <div style={{ padding: "40px 20px", maxWidth: "1100px", margin: "auto" }}>

    <h2 style={{ color: "#6c757d", marginBottom: "25px" }}>Dashboard Overview</h2>

    {/* STAT CARDS */}
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "20px",
        marginBottom: "30px"
      }}
    >
      <div style={panelCard}>
        <div style={{ fontSize: "2.2rem", color: "#0d6efd", marginBottom: "10px" }}><FaBus /></div>
        <h5>My Buses</h5>
        <h3>0</h3>
      </div>

      <div style={panelCard}>
        <div style={{ fontSize: "2.2rem", color: "#198754", marginBottom: "10px" }}><FaRoute /></div>
        <h5>Active Routes</h5>
        <h3>0</h3>
      </div>

      <div style={panelCard}>
        <div style={{ fontSize: "2.2rem", color: "#ffc107", marginBottom: "10px" }}><FaUser /></div>
        <h5>Total Passengers</h5>
        <h3>0</h3>
      </div>
    </div>

    {/* WELCOME CARD */}
    <div
      style={{
        background: "white",
        padding: "40px",
        borderRadius: "12px",
        textAlign: "center",
        boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
        color: "#6c757d"
      }}
    >
      <h4>Welcome to your Admin Panel!</h4>
      <p>Your bus is successfully registered. Once approved, you can manage routes and tickets here.</p>

      <Link
        style={{
          backgroundColor: BRAND_RED,
          color: "white",
          border: "none",
          padding: "10px 20px",
          borderRadius: "20px",
          fontWeight: "bold",
          cursor: "pointer"
        }}
        to={'/addroutes'}
        className='text-decoration-none'
      >
        Add Route Details
      </Link>
    </div>

  </div>
</div>

  );
}