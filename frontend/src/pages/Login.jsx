
import React, { useState } from "react";
import "./Login.css";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (onLogin) {
      onLogin(email, password);
    }
  };

  return (
    <div className="login-page">

      {/* LEFT SIDE */}
      <div className="login-left">

        {/* COLLEGE BRAND */}
        <div className="brand">
          <div className="brand-logo">T</div>

          <div className="brand-details">
            <h3>TMHNU Schools</h3>
            <p>Academic Planning</p>
          </div>
        </div>

        <div className="login-image-container">
  <div className="college-logo-box">
    <img
      src="/college-logo.webp"
      alt="Nadar Saraswathi College"
      className="login-side-image"
    />
  </div>
</div>

      </div> {/* LEFT SIDE CLOSED */}

      {/* RIGHT SIDE */}
      <div className="login-right">

        <div className="login-form-container">

          <h1>Sign in</h1>

          <p className="login-subtitle">
            Use the account created for you by management.
          </p>

          <form onSubmit={handleSubmit}>

            {/* EMAIL */}
            <div className="form-group">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="form-group">
              <label htmlFor="password">Password</label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* SIGN IN BUTTON */}
            <button type="submit" className="login-button">
              Sign in
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Login;
