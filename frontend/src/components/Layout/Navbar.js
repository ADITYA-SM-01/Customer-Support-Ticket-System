import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, X } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogoutClick = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate('/'); // Redirect to landing page
  };

  const handleCancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  return (
    <>
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/dashboard" className="navbar-brand">
            <motion.img 
              src="/assets/logo.png" 
              alt="CSTS Logo" 
              className="navbar-logo"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            />
            <h2>CUSTOMER SUPPORT TICKET SYSTEM</h2>
          </Link>

          <div className="navbar-menu">
            <motion.div 
              className="navbar-user"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <User size={20} />
              <span>{user?.name}</span>
              <span className="badge badge-role">{user?.role}</span>
            </motion.div>
            <motion.button 
              onClick={handleLogoutClick} 
              className="btn btn-sm btn-outline"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <LogOut size={18} />
              Logout
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <motion.div 
          className="modal-overlay" 
          onClick={handleCancelLogout}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div 
            className="modal-content logout-modal" 
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.8, y: -50 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <div className="modal-header">
              <h3>Confirm Logout</h3>
              <motion.button 
                className="modal-close" 
                onClick={handleCancelLogout}
                aria-label="Close"
                whileHover={{ rotate: 90 }}
                transition={{ duration: 0.2 }}
              >
                <X size={20} />
              </motion.button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to logout?</p>
              <p className="text-muted">You will need to login again to access your account.</p>
            </div>
            <div className="modal-footer">
              <motion.button 
                onClick={handleCancelLogout} 
                className="btn btn-outline"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Cancel
              </motion.button>
              <motion.button 
                onClick={handleConfirmLogout} 
                className="btn btn-danger"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <LogOut size={18} />
                Yes, Logout
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
};

export default Navbar;
