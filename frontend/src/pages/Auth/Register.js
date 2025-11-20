import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, ArrowLeft, Eye, EyeOff, Mail, Lock, User, Phone, Briefcase, CheckCircle2, Users, BarChart } from 'lucide-react';
import './Auth.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

  const { register } = useAuth();
  const navigate = useNavigate();

  const validatePasswordStrength = (password) => {
    const strength = {
      hasMinLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecialChar: /[@$!%*?&]/.test(password),
    };
    setPasswordStrength(strength);
    return Object.values(strength).every(Boolean);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    if (name === 'password') {
      validatePasswordStrength(value);
    }
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    // Validate password strength
    if (!validatePasswordStrength(formData.password)) {
      setError('Password does not meet the requirements');
      setLoading(false);
      return;
    }

    const { confirmPassword, ...registerData } = formData;
    const result = await register(registerData);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }

    setLoading(false);
  };

  const benefits = [
    { icon: <CheckCircle2 size={20} />, text: 'Free forever for basic features' },
    { icon: <Users size={20} />, text: 'Collaborate with your team' },
    { icon: <BarChart size={20} />, text: 'Advanced analytics dashboard' }
  ];

  return (
    <div className="auth-container">
      <motion.button 
        onClick={() => navigate('/')} 
        className="back-button-floating"
        type="button"
        whileHover={{ scale: 1.05, x: -5 }}
        whileTap={{ scale: 0.95 }}
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <ArrowLeft size={20} />
        Back to Home
      </motion.button>

      <div className="auth-split-layout">
        {/* Left Side - Branding */}
        <motion.div 
          className="auth-branding-side"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="branding-content">
            <motion.div 
              className="brand-logo-large"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <motion.div 
                className="logo-icon"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <img src="/assets/logo.png" alt="CSTS Logo" className="auth-logo-image" />
              </motion.div>
              <span>CSTS</span>
            </motion.div>
            <motion.h1 
              className="brand-tagline"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Join Thousands of Teams
            </motion.h1>
            <motion.p 
              className="brand-description"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Start managing your customer support tickets efficiently. Create your account 
              in seconds and experience the power of organized support operations.
            </motion.p>
            
            <motion.div 
              className="features-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {benefits.map((benefit, index) => (
                <motion.div 
                  key={index} 
                  className="feature-item-auth"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ x: 10, scale: 1.05 }}
                >
                  <div className="feature-icon-auth">{benefit.icon}</div>
                  <span>{benefit.text}</span>
                </motion.div>
              ))}
            </motion.div>

            <div className="auth-illustration">
              <motion.div 
                className="stats-card"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <motion.div 
                  className="stat-item"
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <div className="stat-number">10K+</div>
                  <div className="stat-label">Tickets Resolved</div>
                </motion.div>
                <motion.div 
                  className="stat-item"
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <div className="stat-number">98%</div>
                  <div className="stat-label">Satisfaction Rate</div>
                </motion.div>
                <motion.div 
                  className="stat-item"
                  whileHover={{ scale: 1.1, y: -5 }}
                >
                  <div className="stat-number">&lt;2min</div>
                  <div className="stat-label">Avg Response</div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Right Side - Register Form */}
        <motion.div 
          className="auth-form-side"
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className="auth-card">
            <div className="auth-header">
              <h2>Create Account</h2>
              <p>Sign up to get started with CSTS</p>
            </div>

            {error && (
              <div className="alert alert-danger">
                <strong>Error:</strong> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Full Name
                </label>
                <div className="input-with-icon">
                  <User size={20} className="input-icon" />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="form-control with-icon"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address
                </label>
                <div className="input-with-icon">
                  <Mail size={20} className="input-icon" />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="form-control with-icon"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number <span className="optional-text">(Optional)</span>
                </label>
                <div className="input-with-icon">
                  <Phone size={20} className="input-icon" />
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    className="form-control with-icon"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row-two">
                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Password
                  </label>
                  <div className="input-with-icon">
                    <Lock size={20} className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      className="form-control with-icon"
                      placeholder="Min. 8 characters"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength="8"
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="password-requirements" style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                      <div style={{ color: passwordStrength.hasMinLength ? '#10b981' : '#6b7280' }}>
                        {passwordStrength.hasMinLength ? '✓' : '○'} At least 8 characters
                      </div>
                      <div style={{ color: passwordStrength.hasUpperCase ? '#10b981' : '#6b7280' }}>
                        {passwordStrength.hasUpperCase ? '✓' : '○'} One uppercase letter
                      </div>
                      <div style={{ color: passwordStrength.hasLowerCase ? '#10b981' : '#6b7280' }}>
                        {passwordStrength.hasLowerCase ? '✓' : '○'} One lowercase letter
                      </div>
                      <div style={{ color: passwordStrength.hasNumber ? '#10b981' : '#6b7280' }}>
                        {passwordStrength.hasNumber ? '✓' : '○'} One number
                      </div>
                      <div style={{ color: passwordStrength.hasSpecialChar ? '#10b981' : '#6b7280' }}>
                        {passwordStrength.hasSpecialChar ? '✓' : '○'} One special character (@$!%*?&)
                      </div>
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm Password
                  </label>
                  <div className="input-with-icon">
                    <Lock size={20} className="input-icon" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      className="form-control with-icon"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="role" className="form-label">
                  Account Type
                </label>
                <div className="input-with-icon">
                  <Briefcase size={20} className="input-icon" />
                  <select
                    id="role"
                    name="role"
                    className="form-control with-icon"
                    value={formData.role}
                    onChange={handleChange}
                  >
                    <option value="customer">Customer</option>
                    <option value="agent">Agent</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <motion.button
                type="submit"
                className="btn btn-primary btn-lg w-full auth-submit-btn"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {loading ? (
                  <>
                    <span className="spinner-small"></span>
                    Creating account...
                  </>
                ) : (
                  <>
                    <UserPlus size={20} />
                    Create Account
                  </>
                )}
              </motion.button>
            </form>

            <div className="auth-footer">
              <p>
                Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
