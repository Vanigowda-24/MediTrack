import { useState } from "react";

function Login({ onLogin, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [page, setPage] = useState("login");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/auth`;

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Login successful!");
        localStorage.setItem("token", data.token);
        onLogin(data.user);
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Please check that the backend is running.");
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        setPage("reset");
      } else {
        alert(data.message || "Unable to send OTP");
      }
    } catch (error) {
      console.error("Forgot password error:", error);
      alert("Unable to connect to server.");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Password changed successfully! Please login.");
        setPassword("");
        setOtp("");
        setNewPassword("");
        setPage("login");
      } else {
        alert(data.message || "Password reset failed");
      }
    } catch (error) {
      console.error("Reset password error:", error);
      alert("Unable to connect to server.");
    }
  };

  const styles = {
    page: {
      minHeight: "100vh",
      width: "100%",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "30px 16px",
      background: "linear-gradient(135deg, #DCEEFF, #B8D9F2, #EFF7FF)",
      fontFamily: "'Segoe UI', Arial, sans-serif",
    },

    card: {
      width: "min(100%, 440px)",
      padding: "40px 32px",
      borderRadius: "24px",
      background: "#FFFFFF",
      border: "2px solid #CD8C48",
      boxShadow: "0 15px 40px rgba(36,68,95,0.15)",
      textAlign: "center",
    },

    input: {
      width: "100%",
      boxSizing: "border-box",
      display: "block",
      padding: "15px",
      margin: "10px 0 22px",
      border: "1px solid #CD8C48",
      borderRadius: "12px",
      background: "#F8FBFF",
      color: "#24445F",
      fontSize: "15px",
      outline: "none",
    },

    loginButton: {
      width: "100%",
      padding: "15px",
      border: "none",
      borderRadius: "12px",
      background: "linear-gradient(120deg, #CD8C48, #E8BD87)",
      color: "#FFFFFF",
      fontSize: "16px",
      fontWeight: 800,
      marginTop: "12px",
      cursor: "pointer",
    },

    registerButton: {
      width: "100%",
      padding: "14px",
      border: "2px solid #CD8C48",
      borderRadius: "12px",
      background: "#DCEEFF",
      color: "#24445F",
      fontSize: "15px",
      fontWeight: 800,
      marginTop: "14px",
      cursor: "pointer",
    },
  };

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <img
          src="/meditrack-logo.png"
          alt="MediTrack Logo"
          style={{
            width: "100px",
            height: "90px",
            objectFit: "contain",
            margin: "0 auto 12px",
          }}
        />

        <h1
          style={{
            margin: "10px 0",
            color: "#24445F",
            fontSize: "38px",
            fontWeight: 900,
          }}
        >
          Medi<span style={{ color: "#CD8C48" }}>Track</span>
        </h1>

        <p style={{ color: "#9A622D", fontWeight: 700 }}>
          Track · Remind · Stay Healthy
        </p>

        <p style={{ color: "#52738D", marginBottom: "28px" }}>
          Your smart medicine companion
        </p>

        {page === "login" && (
          <form onSubmit={handleLogin} style={{ textAlign: "left" }}>
            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />

            <label>Password</label>

            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ ...styles.input, paddingRight: "55px" }}
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "20px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: "19px",
                }}
                aria-label="Show or hide password"
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>

            <p style={{ textAlign: "right", marginTop: "-12px" }}>
              <span
                onClick={() => setPage("forgot")}
                style={{
                  color: "#9A622D",
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: "14px",
                }}
              >
                Forgot Password?
              </span>
            </p>

            <button type="submit" style={styles.loginButton}>
              Login
            </button>

            <button
              type="button"
              onClick={onRegister}
              style={styles.registerButton}
            >
              Create New Account
            </button>
          </form>
        )}

        {page === "forgot" && (
          <form onSubmit={handleForgotPassword} style={{ textAlign: "left" }}>
            <h2 style={{ color: "#24445F", textAlign: "center" }}>
              Forgot Password?
            </h2>

            <p style={{ color: "#52738D", textAlign: "center" }}>
              Enter your registered email to receive an OTP.
            </p>

            <label>Email</label>

            <input
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={styles.input}
            />

            <button type="submit" style={styles.loginButton}>
              Send OTP
            </button>

            <button
              type="button"
              onClick={() => setPage("login")}
              style={styles.registerButton}
            >
              Back to Login
            </button>
          </form>
        )}

        {page === "reset" && (
          <form onSubmit={handleResetPassword} style={{ textAlign: "left" }}>
            <h2 style={{ color: "#24445F", textAlign: "center" }}>
              Reset Password
            </h2>

            <p style={{ color: "#52738D", textAlign: "center" }}>
              Enter the OTP sent to your email.
            </p>

            <label>OTP</label>

            <input
              type="text"
              inputMode="numeric"
              maxLength="6"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
              style={styles.input}
            />

            <label>New Password</label>

            <div style={{ position: "relative" }}>
              <input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength="8"
                required
                style={{ ...styles.input, paddingRight: "55px" }}
              />

              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "20px",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  fontSize: "19px",
                }}
              >
                {showNewPassword ? "🙈" : "👁️"}
              </button>
            </div>

            <button type="submit" style={styles.loginButton}>
              Reset Password
            </button>

            <button
              type="button"
              onClick={() => setPage("login")}
              style={styles.registerButton}
            >
              Back to Login
            </button>
          </form>
        )}

        <p
          style={{
            marginTop: "25px",
            color: "#9A622D",
            fontSize: "12px",
          }}
        >
          Stay Healthy, Stay Happy ♥
        </p>
      </section>
    </main>
  );
}

export default Login;