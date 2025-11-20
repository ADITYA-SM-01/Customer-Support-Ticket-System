APPENDIX I – SOURCE CODE

Customer Support Ticket System (CSTS)

This appendix contains essential source code snippets demonstrating core functionality of the system.

_________________________________________________________________________________

1. PROJECT STRUCTURE

Backend Structure:
• server.js - Express server setup
• routes/ - API endpoint definitions
• controllers/ - Business logic
• models/ - Database schemas (User, Ticket, AuditLog)
• middleware/ - Auth, validation, error handling
• __tests__/ - Jest test suites

Frontend Structure:
• src/App.js - Main React component
• src/index.js - React entry point
• src/context/AuthContext.js - Authentication state
• src/pages/ - Route components
• src/components/ - Reusable UI components
• src/utils/api.js - Axios API client
• public/ - Static assets

_________________________________________________________________________________

2. BACKEND CODE

2. BACKEND CODE

2.1 Server Setup (server.js)

```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected'));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/tickets', require('./routes/ticketRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server on port ${PORT}`));
```

2.2 User Model (models/User.js)

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
```

2.3 Ticket Model (models/Ticket.js)

```javascript
const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'], default: 'OPEN' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'], default: 'MEDIUM' },
  category: { type: String, enum: ['Technical', 'Billing', 'General', 'Complaint'] },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: String,
    createdAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
```

2.4 Authentication Middleware (middleware/auth.js)

```javascript
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ status: 'error', message: 'Not authorized' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ status: 'error', message: 'User not found' });
    }
    next();
  } catch (error) {
    res.status(401).json({ status: 'error', message: 'Token failed' });
  }
};

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ status: 'error', message: 'Access denied' });
    }
    next();
  };
};
```

2.5 Authentication Controller (controllers/authController.js)

```javascript
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User exists' });

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user._id);

    res.status(201).json({
      status: 'success',
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } }
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);
    res.status(200).json({
      status: 'success',
      data: { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } }
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
```

2.6 Ticket Controller (controllers/ticketController.js)

```javascript
const Ticket = require('../models/Ticket');

exports.createTicket = async (req, res) => {
  try {
    const { subject, description, priority, category } = req.body;
    const ticket = await Ticket.create({
      subject, description, priority, category,
      customer: req.user._id,
      customerName: req.user.name,
      customerEmail: req.user.email
    });
    res.status(201).json({ status: 'success', data: { ticket } });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

exports.getAllTickets = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') query.customer = req.user._id;
    
    const tickets = await Ticket.find(query)
      .populate('customer', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-createdAt');
    
    res.status(200).json({ status: 'success', results: tickets.length, data: { tickets } });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findByIdAndDelete(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.status(200).json({ status: 'success', message: 'Ticket deleted' });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
```

2.7 User Controller - Cascade Delete (controllers/userController.js)

```javascript
const User = require('../models/User');
const Ticket = require('../models/Ticket');

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Cascade delete all user's tickets
    await Ticket.deleteMany({ customer: user._id });
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({ status: 'success', message: 'User and tickets deleted' });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
```

_________________________________________________________________________________

3. FRONTEND CODE

3.1 React Entry Point (src/index.js)

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </BrowserRouter>
);
```

3.2 App Component (src/App.js)

```javascript
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Login from './pages/Auth/Login';
import Dashboard from './pages/Dashboard/Dashboard';
import TicketList from './pages/Tickets/TicketList';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="tickets" element={<TicketList />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
```

3.3 Authentication Context (src/context/AuthContext.js)

```javascript
import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) fetchUser();
    else setLoading(false);
  }, []);

  const fetchUser = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.data.token);
    setUser(data.data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

3.4 API Client Configuration (src/utils/api.js)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

3.5 Ticket List with Delete Functionality (src/pages/Tickets/TicketList.js)

```javascript
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const TicketList = () => {
  const queryClient = useQueryClient();
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, ticketId: null });

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['tickets'],
    queryFn: async () => {
      const { data } = await api.get('/tickets');
      return data.data.tickets;
    }
  });

  const deleteTicketMutation = useMutation({
    mutationFn: (ticketId) => api.delete(`/tickets/${ticketId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      toast.success('Ticket deleted');
      setDeleteModal({ isOpen: false, ticketId: null });
    }
  });

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="ticket-list">
      <h2>My Tickets</h2>
      {tickets?.map((ticket) => (
        <div key={ticket._id} className="ticket-card">
          <h3>{ticket.subject}</h3>
          <p>Status: {ticket.status} | Priority: {ticket.priority}</p>
          <button onClick={() => setDeleteModal({ isOpen: true, ticketId: ticket._id })}>
            <Trash2 size={16} /> Delete
          </button>
        </div>
      ))}

      {deleteModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>⚠️ Confirm Delete</h3>
            <p>This action cannot be undone.</p>
            <button onClick={() => setDeleteModal({ isOpen: false })}>Cancel</button>
            <button onClick={() => deleteTicketMutation.mutate(deleteModal.ticketId)}>
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketList;
```

_________________________________________________________________________________

4. TESTING CODE

4.1 Integration Test Example (__tests__/comprehensive.test.js)

```javascript
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

beforeAll(async () => await mongoose.connect(process.env.MONGODB_URI_TEST));
afterAll(async () => await mongoose.connection.close());

describe('Authentication', () => {
  it('should register user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@test.com', password: 'pass123' });
    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty('token');
  });

  it('should login user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@test.com', password: 'pass123' });
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('token');
  });
});
```

_________________________________________________________________________________

5. CONFIGURATION FILES

5.1 Backend Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/customer_support_system
JWT_SECRET=your_secret_key
JWT_EXPIRE=1d
CLIENT_URL=http://localhost:3000
```

5.2 Frontend Environment Variables (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

_________________________________________________________________________________

6. PACKAGE DEPENDENCIES

6.1 Backend Dependencies
The backend uses the following npm packages:
• express - Web application framework
• mongoose - MongoDB object modeling
• bcryptjs - Password hashing library
• jsonwebtoken - JWT authentication
• cors - Cross-origin resource sharing
• helmet - Security headers
• dotenv - Environment variable management
• express-validator - Input validation
• jest - Testing framework
• supertest - HTTP testing library

6.2 Frontend Dependencies
The frontend uses the following npm packages:
• react - JavaScript library for building user interfaces
• react-dom - React rendering library
• react-router-dom - Client-side routing
• @tanstack/react-query - Data fetching and caching
• axios - HTTP client library
• lucide-react - Icon library
• react-toastify - Toast notification library

_________________________________________________________________________________

7. KEY FEATURES IMPLEMENTED

Security Features:
• Bcrypt password hashing for secure password storage
• JWT (JSON Web Token) based authentication
• Helmet security headers for HTTP protection
• CORS configuration for controlled resource sharing

Authorization:
• Role-based access control (RBAC) with three roles: customer, agent, and admin
• Protected routes with middleware authentication
• Permission-based API endpoint restrictions

Validation & Error Handling:
• Express-validator for input sanitization and validation
• Centralized error handling middleware
• Comprehensive error messages and status codes

Testing:
• Jest framework for unit and integration tests
• Supertest for HTTP endpoint testing
• Test coverage for authentication and ticket operations

Data Integrity:
• Cascade delete functionality (tickets automatically deleted when user is deleted)
• Database referential integrity with MongoDB ObjectId references
• Transaction support for critical operations

_________________________________________________________________________________

Version: 1.0
Last Updated: November 2, 2025
Prepared By: Development Team

