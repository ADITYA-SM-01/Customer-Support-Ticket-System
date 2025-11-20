import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { User, Mail, Phone, Key, Shield, Trash2, Calendar, Clock, AlertTriangle } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showFinalConfirm, setShowFinalConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false,
  });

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

  const updateProfileMutation = useMutation({
    mutationFn: (data) => api.put('/auth/profile', data),
    onSuccess: (response) => {
      toast.success('Profile updated successfully');
      updateUser(response.data.data.user);
      setIsEditing(false);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data) => api.put('/auth/change-password', data),
    onSuccess: () => {
      toast.success('Password changed successfully');
      setShowPasswordForm(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    },
  });

  const deleteAccountMutation = useMutation({
    mutationFn: (password) => api.delete('/auth/account', { data: { password } }),
    onSuccess: () => {
      toast.success('Account deleted successfully');
      logout();
      navigate('/');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete account');
    },
  });

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(profileData);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (!validatePasswordStrength(passwordData.newPassword)) {
      toast.error('Password does not meet the requirements');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  const handleDeleteAccount = (e) => {
    e.preventDefault();
    if (!deletePassword) {
      toast.error('Please enter your password to confirm');
      return;
    }
    // Trigger the final confirmation modal
    setShowDeleteConfirm(false);
    setShowFinalConfirm(true);
  };

  const confirmFinalDelete = () => {
    deleteAccountMutation.mutate(deletePassword);
    setShowFinalConfirm(false);
  };

  const cancelFinalDelete = () => {
    setShowFinalConfirm(false);
    setShowDeleteConfirm(true);
  };

  return (
    <div className="profile-page">
      <h1>Profile Settings</h1>

      <div className="profile-container">
        <div className="card profile-info">
          <div className="profile-header">
            <div className="profile-avatar">
              <User size={48} />
            </div>
            <div>
              <h2>{user?.name}</h2>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
            </div>
          </div>

          <div className="profile-details">
            <div className="detail-item">
              <Mail size={18} />
              <div>
                <label>Email</label>
                <span>{user?.email}</span>
              </div>
            </div>
            <div className="detail-item">
              <Phone size={18} />
              <div>
                <label>Phone</label>
                <span>{user?.phone || 'Not provided'}</span>
              </div>
            </div>
            {user?.department && (
              <div className="detail-item">
                <User size={18} />
                <div>
                  <label>Department</label>
                  <span>{user.department}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header-flex">
            <h3>Edit Profile</h3>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-sm btn-primary"
              >
                Edit
              </button>
            )}
          </div>

          {isEditing ? (
            <form onSubmit={handleProfileSubmit} className="profile-form">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileData.name}
                  onChange={(e) =>
                    setProfileData({ ...profileData, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="form-control"
                  value={profileData.phone}
                  onChange={(e) =>
                    setProfileData({ ...profileData, phone: e.target.value })
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-control"
                  value={profileData.department}
                  onChange={(e) =>
                    setProfileData({
                      ...profileData,
                      department: e.target.value,
                    })
                  }
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={updateProfileMutation.isPending}
                >
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-muted">
              Click edit to update your profile information
            </p>
          )}
        </div>

        <div className="card">
          <div className="card-header-flex">
            <h3>
              <Key size={20} />
              Change Password
            </h3>
            {!showPasswordForm && (
              <button
                onClick={() => setShowPasswordForm(true)}
                className="btn btn-sm btn-outline"
              >
                Change Password
              </button>
            )}
          </div>

          {showPasswordForm ? (
            <form onSubmit={handlePasswordSubmit} className="profile-form">
              <div className="form-group">
                <label className="form-label">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      currentPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.newPassword}
                  onChange={(e) => {
                    setPasswordData({
                      ...passwordData,
                      newPassword: e.target.value,
                    });
                    validatePasswordStrength(e.target.value);
                  }}
                  required
                  minLength="8"
                />
                {passwordData.newPassword && (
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
                <label className="form-label">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      confirmPassword: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={() => setShowPasswordForm(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={changePasswordMutation.isPending}
                >
                  {changePasswordMutation.isPending
                    ? 'Changing...'
                    : 'Change Password'}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-muted">
              For security, we recommend changing your password regularly
            </p>
          )}
        </div>

        {/* Account Information */}
        <div className="card">
          <h3>
            <Shield size={20} />
            Account Information
          </h3>
          <div className="account-info-grid">
            <div className="info-item">
              <div className="info-icon">
                <Calendar size={18} />
              </div>
              <div>
                <label>Member Since</label>
                <span>{new Date(user?.createdAt || Date.now()).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">
                <Clock size={18} />
              </div>
              <div>
                <label>Last Login</label>
                <span>{user?.lastLogin 
                  ? new Date(user.lastLogin).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'short', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  : 'N/A'}</span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">
                <Shield size={18} />
              </div>
              <div>
                <label>Account Status</label>
                <span className={`status-badge ${user?.isActive ? 'active' : 'inactive'}`}>
                  {user?.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
            <div className="info-item">
              <div className="info-icon">
                <User size={18} />
              </div>
              <div>
                <label>Account Type</label>
                <span className={`badge badge-${user?.role}`}>
                  {user?.role?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="card danger-zone">
          <h3>
            <AlertTriangle size={20} />
            Danger Zone
          </h3>
          <div className="danger-content">
            <div className="danger-info">
              <h4>Delete Account</h4>
              <p>
                Once you delete your account, there is no going back. This will permanently 
                delete your account and all associated data including tickets, comments, and profile information.
              </p>
            </div>
            <button
              onClick={() => setShowDeleteConfirm(!showDeleteConfirm)}
              className="btn btn-danger"
            >
              <Trash2 size={18} />
              Delete Account
            </button>
          </div>

          {showDeleteConfirm && (
            <div className="delete-confirm-form">
              <div className="alert alert-danger">
                <AlertTriangle size={20} />
                <div>
                  <strong>Warning!</strong> This action cannot be undone. Please enter your password to confirm.
                </div>
              </div>
              <form onSubmit={handleDeleteAccount}>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Enter your password to confirm"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeletePassword('');
                    }}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger"
                    disabled={deleteAccountMutation.isPending}
                  >
                    {deleteAccountMutation.isPending ? 'Deleting...' : 'Yes, Delete My Account'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Final Confirmation Modal */}
      {showFinalConfirm && (
        <div className="modal-overlay" onClick={cancelFinalDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <AlertTriangle size={48} color="#dc2626" />
              <h2>Are you absolutely sure?</h2>
            </div>
            <div className="modal-body">
              <p>
                This action <strong>cannot be undone</strong>. This will permanently delete your account and remove all associated data including:
              </p>
              <ul>
                <li>All your tickets (created by you)</li>
                <li>All your comments on tickets</li>
                <li>Your profile information</li>
                <li>Your account access</li>
                <li>All historical activity data</li>
              </ul>
              <p className="modal-warning">
                ⚠️ This is your last chance to cancel. Once deleted, this cannot be recovered.
              </p>
            </div>
            <div className="modal-actions">
              <button
                onClick={cancelFinalDelete}
                className="btn btn-outline"
                type="button"
              >
                Cancel, Keep My Account
              </button>
              <button
                onClick={confirmFinalDelete}
                className="btn btn-danger"
                type="button"
                disabled={deleteAccountMutation.isPending}
              >
                {deleteAccountMutation.isPending ? 'Deleting...' : 'Yes, Delete Forever'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
