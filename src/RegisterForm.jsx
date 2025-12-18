import React, { useState } from "react";

// 1. Fake async API call (simulates POST /api/register)
function fakeRegisterApi(data) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // pretend this email already exists => show error
      if (data.email === "error@test.com") {
        reject(new Error("This email is already registered"));
      } else {
        resolve({ message: "Registration successful!" });
      }
    }, 1500); // 1.5s delay
  });
}

// 2. Small helpers
function validateEmail(email) {
  const re = /\S+@\S+\.\S+/; // simple email regex
  return re.test(email);
}

function getPasswordStrength(password) {
  if (password.length >= 10) return "strong";
  if (password.length >= 6) return "medium";
  if (password.length > 0) return "weak";
  return "";
}

function RegisterForm() {
  // 3. Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // 4. Error & UI state
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false); // for async submit + disable button
  const [message, setMessage] = useState(null);  // success / error

  const passwordStrength = getPasswordStrength(password);

  // 5. Validation (called on submit)
  function validateFields() {
    const newErrors = {};

    if (!email) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  // 6. Real-time field errors (optional but nice)
  function handleEmailChange(e) {
    const value = e.target.value;
    setEmail(value);

    setErrors(prev => ({
      ...prev,
      email:
        !value
          ? "Email is required"
          : !validateEmail(value)
          ? "Please enter a valid email"
          : undefined
    }));
  }

  function handlePasswordChange(e) {
    const value = e.target.value;
    setPassword(value);

    setErrors(prev => ({
      ...prev,
      password:
        !value
          ? "Password is required"
          : value.length < 6
          ? "Password must be at least 6 characters"
          : undefined,
      // keep confirmPassword error in sync
      confirmPassword:
        confirmPassword && value !== confirmPassword
          ? "Passwords do not match"
          : prev.confirmPassword && confirmPassword
          ? undefined
          : prev.confirmPassword
    }));
  }

  function handleConfirmPasswordChange(e) {
    const value = e.target.value;
    setConfirmPassword(value);

    setErrors(prev => ({
      ...prev,
      confirmPassword:
        !value
          ? "Confirm your password"
          : value !== password
          ? "Passwords do not match"
          : undefined
    }));
  }

  // 7. Handle submit (async + disable button)
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);

    const isValid = validateFields();
    if (!isValid) return;

    setLoading(true);          // disable button
    try {
      const result = await fakeRegisterApi({ email, password });
      setMessage(result.message);
      // reset form after success
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setErrors({});
    } catch (err) {
      setMessage(err.message || "Something went wrong");
    } finally {
      setLoading(false);       // enable button again
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Register</h2>

      <div>
        <label>Email</label>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={handleEmailChange}
        />
        {errors.email && (
          <div className="error-message">{errors.email}</div>
        )}
      </div>

      <div>
        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={handlePasswordChange}
        />
        {passwordStrength && (
          <div className="password-strength">
            Password strength: {passwordStrength}
          </div>
        )}
        {errors.password && (
          <div className="error-message">{errors.password}</div>
        )}
      </div>

      <div>
        <label>Confirm Password</label>
        <input
          type="password"
          placeholder="Re-enter password"
          value={confirmPassword}
          onChange={handleConfirmPasswordChange}
        />
        {errors.confirmPassword && (
          <div className="error-message">{errors.confirmPassword}</div>
        )}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Submitting..." : "Register"}
      </button>

      {message && <div className="form-message">{message}</div>}
    </form>
  );
}

export default RegisterForm;
