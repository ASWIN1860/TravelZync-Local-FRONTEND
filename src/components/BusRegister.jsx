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
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    alignItems: "center", // Vertical Center
    justifyContent: "center", // Horizontal Center
    padding: "10px", // മൊബൈലിൽ വശങ്ങളിൽ കുറഞ്ഞ ഗ്യാപ്പ്
    overflowX: "hidden"
  }}
>
  <div style={{ width: "100%", maxWidth: "900px", margin: "auto" }}>
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap", 
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
        background: "white",
      }}
    >
      {/* LEFT RED PANEL */}
      <div
        style={{
          flex: "1 1 320px", // മൊബൈലിൽ 320px കഴിഞ്ഞാൽ താഴേക്ക് വരും
          backgroundColor: BRAND_RED,
          color: "white",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "30px 20px",
          textAlign: "center",
          minHeight: "200px", // മൊബൈലിൽ ഹൈറ്റ് കുറച്ചു
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "0.5rem" }}>
          <FaBusAlt style={{ marginRight: "10px" }} />
          <FaMapMarkerAlt />
        </div>
        <h2 style={{ fontFamily: "cursive", fontWeight: "bold", fontSize: "1.8rem" }}>
          TravelSync
        </h2>
        <p style={{ opacity: 0.8, fontSize: "0.9rem" }}>Partner with us.</p>
      </div>

      {/* RIGHT FORM PANEL */}
      <div 
        style={{ 
          flex: "1 1 380px", 
          padding: "20px 25px", // മൊബൈലിന് അനുയോജ്യമായ പാഡിങ്
          display: "flex",
          flexDirection: "column",
          justifyContent: "center"
        }}
      >
        <h4
          style={{
            color: BRAND_RED,
            fontWeight: "bold",
            marginBottom: "15px",
            textAlign: "center"
          }}
        >
          Register your Bus
        </h4>

        <form onSubmit={handleSubmit}>
          <div className="row g-2"> {/* ഗ്യാപ്പ് കുറച്ചു */}
            <div className="col-12 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Username</label>
              <input
                type="text"
                name="username"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Bus Name</label>
              <input
                type="text"
                name="busName"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Registration Number</label>
              <input
                type="text"
                name="regNumber"
                placeholder="KL-XX-XXXX"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Email</label>
              <input
                type="email"
                name="email"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>

            {/* Password Fields */}
            <div className="col-6 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Password</label>
              <input
                type="password"
                name="password"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-6 mb-2">
              <label className="fw-bold" style={{ fontSize: "12px" }}>Confirm</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control rounded-pill bg-light border-0 px-3 py-2"
                style={{ fontSize: "14px" }}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              marginTop: "15px",
              backgroundColor: BRAND_RED,
              border: "none",
              color: "white",
              padding: "10px",
              borderRadius: "25px",
              fontWeight: "bold",
              fontSize: "15px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
            }}
          >
            Register your Bus
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "12px", fontSize: "13px" }}>
          or{" "}
          <Link
            style={{ color: 'blue', textDecoration: 'none', fontWeight: "bold" }}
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
