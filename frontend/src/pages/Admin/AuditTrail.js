import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import {
  Activity,
  Filter,
  FileText,
  User,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  Edit,
  Trash2,
  UserPlus,
  LogIn,
  LogOut,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'react-toastify';
import '../Tickets/Tickets.css';

const AuditTrail = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    action: '',
    userId: '',
    entityType: '',
    startDate: '',
    endDate: '',
    limit: 50,
  });
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' for newest first, 'asc' for oldest first

  // Redirect non-admins
  useEffect(() => {
    if (user && user.role !== 'admin') {
      toast.error('Access denied. Admin privileges required.');
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['auditLogs', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.action) params.append('action', filters.action);
      if (filters.userId) params.append('userId', filters.userId);
      if (filters.entityType) params.append('entityType', filters.entityType);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      params.append('limit', filters.limit);

      console.log('🔍 Fetching audit logs with params:', params.toString());
      const response = await api.get(`/audit?${params.toString()}`);
      console.log('📊 Audit logs response:', response.data);
      return response.data.data;
    },
    enabled: !!user && user.role === 'admin',
  });

  const { data: stats, refetch: refetchStats } = useQuery({
    queryKey: ['auditStats'],
    queryFn: async () => {
      const response = await api.get('/audit/stats');
      return response.data.data;
    },
    enabled: !!user && user.role === 'admin',
    retry: false,
  });

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      action: '',
      userId: '',
      entityType: '',
      startDate: '',
      endDate: '',
      limit: 50,
    });
    setSortOrder('desc');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const dateStr = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const timeStr = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return { date: dateStr, time: timeStr };
  };

  const sortedLogs = (logs) => {
    if (!logs) return [];
    return [...logs].sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
  };

  const getActionIcon = (action) => {
    const iconMap = {
      TICKET_CREATED: <FileText size={16} />,
      TICKET_UPDATED: <Edit size={16} />,
      TICKET_DELETED: <Trash2 size={16} />,
      STATUS_CHANGED: <RefreshCw size={16} />,
      TICKET_ASSIGNED: <User size={16} />,
      COMMENT_ADDED: <Activity size={16} />,
      USER_CREATED: <UserPlus size={16} />,
      USER_UPDATED: <Edit size={16} />,
      USER_DELETED: <Trash2 size={16} />,
      USER_BLOCKED: <AlertCircle size={16} />,
      USER_UNBLOCKED: <CheckCircle size={16} />,
      LOGIN_SUCCESS: <LogIn size={16} />,
      LOGIN_FAILED: <AlertCircle size={16} />,
      LOGOUT: <LogOut size={16} />,
    };
    return iconMap[action] || <Activity size={16} />;
  };

  const getActionColor = (action) => {
    if (action.includes('CREATED') || action.includes('SUCCESS')) return 'success';
    if (action.includes('DELETED') || action.includes('FAILED')) return 'danger';
    if (action.includes('UPDATED') || action.includes('CHANGED')) return 'warning';
    if (action.includes('ASSIGNED')) return 'info';
    return 'default';
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="tickets-page">
        <div className="card">
          <div className="empty-state">
            <AlertCircle size={48} />
            <h2>Access Denied</h2>
            <p>Only administrators can view the audit trail.</p>
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  const logs = data?.auditLogs || [];
  const displayLogs = sortedLogs(logs);
  console.log('📋 Audit logs to display:', displayLogs.length);

  return (
    <div className="tickets-page">
      <div className="page-header">
        <div>
          <h1>
            <Activity size={28} style={{ marginRight: '0.5rem' }} />
            Audit Trail
          </h1>
          <p className="text-muted">Complete history of all system activities</p>
        </div>
        <button onClick={() => {
          refetch();
          if (user?.role === 'admin') {
            refetchStats();
          }
        }} className="btn btn-outline">
          <RefreshCw size={20} />
          Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
          <div className="stat-card stat-card-primary">
            <div className="stat-icon">
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.totalActions || 0}</h3>
              <p>Total Actions</p>
            </div>
          </div>
          <div className="stat-card stat-card-info">
            <div className="stat-icon">
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.actionBreakdown?.find(a => a._id === 'TICKET_CREATED')?.count || 0}</h3>
              <p>Tickets Created</p>
            </div>
          </div>
          <div className="stat-card stat-card-warning">
            <div className="stat-icon">
              <Edit size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.actionBreakdown?.find(a => a._id === 'TICKET_UPDATED')?.count || 0}</h3>
              <p>Tickets Updated</p>
            </div>
          </div>
          <div className="stat-card stat-card-success">
            <div className="stat-icon">
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>{stats.actionBreakdown?.find(a => a._id === 'STATUS_CHANGED')?.count || 0}</h3>
              <p>Status Changes</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section card">
        <div className="filters-header">
          <Filter size={20} />
          <h3>Filters</h3>
          <button onClick={clearFilters} className="btn btn-sm btn-outline" style={{ marginLeft: 'auto' }}>
            Clear Filters
          </button>
        </div>
        <div className="filters-grid">
          <div className="form-group">
            <label className="form-label">Action Type</label>
            <select
              className="form-control"
              value={filters.action}
              onChange={(e) => handleFilterChange('action', e.target.value)}
            >
              <option value="">All Actions</option>
              <option value="TICKET_CREATED">Ticket Created</option>
              <option value="TICKET_UPDATED">Ticket Updated</option>
              <option value="TICKET_DELETED">Ticket Deleted</option>
              <option value="STATUS_CHANGED">Status Changed</option>
              <option value="TICKET_ASSIGNED">Ticket Assigned</option>
              <option value="COMMENT_ADDED">Comment Added</option>
              <option value="USER_CREATED">User Created</option>
              <option value="USER_UPDATED">User Updated</option>
              <option value="USER_DELETED">User Deleted</option>
              <option value="USER_BLOCKED">User Blocked</option>
              <option value="USER_UNBLOCKED">User Unblocked</option>
              <option value="LOGIN_SUCCESS">Login Success</option>
              <option value="LOGIN_FAILED">Login Failed</option>
              <option value="LOGOUT">Logout</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Entity Type</label>
            <select
              className="form-control"
              value={filters.entityType}
              onChange={(e) => handleFilterChange('entityType', e.target.value)}
            >
              <option value="">All Types</option>
              <option value="Ticket">Ticket</option>
              <option value="User">User</option>
              <option value="Auth">Authentication</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              className="form-control"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Results Limit</label>
            <select
              className="form-control"
              value={filters.limit}
              onChange={(e) => handleFilterChange('limit', e.target.value)}
            >
              <option value="25">1-25 records</option>
              <option value="50">26-50 records</option>
              <option value="100">51-100 records</option>
              <option value="200">101-200 records</option>
            </select>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="tickets-list-container card">
        <div className="tickets-count" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p>Showing {displayLogs.length} audit log(s)</p>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <label style={{ fontWeight: '500', marginBottom: 0 }}>Sort by Date:</label>
            <select
              className="form-control"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              style={{ width: 'auto', padding: '0.375rem 0.75rem' }}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        {displayLogs.length > 0 ? (
          <div className="audit-logs-list">
            {displayLogs.map((log) => {
              const { date, time } = formatTimestamp(log.createdAt);
              return (
              <div key={log._id} className="audit-log-item card" style={{ marginBottom: '1rem', padding: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                  <div className={`audit-icon badge-${getActionColor(log.action)}`}>
                    {getActionIcon(log.action)}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <div>
                          <span className={`badge badge-${getActionColor(log.action)}`} style={{ marginRight: '0.5rem' }}>
                            {log.action}
                          </span>
                          <span className="badge badge-info">{log.entityType}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                          <Calendar size={14} />
                          <span className="text-muted">{date}</span>
                          <Clock size={14} style={{ marginLeft: '0.25rem' }} />
                          <span className="text-muted">{time}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ marginBottom: '0.5rem' }}>
                      <strong>User:</strong> {log.performedBy?.name || 'System'} ({log.performedBy?.email || 'system@csts.com'})
                    </div>

                    {log.entityId && (
                      <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Entity ID:</strong> <code>{log.entityId}</code>
                      </div>
                    )}

                    {log.description && (
                      <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Description:</strong> {log.description}
                      </div>
                    )}

                    {log.changes && (Object.keys(log.changes).length > 0) && (
                      <details style={{ marginTop: '0.5rem' }}>
                        <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#2563eb' }}>
                          View Changes
                        </summary>
                        <div style={{ marginTop: '0.5rem', padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: '0.375rem', fontSize: '0.875rem' }}>
                          {log.changes.before && (
                            <div style={{ marginBottom: '0.5rem' }}>
                              <strong style={{ color: '#dc2626' }}>Before:</strong>
                              <pre style={{ margin: '0.25rem 0 0 0', padding: '0.5rem', backgroundColor: '#fff', borderRadius: '0.25rem', overflow: 'auto' }}>
                                {JSON.stringify(log.changes.before, null, 2)}
                              </pre>
                            </div>
                          )}
                          {log.changes.after && (
                            <div>
                              <strong style={{ color: '#16a34a' }}>After:</strong>
                              <pre style={{ margin: '0.25rem 0 0 0', padding: '0.5rem', backgroundColor: '#fff', borderRadius: '0.25rem', overflow: 'auto' }}>
                                {JSON.stringify(log.changes.after, null, 2)}
                              </pre>
                            </div>
                          )}
                        </div>
                      </details>
                    )}

                    {log.metadata && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                        <strong>IP:</strong> {log.metadata.ipAddress || 'N/A'} | 
                        <strong> Browser:</strong> {log.metadata.userAgent?.substring(0, 50) || 'N/A'}...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </div>
        ) : (
          <div className="empty-state">
            <Activity size={48} />
            <p>No audit logs found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditTrail;
