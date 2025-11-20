import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Book, Code, FileText, Server, Shield, Zap } from 'lucide-react';
import './Documentation.css';

const Documentation = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('getting-started');

  const sections = [
    { id: 'getting-started', icon: <Zap size={20} />, title: 'Getting Started' },
    { id: 'authentication', icon: <Shield size={20} />, title: 'Authentication' },
    { id: 'api-reference', icon: <Code size={20} />, title: 'API Reference' },
    { id: 'user-guide', icon: <Book size={20} />, title: 'User Guide' },
    { id: 'deployment', icon: <Server size={20} />, title: 'Deployment' },
    { id: 'troubleshooting', icon: <FileText size={20} />, title: 'Troubleshooting' }
  ];

  const content = {
    'getting-started': {
      title: 'Getting Started',
      items: [
        {
          subtitle: 'Installation',
          text: 'Clone the repository and install dependencies:',
          code: `git clone https://github.com/yourusername/csts.git
cd csts
npm install`
        },
        {
          subtitle: 'Environment Setup',
          text: 'Create a .env file in the backend directory:',
          code: `MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000`
        },
        {
          subtitle: 'Running the Application',
          text: 'Start both backend and frontend:',
          code: `# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start`
        }
      ]
    },
    'authentication': {
      title: 'Authentication',
      items: [
        {
          subtitle: 'User Registration',
          text: 'Register a new user with email, password, name, and role:',
          code: `POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "customer",
  "department": "Support"
}`
        },
        {
          subtitle: 'User Login',
          text: 'Login with email and password to receive JWT token:',
          code: `POST /api/auth/login
{
  "email": "john@example.com",
  "password": "securePassword123"
}

Response:
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer",
    "domain": "example.com"
  }
}`
        },
        {
          subtitle: 'Using JWT Tokens',
          text: 'Include the token in Authorization header for protected routes:',
          code: `Authorization: Bearer your_jwt_token_here`
        }
      ]
    },
    'api-reference': {
      title: 'API Reference',
      items: [
        {
          subtitle: 'Tickets Endpoints',
          text: 'Available ticket management endpoints:',
          code: `GET    /api/tickets          - Get all tickets
POST   /api/tickets          - Create new ticket
GET    /api/tickets/:id      - Get ticket by ID
PUT    /api/tickets/:id      - Update ticket
DELETE /api/tickets/:id      - Delete ticket
POST   /api/tickets/:id/comments - Add comment`
        },
        {
          subtitle: 'Users Endpoints',
          text: 'User management endpoints (Admin only):',
          code: `GET    /api/users            - Get all users
GET    /api/users/:id        - Get user by ID
PUT    /api/users/:id        - Update user
DELETE /api/users/:id        - Delete user`
        },
        {
          subtitle: 'Statistics',
          text: 'Get ticket statistics and analytics:',
          code: `GET    /api/tickets/stats    - Get ticket statistics
Response: {
  "total": 150,
  "open": 45,
  "inProgress": 30,
  "resolved": 60,
  "closed": 15
}`
        }
      ]
    },
    'user-guide': {
      title: 'User Guide',
      items: [
        {
          subtitle: 'For Customers',
          text: 'Customers can create and track their support tickets:',
          code: `1. Register/Login to your account
2. Navigate to "Create Ticket"
3. Fill in ticket details (title, description, priority)
4. Submit and track your ticket status
5. Add comments for additional information`
        },
        {
          subtitle: 'For Agents',
          text: 'Agents can manage tickets from their domain:',
          code: `1. Login with your agent account
2. View tickets filtered by your domain
3. Update ticket status (Open → In Progress → Resolved)
4. Add internal comments and notes
5. View analytics and statistics`
        },
        {
          subtitle: 'For Admins',
          text: 'Admins have full system access:',
          code: `1. Manage all users (create, update, delete)
2. View all tickets across domains
3. Assign tickets to agents
4. Access comprehensive analytics
5. Configure system settings`
        }
      ]
    },
    'deployment': {
      title: 'Deployment',
      items: [
        {
          subtitle: 'Docker Deployment',
          text: 'Deploy using Docker Compose:',
          code: `docker-compose up -d

# Services:
- Backend: http://localhost:5000
- Frontend: http://localhost:3000
- MongoDB: mongodb://localhost:27017`
        },
        {
          subtitle: 'Kubernetes Deployment',
          text: 'Deploy to Kubernetes cluster:',
          code: `kubectl apply -f kubernetes/deployment.yaml

# Check deployment status
kubectl get pods
kubectl get services`
        },
        {
          subtitle: 'Production Checklist',
          text: 'Before deploying to production:',
          code: `✓ Set strong JWT_SECRET
✓ Use production MongoDB instance
✓ Enable HTTPS/SSL
✓ Configure CORS properly
✓ Set up monitoring and logging
✓ Configure backup strategy`
        }
      ]
    },
    'troubleshooting': {
      title: 'Troubleshooting',
      items: [
        {
          subtitle: 'Common Issues',
          text: 'Connection Issues:',
          code: `Problem: Cannot connect to MongoDB
Solution: Check MONGODB_URI in .env file
        Ensure MongoDB is running
        Verify network connectivity

Problem: JWT token invalid
Solution: Check JWT_SECRET matches
        Token might be expired
        Re-login to get new token`
        },
        {
          subtitle: 'Domain Filtering Not Working',
          text: 'If agents see tickets from other domains:',
          code: `1. Check user.domain field is populated
2. Verify email domain extraction
3. Clear browser cache and re-login
4. Check backend console logs for filtering`
        },
        {
          subtitle: 'Performance Issues',
          text: 'If the application is slow:',
          code: `1. Check MongoDB indexes
2. Enable query caching
3. Optimize API calls
4. Use pagination for large datasets
5. Monitor server resources`
        }
      ]
    }
  };

  return (
    <div className="documentation-page">
      <button onClick={() => navigate('/')} className="back-btn">
        <ArrowLeft size={20} />
        Back to Home
      </button>

      <div className="documentation-hero">
        <h1 className="documentation-title">Documentation</h1>
        <p className="documentation-subtitle">
          Complete guide to using and deploying CSTS
        </p>
      </div>

      <div className="documentation-content">
        <div className="documentation-sidebar">
          {sections.map((section) => (
            <button
              key={section.id}
              className={`sidebar-item ${activeSection === section.id ? 'active' : ''}`}
              onClick={() => setActiveSection(section.id)}
            >
              {section.icon}
              <span>{section.title}</span>
            </button>
          ))}
        </div>

        <div className="documentation-main">
          <h2 className="section-title">{content[activeSection].title}</h2>
          {content[activeSection].items.map((item, index) => (
            <div key={index} className="doc-item">
              <h3>{item.subtitle}</h3>
              <p>{item.text}</p>
              <pre className="code-block">
                <code>{item.code}</code>
              </pre>
            </div>
          ))}
        </div>
      </div>

      <div className="documentation-footer">
        <h3>Need More Help?</h3>
        <p>Can't find what you're looking for? Contact our support team.</p>
        <button onClick={() => navigate('/contact')} className="btn btn-primary">
          Contact Support
        </button>
      </div>
    </div>
  );
};

export default Documentation;
