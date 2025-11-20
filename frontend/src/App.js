import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout/Layout';
import Landing from './pages/Landing/Landing';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import TicketList from './pages/Tickets/TicketList';
import TicketDetail from './pages/Tickets/TicketDetail';
import CreateTicket from './pages/Tickets/CreateTicket';
import Profile from './pages/Profile/Profile';
import UserManagement from './pages/Admin/UserManagement';
import AuditTrail from './pages/Admin/AuditTrail';
import Product from './pages/Product/Product';
import Features from './pages/Features/Features';
import Documentation from './pages/Documentation/Documentation';
import About from './pages/Company/About';
import Contact from './pages/Company/Contact';
import Careers from './pages/Company/Careers';
import Blog from './pages/Resources/Blog';
import Support from './pages/Resources/Support';
import ApiDocs from './pages/Resources/ApiDocs';
import NotFound from './pages/NotFound';

// Protected Route Component
const PrivateRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirect if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      {/* Landing Page */}
      <Route
        path="/"
        element={
          <PublicRoute>
            <Landing />
          </PublicRoute>
        }
      />

      {/* Public Routes - Auth */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />

      {/* Public Routes - Product */}
      <Route path="/product" element={<Product />} />
      <Route path="/features" element={<Features />} />
      <Route path="/documentation" element={<Documentation />} />

      {/* Public Routes - Company */}
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/careers" element={<Careers />} />

      {/* Public Routes - Resources */}
      <Route path="/blog" element={<Blog />} />
      <Route path="/support" element={<Support />} />
      <Route path="/api-docs" element={<ApiDocs />} />

      {/* Protected Routes with Layout */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="tickets" element={<TicketList />} />
        <Route path="tickets/new" element={<CreateTicket />} />
        <Route path="tickets/:id" element={<TicketDetail />} />
        <Route path="profile" element={<Profile />} />
        
        {/* Admin Only Routes */}
        <Route
          path="admin/users"
          element={
            <PrivateRoute roles={['admin']}>
              <UserManagement />
            </PrivateRoute>
          }
        />
        <Route
          path="admin/audit"
          element={
            <PrivateRoute roles={['admin']}>
              <AuditTrail />
            </PrivateRoute>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
