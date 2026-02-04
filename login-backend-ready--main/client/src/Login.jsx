import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Signup.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .post("http://localhost:3001/login", { email, password })
      .then((result) => {
        console.log(result);

        // ✅ DO NOT CHANGE EXISTING SUCCESS CHECK
        if (result.data === "Success" || result.data?.status === "Success") {
          
          // 🔴 THIS IS THE FIX (VERY IMPORTANT)
          localStorage.setItem("user", email);

          navigate("/home");
        } else {
          alert("Unsuccessful login: user not found or wrong credentials");
        }
      })
      .catch((err) => console.log(err));
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center bg-secondary vh-100"
      style={{
        backgroundImage: "url('/backpancha.webp')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        className="login-block p-3 rounded-4 w-25"
        style={{
          backdropFilter: "blur(5px)",
          WebkitBackdropFilter: "blur(10px)",
          borderRadius: "30px",
        }}
      >
        <h2 className="fw-bold text-center mb-4">Login</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="login-label">Email</label>
            <input
              type="email"
              placeholder="Enter Email"
              className="form-control input-bold"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="login-label">Password</label>
            <input
              type="password"
              placeholder="Enter Password"
              className="form-control input-bold"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-success w-100">
            Login
          </button>
        </form>

        <p className="mt-3 text-center">
          <span style={{ color: "#0d6efd" }}>Create a new account</span>{" "}
          <Link to="/register" className="Signup-link">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;

