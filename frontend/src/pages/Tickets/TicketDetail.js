import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import {
  ArrowLeft,
  User,
  MessageSquare,
  Send,
  RefreshCw,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import './Tickets.css';

const TicketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState('');
  const [newStatus, setNewStatus] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['ticket', id],
    queryFn: async () => {
      const response = await api.get(`/tickets/${id}`);
      return response.data.data.ticket;
    },
  });

  const addCommentMutation = useMutation({
    mutationFn: (commentData) =>
      api.post(`/tickets/${id}/comments`, commentData),
    onSuccess: () => {
      toast.success('Comment added successfully');
      setComment('');
      queryClient.invalidateQueries(['ticket', id]);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status) => api.put(`/tickets/${id}/status`, { status }),
    onSuccess: () => {
      toast.success('Status updated successfully');
      queryClient.invalidateQueries(['ticket', id]);
    },
  });

  const handleAddComment = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      addCommentMutation.mutate({ comment });
    }
  };

  const handleStatusChange = () => {
    if (newStatus) {
      updateStatusMutation.mutate(newStatus);
      setNewStatus('');
    }
  };

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const ticket = data;
  const canUpdateStatus = user?.role === 'agent' || user?.role === 'admin';

  return (
    <div className="ticket-detail-page">
      <div className="page-header">
        <button onClick={() => navigate(-1)} className="btn btn-sm btn-outline">
          <ArrowLeft size={18} />
          Back
        </button>
        <button onClick={() => refetch()} className="btn btn-sm btn-outline">
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      <div className="ticket-detail-container">
        <div className="ticket-main">
          <div className="card ticket-header">
            <h1>{ticket.subject}</h1>
            <div className="ticket-meta">
              <span className={`badge badge-${ticket.status.toLowerCase().replace('_', '-')}`}>
                {ticket.status}
              </span>
              <span className={`badge badge-${ticket.priority.toLowerCase()}`}>
                {ticket.priority}
              </span>
              <span className="badge">{ticket.category}</span>
            </div>
            <p className="ticket-description">{ticket.description}</p>
          </div>

          <div className="card comments-section">
            <h2>
              <MessageSquare size={20} />
              Comments ({ticket.comments?.length || 0})
            </h2>

            <div className="comments-list">
              {ticket.comments && ticket.comments.length > 0 ? (
                ticket.comments.map((c, index) => (
                  <div key={index} className="comment-item">
                    <div className="comment-header">
                      <div className="comment-author">
                        <User size={16} />
                        <strong>{c.authorName}</strong>
                        <span className={`badge badge-${c.authorRole}`}>
                          {c.authorRole}
                        </span>
                      </div>
                      <span className="comment-time text-muted">
                        {formatDistanceToNow(new Date(c.timestamp), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="comment-text">{c.text}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted">No comments yet</p>
              )}
            </div>

            <form onSubmit={handleAddComment} className="add-comment-form">
              <textarea
                className="form-control"
                rows="3"
                placeholder="Add a comment..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
              ></textarea>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={addCommentMutation.isPending}
              >
                <Send size={18} />
                Add Comment
              </button>
            </form>
          </div>
        </div>

        <div className="ticket-sidebar">
          <div className="card">
            <h3>Ticket Information</h3>
            <div className="info-list">
              <div className="info-item">
                <label>Ticket ID</label>
                <span>{ticket._id}</span>
              </div>
              <div className="info-item">
                <label>Customer</label>
                <span>{ticket.customerName}</span>
              </div>
              <div className="info-item">
                <label>Email</label>
                <span>{ticket.customerEmail}</span>
              </div>
              <div className="info-item">
                <label>Created</label>
                <span>
                  {formatDistanceToNow(new Date(ticket.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <div className="info-item">
                <label>Last Updated</label>
                <span>
                  {formatDistanceToNow(new Date(ticket.updatedAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              {ticket.assignedToName && (
                <div className="info-item">
                  <label>Assigned To</label>
                  <span>{ticket.assignedToName}</span>
                </div>
              )}
            </div>
          </div>

          {canUpdateStatus && (
            <div className="card">
              <h3>Update Status</h3>
              <div className="form-group">
                <select
                  className="form-control"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                >
                  <option value="">Select new status...</option>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <button
                onClick={handleStatusChange}
                className="btn btn-primary w-full"
                disabled={!newStatus || updateStatusMutation.isPending}
              >
                Update Status
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
