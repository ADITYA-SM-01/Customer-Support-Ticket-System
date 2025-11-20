import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Plus, Filter, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import './Tickets.css';

const TicketList = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const status = searchParams.get('status') || '';
  const priority = searchParams.get('priority') || '';
  const queryClient = useQueryClient();
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, ticketId: null, ticketSubject: '' });

  // Debug logging
  console.log('👤 Current User:', user);
  console.log('🔑 Token from localStorage:', localStorage.getItem('token')?.substring(0, 50) + '...');
  console.log('📧 User Email:', user?.email);
  console.log('🏢 User Domain:', user?.domain);
  console.log('👔 User Role:', user?.role);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tickets', status, priority, user?.id], // Add user ID to query key
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      if (priority) params.append('priority', priority);
      
      const response = await api.get(`/tickets?${params.toString()}`);
      console.log('🎫 Tickets API Response:', response.data);
      console.log('📊 Tickets received:', response.data?.data?.tickets?.length);
      console.log('🔍 Ticket domains:', response.data?.data?.tickets?.map(t => ({
        subject: t.subject,
        customerEmail: t.customerEmail,
        customerDomain: t.customerDomain
      })));
      return response.data;
    },
    enabled: !!user, // Only fetch when user is available
  });

  // Delete ticket mutation
  const deleteTicketMutation = useMutation({
    mutationFn: async (ticketId) => {
      await api.delete(`/tickets/${ticketId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      queryClient.invalidateQueries(['ticket-stats']);
      toast.success('Ticket deleted successfully');
      setDeleteModal({ isOpen: false, ticketId: null, ticketSubject: '' });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete ticket');
      setDeleteModal({ isOpen: false, ticketId: null, ticketSubject: '' });
    },
  });

  const handleDeleteClick = (ticketId, ticketSubject) => {
    setDeleteModal({ isOpen: true, ticketId, ticketSubject });
  };

  const handleConfirmDelete = () => {
    if (deleteModal.ticketId) {
      deleteTicketMutation.mutate(deleteModal.ticketId);
    }
  };

  const handleCancelDelete = () => {
    setDeleteModal({ isOpen: false, ticketId: null, ticketSubject: '' });
  };

  const handleFilterChange = (key, value) => {
    if (value) {
      searchParams.set(key, value);
    } else {
      searchParams.delete(key);
    }
    setSearchParams(searchParams);
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const tickets = data?.data?.tickets || [];

  return (
    <div className="tickets-page">
      <div className="page-header">
        <h1>All Tickets</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => refetch()} className="btn btn-outline">
            <RefreshCw size={20} />
            Refresh
          </button>
          {user?.role === 'customer' && (
            <Link to="/tickets/new" className="btn btn-primary">
              <Plus size={20} />
              Create Ticket
            </Link>
          )}
        </div>
      </div>

      <div className="filters-section card">
        <div className="filters-header">
          <Filter size={20} />
          <h3>Filters</h3>
        </div>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Status</label>
            <select
              className="form-control"
              value={status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              className="form-control"
              value={priority}
              onChange={(e) => handleFilterChange('priority', e.target.value)}
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>
        </div>
      </div>

      <div className="tickets-list-container card">
        <div className="tickets-count">
          <p>Showing {tickets.length} ticket(s)</p>
        </div>

        {tickets.length > 0 ? (
          <div className="tickets-table">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Customer</th>
                  <th>Domain</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Category</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>
                      <div className="ticket-subject">
                        <strong>{ticket.subject}</strong>
                        <span className="text-muted">
                          {ticket.description.substring(0, 60)}...
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.875rem' }}>
                        {ticket.customerEmail}
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-info">
                        {ticket.customerDomain || 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${ticket.status.toLowerCase().replace('_', '-')}`}>
                        {ticket.status}
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-${ticket.priority.toLowerCase()}`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td>{ticket.category}</td>
                    <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Link
                          to={`/tickets/${ticket._id}`}
                          className="btn btn-sm btn-outline"
                        >
                          View
                        </Link>
                        {user?.role === 'admin' && (
                          <button
                            onClick={() => handleDeleteClick(ticket._id, ticket.subject)}
                            className="btn btn-sm btn-danger"
                            disabled={deleteTicketMutation.isPending}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <p>No tickets found</p>
            {user?.role === 'customer' && (
              <Link to="/tickets/new" className="btn btn-primary btn-sm">
                Create Your First Ticket
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Confirm Delete</h2>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this ticket?</p>
              <div className="ticket-info">
                <strong>Subject:</strong> {deleteModal.ticketSubject}
              </div>
              <p className="warning-text">⚠️ This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button
                onClick={handleCancelDelete}
                className="btn btn-outline"
                disabled={deleteTicketMutation.isPending}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="btn btn-danger"
                disabled={deleteTicketMutation.isPending}
              >
                {deleteTicketMutation.isPending ? 'Deleting...' : 'Delete Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketList;
