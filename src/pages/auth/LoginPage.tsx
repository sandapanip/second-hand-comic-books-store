import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import InputField from "../../components/common/InputField";
import Button from "../../components/common/Button";
import "../../styles/CommonStyles.css";
import "./LoginPage.css"


export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const result = await login(email, password);

      if (result.error) {
        setError("Invalid email or password. Please try again");
        return;
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      console.error("Login Failed", error);
      setError("Something went wrong unable to log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="Login-container">
      <div className="Login-card">
        <h1>Second-hand Comic Store</h1>
        <h3>Login</h3>

        <form onSubmit={handleSubmit}>
          <InputField
            id="email"
            label="Email Address"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="Enter your email"
            required
            autoComplete="username"
          />

          <InputField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
          />

          {error && (
            <p role="alert" className="login-error">
              {error}
            </p>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </Button>
        </form>
      </div>
    </div>
  );
}