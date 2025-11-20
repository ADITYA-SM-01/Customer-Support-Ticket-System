import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Users, UserCheck, UserX, Shield, ShieldOff, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import '../Tickets/Tickets.css';

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [actionType, setActionType] = useState(null); // 'block' or 'unblock'
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await api.get('/users');
      return response.data.data.users;
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ userId, isActive }) => 
      api.put(`/users/${userId}`, { isActive }),
    onSuccess: (response, variables) => {
      const action = variables.isActive ? 'unblocked' : 'blocked';
      toast.success(`User ${action} successfully!`);
      queryClient.invalidateQueries(['users']);
      setShowConfirmModal(false);
      setSelectedUser(null);
      setActionType(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update user status');
      setShowConfirmModal(false);
    },
  });

  const handleBlockClick = (user) => {
    setSelectedUser(user);
    setActionType('block');
    setShowConfirmModal(true);
  };

  const handleUnblockClick = (user) => {
    setSelectedUser(user);
    setActionType('unblock');
    setShowConfirmModal(true);
  };

  const handleConfirmAction = () => {
    if (selectedUser) {
      const isActive = actionType === 'unblock';
      updateUserMutation.mutate({ userId: selectedUser._id, isActive });
    }
  };

  const handleCancelAction = () => {
    setShowConfirmModal(false);
    setSelectedUser(null);
    setActionType(null);
  };

  const canModifyUser = (user) => {
    // Can't modify yourself
    if (currentUser?.id === user._id) return false;
    return true;
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const users = data || [];

  return (
    <div className="user-management-page">
      <div className="page-header">
        <h1>User Management</h1>
        <button onClick={() => refetch()} className="btn btn-outline">
          <RefreshCw size={20} />
          Refresh
        </button>
      </div>

      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#dbeafe' }}>
            <Users size={24} color="#2563eb" />
          </div>
          <div className="stat-content">
            <h3>{users.length}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#d1fae5' }}>
            <UserCheck size={24} color="#10b981" />
          </div>
          <div className="stat-content">
            <h3>{users.filter((u) => u.isActive).length}</h3>
            <p>Active Users</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon" style={{ backgroundColor: '#fee2e2' }}>
            <UserX size={24} color="#ef4444" />
          </div>
          <div className="stat-content">
            <h3>{users.filter((u) => !u.isActive).length}</h3>
            <p>Inactive Users</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="tickets-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id}>
                  <td><strong>{user.name}</strong></td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge badge-${user.role}`}>{user.role}</span>
                  </td>
                  <td>{user.department || '-'}</td>
                  <td>
                    {user.isActive ? (
                      <span className="badge badge-resolved">Active</span>
                    ) : (
                      <span className="badge badge-closed">Blocked</span>
                    )}
                  </td>
                  <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td>
                    {canModifyUser(user) && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {user.isActive ? (
                          <button
                            onClick={() => handleBlockClick(user)}
                            className="btn btn-sm btn-danger"
                            title="Block user"
                          >
                            <ShieldOff size={16} />
                            Block
                          </button>
                        ) : (
                          <button
                            onClick={() => handleUnblockClick(user)}
                            className="btn btn-sm btn-success"
                            title="Unblock user"
                          >
                            <Shield size={16} />
                            Unblock
                          </button>
                        )}
                      </div>
                    )}
                    {!canModifyUser(user) && (
                      <span className="text-muted" style={{ fontSize: '0.875rem' }}>You</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && selectedUser && (
        <div className="modal-overlay" onClick={handleCancelAction}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{actionType === 'block' ? 'Block User' : 'Unblock User'}</h3>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <AlertCircle size={48} color={actionType === 'block' ? '#ef4444' : '#10b981'} />
                <div>
                  <p style={{ marginBottom: '0.5rem' }}>
                    Are you sure you want to <strong>{actionType}</strong> this user?
                  </p>
                  <p className="text-muted" style={{ marginBottom: '0.5rem' }}>
                    <strong>{selectedUser.name}</strong> ({selectedUser.email})
                  </p>
                  {actionType === 'block' && (
                    <p className="text-danger" style={{ fontSize: '0.875rem' }}>
                      ⚠️ This user will not be able to login until unblocked.
                    </p>
                  )}
                  {actionType === 'unblock' && (
                    <p className="text-success" style={{ fontSize: '0.875rem' }}>
                      ✓ This user will be able to login again.
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={handleCancelAction} 
                className="btn btn-outline"
                disabled={updateUserMutation.isPending}
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmAction} 
                className={`btn ${actionType === 'block' ? 'btn-danger' : 'btn-success'}`}
                disabled={updateUserMutation.isPending}
              >
                {actionType === 'block' ? <ShieldOff size={18} /> : <Shield size={18} />}
                {updateUserMutation.isPending 
                  ? `${actionType === 'block' ? 'Blocking' : 'Unblocking'}...` 
                  : `Yes, ${actionType === 'block' ? 'Block' : 'Unblock'}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
