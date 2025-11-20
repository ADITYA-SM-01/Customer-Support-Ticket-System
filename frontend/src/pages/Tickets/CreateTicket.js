import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Send, ArrowLeft, AlertCircle } from 'lucide-react';
import './Tickets.css';

const CreateTicket = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'MEDIUM',
    category: 'General',
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/tickets', data),
    onSuccess: (response) => {
      toast.success('Ticket created successfully!');
      navigate(`/tickets/${response.data.data.ticket._id}`);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create ticket');
    },
  });

  // Redirect agents and admins to tickets list
  useEffect(() => {
    if (user && (user.role === 'agent' || user.role === 'admin')) {
      toast.error('Only customers can create tickets');
      navigate('/tickets');
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  // Don't render the form if user is not a customer
  if (!user || user.role !== 'customer') {
    return (
      <div className="create-ticket-page">
        <div className="card">
          <div className="empty-state">
            <AlertCircle size={48} />
            <h2>Access Denied</h2>
            <p>Only customers can create support tickets.</p>
            <button
              onClick={() => navigate('/tickets')}
              className="btn btn-primary"
            >
              View Tickets
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-ticket-page">
      <div className="page-header">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="btn btn-sm btn-outline"
          >
            <ArrowLeft size={18} />
            Back
          </button>
          <h1>Create New Ticket</h1>
        </div>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="ticket-form">
          <div className="form-group">
            <label htmlFor="subject" className="form-label">
              Subject *
            </label>
            <input
              type="text"
              id="subject"
              name="subject"
              className="form-control"
              value={formData.subject}
              onChange={handleChange}
              required
              maxLength="200"
              placeholder="Brief description of your issue"
            />
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              className="form-control"
              rows="6"
              value={formData.description}
              onChange={handleChange}
              required
              maxLength="2000"
              placeholder="Provide detailed information about your issue"
            ></textarea>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="priority" className="form-label">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                className="form-control"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Category
              </label>
              <select
                id="category"
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="General">General</option>
                <option value="Technical">Technical</option>
                <option value="Billing">Billing</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Bug Report">Bug Report</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                'Creating...'
              ) : (
                <>
                  <Send size={18} />
                  Create Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTicket;
