# 📡 API Endpoints Reference
## Customer Support Ticket System (CSTS)

**Base URL:** `http://localhost:5000/api`

---

## 🔐 **AUTHENTICATION ROUTES** (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login user and get JWT token |
| GET | `/auth/me` | Private | Get current user profile |
| PUT | `/auth/profile` | Private | Update user profile |
| PUT | `/auth/change-password` | Private | Change password |
| POST | `/auth/logout` | Private | Logout user |

---

## 👥 **USER ROUTES** (`/api/users`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/users` | Admin | Get all users |
| GET | `/users/:id` | Private | Get user by ID |
| PUT | `/users/:id` | Admin | Update user |
| DELETE | `/users/:id` | Admin | Delete user (soft delete) |
| GET | `/users/agents/available` | Agent, Admin | Get available agents |
| GET | `/users/stats/overview` | Admin | Get user statistics |

---

## 🎫 **TICKET ROUTES** (`/api/tickets`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/tickets` | Private | Create a new ticket |
| GET | `/tickets` | Private | Get all tickets (filtered by role) |
| GET | `/tickets/:id` | Private | Get ticket by ID with details |
| PUT | `/tickets/:id` | Agent, Admin | Update ticket details |
| DELETE | `/tickets/:id` | Admin, Owner | Delete ticket |
| PUT | `/tickets/:id/status` | Agent, Admin | Update ticket status |
| POST | `/tickets/:id/comments` | Private | Add comment to ticket |
| GET | `/tickets/stats/overview` | Agent, Admin | Get ticket statistics |

---

## 📋 **AUDIT ROUTES** (`/api/audit`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/audit/recent` | Private | Get recent activity feed |
| GET | `/audit/ticket/:ticketId` | Private | Get ticket audit trail |
| GET | `/audit/user/:userId` | Private | Get user activity logs |
| GET | `/audit` | Admin | Get all audit logs |
| GET | `/audit/stats` | Admin | Get audit statistics |

---

## 📊 **ANALYTICS ROUTES** (`/api/analytics`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/analytics/dashboard` | Private | Get dashboard analytics |
| GET | `/analytics/trends` | Agent, Admin | Get ticket trends over time |
| GET | `/analytics/agent-performance` | Agent, Admin | Get agent performance metrics |
| GET | `/analytics/satisfaction` | Admin | Get customer satisfaction metrics |

---

## 🏥 **HEALTH CHECK**

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/health` | Public | API health check status |

---

## 🔑 **QUICK REFERENCE**

### **Access Levels:**
- **Public:** No authentication required
- **Private:** JWT token required (all authenticated users)
- **Agent:** JWT token + Agent or Admin role
- **Admin:** JWT token + Admin role only
- **Owner:** Resource owner or Admin

### **Authentication Header:**
```http
Authorization: Bearer <your_jwt_token>
```

### **Common Query Parameters:**

#### **Pagination:**
```
?page=1          // Page number (default: 1)
?limit=10        // Items per page (default: 10)
```

#### **Filtering:**
```
?status=OPEN              // Filter by status
?priority=HIGH            // Filter by priority
?category=Technical       // Filter by category
?sortBy=-createdAt        // Sort field (- for descending)
```

#### **Date Range:**
```
?startDate=2025-10-01     // Start date
?endDate=2025-10-31       // End date
```

---

## 📝 **REQUEST EXAMPLES**

### **1. Register**
```bash
POST /api/auth/register
Body: { "name": "John Doe", "email": "john@example.com", "password": "pass123" }
```

### **2. Login**
```bash
POST /api/auth/login
Body: { "email": "john@example.com", "password": "pass123" }
Response: { "token": "eyJhbG...", "user": {...} }
```

### **3. Get Tickets**
```bash
GET /api/tickets?status=OPEN&priority=HIGH&page=1&limit=20
Headers: Authorization: Bearer <token>
```

### **4. Create Ticket**
```bash
POST /api/tickets
Headers: Authorization: Bearer <token>
Body: { "subject": "Issue", "description": "Details...", "priority": "HIGH" }
```

### **5. Update Ticket Status**
```bash
PUT /api/tickets/:id/status
Headers: Authorization: Bearer <token>
Body: { "status": "IN_PROGRESS" }
```

### **6. Add Comment**
```bash
POST /api/tickets/:id/comments
Headers: Authorization: Bearer <token>
Body: { "comment": "Update on the issue..." }
```

### **7. Get Dashboard Analytics**
```bash
GET /api/analytics/dashboard
Headers: Authorization: Bearer <token>
```

---

## 🎯 **ENDPOINT COUNT BY CATEGORY**

| Category | Endpoints | Public | Private | Agent+ | Admin |
|----------|-----------|--------|---------|--------|-------|
| **Auth** | 6 | 2 | 4 | 0 | 0 |
| **Users** | 6 | 0 | 1 | 1 | 4 |
| **Tickets** | 8 | 0 | 4 | 3 | 1 |
| **Audit** | 5 | 0 | 3 | 0 | 2 |
| **Analytics** | 4 | 0 | 1 | 2 | 1 |
| **Health** | 1 | 1 | 0 | 0 | 0 |
| **TOTAL** | **30** | **3** | **13** | **6** | **8** |

---

## 🚦 **HTTP STATUS CODES**

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Missing or invalid token |
| 403 | Forbidden | Not authorized for this action |
| 404 | Not Found | Resource doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |

---

## ⚙️ **CONFIGURATION**

### **Rate Limiting:**
- **Window:** 15 minutes
- **Max Requests:** 100 per IP

### **Token Expiration:**
- **Default:** 1 days
- **Configurable:** Via `JWT_EXPIRE` env variable

---

## 📚 **ROLE-BASED ACCESS SUMMARY**

### **Customer:**
- ✅ Create tickets
- ✅ View own tickets
- ✅ Comment on own tickets
- ✅ View own profile
- ❌ Cannot assign tickets
- ❌ Cannot update ticket status
- ❌ Cannot view other users' tickets (unless same domain for agents/admins)

### **Agent:**
- ✅ All Customer permissions
- ✅ View all tickets in their domain
- ✅ Update assigned tickets
- ✅ Change ticket status
- ✅ Assign tickets
- ✅ View analytics
- ❌ Cannot manage users
- ❌ Cannot delete tickets

### **Admin:**
- ✅ All Agent permissions
- ✅ Manage all users
- ✅ View all audit logs
- ✅ Delete tickets
- ✅ View all analytics
- ✅ Full system access

---

## 🔍 **QUICK SEARCH**

**Need to...**
- Register new user? → `POST /api/auth/register`
- Login? → `POST /api/auth/login`
- Create ticket? → `POST /api/tickets`
- Get my tickets? → `GET /api/tickets`
- Update ticket? → `PUT /api/tickets/:id`
- Add comment? → `POST /api/tickets/:id/comments`
- Change status? → `PUT /api/tickets/:id/status`
- View analytics? → `GET /api/analytics/dashboard`
- Check audit logs? → `GET /api/audit/recent`
- Get agents? → `GET /api/users/agents/available`

---

**📖 For detailed documentation, see:** `API_DOCUMENTATION.md`  
**🗄️ For database schema, see:** `DATABASE_SCHEMA_ER_DIAGRAM.md
`

---

**Version:** 1.0 | **Last Updated:** October 27, 2025
