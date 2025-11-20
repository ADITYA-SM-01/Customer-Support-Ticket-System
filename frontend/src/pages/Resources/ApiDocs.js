import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Code, Book, Terminal } from 'lucide-react';
import './ApiDocs.css';

const ApiDocs = () => {
  const navigate = useNavigate();

  return (
    <div className="api-docs-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="api-docs-hero">
        <h1 className="api-docs-title">API Documentation</h1>
        <p className="api-docs-subtitle">
          Complete REST API reference for CSTS
        </p>
      </div>

      <div className="api-docs-content">
        <div className="api-intro">
          <h2>Getting Started</h2>
          <p>
            The CSTS API is organized around REST principles. Our API has predictable resource-oriented URLs, 
            accepts JSON-encoded request bodies, returns JSON-encoded responses, and uses standard HTTP response codes, 
            authentication, and verbs.
          </p>
          
          <div className="api-info-box">
            <div className="info-item">
              <Terminal size={24} />
              <div>
                <h4>Base URL</h4>
                <code>https://api.csts.com/v1</code>
              </div>
            </div>
            <div className="info-item">
              <Code size={24} />
              <div>
                <h4>Content Type</h4>
                <code>application/json</code>
              </div>
            </div>
            <div className="info-item">
              <Book size={24} />
              <div>
                <h4>Authentication</h4>
                <code>Bearer Token (JWT)</code>
              </div>
            </div>
          </div>
        </div>

        <div className="api-section">
          <h2>Authentication</h2>
          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method post">POST</span>
              <code>/auth/register</code>
            </div>
            <p>Register a new user account</p>
            <div className="code-block">
              <pre>{`{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "customer",
  "department": "Support"
}`}</pre>
            </div>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method post">POST</span>
              <code>/auth/login</code>
            </div>
            <p>Login and receive authentication token</p>
            <div className="code-block">
              <pre>{`{
  "email": "john@example.com",
  "password": "securePassword123"
}`}</pre>
            </div>
          </div>
        </div>

        <div className="api-section">
          <h2>Tickets</h2>
          
          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method get">GET</span>
              <code>/tickets</code>
            </div>
            <p>Get all tickets (filtered by domain for agents)</p>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method post">POST</span>
              <code>/tickets</code>
            </div>
            <p>Create a new ticket</p>
            <div className="code-block">
              <pre>{`{
  "title": "Login Issue",
  "description": "Cannot login to account",
  "priority": "high",
  "category": "Technical"
}`}</pre>
            </div>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method get">GET</span>
              <code>/tickets/:id</code>
            </div>
            <p>Get ticket details by ID</p>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method put">PUT</span>
              <code>/tickets/:id</code>
            </div>
            <p>Update ticket (status, priority, assignment)</p>
            <div className="code-block">
              <pre>{`{
  "status": "in-progress",
  "assignedTo": "agent_id"
}`}</pre>
            </div>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method delete">DELETE</span>
              <code>/tickets/:id</code>
            </div>
            <p>Delete a ticket (Admin only)</p>
          </div>
        </div>

        <div className="api-section">
          <h2>Users</h2>
          
          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method get">GET</span>
              <code>/users</code>
            </div>
            <p>Get all users (Admin only)</p>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method get">GET</span>
              <code>/users/:id</code>
            </div>
            <p>Get user by ID</p>
          </div>

          <div className="endpoint-card">
            <div className="endpoint-header">
              <span className="http-method put">PUT</span>
              <code>/users/:id</code>
            </div>
            <p>Update user details</p>
          </div>
        </div>

        <div className="api-cta">
          <h2>Need More Details?</h2>
          <p>Check out our comprehensive documentation for complete API reference and examples.</p>
          <button onClick={() => navigate('/documentation')} className="btn btn-primary">
            View Full Documentation
          </button>
        </div>
      </div>
    </div>
  );
};

export default ApiDocs;
