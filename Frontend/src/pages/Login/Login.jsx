import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFeedback } from "../../components/Feedback";
import { api } from "../../api/client";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { toast } = useFeedback();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await api("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("isLoggedIn", "true");
        
        navigate(data.user.landingPage || "/dashboard");
      } else {
        toast.error(data.error || "Invalid username/email or password");
      }
    } catch (error) {
      console.error("Login connection error:", error);
      toast.error("Could not connect to the backend server.");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <img
            src="/transportx-logo.png"
            alt="TransportX Logo"
          />
        </div>

        <p className="login-subtitle">
          Login to your account
        </p>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email or Username</label>
            <input
              type="text"
              placeholder="Enter email or username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;