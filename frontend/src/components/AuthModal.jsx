import React, { useState } from 'react';
import { validatePassword } from '../utils/commerce';

export default function AuthModal({
  isOpen,
  users,
  onClose,
  onLoginSuccess,
  onRegisterUser,
  onResetPassword,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Email and password are required.');
      return;
    }

    const found = users.find(
      (u) => u.email.toLowerCase() === trimmedEmail && u.password === password
    );
    if (!found) {
      setError('Invalid email or password.');
      return;
    }
    if (found.status === 'Blocked') {
      setError('Your account has been blocked by an administrator.');
      return;
    }

    setError('');
    onLoginSuccess(found);
    onClose();
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail || !password || !confirmPassword) {
      setError('All registration fields are required.');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === trimmedEmail)) {
      setError('An account with this email already exists.');
      return;
    }

    const createdUser = onRegisterUser({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
    setError('');
    onLoginSuccess(createdUser);
    onClose();
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError('Please enter your email and a new password.');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    const updated = onResetPassword(trimmedEmail, password);
    if (!updated) {
      setError('No account found with that email address.');
      return;
    }

    setError('');
    setSuccess('Password updated! You can now sign in with your new password.');
    setPassword('');
  };

  return (
    <div className="overlay" data-testid="login-overlay">
      <div className="modal" data-testid="login-modal">
        <div className="modal-header">
          <h2>
            {mode === 'login'
              ? 'Sign In'
              : mode === 'register'
                ? 'Create Account'
                : 'Reset Password'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            data-testid="close-login-btn"
            aria-label="Close authentication modal"
          >
            ✕
          </button>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
            data-testid="auth-tab-login"
          >
            Sign In
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
            data-testid="auth-tab-register"
          >
            Register
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'forgot' ? 'active' : ''}`}
            onClick={() => switchMode('forgot')}
            data-testid="auth-tab-forgot"
          >
            Forgot Password
          </button>
        </div>

        {mode === 'login' && (
          <>
            <div className="demo-hint" data-testid="login-demo-hint">
              <div>
                Customer: <code>user@shopsmart.com</code> / <code>Password@123</code>
              </div>
              <div>
                Admin: <code>admin@shopsmart.com</code> / <code>Admin@123</code>
              </div>
            </div>

            <form onSubmit={handleLogin} className="form-stack">
              <label>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@shopsmart.com"
                  data-testid="login-email"
                />
              </label>

              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  data-testid="login-password"
                />
              </label>

              {error && (
                <p className="error-text" data-testid="login-error">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-full"
                data-testid="login-submit-btn"
              >
                Sign In
              </button>
            </form>
          </>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="form-stack">
            <label>
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Sharma"
                data-testid="register-name"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priya@example.com"
                data-testid="register-email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                data-testid="register-password"
              />
            </label>

            <label>
              Confirm Password
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                data-testid="register-confirm-password"
              />
            </label>

            {error && (
              <p className="error-text" data-testid="register-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              data-testid="register-submit-btn"
            >
              Create Account
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="form-stack">
            <label>
              Registered Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@shopsmart.com"
                data-testid="forgot-email"
              />
            </label>

            <label>
              New Password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 chars, upper, lower, number, symbol"
                data-testid="forgot-new-password"
              />
            </label>

            {error && (
              <p className="error-text" data-testid="forgot-error">
                {error}
              </p>
            )}
            {success && (
              <p className="success-text" data-testid="forgot-success">
                {success}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              data-testid="forgot-submit-btn"
            >
              Reset Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
