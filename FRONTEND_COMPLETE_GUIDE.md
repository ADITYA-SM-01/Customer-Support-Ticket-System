# 📘 Complete Frontend Guide - Customer Support Ticket System

**A Comprehensive Documentation of the React Frontend Architecture**

---

## 📑 TABLE OF CONTENTS

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Architecture](#3-project-architecture)
4. [Application Flow](#4-application-flow)
5. [Core Components](#5-core-components)
6. [Routing System](#6-routing-system)
7. [Authentication System](#7-authentication-system)
8. [State Management](#8-state-management)
9. [API Integration](#9-api-integration)
10. [Page Components](#10-page-components)
11. [UI/UX Features](#11-uiux-features)
12. [Code Examples](#12-code-examples)

---

## 1. PROJECT OVERVIEW

### 1.1 What is This Project?

The **Customer Support Ticket System (CSTS)** frontend is a modern React-based Single Page Application (SPA) that provides an intuitive interface for managing customer support tickets.

### 1.2 Key Features

- ✅ **Role-Based Access**: Different UIs for Customer, Agent, and Admin
- ✅ **Real-Time Updates**: Automatic data synchronization with backend
- ✅ **Responsive Design**: Works on mobile, tablet, and desktop
- ✅ **Secure Authentication**: JWT token-based login system
- ✅ **Optimized Performance**: Caching, lazy loading, code splitting
- ✅ **Rich UI**: Animations, notifications, loading states

### 1.3 User Types

| Role | Capabilities |
|------|-------------|
| **Customer** | Create tickets, view own tickets, add comments |
| **Agent** | View domain tickets, update status, add comments |
| **Admin** | Full access + user management + audit logs |

---

## 2. TECHNOLOGY STACK

### 2.1 Core Technologies

```javascript
{
  "react": "^18.2.0",                    // UI Library
  "react-router-dom": "^6.x",            // Routing
  "@tanstack/react-query": "^5.17.0",   // Data Fetching
  "axios": "^1.6.0"                      // HTTP Client
}
```

### 2.2 UI Libraries

```javascript
{
  "lucide-react": "^0.263.1",    // Icons (1000+ icons)
  "react-toastify": "^9.1.3",    // Toast notifications
  "date-fns": "^2.30.0",         // Date formatting
  "framer-motion": "^10.16.4",   // Animations
  "aos": "^2.3.4",               // Scroll animations
  "gsap": "^3.12.2",             // Advanced animations
  "recharts": "^2.5.0"           // Charts
}
```

### 2.3 Why These Technologies?

| Technology | Purpose | Benefits |
|------------|---------|----------|
| **React 18** | UI framework | Virtual DOM, component-based, fast |
| **React Router v6** | Navigation | SPA routing, protected routes |
| **TanStack Query** | Server state | Caching, auto-refetch, optimistic updates |
| **Axios** | HTTP client | Interceptors, error handling |
| **Framer Motion** | Animations | Smooth transitions, gestures |

---

## 3. PROJECT ARCHITECTURE

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────┐
│            USER INTERFACE (React)               │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐        │
│  │ Landing │  │  Auth   │  │Dashboard│        │
│  │  Pages  │  │  Pages  │  │  Pages  │        │
│  └─────────┘  └─────────┘  └─────────┘        │
└─────────────────┬───────────────────────────────┘
                  │
         ┌────────┴────────┐
         │  React Router   │ (Navigation)
         └────────┬────────┘
                  │
    ┌─────────────┴─────────────┐
    │                           │
┌───┴────────┐         ┌────────┴────────┐
│  Context   │         │  TanStack Query │
│    API     │         │   (Caching)     │
│  (Auth)    │         └────────┬────────┘
└───┬────────┘                  │
    │                           │
    └───────────┬───────────────┘
                │
        ┌───────┴────────┐
        │  Axios Client  │ (HTTP)
        └───────┬────────┘
                │
        ┌───────┴────────┐
        │  Backend API   │
        │  (Port 5000)   │
        └────────────────┘
```

### 3.2 Folder Structure

```
frontend/
├── public/                     # Static assets
│   ├── index.html             # HTML template
│   └── assets/                # Images, videos
│
├── src/                       # Source code
│   ├── index.js              # Entry point
│   ├── App.js                # Main routing
│   ├── index.css             # Global styles
│   │
│   ├── components/           # Reusable components
│   │   └── Layout/
│   │       ├── Layout.js     # Main layout wrapper
│   │       ├── Navbar.js     # Top navigation
│   │       ├── Sidebar.js    # Side navigation
│   │       └── *.css         # Component styles
│   │
│   ├── context/              # React Context
│   │   └── AuthContext.js    # Authentication state
│   │
│   ├── pages/                # Page components
│   │   ├── Landing/          # Landing page
│   │   ├── Auth/             # Login, Register
│   │   ├── Dashboard/        # Dashboard
│   │   ├── Tickets/          # Ticket pages (3)
│   │   ├── Profile/          # User profile
│   │   ├── Admin/            # Admin pages (2)
│   │   ├── Product/          # Product info
│   │   ├── Features/         # Features page
│   │   ├── Documentation/    # Docs
│   │   ├── Company/          # About, Contact, Careers
│   │   ├── Resources/        # Blog, Support, API Docs
│   │   └── NotFound.js       # 404 page
│   │
│   └── utils/                # Utility functions
│       └── api.js            # Axios configuration
│
└── package.json              # Dependencies
```

### 3.3 Component Hierarchy

```
App (Router)
├── PublicRoute (Wrapper)
│   ├── Landing
│   ├── Login
│   └── Register
│
├── Public Pages (No auth required)
│   ├── Product
│   ├── Features
│   ├── Documentation
│   ├── About
│   ├── Contact
│   ├── Careers
│   ├── Blog
│   ├── Support
│   └── ApiDocs
│
└── PrivateRoute (Wrapper)
    └── Layout
        ├── Navbar
        ├── Sidebar
        └── Main Content (Outlet)
            ├── Dashboard
            ├── TicketList
            ├── TicketDetail
            ├── CreateTicket
            ├── Profile
            └── Admin Routes (Nested)
                ├── UserManagement
                └── AuditTrail
```

---

## 4. APPLICATION FLOW

### 4.1 Complete User Journey

```
┌─────────────────────────────────────────────────┐
│ 1. USER VISITS WEBSITE                          │
│    → Browser loads index.html                   │
│    → React app initializes                      │
│    → index.js renders App component             │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────┴───────────────────────────────┐
│ 2. APP INITIALIZATION (index.js)                │
│    → QueryClientProvider setup                  │
│    → BrowserRouter setup                        │
│    → AuthProvider checks localStorage           │
│    → If token exists: auto-login                │
│    → If no token: stay on landing               │
└─────────────────┬───────────────────────────────┘
                  │
┌─────────────────┴───────────────────────────────┐
│ 3. ROUTING (App.js)                             │
│    → React Router evaluates current URL         │
│    → Matches route definition                   │
│    → Checks authentication status               │
│    → Checks user role                           │
│    → Renders appropriate component              │
└─────────────────┬───────────────────────────────┘
                  │
        ┌─────────┴──────────┐
        │                    │
┌───────┴────────┐  ┌────────┴──────────┐
│ PUBLIC ROUTES  │  │  PROTECTED ROUTES │
└───────┬────────┘  └────────┬──────────┘
        │                    │
┌───────┴────────┐  ┌────────┴──────────┐
│ 4a. LANDING    │  │ 4b. DASHBOARD     │
│  → Show hero   │  │  → Check auth     │
│  → Features    │  │  → Fetch data     │
│  → CTA         │  │  → Show stats     │
└────────────────┘  └────────┬──────────┘
                             │
                    ┌────────┴──────────┐
                    │ 5. USER ACTIONS   │
                    │  → Click ticket   │
                    │  → Navigate       │
                    │  → API call       │
                    │  → Update UI      │
                    └───────────────────┘
```

### 4.2 Authentication Flow

```
┌──────────────┐
│ User clicks  │
│ "Login"      │
└──────┬───────┘
       │
┌──────┴────────────────────────────────┐
│ Login.js Component                    │
│  1. User enters email & password      │
│  2. Validate form                     │
│  3. Call login() from AuthContext     │
└──────┬────────────────────────────────┘
       │
┌──────┴────────────────────────────────┐
│ AuthContext.js - login()              │
│  1. POST /api/auth/login via Axios    │
│  2. Backend verifies credentials      │
│  3. Backend returns JWT token + user  │
│  4. Store token in localStorage       │
│  5. Store user in localStorage        │
│  6. Update state: setIsAuthenticated  │
│  7. Clear TanStack Query cache        │
│  8. Show success toast                │
└──────┬────────────────────────────────┘
       │
┌──────┴────────────────────────────────┐
│ App.js - Route Re-evaluation          │
│  1. isAuthenticated = true detected   │
│  2. PublicRoute redirects to /dashboard│
│  3. PrivateRoute allows access        │
└──────┬────────────────────────────────┘
       │
┌──────┴────────────────────────────────┐
│ Dashboard.js Renders                  │
│  1. useAuth() gets user data          │
│  2. useQuery() fetches tickets        │
│  3. Axios adds token to headers       │
│  4. Backend validates token           │
│  5. Returns user's data               │
│  6. UI displays content               │
└───────────────────────────────────────┘
```

### 4.3 Ticket Creation Flow

```
User fills form → Validate → useMutation → POST /api/tickets
    ↓                                              ↓
Show errors                                  Backend creates
    ↓                                              ↓
Disable button                               Returns new ticket
    ↓                                              ↓
Show loading                                 Success callback
    ↓                                              ↓
Wait for API                             Invalidate cache
    ↓                                              ↓
Success toast                              Refetch tickets
    ↓                                              ↓
Navigate to /tickets                       UI auto-updates
```

---

## 5. CORE COMPONENTS

### 5.1 Entry Point (index.js)

**Purpose**: Initialize the entire React application

```javascript
// What it does:
1. Creates QueryClient for data caching
2. Sets up BrowserRouter for navigation
3. Wraps app in AuthProvider for global auth state
4. Configures ToastContainer for notifications
5. Renders App component

// Key Configuration:
- staleTime: 5 minutes (how long data is fresh)
- retry: 1 (retry failed requests once)
- refetchOnWindowFocus: false (don't refetch on tab switch)
```

### 5.2 Main App (App.js)

**Purpose**: Define all routes and navigation logic

```javascript
// Route Types:
1. PUBLIC ROUTES (No auth required)
   - Landing, Login, Register
   - Product, Features, Documentation
   - About, Contact, Careers
   - Blog, Support, API Docs

2. PROTECTED ROUTES (Auth required)
   - Dashboard, Tickets, Profile
   - Wrapped in Layout (Navbar + Sidebar)

3. ADMIN ROUTES (Admin role only)
   - User Management
   - Audit Trail

// Special Components:
- PrivateRoute: Checks authentication + role
- PublicRoute: Redirects if already logged in
```

### 5.3 Layout Components

#### 5.3.1 Layout.js
**Purpose**: Main wrapper for authenticated pages

```javascript
Structure:
<div className="layout">
  <Navbar />              // Top navigation
  <div className="layout-container">
    <Sidebar />           // Left sidebar
    <main className="main-content">
      <Outlet />          // Child routes render here
    </main>
  </div>
</div>

// Outlet is where Dashboard, TicketList, etc. appear
```

#### 5.3.2 Navbar.js
**Purpose**: Top navigation bar with user info

```javascript
Features:
- Application title
- User name and role badge
- Profile dropdown
- Logout button
- Notifications (future)
```

#### 5.3.3 Sidebar.js
**Purpose**: Left navigation menu

```javascript
Features:
- Dashboard link
- Tickets link
- Profile link
- Admin section (conditional)
  - User Management (admin only)
  - Audit Trail (admin only)
- Active link highlighting
- Icons for each menu item
```

---

## 6. ROUTING SYSTEM

### 6.1 Route Protection Logic

```javascript
// PrivateRoute Component
const PrivateRoute = ({ children, roles }) => {
  const { user, isAuthenticated } = useAuth();

  // Step 1: Check if authenticated
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Step 2: Check role (if specified)
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Step 3: Allow access
  return children;
};

// Example Usage:
<Route path="admin/users" element={
  <PrivateRoute roles={['admin']}>
    <UserManagement />
  </PrivateRoute>
} />
```

### 6.2 Complete Route Map

```javascript
PUBLIC ROUTES (12):
├── /                    → Landing
├── /login               → Login
├── /register            → Register
├── /product             → Product Info
├── /features            → Features List
├── /documentation       → Documentation
├── /about               → About Company
├── /contact             → Contact Form
├── /careers             → Job Openings
├── /blog                → Blog Posts
├── /support             → Support Resources
└── /api-docs            → API Documentation

PROTECTED ROUTES (8):
└── / (Layout wrapper)
    ├── /dashboard        → Dashboard (all users)
    ├── /tickets          → Ticket List (all users)
    ├── /tickets/new      → Create Ticket (customer only)
    ├── /tickets/:id      → Ticket Detail (all users)
    ├── /profile          → User Profile (all users)
    └── /admin/           → Admin Section
        ├── users         → User Management (admin only)
        └── audit         → Audit Trail (admin only)

FALLBACK:
└── /*                   → NotFound (404)
```

### 6.3 Navigation Methods

```javascript
// Method 1: Link Component (preferred for links)
import { Link } from 'react-router-dom';
<Link to="/tickets">View Tickets</Link>

// Method 2: useNavigate Hook (for programmatic navigation)
import { useNavigate } from 'react-router-dom';
const navigate = useNavigate();
navigate('/dashboard');

// Method 3: Navigate Component (in render)
import { Navigate } from 'react-router-dom';
return <Navigate to="/login" replace />;
```

---

## 7. AUTHENTICATION SYSTEM

### 7.1 AuthContext (Global State)

**File**: `src/context/AuthContext.js`

**Purpose**: Manage authentication state globally

```javascript
// State Variables:
- user: { id, name, email, role, domain }
- isAuthenticated: boolean
- loading: boolean

// Functions Provided:
1. login(email, password)
   → POST /api/auth/login
   → Store token + user in localStorage
   → Update state
   → Clear query cache
   → Show success toast

2. register(userData)
   → POST /api/auth/register
   → Store token + user in localStorage
   → Update state
   → Clear query cache
   → Show success toast

3. logout()
   → Remove token + user from localStorage
   → Clear state
   → Clear query cache
   → Show logout toast

4. updateUser(updatedData)
   → Update user object
   → Sync with localStorage
```

### 7.2 How Components Access Auth

```javascript
// Step 1: Import useAuth hook
import { useAuth } from '../context/AuthContext';

// Step 2: Get auth data
const { user, isAuthenticated, login, logout } = useAuth();

// Step 3: Use the data
{isAuthenticated ? (
  <p>Welcome, {user.name}!</p>
) : (
  <p>Please login</p>
)}

// Step 4: Call functions
<button onClick={logout}>Logout</button>
```

### 7.3 Token Management

```javascript
// Token Storage:
localStorage.setItem('token', 'eyJhbGciOiJIUz...');

// Token Retrieval:
const token = localStorage.getItem('token');

// Token Usage (Automatic via Axios interceptor):
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token Expiry Handling:
// Backend returns 401 → Axios interceptor catches → Auto redirect to login
```

### 7.4 Auto-Login on Page Refresh

```javascript
// AuthContext checks on mount:
useEffect(() => {
  const token = localStorage.getItem('token');
  const savedUser = localStorage.getItem('user');

  if (token && savedUser) {
    setUser(JSON.parse(savedUser));
    setIsAuthenticated(true);
  }
}, []);

// Result: User stays logged in after refresh
```

---

## 8. STATE MANAGEMENT

### 8.1 State Types

```javascript
// 1. LOCAL STATE (useState)
const [email, setEmail] = useState('');
// Used for: Form inputs, UI toggles, temporary data

// 2. GLOBAL STATE (Context API)
const { user, isAuthenticated } = useAuth();
// Used for: Authentication state, user info

// 3. SERVER STATE (TanStack Query)
const { data: tickets } = useQuery(['tickets']);
// Used for: API data, caching, loading states
```

### 8.2 TanStack Query Deep Dive

**Purpose**: Manage server data efficiently

#### 8.2.1 Queries (Fetching Data)

```javascript
import { useQuery } from '@tanstack/react-query';

const TicketList = () => {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['tickets', status, priority],
    queryFn: async () => {
      const response = await api.get('/tickets', {
        params: { status, priority }
      });
      return response.data.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1
  });

  if (isLoading) return <Spinner />;
  if (isError) return <Error message={error.message} />;

  return <TicketTable tickets={data} />;
};
```

**How it works:**
1. **First render**: `isLoading = true`, fetches data
2. **Data arrives**: Stores in cache, `isLoading = false`
3. **Re-render**: Uses cached data (fast!)
4. **After 5 min**: Data becomes stale, refetches in background
5. **Cache key**: `['tickets', status, priority]` - different keys = different caches

#### 8.2.2 Mutations (Changing Data)

```javascript
import { useMutation, useQueryClient } from '@tanstack/react-query';

const CreateTicket = () => {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (ticketData) => {
      const response = await api.post('/tickets', ticketData);
      return response.data.data;
    },
    onSuccess: () => {
      // Invalidate ticket cache → triggers refetch
      queryClient.invalidateQueries(['tickets']);
      toast.success('Ticket created!');
      navigate('/tickets');
    },
    onError: (error) => {
      toast.error(error.message);
    }
  });

  const handleSubmit = (formData) => {
    createMutation.mutate(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button 
        type="submit" 
        disabled={createMutation.isPending}
      >
        {createMutation.isPending ? 'Creating...' : 'Create Ticket'}
      </button>
    </form>
  );
};
```

**How it works:**
1. User submits form → calls `mutate(formData)`
2. `mutationFn` runs → POST to backend
3. `onSuccess` callback:
   - Invalidates cache with key `['tickets']`
   - TanStack Query refetches all ticket queries
   - UI auto-updates with new ticket
4. No manual state management needed!

#### 8.2.3 Cache Invalidation Strategy

```javascript
// Scenario: User creates a ticket

// Before:
TicketList has cached tickets: [ticket1, ticket2]

// User creates ticket3:
createMutation.mutate(ticket3Data)
  ↓
Backend saves ticket3
  ↓
onSuccess: queryClient.invalidateQueries(['tickets'])
  ↓
TanStack Query marks ['tickets'] cache as invalid
  ↓
TicketList component refetches automatically
  ↓
Cache updated: [ticket1, ticket2, ticket3]
  ↓
UI re-renders with new data
```

### 8.3 Form State Management

```javascript
const [formData, setFormData] = useState({
  subject: '',
  description: '',
  priority: 'MEDIUM',
  category: 'TECHNICAL'
});

// Update single field
const handleChange = (e) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value
  });
};

// Or use separate states
const [subject, setSubject] = useState('');
const [description, setDescription] = useState('');
```

---

## 9. API INTEGRATION

### 9.1 Axios Configuration (utils/api.js)

**Purpose**: Configure HTTP client with interceptors

```javascript
// Base Configuration
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

// REQUEST INTERCEPTOR (Runs before every request)
api.interceptors.request.use((config) => {
  // Add JWT token to headers
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// RESPONSE INTERCEPTOR (Runs after every response)
api.interceptors.response.use(
  (response) => response, // Success: return response
  (error) => {            // Error: handle errors
    const status = error.response?.status;
    
    if (status === 401) {
      // Unauthorized: clear token, redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired');
    } else if (status === 403) {
      toast.error('Permission denied');
    } else if (status === 404) {
      toast.error('Resource not found');
    } else if (status >= 500) {
      toast.error('Server error');
    }
    
    return Promise.reject(error);
  }
);
```

### 9.2 API Call Examples

```javascript
// GET Request
const tickets = await api.get('/tickets');
const ticket = await api.get(`/tickets/${id}`);

// GET with Query Parameters
const filtered = await api.get('/tickets', {
  params: { status: 'OPEN', priority: 'HIGH' }
});
// Sends: /tickets?status=OPEN&priority=HIGH

// POST Request
const newTicket = await api.post('/tickets', {
  subject: 'Issue with login',
  description: 'Cannot access dashboard',
  priority: 'HIGH'
});

// PUT/PATCH Request
const updated = await api.patch(`/tickets/${id}`, {
  status: 'RESOLVED'
});

// DELETE Request
await api.delete(`/tickets/${id}`);
```

### 9.3 Error Handling

```javascript
// Method 1: Try-Catch (Manual)
try {
  const response = await api.get('/tickets');
  setTickets(response.data.data);
} catch (error) {
  console.error('Error:', error);
  toast.error(error.response?.data?.message);
}

// Method 2: TanStack Query (Automatic)
const { data, error, isError } = useQuery({
  queryKey: ['tickets'],
  queryFn: () => api.get('/tickets')
});

if (isError) {
  // Error already handled by Axios interceptor
  // Can show custom UI here
  return <ErrorMessage error={error} />;
}
```

---

## 10. PAGE COMPONENTS

### 10.1 Landing Page

**File**: `src/pages/Landing/Landing.js`

**Purpose**: First page visitors see

**Sections**:
1. **Hero Section**
   - Animated title and description
   - CTA buttons (Get Started, Sign In)
   - Statistics (10K+ tickets, <2min response)
   - 3 floating ticket cards (GSAP animation)

2. **Features Section**
   - 6 feature cards
   - Icons and descriptions
   - Hover effects

3. **Benefits Section**
   - Why choose CSTS
   - Benefit list with checkmarks
   - Metric cards

4. **CTA Section**
   - Call to action
   - Registration prompt

5. **Footer**
   - Links to all pages
   - Company info

**Animations**:
- Framer Motion: Button hover, card hover
- AOS: Scroll animations
- GSAP: Hero cards floating, entrance animations

### 10.2 Authentication Pages

#### 10.2.1 Login (src/pages/Auth/Login.js)

**Purpose**: User login

**Flow**:
```javascript
1. User enters email & password
2. Validate inputs
3. Call login() from AuthContext
4. On success: redirect to /dashboard
5. On error: show error message
```

**Features**:
- Email validation
- Password show/hide toggle
- Remember me (optional)
- Link to register page
- Loading state during login
- Error messages

#### 10.2.2 Register (src/pages/Auth/Register.js)

**Purpose**: New user registration

**Form Fields**:
- Name
- Email (domain extracted automatically)
- Password
- Confirm Password
- Role selection (customer, agent, admin)

**Validation**:
- Required fields
- Email format
- Password length (min 6 chars)
- Password match

### 10.3 Dashboard

**File**: `src/pages/Dashboard/Dashboard.js`

**Purpose**: Main overview page after login

**Sections**:
1. **Welcome Header**
   - Greeting with user name
   - Current date/time

2. **Statistics Cards** (Customer View)
   - Total Tickets
   - Open Tickets
   - In Progress
   - Resolved

3. **Statistics Cards** (Agent/Admin View)
   - All Domain Tickets
   - Open Tickets
   - High Priority
   - Avg Response Time

4. **Recent Activity**
   - Latest tickets
   - Quick actions

5. **Charts** (Admin View)
   - Ticket distribution by status
   - Priority breakdown
   - Category analysis

**Data Fetching**:
```javascript
const { data: stats } = useQuery({
  queryKey: ['dashboard-stats'],
  queryFn: () => api.get('/analytics/dashboard')
});
```

### 10.4 Ticket Pages

#### 10.4.1 TicketList (src/pages/Tickets/TicketList.js)

**Purpose**: Display all tickets in a table

**Features**:
- **Filters**
  - Status dropdown (All, Open, In Progress, Resolved, Closed)
  - Priority dropdown (All, Low, Medium, High, Urgent)
  - Category dropdown

- **Table Columns**
  - Subject
  - Customer Email
  - Domain
  - Status Badge (color-coded)
  - Priority Badge (color-coded)
  - Category
  - Created Date
  - Actions (View button)

- **Pagination**
  - 10 tickets per page
  - Next/Previous buttons

- **Role-Based Visibility**
  - Customer: See only own tickets
  - Agent/Admin: See all domain tickets

**Data Fetching**:
```javascript
const { data, isLoading, refetch } = useQuery({
  queryKey: ['tickets', filters.status, filters.priority],
  queryFn: () => api.get('/tickets', { params: filters })
});
```

#### 10.4.2 TicketDetail (src/pages/Tickets/TicketDetail.js)

**Purpose**: View single ticket with full details

**Sections**:
1. **Ticket Header**
   - Subject
   - Status badge
   - Priority badge
   - Created date

2. **Ticket Body**
   - Description
   - Customer info
   - Domain
   - Category

3. **Comments Section**
   - List of all comments
   - Author name and role
   - Timestamp (e.g., "2 hours ago")
   - Add comment form

4. **Action Buttons**
   - Update Status (Agent/Admin only)
   - Back to list
   - Refresh

**Data Fetching**:
```javascript
const { data, refetch } = useQuery({
  queryKey: ['ticket', id],
  queryFn: () => api.get(`/tickets/${id}`)
});
```

**Mutations**:
```javascript
// Add Comment
const addCommentMutation = useMutation({
  mutationFn: (comment) => api.post(`/tickets/${id}/comments`, comment),
  onSuccess: () => {
    queryClient.invalidateQueries(['ticket', id]);
    setComment('');
  }
});

// Update Status
const updateStatusMutation = useMutation({
  mutationFn: (status) => api.patch(`/tickets/${id}`, { status }),
  onSuccess: () => {
    queryClient.invalidateQueries(['ticket', id]);
  }
});
```

#### 10.4.3 CreateTicket (src/pages/Tickets/CreateTicket.js)

**Purpose**: Create new support ticket

**Form Fields**:
- Subject (required, 5-200 chars)
- Description (required, 10-2000 chars, textarea)
- Priority (dropdown: LOW, MEDIUM, HIGH, URGENT)
- Category (dropdown: Technical, Billing, General, etc.)
- Tags (optional, comma-separated)

**Validation**:
- Required fields
- Character limits
- Trimmed whitespace

**Submission**:
```javascript
const createMutation = useMutation({
  mutationFn: (data) => api.post('/tickets', data),
  onSuccess: () => {
    toast.success('Ticket created successfully!');
    navigate('/tickets');
  },
  onError: (error) => {
    if (error.response?.status === 409) {
      toast.warning('Duplicate ticket detected!');
    }
  }
});
```

### 10.5 Profile Page

**File**: `src/pages/Profile/Profile.js`

**Purpose**: View and edit user profile

**Sections**:
1. **Profile Info**
   - Avatar (placeholder)
   - Name, Email, Role, Domain
   - Edit button

2. **Edit Profile Form**
   - Name (editable)
   - Email (read-only)
   - Role (read-only)
   - Save button

3. **Change Password Form**
   - Current Password
   - New Password
   - Confirm New Password
   - Change button

**Mutations**:
```javascript
const updateProfileMutation = useMutation({
  mutationFn: (data) => api.put('/users/profile', data),
  onSuccess: (response) => {
    updateUser(response.data.data); // Update AuthContext
    toast.success('Profile updated!');
  }
});
```

### 10.6 Admin Pages

#### 10.6.1 UserManagement (src/pages/Admin/UserManagement.js)

**Access**: Admin only

**Purpose**: Manage all users in the domain

**Features**:
- **User List Table**
  - Name
  - Email
  - Role
  - Status
  - Actions (Edit, Delete)

- **Create User**
  - Modal/Form
  - Name, Email, Password, Role
  - Domain auto-assigned

- **Edit User**
  - Modal/Form
  - Update name, role, status

- **Delete User**
  - Confirmation modal
  - Soft delete

**Data Fetching**:
```javascript
const { data: users } = useQuery({
  queryKey: ['users'],
  queryFn: () => api.get('/users')
});
```

#### 10.6.2 AuditTrail (src/pages/Admin/AuditTrail.js)

**Access**: Admin only

**Purpose**: View all system activity logs

**Features**:
- **Audit Log Table**
  - Timestamp
  - User (who performed action)
  - Action (e.g., TICKET_CREATED, STATUS_UPDATED)
  - Resource (e.g., Ticket ID)
  - Details (before/after changes)

- **Filters**
  - Date range
  - Action type
  - User

- **Export** (future)
  - CSV/PDF export

**Data Fetching**:
```javascript
const { data: auditLogs } = useQuery({
  queryKey: ['audit-logs', filters],
  queryFn: () => api.get('/audit/logs', { params: filters })
});
```

---

## 11. UI/UX FEATURES

### 11.1 Responsive Design

**Breakpoints**:
```css
/* Mobile */
@media (max-width: 768px) {
  - Single column layouts
  - Hamburger menu
  - Stacked cards
  - Full-width buttons
}

/* Tablet */
@media (max-width: 1024px) {
  - Two column layouts
  - Adjusted sidebar
  - Smaller cards
}

/* Desktop */
@media (min-width: 1025px) {
  - Multi-column layouts
  - Full sidebar
  - Large hero section
}
```

### 11.2 Loading States

```javascript
// Spinner Component
{isLoading && (
  <div className="spinner-container">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
)}

// Skeleton Screens (optional)
{isLoading ? (
  <SkeletonCard />
) : (
  <TicketCard ticket={data} />
)}

// Button Loading
<button disabled={mutation.isPending}>
  {mutation.isPending ? (
    <>
      <Spinner size={16} />
      <span>Creating...</span>
    </>
  ) : (
    'Create Ticket'
  )}
</button>
```

### 11.3 Toast Notifications

```javascript
import { toast } from 'react-toastify';

// Success
toast.success('Ticket created successfully!');

// Error
toast.error('Failed to create ticket');

// Warning
toast.warning('Duplicate ticket detected');

// Info
toast.info('Session expired');

// Custom options
toast.success('Saved!', {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false
});
```

### 11.4 Status Badges

```javascript
const StatusBadge = ({ status }) => {
  const colors = {
    OPEN: 'blue',
    IN_PROGRESS: 'yellow',
    RESOLVED: 'green',
    CLOSED: 'gray'
  };

  return (
    <span className={`badge badge-${colors[status]}`}>
      {status}
    </span>
  );
};

// CSS
.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge-blue {
  background: #e3f2fd;
  color: #1976d2;
}
```

### 11.5 Empty States

```javascript
{tickets.length === 0 ? (
  <div className="empty-state">
    <TicketIcon size={64} />
    <h3>No tickets found</h3>
    <p>Create your first ticket to get started</p>
    <button onClick={() => navigate('/tickets/new')}>
      Create Ticket
    </button>
  </div>
) : (
  <TicketList tickets={tickets} />
)}
```

### 11.6 Error Boundaries

```javascript
class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-page">
          <h1>Something went wrong</h1>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

---

## 12. CODE EXAMPLES

### 12.1 Complete Component Example

```javascript
// TicketList.js - Complete Component
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw, Eye } from 'lucide-react';
import api from '../../utils/api';
import './Tickets.css';

const TicketList = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState({
    status: '',
    priority: ''
  });

  // Fetch tickets with TanStack Query
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tickets', filters.status, filters.priority],
    queryFn: async () => {
      const response = await api.get('/tickets', { params: filters });
      return response.data.data;
    }
  });

  // Handle filter change
  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading tickets...</p>
      </div>
    );
  }

  return (
    <div className="ticket-list-container">
      {/* Header */}
      <div className="ticket-list-header">
        <h1>Tickets</h1>
        <button onClick={() => refetch()} className="btn-refresh">
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="ticket-filters">
        <select name="status" value={filters.status} onChange={handleFilterChange}>
          <option value="">All Status</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select name="priority" value={filters.priority} onChange={handleFilterChange}>
          <option value="">All Priority</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      {/* Table */}
      {data?.length === 0 ? (
        <div className="empty-state">
          <p>No tickets found</p>
        </div>
      ) : (
        <table className="ticket-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {data?.map((ticket) => (
              <tr key={ticket._id}>
                <td>{ticket.subject}</td>
                <td>
                  <span className={`badge badge-${ticket.status.toLowerCase()}`}>
                    {ticket.status}
                  </span>
                </td>
                <td>
                  <span className={`badge badge-${ticket.priority.toLowerCase()}`}>
                    {ticket.priority}
                  </span>
                </td>
                <td>{new Date(ticket.createdAt).toLocaleDateString()}</td>
                <td>
                  <button
                    onClick={() => navigate(`/tickets/${ticket._id}`)}
                    className="btn-view"
                  >
                    <Eye size={16} />
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TicketList;
```

### 12.2 Custom Hook Example

```javascript
// useTickets.js - Custom Hook
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../utils/api';

export const useTickets = (filters = {}) => {
  const queryClient = useQueryClient();

  // Fetch tickets
  const ticketsQuery = useQuery({
    queryKey: ['tickets', filters],
    queryFn: async () => {
      const response = await api.get('/tickets', { params: filters });
      return response.data.data;
    }
  });

  // Create ticket
  const createTicket = useMutation({
    mutationFn: (data) => api.post('/tickets', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      toast.success('Ticket created!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create ticket');
    }
  });

  // Update ticket
  const updateTicket = useMutation({
    mutationFn: ({ id, data }) => api.patch(`/tickets/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['tickets']);
      toast.success('Ticket updated!');
    }
  });

  return {
    tickets: ticketsQuery.data,
    isLoading: ticketsQuery.isLoading,
    error: ticketsQuery.error,
    refetch: ticketsQuery.refetch,
    createTicket: createTicket.mutate,
    updateTicket: updateTicket.mutate,
    isCreating: createTicket.isPending,
    isUpdating: updateTicket.isPending
  };
};

// Usage:
const { tickets, createTicket, isLoading } = useTickets({ status: 'OPEN' });
```

### 12.3 Form Handling Example

```javascript
const CreateTicket = () => {
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    priority: 'MEDIUM',
    category: 'TECHNICAL'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error for this field
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.subject || formData.subject.length < 5) {
      newErrors.subject = 'Subject must be at least 5 characters';
    }
    
    if (!formData.description || formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      toast.error('Please fix form errors');
      return;
    }
    
    try {
      await api.post('/tickets', formData);
      toast.success('Ticket created!');
      navigate('/tickets');
    } catch (error) {
      toast.error(error.response?.data?.message);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Subject *</label>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className={errors.subject ? 'error' : ''}
        />
        {errors.subject && <span className="error-text">{errors.subject}</span>}
      </div>

      <div className="form-group">
        <label>Description *</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows="6"
          className={errors.description ? 'error' : ''}
        />
        {errors.description && <span className="error-text">{errors.description}</span>}
      </div>

      <div className="form-group">
        <label>Priority</label>
        <select name="priority" value={formData.priority} onChange={handleChange}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </select>
      </div>

      <button type="submit" className="btn-primary">
        Create Ticket
      </button>
    </form>
  );
};
```

---

## 🎯 SUMMARY

### Key Takeaways

1. **Architecture**: React SPA with component-based design
2. **Routing**: React Router v6 with protected routes
3. **Authentication**: JWT tokens + Context API
4. **State**: TanStack Query for server state, Context for global state
5. **API**: Axios with interceptors for automatic token injection
6. **UI**: Responsive, animated, with toast notifications
7. **Performance**: Caching, lazy loading, code splitting

### Flow Recap

```
User visits → Landing page → Registers/Logins → Gets JWT token
→ Token stored → App.js checks auth → Redirects to Dashboard
→ Dashboard fetches data → TanStack Query caches → UI renders
→ User creates ticket → Mutation sent → Cache invalidated
→ Data refetched → UI updates automatically
```

### File Importance

| File | Importance | Purpose |
|------|-----------|---------|
| index.js | ⭐⭐⭐ | App initialization |
| App.js | ⭐⭐⭐ | Routing logic |
| AuthContext.js | ⭐⭐⭐ | Global auth state |
| api.js | ⭐⭐⭐ | API configuration |
| Layout.js | ⭐⭐ | Page wrapper |
| TicketList.js | ⭐⭐ | Main ticket view |
| Dashboard.js | ⭐⭐ | Overview page |

---

**🚀 You now understand the complete frontend architecture!**

For any specific component or feature, refer to the relevant section above.
