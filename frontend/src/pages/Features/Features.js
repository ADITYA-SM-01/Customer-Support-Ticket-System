import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Ticket, Users, Lock, Bell, FileText, TrendingUp, Mail, Calendar, Filter, MessageSquare } from 'lucide-react';
import './Features.css';

const Features = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Ticket size={32} />,
      title: 'Ticket Management',
      description: 'Create, assign, update, and track tickets with ease. Support for priorities, statuses, and categories.',
      highlights: ['Custom priorities', 'Status tracking', 'Easy assignment']
    },
    {
      icon: <Users size={32} />,
      title: 'Role-Based Access',
      description: 'Three distinct roles (Customer, Agent, Admin) with specific permissions and capabilities.',
      highlights: ['Customer portal', 'Agent dashboard', 'Admin controls']
    },
    {
      icon: <Filter size={32} />,
      title: 'Domain Filtering',
      description: 'Automatic domain-based ticket filtering ensures agents only see tickets from their organization.',
      highlights: ['Auto-detection', 'Multi-tenancy', 'Data isolation']
    },
    {
      icon: <Bell size={32} />,
      title: 'Real-Time Notifications',
      description: 'Get instant updates on ticket status changes, new assignments, and customer responses.',
      highlights: ['Instant alerts', 'Email notifications', 'In-app updates']
    },
    {
      icon: <MessageSquare size={32} />,
      title: 'Comments & Collaboration',
      description: 'Add comments, collaborate with team members, and maintain communication history.',
      highlights: ['Thread discussions', 'Team collaboration', 'Activity logs']
    },
    {
      icon: <TrendingUp size={32} />,
      title: 'Analytics Dashboard',
      description: 'Comprehensive analytics showing ticket statistics, trends, and team performance metrics.',
      highlights: ['Visual reports', 'Performance metrics', 'Trend analysis']
    },
    {
      icon: <Lock size={32} />,
      title: 'Security & Privacy',
      description: 'JWT authentication, encrypted passwords, and role-based authorization protect your data.',
      highlights: ['JWT tokens', 'Bcrypt encryption', 'Secure API']
    },
    {
      icon: <FileText size={32} />,
      title: 'Detailed Reporting',
      description: 'Generate reports on ticket volumes, resolution times, and agent productivity.',
      highlights: ['Custom reports', 'Export data', 'Time tracking']
    },
    {
      icon: <Mail size={32} />,
      title: 'Email Integration',
      description: 'Automatic email notifications for ticket updates and customer communication.',
      highlights: ['Auto emails', 'Custom templates', 'SMTP support']
    },
    {
      icon: <Calendar size={32} />,
      title: 'SLA Management',
      description: 'Set and track service level agreements with automatic escalation and reminders.',
      highlights: ['SLA tracking', 'Auto-escalation', 'Due dates']
    }
  ];

  return (
    <div className="features-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="features-hero">
        <h1 className="features-title">Powerful Features</h1>
        <p className="features-subtitle">
          Everything you need to deliver exceptional customer support
        </p>
      </div>

      <div className="features-content">
        <div className="features-list">
          {features.map((feature, index) => (
            <div key={index} className="feature-item">
              <div className="feature-header">
                <div className="feature-icon-wrapper">{feature.icon}</div>
                <div>
                  <h3>{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </div>
              </div>
              <div className="feature-highlights">
                {feature.highlights.map((highlight, idx) => (
                  <span key={idx} className="highlight-badge">{highlight}</span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="features-cta">
          <h2>Ready to Experience These Features?</h2>
          <p>Start your free trial today and see how CSTS can transform your support operations.</p>
          <div className="cta-buttons">
            <button onClick={() => navigate('/register')} className="btn btn-primary">
              Get Started Free
            </button>
            <button onClick={() => navigate('/pricing')} className="btn btn-outline">
              View Pricing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Features;
