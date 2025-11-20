import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import {
  Ticket,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  const { data: tickets, isLoading: ticketsLoading, refetch: refetchTickets } = useQuery({
    queryKey: ['tickets', user?.id], // Add user ID to query key
    queryFn: async () => {
      const response = await api.get('/tickets');
      console.log('📊 Dashboard Tickets Response:', response.data);
      return response.data.data.tickets;
    },
    enabled: !!user, // Only fetch when user is available
  });

  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['ticket-stats', user?.id], // Add user ID to query key
    queryFn: async () => {
      const response = await api.get('/tickets/stats/overview');
      console.log('📊 Dashboard Stats Response:', response.data);
      return response.data.data;
    },
    enabled: (user?.role === 'agent' || user?.role === 'admin') && !!user,
    retry: false,
  });

  if (ticketsLoading || statsLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const openTickets = tickets?.filter((t) => t.status === 'OPEN').length || 0;
  const inProgressTickets =
    tickets?.filter((t) => t.status === 'IN_PROGRESS').length || 0;
  const resolvedTickets =
    tickets?.filter((t) => t.status === 'RESOLVED').length || 0;
  const totalTickets = tickets?.length || 0;

  const statCards = [
    {
      title: 'Total Tickets',
      value: totalTickets,
      icon: <Ticket size={24} />,
      color: 'primary',
      link: '/tickets',
    },
    {
      title: 'Open Tickets',
      value: openTickets,
      icon: <Clock size={24} />,
      color: 'warning',
      link: '/tickets?status=OPEN',
    },
    {
      title: 'In Progress',
      value: inProgressTickets,
      icon: <TrendingUp size={24} />,
      color: 'info',
      link: '/tickets?status=IN_PROGRESS',
    },
    {
      title: 'Resolved',
      value: resolvedTickets,
      icon: <CheckCircle size={24} />,
      color: 'success',
      link: '/tickets?status=RESOLVED',
    },
  ];

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name}!</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => {
              refetchTickets();
              if (user?.role === 'agent' || user?.role === 'admin') {
                refetchStats();
              }
            }} 
            className="btn btn-outline"
          >
            <RefreshCw size={20} />
            Refresh
          </button>
          {user?.role === 'customer' && (
            <Link to="/tickets/new" className="btn btn-primary">
              <Plus size={20} />
              Create New Ticket
            </Link>
          )}
        </div>
      </div>

      <div className="stats-grid">
        {statCards.map((stat) => (
          <Link to={stat.link} key={stat.title} className="stat-card-link">
            <div className={`stat-card stat-card-${stat.color}`}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-content">
                <h3>{stat.value}</h3>
                <p>{stat.title}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {user?.role !== 'customer' && stats && (
        <div className="dashboard-stats">
          <div className="card">
            <h2>Status Breakdown</h2>
            <div className="status-list">
              {stats.statusBreakdown?.map((item) => (
                <div key={item._id || 'unknown'} className="status-item">
                  <span className={`badge badge-${item._id ? item._id.toLowerCase() : 'unknown'}`}>
                    {item._id || 'Unknown'}
                  </span>
                  <span className="status-count">{item.count} tickets</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2>Priority Breakdown</h2>
            <div className="priority-list">
              {stats.priorityBreakdown?.map((item) => (
                <div key={item._id || 'unknown'} className="priority-item">
                  <span className={`badge badge-${item._id ? item._id.toLowerCase() : 'unknown'}`}>
                    {item._id || 'Unknown'}
                  </span>
                  <span className="priority-count">{item.count} tickets</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="recent-tickets">
        <div className="card">
          <div className="card-header">
            <h2>Recent Tickets</h2>
            <Link to="/tickets" className="btn btn-sm btn-outline">
              View All
            </Link>
          </div>
          <div className="ticket-list">
            {tickets && tickets.length > 0 ? (
              tickets.slice(0, 5).map((ticket) => (
                <Link
                  to={`/tickets/${ticket._id}`}
                  key={ticket._id}
                  className="ticket-item"
                >
                  <div className="ticket-info">
                    <h4>{ticket.subject}</h4>
                    <p className="text-muted">
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="ticket-badges">
                    <span className={`badge badge-${ticket.status.toLowerCase().replace('_', '-')}`}>
                      {ticket.status}
                    </span>
                    <span className={`badge badge-${ticket.priority.toLowerCase()}`}>
                      {ticket.priority}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="empty-state">
                <XCircle size={48} />
                <p>No tickets found</p>
                {user?.role === 'customer' && (
                  <Link to="/tickets/new" className="btn btn-primary btn-sm">
                    Create Your First Ticket
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
