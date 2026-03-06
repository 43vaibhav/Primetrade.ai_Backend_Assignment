import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@taskflow.com', password: 'Admin123!' });
    else setForm({ email: 'user@taskflow.com', password: 'User1234!' });
  };

  return (
    <div className="auth-container">
      <div className="auth-grid">
        <div className="auth-hero">
          <div className="auth-pill">
            <span className="auth-orb" />
            Live overview of your tasks
          </div>
          <h1 className="auth-hero-title">Stay in flow with every task.</h1>
          <p className="auth-hero-subtitle">
            TaskFlow gives you a clean, focused space to capture work, track
            progress, and keep your day under control.
          </p>
          <div className="auth-hero-badges">
            <span className="auth-hero-badge">Role-based access</span>
            <span className="auth-hero-badge">Real-time task status</span>
            <span className="auth-hero-badge">Admin analytics</span>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to your TaskFlow workspace</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="demo-buttons">
            <p style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>
              Quick demo accounts
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('user')}>
                👤 Demo User
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => fillDemo('admin')}>
                🛡️ Demo Admin
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                placeholder="Your password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="auth-footer">
            Don&apos;t have an account? <Link to="/register">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
