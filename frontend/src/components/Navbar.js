import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const initials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('')
    : 'TF';

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="navbar-orb">
          <div className="navbar-orb-inner" />
        </div>
        <div className="navbar-brand">
          <Link to="/dashboard">TaskFlow</Link>
          <span className="navbar-tagline">Tasks • Teams • Flow</span>
        </div>
        {isAdmin && <span className="badge badge-admin">Admin</span>}
      </div>
      <div className="navbar-links">
        <Link
          to="/dashboard"
          className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`}
        >
          Dashboard
        </Link>
        <Link
          to="/tasks"
          className={`navbar-link ${isActive('/tasks') ? 'active' : ''}`}
        >
          Tasks
        </Link>
        {isAdmin && (
          <Link
            to="/admin/users"
            className={`navbar-link ${isActive('/admin/users') ? 'active' : ''}`}
          >
            Users
          </Link>
        )}
        <div className="navbar-user">
          <div className="user-avatar">{initials}</div>
          <span className="user-name">{user?.name}</span>
          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
