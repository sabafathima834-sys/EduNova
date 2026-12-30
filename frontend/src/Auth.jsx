import React, { useState } from "react";
import axios from "axios";

const AUTH_API = `${import.meta.env.VITE_API_URL}/api/auth`;

function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    setError("");
    setSuccess("");
  }

  function switchPage() {
    setIsLogin(!isLogin);
    setError("");
    setSuccess("");

    setForm({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    });
  }

  // Frontend validation
  function validateForm() {
    const namePattern = /^[A-Za-z ]{3,50}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.email.trim()) {
      return "Email is required";
    }

    if (!emailPattern.test(form.email.trim())) {
      return "Enter a valid email address";
    }

    if (!form.password) {
      return "Password is required";
    }

    if (form.password.length > 72) {
      return "Password cannot exceed 72 characters";
    }

    if (!isLogin) {
      if (!form.name.trim()) {
        return "Name is required";
      }

      if (!namePattern.test(form.name.trim())) {
        return "Name must contain 3-50 letters and spaces only";
      }

      if (form.password.length < 8) {
        return "Password must contain at least 8 characters";
      }

      if (!/[A-Z]/.test(form.password)) {
        return "Password must contain an uppercase letter";
      }

      if (!/[a-z]/.test(form.password)) {
        return "Password must contain a lowercase letter";
      }

      if (!/[0-9]/.test(form.password)) {
        return "Password must contain a number";
      }

      if (!/[^A-Za-z0-9]/.test(form.password)) {
        return "Password must contain a special character";
      }

      if (!form.confirmPassword) {
        return "Please confirm your password";
      }

      if (form.password !== form.confirmPassword) {
        return "Passwords do not match";
      }
    }

    return "";
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        const response = await axios.post(AUTH_API + "/login", {
          email: form.email.trim(),
          password: form.password,
        });

        onLogin(response.data);
      } else {
        const response = await axios.post(AUTH_API + "/signup", {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          confirmPassword: form.confirmPassword,
        });

        setSuccess(response.data.message);

        setIsLogin(true);

        setForm({
          name: "",
          email: form.email.trim(),
          password: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to connect to server. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      {/* LEFT DESIGN SECTION */}

      <div className="auth-left">
        <div className="auth-brand">
          <div className="brand-icon">E</div>
          <h2>EduNova</h2>
        </div>

        <div className="auth-illustration">
          <div className="illustration-circle">
            <span>🎓</span>
          </div>

          <h1>
            Manage Students.
            <br />
            Inspire Futures.
          </h1>

          <p>
            A smarter way to manage student information, academic records and
            student activities.
          </p>

          <div className="auth-features">
            <span>✓ Easy student management</span>
            <span>✓ Secure authentication</span>
            <span>✓ Smart dashboard</span>
          </div>
        </div>

        <p className="auth-copyright">© 2026 EduNova. All rights reserved.</p>
      </div>

      {/* RIGHT LOGIN / SIGNUP SECTION */}

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-mobile-brand">
            <div className="brand-icon">E</div>
            <h2>EduNova</h2>
          </div>

          <div className="auth-heading">
            <span className="welcome-label">
              {isLogin ? "WELCOME BACK" : "GET STARTED"}
            </span>

            <h1>{isLogin ? "Sign In" : "Create Account"}</h1>

            <p>
              {isLogin
                ? "Enter your details to access your dashboard."
                : "Create your account to start using EduNova."}
            </p>
          </div>

          {error && (
            <div className="auth-error">
              <span>⚠</span> {error}
            </div>
          )}

          {success && (
            <div className="auth-success">
              <span>✓</span> {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {!isLogin && (
              <div className="auth-field">
                <label>Full Name</label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                  minLength="3"
                  maxLength="50"
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="auth-field">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="example@gmail.com"
                value={form.email}
                onChange={handleChange}
                maxLength="100"
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  maxLength="72"
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {!isLogin && (
              <>
                <div className="password-hint">
                  Password must have 8+ characters, uppercase, lowercase, number
                  and special character.
                </div>

                <div className="auth-field">
                  <label>Confirm Password</label>

                  <div className="password-wrapper">
                    <input
                      type={showConfirm ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      maxLength="72"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowConfirm(!showConfirm)}
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              </>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading
                ? "Please wait..."
                : isLogin
                  ? "Sign In →"
                  : "Create Account →"}
            </button>
          </form>

          <div className="auth-switch">
            {isLogin ? "Don't have an account?" : "Already have an account?"}

            <button type="button" onClick={switchPage}>
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Auth;
