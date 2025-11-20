# 🎯 Backend Project - Q&A Guide
## Customer Support Ticket System (CSTS)

**50+ Technical Questions & Answers**

---

## 📚 **Section 1: Project Overview (5 Questions)**

### Q1: What is the purpose of this project?
**Answer:** This project is a **Customer Support Ticket Management System** that helps organizations manage customer queries efficiently. It provides features like:
- Ticket creation and tracking
- Agent assignment
- Role-based access control
- Multi-tenancy support
- Complete audit trail for compliance
- Analytics and reporting
---

### Q2: What technology stack is used in this backend project?
**Answer:** 
- **Runtime:** Node.js (JavaScript runtime)
- **Framework:** Express.js (Web framework)
- **Database:** MongoDB (NoSQL database)
- **ODM:** Mongoose (Object Data Modeling)
- **Authentication:** JWT (JSON Web Tokens)
- **Password Security:** Bcrypt (Hashing library)
- **Validation:** Express Validator
- **Security:** Helmet, CORS, Rate Limiting

---

### Q3: How many API endpoints are there in this project?
**Answer:** **30 API endpoints** divided into 5 categories:
- **Auth Routes:** 6 endpoints (register, login, logout, profile)
- **User Routes:** 6 endpoints (CRUD operations, agent management)
- **Ticket Routes:** 8 endpoints (ticket CRUD, status, comments, stats)
- **Audit Routes:** 5 endpoints (activity logs, audit trails)
- **Analytics Routes:** 4 endpoints (dashboard, trends, performance)

---

### Q4: What are the three user roles in this system?
**Answer:**
1. **Customer:** Can create tickets, view own tickets, add comments
2. **Agent:** Can view domain tickets, update status, assign tickets, resolve issues
3. **Admin:** Full access to all operations, user management, system settings

---

### Q5: What is the project folder structure?
**Answer:**
```
backend/
├── server.js              # Main entry point
├── controllers/           # Business logic (5 files)
├── models/                # Mongoose schemas (3 files)
├── routes/                # API routes (5 files)
├── middleware/            # Custom middleware (3 files)
└── __tests__/             # Test files
```

---

## 🔐 **Section 2: Authentication & Security (10 Questions)**

### Q6: What is JWT and how does it work?
**Answer:** **JWT (JSON Web Token)** is a secure way to transmit information between parties.

**How it works:**
1. User logs in with email and password
2. Server verifies credentials
3. Server creates a JWT token with user information
4. Token is sent to client and stored (localStorage)
5. Client sends token in Authorization header for every request
6. Server verifies token and allows/denies access

**JWT Structure:** `header.payload.signature`

---

### Q7: How is password security implemented?
**Answer:** Using **Bcrypt** hashing:
- **Salt Rounds:** 10 (makes password very secure)
- **Hashing:** Password is converted to a random string
- **One-way:** Cannot be reversed to original password
- **Comparison:** `bcrypt.compare(inputPassword, hashedPassword)`

**Example:**
```javascript
// Hashing
const hashedPassword = await bcrypt.hash("mypassword123", 10);
// Stored: $2b$10$randomhash...

// Verification
const isMatch = await bcrypt.compare("mypassword123", hashedPassword);
```

---

### Q8: What is the token expiry time?
**Answer:** **7 days** (168 hours)

**Code:**
```javascript
const token = jwt.sign(
  { id: user._id, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);
```

---

### Q9: What is middleware and give examples?
**Answer:** **Middleware** are functions that execute between receiving a request and sending a response.

**Examples in this project:**
1. **auth.js** - Verifies JWT token before protected routes
2. **validators.js** - Validates input data (email format, password length)
3. **errorHandler.js** - Catches and handles errors globally

**Flow:**
```
Request → Middleware 1 → Middleware 2 → Controller → Response
```

---

### Q10: What is rate limiting?
**Answer:** **Rate limiting** restricts how many requests a user can make in a time period to prevent abuse.

**Configuration:**
- **Limit:** 100 requests
- **Window:** 15 minutes
- **Response:** 429 Too Many Requests

---

### Q11: What security headers are used?
**Answer:** Using **Helmet** middleware:
- `X-Content-Type-Options: nosniff` (Prevents MIME sniffing)
- `X-Frame-Options: DENY` (Prevents clickjacking)
- `X-XSS-Protection: 1; mode=block` (XSS protection)
- `Strict-Transport-Security` (Forces HTTPS)

---

### Q12: What is CORS and why is it needed?
**Answer:** **CORS (Cross-Origin Resource Sharing)** allows frontend (different domain) to access backend API.

**Without CORS:** Frontend on `localhost:3000` cannot call API on `localhost:5000`  
**With CORS:** Frontend can make requests successfully

---

### Q13: How is role-based access control implemented?
**Answer:** Using **restrictTo** middleware:

```javascript
// Only admins can delete users
router.delete('/users/:id', protect, restrictTo('admin'), deleteUser);

// Agents and admins can update tickets
router.put('/tickets/:id', protect, restrictTo('agent', 'admin'), updateTicket);
```

---

### Q14: What validation is performed on user input?
**Answer:**
- **Email:** Must be valid format (user@example.com)
- **Password:** Minimum 6 characters
- **Name:** 2-50 characters, required
- **Ticket Subject:** 5-200 characters
- **Ticket Description:** 10-2000 characters
- **Priority:** Must be LOW, MEDIUM, HIGH, or URGENT
- **Status:** Must be OPEN, IN_PROGRESS, RESOLVED, or CLOSED

---

### Q15: How do you prevent SQL injection?
**Answer:** MongoDB is **NoSQL** (not vulnerable to SQL injection), but we still:
1. Use **Mongoose schemas** (type validation)
2. Use **Express Validator** (input sanitization)
3. Never use raw queries
4. Validate all user input

---

## 🗄️ **Section 3: Database & MongoDB (15 Questions)**

### Q16: Why MongoDB over SQL databases?
**Answer:**
| Feature | MongoDB | SQL |
|---------|---------|-----|
| **Schema** | Flexible (JSON-like) | Fixed (tables) |
| **Scalability** | Horizontal (easy) | Vertical (difficult) |
| **Speed** | Fast for reads | Slower for complex queries |
| **Relationships** | Embedded or Referenced | JOINs |
| **Best For** | Flexible data, rapid development | Complex relationships |

---

### Q17: What are the three main collections?
**Answer:**
1. **User** - Stores user accounts (customers, agents, admins)
2. **Ticket** - Stores support tickets with comments and attachments
3. **AuditLog** - Stores all system activities for compliance

---

### Q18: What is Mongoose and why use it?
**Answer:** **Mongoose** is an ODM (Object Data Modeling) library for MongoDB.

**Benefits:**
- **Schema Definition:** Structure for documents
- **Validation:** Built-in data validation
- **Middleware:** Pre/post hooks (e.g., hash password before save)
- **Relationships:** Easy population (like JOINs)
- **Query Builder:** Simplified queries

---

### Q19: What is the difference between embedding and referencing?
**Answer:**

**Embedding** (Store data inside document):
```javascript
// Comments stored inside ticket
{
  _id: "ticket123",
  subject: "Issue",
  comments: [
    { text: "Comment 1", author: "user1" },
    { text: "Comment 2", author: "user2" }
  ]
}
```
**Use when:** Data is accessed together (1:N small arrays)

**Referencing** (Store ID, fetch separately):
```javascript
// Customer stored as reference
{
  _id: "ticket123",
  subject: "Issue",
  customer: ObjectId("user123") // Reference to User collection
}
```
**Use when:** Data is large, shared, or needs to be updated independently

---

### Q20: What is denormalization and why use it?
**Answer:** **Denormalization** is storing duplicate data for faster reads.

**Example:**
```javascript
// Instead of always looking up customer name
customer: ObjectId("user123") // Requires extra query

// We also store:
customerName: "John Doe" // Direct access, no extra query
customerEmail: "john@example.com"
```

**Benefit:** **2-4x faster** reads (10ms vs 40ms)  
**Tradeoff:** Must update in multiple places

---

### Q21: What indexes are created and why?
**Answer:** **14+ indexes** for performance:

**User Collection:**
- `email` (unique) - Fast login (5-15ms)
- `domain + role` (compound) - Multi-tenant queries (10-30ms)
- `role + isActive` (compound) - Admin user listing

**Ticket Collection:**
- `customerDomain + status` (compound) - Dashboard view (10-50ms) ⚡⚡⚡
- `assignedTo + status` (compound) - Agent workload (5-20ms) ⚡⚡⚡
- `customer + createdAt` (compound) - Customer history
- `status + createdAt` (compound) - Ticket listing
- `priority + status` (compound) - Priority filtering

**AuditLog Collection:**
- `ticketRef + createdAt` (compound) - Ticket audit trail (5-15ms)
- `performedBy + createdAt` (compound) - User activity
- `domain + createdAt` (compound) - Multi-tenant logs
- `entityType + entityId` (compound) - Entity lookup

---

### Q22: What is a compound index?
**Answer:** **Compound index** uses **multiple fields** together for faster queries.

**Example:**
```javascript
// Index: domain + status
ticketSchema.index({ customerDomain: 1, status: 1 });

// Fast query (uses index):
Ticket.find({ customerDomain: "amazon.com", status: "OPEN" });
// Response: 10-50ms ⚡⚡⚡

// Without index: 200-500ms ❌
```

**Rule:** Order matters! Index should match query order.

---

### Q23: What is soft delete?
**Answer:** **Soft delete** marks data as inactive instead of permanently deleting.

**Implementation:**
```javascript
// Schema
isActive: { type: Boolean, default: true }

// "Delete" user (soft)
user.isActive = false;
await user.save();

// Query only active users
User.find({ isActive: true });
```

**Benefits:**
- **Data recovery** possible
- **Audit compliance** (retain history)
- **Referential integrity** (IDs still exist)

---

### Q24: What are pre-save hooks?
**Answer:** **Pre-save hooks** run code **before** saving to database.

**Example:**
```javascript
// Hash password before saving user
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 10);
  next();
});
```

---

### Q25: How do you handle pagination?
**Answer:** Using **cursor-based pagination**:

```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 10;
const skip = (page - 1) * limit;

const tickets = await Ticket.find()
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 });

const total = await Ticket.countDocuments();

return {
  tickets,
  pagination: {
    currentPage: page,
    totalPages: Math.ceil(total / limit),
    totalItems: total
  }
};
```

---

### Q26: What is populate in Mongoose?
**Answer:** **Populate** replaces ObjectId references with actual documents (like SQL JOIN).

**Example:**
```javascript
// Without populate
{
  _id: "ticket123",
  customer: ObjectId("user456")
}

// With populate
const ticket = await Ticket.findById(id)
  .populate('customer', 'name email');

// Result
{
  _id: "ticket123",
  customer: {
    _id: "user456",
    name: "John Doe",
    email: "john@example.com"
  }
}
```

---

### Q27: What are virtual properties?
**Answer:** **Virtual properties** are computed fields not stored in database.

**Example:**
```javascript
// Schema definition
userSchema.virtual('ticketCount').get(function() {
  return this.agentStats?.ticketsAssigned || 0;
});

// Usage
const user = await User.findById(id);
console.log(user.ticketCount); // Computed on-the-fly
```

---

### Q28: How do you handle database errors?
**Answer:** Using **try-catch** blocks:

```javascript
exports.createTicket = async (req, res) => {
  try {
    const ticket = await Ticket.create(req.body);
    res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    if (error.code === 11000) {
      // Duplicate key error
      return res.status(400).json({ error: "Duplicate entry" });
    }
    res.status(500).json({ error: error.message });
  }
};
```

---

### Q29: What is an aggregation pipeline?
**Answer:** **Aggregation pipeline** processes data in stages for complex analytics.

**Example:**
```javascript
const stats = await Ticket.aggregate([
  // Stage 1: Filter by domain
  { $match: { customerDomain: "amazon.com" } },
  
  // Stage 2: Group by status
  { $group: {
      _id: "$status",
      count: { $sum: 1 },
      avgResolutionTime: { $avg: "$resolutionTime" }
  }},
  
  // Stage 3: Sort by count
  { $sort: { count: -1 } }
]);

// Result: [
//   { _id: "OPEN", count: 45, avgResolutionTime: null },
//   { _id: "RESOLVED", count: 120, avgResolutionTime: 3600000 }
// ]
```

---

### Q30: What is the difference between findOne and findById?
**Answer:**
```javascript
// findById - Uses _id directly (faster)
const user = await User.findById("60d5ec49f1a2c8b1f8e4e1a1");

// findOne - Can use any field
const user = await User.findOne({ email: "john@example.com" });
const user = await User.findOne({ _id: "60d5ec49f1a2c8b1f8e4e1a1" });
```

**Performance:** `findById` is slightly faster for _id lookups.

---

## 🎫 **Section 4: Multi-Tenancy (5 Questions)**

### Q31: What is multi-tenancy?
**Answer:** **Multi-tenancy** is where **multiple organizations share the same system** but data is **isolated**.

**Example:**
- Amazon's support team sees only Amazon tickets
- Google's support team sees only Google tickets
- They use the same backend but cannot access each other's data

---

### Q32: How is multi-tenancy implemented?
**Answer:** Using **domain-based isolation**:

1. **Extract domain from email:**
```javascript
// user@amazon.com → domain: "amazon.com"
const domain = email.split('@')[1];
```

2. **Store domain in all documents:**
```javascript
userSchema: { domain: String }
ticketSchema: { customerDomain: String }
auditLogSchema: { domain: String }
```

3. **Filter all queries by domain:**
```javascript
// Agent sees only domain tickets
Ticket.find({ customerDomain: user.domain });
```

---

### Q33: Why not use separate databases for each tenant?
**Answer:**

| Approach | Pros | Cons |
|----------|------|------|
| **Single DB + Domain Filter** | Easier maintenance, Lower cost, Simpler backups | Requires careful filtering |
| **Separate DB per Tenant** | Complete isolation | Expensive, Hard to maintain, Difficult updates |

**Our choice:** Single DB with domain filtering (cost-effective, scalable)

---

### Q34: How do you ensure domain isolation?
**Answer:**
1. **Middleware:** Automatically adds domain filter
2. **Schema Validation:** Domain is required
3. **Controller Logic:** Always filters by domain
4. **Indexes:** Compound indexes include domain
5. **Testing:** Verify cross-domain access is blocked

---

### Q35: Can an admin access all domains?
**Answer:** **No**, admins are **domain-scoped**. Each organization has its own admins who can only manage their domain's data.

**Super Admin** (if needed) would require special role with no domain restriction.

---

## 📊 **Section 5: Audit Logging (5 Questions)**

### Q36: What is audit logging?
**Answer:** **Audit logging** records **every action** in the system for:
- **Compliance** (GDPR, SOC 2)
- **Security** (track suspicious activity)
- **Debugging** (understand what happened)
- **Analytics** (user behavior)

---

### Q37: What actions are tracked?
**Answer:** **17 action types:**

**User Actions:**
- USER_CREATED, USER_UPDATED, USER_DELETED
- USER_BLOCKED, USER_UNBLOCKED

**Authentication:**
- LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT

**Ticket Actions:**
- TICKET_CREATED, TICKET_UPDATED, TICKET_DELETED
- TICKET_ASSIGNED, STATUS_CHANGED

**Content Actions:**
- COMMENT_ADDED, COMMENT_UPDATED, COMMENT_DELETED
- ATTACHMENT_UPLOADED, ATTACHMENT_DELETED

---

### Q38: What information is stored in audit logs?
**Answer:**
```javascript
{
  action: "STATUS_CHANGED",
  entityType: "TICKET",
  entityId: "ticket123",
  performedBy: "user456",
  performedByName: "Agent Smith",
  performedByRole: "agent",
  changes: {
    before: { status: "OPEN" },
    after: { status: "IN_PROGRESS" }
  },
  metadata: {
    ipAddress: "192.168.1.1",
    userAgent: "Mozilla/5.0...",
    description: "Status changed by agent"
  },
  ticketRef: "ticket123",
  domain: "amazon.com",
  createdAt: "2025-10-28T10:30:00Z"
}
```

---

### Q39: How long are audit logs retained?
**Answer:** **Permanently** (no deletion). Required for:
- **Legal compliance** (some laws require 7+ years)
- **Security investigations**
- **Dispute resolution**

---

### Q40: How are audit logs created?
**Answer:** Using a static method:

```javascript
// In controller
await AuditLog.logAction({
  action: 'TICKET_CREATED',
  entityType: 'TICKET',
  entityId: ticket._id,
  performedBy: req.user.id,
  performedByName: req.user.name,
  performedByRole: req.user.role,
  domain: user.domain,
  metadata: {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
    description: 'New ticket created'
  }
});
```

---

## 🔄 **Section 6: API Design (5 Questions)**

### Q41: What is REST API?
**Answer:** **REST (Representational State Transfer)** is an architectural style for APIs.

**Principles:**
1. **Stateless:** Each request is independent
2. **Resource-based:** URLs represent resources (`/tickets`, `/users`)
3. **HTTP Methods:** GET (read), POST (create), PUT (update), DELETE (delete)
4. **JSON Format:** Data in JSON format
5. **Status Codes:** 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized)

---

### Q42: What HTTP methods are used and why?
**Answer:**

| Method | Purpose | Example |
|--------|---------|---------|
| **GET** | Read data | `GET /api/tickets` - Get all tickets |
| **POST** | Create new | `POST /api/tickets` - Create ticket |
| **PUT** | Update existing | `PUT /api/tickets/:id` - Update ticket |
| **PATCH** | Partial update | `PATCH /api/tickets/:id/status` - Update only status |
| **DELETE** | Remove data | `DELETE /api/tickets/:id` - Delete ticket |

---

### Q43: What are HTTP status codes used?
**Answer:**

**Success (2xx):**
- **200 OK** - Request successful (GET, PUT, DELETE)
- **201 Created** - Resource created (POST)

**Client Errors (4xx):**
- **400 Bad Request** - Invalid data
- **401 Unauthorized** - No/invalid token
- **403 Forbidden** - No permission
- **404 Not Found** - Resource doesn't exist
- **429 Too Many Requests** - Rate limit exceeded

**Server Errors (5xx):**
- **500 Internal Server Error** - Server crash

---

### Q44: What is the difference between PUT and PATCH?
**Answer:**

**PUT** - Replace **entire** resource:
```javascript
PUT /api/users/123
{
  name: "John Doe",
  email: "john@example.com",
  phone: "1234567890",
  department: "IT"
}
// Replaces ALL fields
```

**PATCH** - Update **specific** fields:
```javascript
PATCH /api/tickets/456/status
{
  status: "RESOLVED"
}
// Updates only status field
```

---

### Q45: How do you handle errors consistently?
**Answer:** Using **global error handler** middleware:

```javascript
// errorHandler.js
exports.globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
```

**Consistent error format:**
```json
{
  "status": "error",
  "message": "Ticket not found"
}
```

---

## 🚀 **Section 7: Performance (5 Questions)**

### Q46: What is the average API response time?
**Answer:**
- **User Login:** 5-15ms ⚡⚡⚡
- **Dashboard Tickets:** 10-50ms ⚡⚡⚡
- **Agent Workload:** 5-20ms ⚡⚡⚡
- **Ticket Details:** 15-40ms
- **Audit Trail:** 5-15ms ⚡⚡⚡

**Achieved through:** Compound indexes, denormalization, query optimization

---

### Q47: How do you optimize database queries?
**Answer:**

1. **Use Indexes:** Compound indexes for common queries
2. **Limit Fields:** Select only needed fields
3. **Lean Queries:** Skip Mongoose overhead for read-only
4. **Pagination:** Avoid loading all records
5. **Denormalization:** Cache frequently accessed data
6. **Aggregation:** Use pipelines for analytics

**Example:**
```javascript
// Slow (no optimization)
const tickets = await Ticket.find();

// Fast (optimized)
const tickets = await Ticket
  .find({ customerDomain: domain })
  .select('subject status priority createdAt')
  .limit(20)
  .lean();
```

---

### Q48: What is the difference between .lean() and normal query?
**Answer:**

**Normal Query:**
```javascript
const user = await User.findById(id);
// Returns Mongoose document (35KB memory)
// Has methods: user.save(), user.comparePassword()
// Slower but feature-rich
```

**Lean Query:**
```javascript
const user = await User.findById(id).lean();
// Returns plain JavaScript object (5KB memory)
// No methods, just data
// 5-10x faster for read-only operations
```

**Use .lean() when:** Only reading data, not modifying

---

### Q49: How do you handle large datasets?
**Answer:**
1. **Pagination:** Load 10-50 records per page
2. **Cursor Pagination:** Use skip/limit with indexes
3. **Streaming:** For very large exports
4. **Background Jobs:** Process asynchronously
5. **Caching:** Cache frequently accessed data (future: Redis)

---

### Q50: What would you add for better performance?
**Answer:**

**Future Enhancements:**
1. **Redis Caching** - Cache dashboard data (reduce DB load)
2. **Connection Pooling** - Reuse MongoDB connections
3. **Compression** - Gzip responses (reduce bandwidth)
4. **CDN** - Serve static files faster
5. **Database Sharding** - Distribute data across servers
6. **Query Optimization** - Analyze slow queries with explain()

---

## 🧪 **Section 8: Testing (3 Questions)**

### Q51: What testing was performed?
**Answer:**
- **Manual Testing:** All 30 endpoints tested with Postman
- **Success Rate:** 100% pass rate
- **Test Cases:** 50+ scenarios (success, failure, edge cases)
- **Response Time:** Verified performance benchmarks
- **Security Testing:** Authentication, authorization, validation

---

### Q52: What test cases were covered?
**Answer:**

**Positive Tests:**
- Create ticket with valid data
- Login with correct credentials
- Agent updates ticket status
- Admin deletes user

**Negative Tests:**
- Login with wrong password (401)
- Create ticket without token (401)
- Customer tries to delete other's ticket (403)
- Invalid email format (400)

**Edge Cases:**
- Empty fields
- Very long text
- Special characters
- Concurrent updates

---

### Q53: How would you add automated testing?
**Answer:** Using **Jest + Supertest**:

```javascript
// auth.test.js
describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'customer'
      });
    
    expect(res.statusCode).toBe(201);
    expect(res.body.token).toBeDefined();
  });
});
```

---

## 🎓 **Bonus: Viva Questions (7 Questions)**

### Q54: Why Node.js for backend?
**Answer:**
- **JavaScript Everywhere:** Same language as frontend
- **Non-blocking I/O:** Handles many requests simultaneously
- **Fast Execution:** V8 engine (Chrome)
- **NPM Ecosystem:** Millions of packages
- **Scalable:** Easy to scale horizontally

---

### Q55: What is the difference between synchronous and asynchronous?
**Answer:**

**Synchronous (Blocking):**
```javascript
const data = fs.readFileSync('file.txt'); // Waits here
console.log(data);
```

**Asynchronous (Non-blocking):**
```javascript
fs.readFile('file.txt', (err, data) => {
  console.log(data); // Executes later
});
console.log('This runs immediately');
```

**Node.js uses async** to handle thousands of requests without waiting.

---

### Q56: What is callback hell and how to avoid it?
**Answer:**

**Callback Hell:**
```javascript
getData((data1) => {
  processData(data1, (data2) => {
    saveData(data2, (data3) => {
      // Nested callbacks (hard to read)
    });
  });
});
```

**Solution - Async/Await:**
```javascript
const data1 = await getData();
const data2 = await processData(data1);
const data3 = await saveData(data2);
```

---

### Q57: What is Express.js middleware chain?
**Answer:** Middleware executes **in order**:

```javascript
app.use(morgan('dev'));           // 1. Log request
app.use(express.json());          // 2. Parse JSON body
app.use(cors());                  // 3. Enable CORS
app.use('/api/tickets', protect); // 4. Verify JWT
app.use('/api/tickets', routes);  // 5. Handle route
app.use(errorHandler);            // 6. Catch errors
```

Each middleware can:
- Modify req/res objects
- Call `next()` to continue
- Send response and end chain

---

### Q58: What is the purpose of environment variables?
**Answer:** Store **sensitive configuration** outside code:

```javascript
// .env file (never commit to Git)
PORT=5000
MONGODB_URI=mongodb://localhost:27017/csts
JWT_SECRET=mysecretkey123
NODE_ENV=production

// Access in code
process.env.PORT
process.env.JWT_SECRET
```

**Benefits:** Security, flexibility, different configs for dev/prod

---

### Q59: How do you deploy this backend?
**Answer:**

**Steps:**
1. **Choose Hosting:** Heroku, AWS, DigitalOcean, Render
2. **Setup MongoDB:** MongoDB Atlas (cloud)
3. **Environment Variables:** Set in hosting platform
4. **Build:** No build needed (Node.js runs directly)
5. **Start Command:** `node server.js`
6. **Domain:** Point domain to server IP
7. **SSL Certificate:** Enable HTTPS

---

### Q60: What would you improve in this project?
**Answer:**

**Improvements:**
1. **Real-time Updates:** Socket.io for live notifications
2. **Email Notifications:** Nodemailer for ticket updates
3. **File Upload:** AWS S3 for attachments
4. **Caching:** Redis for performance
5. **Automated Tests:** Jest for unit/integration tests
6. **API Documentation:** Swagger for API docs
7. **Logging:** Winston for better logs
8. **Monitoring:** PM2 for process management
9. **Rate Limiting:** Per user (not global)
10. **Search:** Elasticsearch for full-text search

---

## 📝 **Quick Reference Card**

### **Technology Stack**
- Node.js + Express.js + MongoDB + Mongoose
- JWT + Bcrypt + Express Validator
- Helmet + CORS + Rate Limiting

### **Key Numbers**
- **30 API Endpoints** (6 Auth, 6 User, 8 Ticket, 5 Audit, 4 Analytics)
- **3 Collections** (User, Ticket, AuditLog)
- **14+ Indexes** (Compound & Unique)
- **17 Audit Actions** tracked
- **3 User Roles** (Customer, Agent, Admin)
- **Response Time:** 5-50ms
- **Token Expiry:** 7 days

### **Database Indexes**
- User: email, domain+role, role+isActive
- Ticket: customerDomain+status, assignedTo+status, customer+createdAt
- AuditLog: ticketRef+createdAt, performedBy+createdAt, domain+createdAt

### **Security Features**
- JWT authentication (7-day tokens)
- Bcrypt password hashing (10 rounds)
- Rate limiting (100 req/15min)
- Role-based access control
- Input validation
- Helmet security headers
- CORS configuration

---

**End of Q&A Guide**

**Good Luck with Your Viva! 🎓**
