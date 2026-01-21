import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (email: string): string => {
    const name = email.split('@')[0];
    const parts = name.split(/[._-]/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/upload">
          <i className="bi bi-folder2-open me-2"></i>
          Lecture File Manager
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/upload' ? 'active' : ''}`} 
                to="/upload"
              >
                <i className="bi bi-cloud-upload me-1"></i>
                Upload
              </Link>
            </li>
            <li className="nav-item">
              <Link 
                className={`nav-link ${location.pathname === '/results' ? 'active' : ''}`} 
                to="/results"
              >
                <i className="bi bi-grid-3x3-gap me-1"></i>
                Results
              </Link>
            </li>
          </ul>
          
          <div className="d-flex align-items-center">
            <div 
              className="rounded-circle bg-light text-primary d-flex align-items-center justify-content-center me-2 fw-bold"
              style={{ width: '36px', height: '36px', fontSize: '14px' }}
            >
              {user?.email ? getInitials(user.email) : 'U'}
            </div>
            <span className="text-light me-3 d-none d-md-inline">
              {user?.email}
            </span>
            <button 
              className="btn btn-outline-light btn-sm" 
              onClick={handleLogout}
            >
              <i className="bi bi-box-arrow-right me-1"></i>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
