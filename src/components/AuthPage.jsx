import { useState } from 'react';
import { FaBusAlt, FaMapMarkerAlt } from 'react-icons/fa';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

const BRAND_RED = "#D32F2F"; 

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    username: '',      
    email: '',         
    password: '',
    confirmPassword: '' 
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!isLogin && formData.password !== formData.confirmPassword) {
        toast.error("Passwords do not match!");
        return;
    }

    toast.success(isLogin ? "Welcome back!" : "Account created successfully!");
    
    localStorage.setItem('token', 'mock-token-123');
    if (isLogin && formData.email.includes('bus')) {
        localStorage.setItem('role', 'bus');
    } else {
        localStorage.setItem('role', 'user');
    }
    
    setTimeout(() => {
        if (isLogin && formData.email.includes('bus')) {
             navigate('/bus-panel');
        } else {
             navigate('/home');
        }
    }, 1500);
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
  <div style={{ width: "100%", maxWidth: "900px" }}>
    <div style={{ display: "flex", flexWrap: "wrap", borderRadius: "20px", overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.15)" }}>

      {/* LEFT PANEL */}
      <div
        style={{
          flex: "1 1 300px",
          backgroundColor: BRAND_RED,
          color: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px",
          textAlign: "center"
        }}
      >
        <div style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", marginBottom: "1rem" }}>
          <FaBusAlt style={{ marginRight: "15px" }} />
          <FaMapMarkerAlt />
        </div>

        <h1 style={{ fontFamily: "cursive", fontWeight: "bold", fontSize: "clamp(1.6rem, 4vw, 2.4rem)" }}>
          TravelSync
        </h1>
        <p style={{ opacity: 0.8 }}>Your journey, perfectly synced.</p>
      </div>

      {/* RIGHT FORM PANEL */}
      <div
        style={{
          flex: "1 1 300px",
          backgroundColor: "white",
          padding: "40px"
        }}
      >
        <h2 style={{ textAlign: "center", color: BRAND_RED, marginBottom: "25px" }}>
          {isLogin ? "LOGIN" : "SIGN UP"}
        </h2>

        <form onSubmit={handleSubmit}>

          {!isLogin && (
            <div className="mb-3">
              <label className="fw-bold small">Username</label>
              <input
                type="text"
                name="username"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                placeholder="Daniel Gallego"
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="fw-bold small">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control rounded-pill bg-light border-0 px-3 py-2"
              placeholder="hello@reallygreatsite.com"
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="fw-bold small">Password</label>
            <input
              type="password"
              name="password"
              className="form-control rounded-pill bg-light border-0 px-3 py-2"
              placeholder="********"
              onChange={handleChange}
              required
            />
          </div>

          {!isLogin && (
            <div className="mb-3">
              <label className="fw-bold small">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                placeholder="********"
                onChange={handleChange}
                required
              />
            </div>
          )}

          {isLogin && (
            <div className="d-flex justify-content-between align-items-center mb-3 small">
              <div>
                <input type="checkbox" /> Remember Me
              </div>
              <span style={{ color: BRAND_RED, cursor: "pointer", fontWeight: 600 }}>
                Forgot?
              </span>
            </div>
          )}

          <button
            type="submit"
            style={{
              width: "100%",
              border: "none",
              backgroundColor: BRAND_RED,
              color: "white",
              padding: "10px",
              borderRadius: "25px",
              fontWeight: "bold"
            }}
          >
            {isLogin ? "Log in" : "Create Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "15px", fontSize: "14px" }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <span
            style={{ color: BRAND_RED, cursor: "pointer", fontWeight: "bold" }}
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Sign up" : "Log in"}
          </span>
        </p>

        {isLogin && (
          <Link
            style={{ textAlign: "center", fontSize: "13px", fontWeight: "bold", color: "#306fd6", cursor: "pointer" }}
            onClick={() => navigate("/bus-register")}
            to={'/bus-register'}
          >
            Register your Bus
          </Link>
        )}
      </div>

    </div>
  </div>
</div>

  );
}