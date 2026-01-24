import { useState } from "react";
import { FaBusAlt, FaMapMarkerAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const BRAND_RED = "#D32F2F";

export default function BusRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    busName: "",
    regNumber: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    // Mock Success
    toast.success("Registration Successful! Please Log in.");
    setTimeout(() => {
      navigate("/");
    }, 2000);
  };

  return (
    <div
      style={{
        backgroundColor: "#f5f5f5",
        minHeight: "100vh", // Mobile-il content cut aavathe scroll kittan minHeight aaki
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "15px",
      }}
    >
      <div style={{ width: "100%", maxWidth: "950px" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "row", // Desktop-il side-by-side
            flexWrap: "wrap", // Screen size kurayumbol thazhe-maale align aakan
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
            background: "white",
          }}
        >
          {/* LEFT RED PANEL - Ippo ellayidathum kaanam */}
          <div
            style={{
              flex: "1 1 350px", // Mobile-il minimum 350px width edukum
              backgroundColor: BRAND_RED,
              color: "white",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "40px",
              textAlign: "center",
              minHeight: "300px", // Mobile-il panel mathiyaya size-il kaanan
            }}
          >
            <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>
              <FaBusAlt style={{ marginRight: "15px" }} />
              <FaMapMarkerAlt />
            </div>
            <h1 style={{ fontFamily: "cursive", fontWeight: "bold" }}>
              TravelSync
            </h1>
            <p style={{ opacity: 0.8 }}>Partner with us.</p>
          </div>

          {/* RIGHT FORM PANEL */}
          <div style={{ flex: "1 1 400px", padding: "30px 35px" }}>
            {/* Mobile Logo separate aayi ippo avashyamilla, Red panel kaanunnundallo */}

            <h3
              style={{
                color: BRAND_RED,
                fontWeight: "bold",
                marginBottom: "10px",
              }}
            >
              Register your Bus
            </h3>

            <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
              <div className="mb-3">
                <label className="fw-bold small">Username</label>
                <input
                  type="text"
                  name="username"
                  className="form-control rounded-pill bg-light border-0 px-3 py-2"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="fw-bold small">Bus Name</label>
                <input
                  type="text"
                  name="busName"
                  className="form-control rounded-pill bg-light border-0 px-3 py-2"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="fw-bold small">Registration Number</label>
                <input
                  type="text"
                  name="regNumber"
                  placeholder="KL-XX-XXXX"
                  className="form-control rounded-pill bg-light border-0 px-3 py-2"
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="fw-bold small">Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control rounded-pill bg-light border-0 px-3 py-2"
                  onChange={handleChange}
                  required
                />
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ flex: "1 1 180px" }}>
                  <label className="fw-bold small">Password</label>
                  <input
                    type="password"
                    name="password"
                    className="form-control rounded-pill bg-light border-0 px-3 py-2"
                    onChange={handleChange}
                    required
                  />
                </div>

                <div style={{ flex: "1 1 180px" }}>
                  <label className="fw-bold small">Confirm Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    className="form-control rounded-pill bg-light border-0 px-3 py-2"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                style={{
                  width: "100%",
                  marginTop: "20px",
                  backgroundColor: BRAND_RED,
                  border: "none",
                  color: "white",
                  padding: "10px",
                  borderRadius: "25px",
                  fontWeight: "bold",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
                }}
              >
                Register your Bus
              </button>
            </form>

            <p
              style={{
                textAlign: "center",
                marginTop: "15px",
                fontSize: "14px",
              }}
            >
              or{" "}
              <Link
                style={{
                  color:'blue',
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
                onClick={() => navigate("/")}
                to={'/login'}
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
