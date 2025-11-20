# Database Schema & ER Diagram Documentation
## Customer Support Ticket System (CSTS)

---

## 📊 **DATABASE OVERVIEW**

**Database Type:** MongoDB (NoSQL Document Database)  
**ODM:** Mongoose  
**Total Collections:** 3 (User, Ticket, AuditLog)  
**Multi-tenancy:** Domain-based filtering enabled  

---

## 🎭 **PRIMARY USE CASES & USER JOURNEYS**

This section describes the main workflows and user stories that the database schema supports. Each journey shows how entities interact and what data flows through the system.

---

### **USE CASE 1: Customer Registration & Ticket Creation** 🎫

**Actors:** Customer (End User)  
**Goal:** Register an account and create first support ticket  
**Database Operations:** User INSERT, Ticket INSERT, AuditLog INSERT

#### **User Journey Flow:**

```
Step 1: CUSTOMER REGISTRATION
┌─────────────────────────────────────────────────────────────┐
│ Customer visits landing page → Clicks "Sign Up"            │
│ Fills form: name, email, password                          │
│ Submits registration                                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Create User Document:                                   │
│    - email: "customer@amazon.com"                          │
│    - domain: "amazon.com" (auto-extracted)                 │
│    - password: (hashed with bcrypt)                        │
│    - role: "customer" (default)                            │
│    - isActive: true                                        │
│                                                             │
│ 2. Create AuditLog:                                        │
│    - action: "USER_CREATED"                                │
│    - entityType: "USER"                                    │
│    - performedBy: new user's _id                           │
│    - domain: "amazon.com"                                  │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: FIRST TICKET CREATION
┌─────────────────────────────────────────────────────────────┐
│ Customer logs in → Navigates to "Create Ticket"            │
│ Fills form:                                                 │
│   - Subject: "Cannot access my account dashboard"          │
│   - Description: "Getting 404 error..."                    │
│   - Priority: "HIGH"                                        │
│   - Category: "Technical"                                  │
│   - Attachments: error-screenshot.png                      │
│ Submits ticket                                              │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Create Ticket Document:                                 │
│    - customer: ObjectId (references User)                  │
│    - customerName: "John Doe" (denormalized)               │
│    - customerEmail: "customer@amazon.com" (denormalized)   │
│    - customerDomain: "amazon.com" (auto-extracted)         │
│    - status: "OPEN" (default)                              │
│    - priority: "HIGH"                                       │
│    - assignedTo: null (not yet assigned)                   │
│    - attachments: [{filename, url, uploadedAt}]            │
│                                                             │
│ 2. Create AuditLog:                                        │
│    - action: "TICKET_CREATED"                              │
│    - entityType: "TICKET"                                  │
│    - entityId: new ticket's _id                            │
│    - ticketRef: new ticket's _id                           │
│    - performedBy: customer's _id                           │
│    - performedByRole: "customer"                           │
│    - domain: "amazon.com"                                  │
│    - metadata: {ipAddress, userAgent}                      │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. User registration → User collection (1 document)
2. Domain extraction → User.domain populated
3. Audit log → AuditLog collection (1 document: USER_CREATED)
4. Ticket creation → Ticket collection (1 document)
5. Customer data denormalization → Ticket fields populated
6. Audit log → AuditLog collection (1 document: TICKET_CREATED)

**Key Database Features Used:**
- Pre-save middleware (domain extraction, password hashing)
- Denormalization (customer name/email in ticket)
- Audit logging (automatic tracking)
- Default values (status: OPEN, role: customer)

---

### **USE CASE 2: Agent Assignment & Ticket Resolution** 🎯

**Actors:** Admin/Manager, Agent (Support Staff)  
**Goal:** Assign ticket to agent, agent resolves the issue  
**Database Operations:** Ticket UPDATE, User UPDATE, AuditLog INSERT (multiple)

#### **User Journey Flow:**

```
Step 1: ADMIN ASSIGNS TICKET
┌─────────────────────────────────────────────────────────────┐
│ Admin views unassigned tickets (status: OPEN)              │
│ Filters by: domain="amazon.com", assignedTo=null           │
│ Selects ticket → Chooses agent "Sarah Smith"               │
│ Clicks "Assign to Agent"                                    │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update Ticket Document:                                 │
│    - assignedTo: agent's ObjectId                          │
│    - assignedToName: "Sarah Smith" (denormalized)          │
│    - status: "IN_PROGRESS" (optional auto-update)          │
│    - lastUpdatedBy: admin's ObjectId                       │
│                                                             │
│ 2. Update Agent's Stats:                                   │
│    - User.agentStats.ticketsAssigned += 1                  │
│                                                             │
│ 3. Create AuditLog (Assignment):                           │
│    - action: "TICKET_ASSIGNED"                             │
│    - changes.before: {assignedTo: null}                    │
│    - changes.after: {assignedTo: agent_id, name: "Sarah"}  │
│    - performedBy: admin's _id                              │
│    - performedByRole: "admin"                              │
│    - ticketRef: ticket's _id                               │
│                                                             │
│ 4. Create AuditLog (Status Change):                        │
│    - action: "STATUS_CHANGED"                              │
│    - changes.before: {status: "OPEN"}                      │
│    - changes.after: {status: "IN_PROGRESS"}                │
│    - performedBy: admin's _id                              │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: AGENT ADDS COMMENTS
┌─────────────────────────────────────────────────────────────┐
│ Agent receives notification → Opens assigned ticket         │
│ Reviews issue → Adds comment: "Looking into this..."       │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update Ticket (Push to comments array):                 │
│    - comments.push({                                        │
│        author: agent's ObjectId,                            │
│        authorName: "Sarah Smith",                           │
│        authorRole: "agent",                                 │
│        text: "Looking into this...",                        │
│        timestamp: Date.now()                                │
│      })                                                     │
│                                                             │
│ 2. Create AuditLog:                                        │
│    - action: "COMMENT_ADDED"                               │
│    - entityType: "COMMENT"                                 │
│    - entityId: comment's _id                               │
│    - ticketRef: ticket's _id                               │
│    - performedBy: agent's _id                              │
│    - metadata.description: "Agent commented on ticket"      │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 3: AGENT RESOLVES TICKET
┌─────────────────────────────────────────────────────────────┐
│ Agent fixes issue → Updates status to "RESOLVED"           │
│ Adds final comment: "Fixed the dashboard access..."        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update Ticket Document:                                 │
│    - status: "RESOLVED"                                     │
│    - resolvedAt: Date.now() (pre-save middleware)          │
│    - lastUpdatedBy: agent's ObjectId                       │
│    - comments.push({final comment})                        │
│                                                             │
│ 2. Update Agent's Stats:                                   │
│    - User.agentStats.ticketsResolved += 1                  │
│    - Calculate new averageResolutionTime                   │
│      (based on resolvedAt - createdAt)                     │
│                                                             │
│ 3. Create AuditLog (Status Change):                        │
│    - action: "STATUS_CHANGED"                              │
│    - changes.before: {status: "IN_PROGRESS"}               │
│    - changes.after: {status: "RESOLVED"}                   │
│    - performedBy: agent's _id                              │
│    - ticketRef: ticket's _id                               │
│                                                             │
│ 4. Create AuditLog (Comment):                              │
│    - action: "COMMENT_ADDED"                               │
│    - performedBy: agent's _id                              │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. Ticket assignment → Ticket.assignedTo updated
2. Agent stats → User.agentStats.ticketsAssigned incremented
3. Multiple audit logs → Assignment + Status changes tracked
4. Comments added → Embedded in Ticket.comments array
5. Resolution → Ticket.resolvedAt auto-set by middleware
6. Agent performance → Stats recalculated

**Key Database Features Used:**
- Update operations (Ticket, User)
- Array push operations (comments)
- Pre-save middleware (resolvedAt auto-set)
- Denormalization (assignedToName cached)
- Compound indexes (assignedTo + status)
- Embedded documents (comments)

---

### **USE CASE 3: Multi-Tenant Domain Filtering** 🏢

**Actors:** Admin (Company-specific)  
**Goal:** View only tickets/users from their company domain  
**Database Operations:** Query with domain filter

#### **User Journey Flow:**

```
SCENARIO: Amazon Admin vs Microsoft Admin
┌─────────────────────────────────────────────────────────────┐
│ Two admins log in simultaneously:                           │
│   - Admin A: alice@amazon.com (domain: "amazon.com")       │
│   - Admin B: bob@microsoft.com (domain: "microsoft.com")   │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 1: ADMIN A VIEWS TICKETS
┌─────────────────────────────────────────────────────────────┐
│ Alice navigates to "All Tickets" dashboard                 │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ Ticket.find({                                              │
│   customerDomain: "amazon.com"  // Filtered by Alice's domain
│ })                                                          │
│ .sort({ createdAt: -1 })                                   │
│                                                             │
│ RESULT: Returns ONLY Amazon tickets                        │
│   - Ticket 1: customer@amazon.com                          │
│   - Ticket 2: user@amazon.com                              │
│   - (Microsoft tickets NOT visible)                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: ADMIN B VIEWS TICKETS (Same time)
┌─────────────────────────────────────────────────────────────┐
│ Bob navigates to "All Tickets" dashboard                   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ Ticket.find({                                              │
│   customerDomain: "microsoft.com"  // Filtered by Bob's domain
│ })                                                          │
│ .sort({ createdAt: -1 })                                   │
│                                                             │
│ RESULT: Returns ONLY Microsoft tickets                     │
│   - Ticket 3: dev@microsoft.com                            │
│   - Ticket 4: support@microsoft.com                        │
│   - (Amazon tickets NOT visible)                           │
└─────────────────────────────────────────────────────────────┘
                          ↓
ADMIN VIEWS USERS (Domain-filtered)
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ User.find({                                                │
│   domain: "amazon.com",  // Alice's query                  │
│   isActive: true                                            │
│ })                                                          │
│                                                             │
│ User.find({                                                │
│   domain: "microsoft.com",  // Bob's query                 │
│   isActive: true                                            │
│ })                                                          │
│                                                             │
│ RESULT: Complete data isolation by domain                  │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. User login → Extract domain from email
2. All queries → Automatic domain filter applied
3. Ticket listing → Only tickets from user's domain
4. User management → Only users from same domain
5. Audit logs → Filtered by domain field

**Key Database Features Used:**
- Domain extraction (pre-save middleware)
- Compound indexes (customerDomain + status)
- Application-level filtering (security layer)
- Denormalized customerDomain field (performance)

---

### **USE CASE 4: Audit Trail & Compliance Tracking** 📝

**Actors:** Compliance Officer, System  
**Goal:** Track all changes to tickets and users for security/compliance  
**Database Operations:** AuditLog queries, historical analysis

#### **User Journey Flow:**

```
Step 1: COMPLIANCE OFFICER INVESTIGATES TICKET
┌─────────────────────────────────────────────────────────────┐
│ Officer receives complaint about ticket handling            │
│ Needs to see complete history of Ticket #12345             │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ AuditLog.find({                                            │
│   ticketRef: "ticket_id_12345"                             │
│ })                                                          │
│ .sort({ createdAt: 1 })  // Chronological order           │
│ .populate('performedBy', 'name email role')                │
│                                                             │
│ RESULT: Complete audit trail                               │
│                                                             │
│ [                                                           │
│   {                                                         │
│     action: "TICKET_CREATED",                              │
│     performedBy: "John Doe (customer)",                    │
│     timestamp: "2025-10-20 09:00:00",                      │
│     metadata: {ipAddress: "192.168.1.100"}                 │
│   },                                                        │
│   {                                                         │
│     action: "TICKET_ASSIGNED",                             │
│     performedBy: "Admin Sarah (admin)",                    │
│     changes: {                                              │
│       before: {assignedTo: null},                          │
│       after: {assignedTo: "agent_id", name: "Agent Mike"}  │
│     },                                                      │
│     timestamp: "2025-10-20 09:15:00"                       │
│   },                                                        │
│   {                                                         │
│     action: "STATUS_CHANGED",                              │
│     performedBy: "Agent Mike (agent)",                     │
│     changes: {                                              │
│       before: {status: "OPEN"},                            │
│       after: {status: "IN_PROGRESS"}                       │
│     },                                                      │
│     timestamp: "2025-10-20 10:00:00"                       │
│   },                                                        │
│   {                                                         │
│     action: "COMMENT_ADDED",                               │
│     performedBy: "Agent Mike (agent)",                     │
│     timestamp: "2025-10-20 10:30:00"                       │
│   },                                                        │
│   {                                                         │
│     action: "PRIORITY_CHANGED",                            │
│     performedBy: "Admin Sarah (admin)",                    │
│     changes: {                                              │
│       before: {priority: "MEDIUM"},                        │
│       after: {priority: "HIGH"}                            │
│     },                                                      │
│     timestamp: "2025-10-20 11:00:00"                       │
│   },                                                        │
│   {                                                         │
│     action: "STATUS_CHANGED",                              │
│     performedBy: "Agent Mike (agent)",                     │
│     changes: {                                              │
│       before: {status: "IN_PROGRESS"},                     │
│       after: {status: "RESOLVED"}                          │
│     },                                                      │
│     timestamp: "2025-10-27 14:00:00"                       │
│   }                                                         │
│ ]                                                           │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: USER ACTIVITY TRACKING
┌─────────────────────────────────────────────────────────────┐
│ Officer checks if agent followed proper procedures         │
│ Queries all actions by Agent Mike                          │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ AuditLog.find({                                            │
│   performedBy: "agent_mike_id",                            │
│   createdAt: {                                              │
│     $gte: "2025-10-20",                                    │
│     $lte: "2025-10-27"                                     │
│   }                                                         │
│ })                                                          │
│ .sort({ createdAt: -1 })                                   │
│                                                             │
│ RESULT: All agent actions in timeframe                     │
│   - 15 tickets worked on                                   │
│   - 45 comments added                                      │
│   - 12 status changes                                      │
│   - Average response time: 2.5 hours                       │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 3: SECURITY AUDIT (Failed Login Attempts)
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ AuditLog.find({                                            │
│   action: "LOGIN_FAILED",                                  │
│   domain: "amazon.com",                                    │
│   createdAt: { $gte: last24Hours }                        │
│ })                                                          │
│ .group({ _id: "$performedBy", count: { $sum: 1 } })       │
│                                                             │
│ RESULT: Detect suspicious activity                         │
│   - User A: 8 failed attempts (potential breach)           │
│   - User B: 2 failed attempts (normal)                     │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. All operations → Automatic audit log creation
2. Compliance query → Historical data retrieval
3. User activity → Aggregate queries by performedBy
4. Security monitoring → Failed login tracking
5. Change tracking → Before/after states preserved

**Key Database Features Used:**
- Comprehensive action enum (17 types)
- Changes tracking (before/after states)
- Metadata capture (IP, user agent)
- Indexed queries (ticketRef, performedBy, createdAt)
- Populate for user details
- No cascade delete (preserve history)

---

### **USE CASE 5: Customer Self-Service & Ticket Updates** 💬

**Actors:** Customer (Ticket Owner)  
**Goal:** View ticket status, add comments, track progress  
**Database Operations:** Ticket query, Comment INSERT, AuditLog INSERT

#### **User Journey Flow:**

```
Step 1: CUSTOMER VIEWS THEIR TICKETS
┌─────────────────────────────────────────────────────────────┐
│ Customer logs in → Navigates to "My Tickets"               │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ Ticket.find({                                              │
│   customer: customer_id,                                    │
│   customerDomain: "amazon.com"  // Security filter         │
│ })                                                          │
│ .sort({ createdAt: -1 })                                   │
│ .populate('assignedTo', 'name department')                 │
│                                                             │
│ RESULT: Customer's ticket list with status                 │
│   - Ticket 1: "Dashboard issue" - RESOLVED ✅              │
│   - Ticket 2: "Login problem" - IN_PROGRESS ⏳             │
│   - Ticket 3: "Billing query" - OPEN 🆕                    │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: CUSTOMER ADDS UPDATE/COMMENT
┌─────────────────────────────────────────────────────────────┐
│ Customer clicks on Ticket 2 → Reads agent's comment        │
│ Adds reply: "The issue persists on Chrome browser"         │
│ Clicks "Send"                                                │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update Ticket (Add comment):                            │
│    - comments.push({                                        │
│        author: customer_id,                                 │
│        authorName: "John Doe",                             │
│        authorRole: "customer",                             │
│        text: "The issue persists...",                      │
│        timestamp: Date.now()                                │
│      })                                                     │
│    - updatedAt: Date.now() (auto)                          │
│                                                             │
│ 2. Create AuditLog:                                        │
│    - action: "COMMENT_ADDED"                               │
│    - entityType: "COMMENT"                                 │
│    - ticketRef: ticket_id                                  │
│    - performedBy: customer_id                              │
│    - performedByRole: "customer"                           │
│                                                             │
│ 3. Trigger Notification (via application):                │
│    - Notify assigned agent of new customer comment         │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 3: CUSTOMER TRACKS RESOLUTION TIME
┌─────────────────────────────────────────────────────────────┐
│ Customer views ticket details → Sees virtual fields        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ VIRTUAL FIELD CALCULATION:                                  │
│                                                             │
│ - ageInDays:                                                │
│     Math.floor((now - createdAt) / (1000*60*60*24))       │
│     Result: "7 days old"                                    │
│                                                             │
│ - resolutionTimeInHours: (if resolved)                     │
│     Math.floor((resolvedAt - createdAt) / (1000*60*60))   │
│     Result: "4 hours to resolve"                           │
│                                                             │
│ DISPLAY TO CUSTOMER:                                        │
│   "Your ticket was resolved in 4 hours"                    │
│   "Average resolution time: 6 hours"                       │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. Customer queries → Domain-filtered tickets
2. Ticket details → Populated with agent info
3. Comment added → Embedded in ticket
4. Virtual fields → Calculated on retrieval
5. Audit log → Customer actions tracked
6. Notification → Agent alerted (app-level)

**Key Database Features Used:**
- Customer index (customer + createdAt)
- Populate (assignedTo agent details)
- Virtual fields (ageInDays, resolutionTimeInHours)
- Embedded comments (no separate collection)
- Automatic timestamps (updatedAt)

---

### **USE CASE 6: Admin User Management & Blocking** 🔐

**Actors:** Admin  
**Goal:** Manage users, block/unblock accounts  
**Database Operations:** User query, User UPDATE, AuditLog INSERT

#### **User Journey Flow:**

```
Step 1: ADMIN VIEWS ALL USERS (Domain-filtered)
┌─────────────────────────────────────────────────────────────┐
│ Admin navigates to "User Management"                       │
│ Views all users from their domain                          │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ User.find({                                                │
│   domain: "amazon.com",                                    │
│   isActive: true                                            │
│ })                                                          │
│ .sort({ role: 1, createdAt: -1 })                         │
│                                                             │
│ RESULT: User list grouped by role                          │
│   - 5 Admins                                                │
│   - 20 Agents                                               │
│   - 150 Customers                                           │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: ADMIN BLOCKS PROBLEMATIC USER
┌─────────────────────────────────────────────────────────────┐
│ Admin identifies user violating policy                     │
│ Clicks "Block User" on user profile                        │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update User Document (Soft Delete):                     │
│    - isActive: false                                        │
│    - updatedAt: Date.now()                                 │
│                                                             │
│ 2. Update User's Active Tickets:                           │
│    Ticket.updateMany(                                       │
│      { assignedTo: blocked_user_id, status: "IN_PROGRESS" },
│      { $set: { assignedTo: null, assignedToName: null } }  │
│    )                                                        │
│                                                             │
│ 3. Create AuditLog:                                        │
│    - action: "USER_BLOCKED"                                │
│    - entityType: "USER"                                    │
│    - entityId: blocked_user_id                             │
│    - performedBy: admin_id                                 │
│    - performedByRole: "admin"                              │
│    - changes: {                                             │
│        before: {isActive: true},                           │
│        after: {isActive: false}                            │
│      }                                                      │
│    - metadata: {                                            │
│        description: "Blocked for policy violation"         │
│      }                                                      │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 3: BLOCKED USER ATTEMPTS LOGIN
┌─────────────────────────────────────────────────────────────┐
│ Blocked user tries to log in                               │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERY:                                             │
│                                                             │
│ User.findOne({                                             │
│   email: "blocked@amazon.com",                             │
│   isActive: true  // ❌ FAILS - user is inactive           │
│ })                                                          │
│                                                             │
│ RESULT: null (no active user found)                        │
│                                                             │
│ APPLICATION RESPONSE:                                       │
│   "Account has been deactivated. Contact admin."           │
│                                                             │
│ CREATE AUDITLOG:                                           │
│   - action: "LOGIN_FAILED"                                 │
│   - metadata: {description: "Inactive account"}            │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 4: ADMIN UNBLOCKS USER (Later)
┌─────────────────────────────────────────────────────────────┐
│ DATABASE OPERATIONS:                                        │
│                                                             │
│ 1. Update User:                                            │
│    - isActive: true                                         │
│                                                             │
│ 2. Create AuditLog:                                        │
│    - action: "USER_UNBLOCKED"                              │
│    - changes: {before: {isActive: false}, after: {isActive: true}}
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. User listing → Domain + isActive filter
2. User blocking → Soft delete (isActive: false)
3. Ticket reassignment → Unassign from blocked user
4. Audit logging → Block/unblock tracked
5. Login prevention → isActive check

**Key Database Features Used:**
- Soft delete pattern (isActive field)
- Compound index (domain + isActive)
- Cascade updates (reassign tickets)
- Audit trail (USER_BLOCKED, USER_UNBLOCKED)
- Login prevention (application-level)

---

### **USE CASE 7: Analytics & Reporting** 📊

**Actors:** Manager, Admin  
**Goal:** Generate performance reports, analyze trends  
**Database Operations:** Aggregation queries, computed metrics

#### **User Journey Flow:**

```
Step 1: AGENT PERFORMANCE DASHBOARD
┌─────────────────────────────────────────────────────────────┐
│ Manager views "Agent Performance" report                   │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│ DATABASE QUERIES:                                           │
│                                                             │
│ 1. Top Performing Agents:                                  │
│    User.find({                                             │
│      role: "agent",                                         │
│      domain: "amazon.com",                                 │
│      isActive: true                                         │
│    })                                                       │
│    .sort({ "agentStats.ticketsResolved": -1 })            │
│    .limit(10)                                               │
│                                                             │
│    RESULT:                                                  │
│    - Agent A: 120 resolved, 3.2 hrs avg                    │
│    - Agent B: 95 resolved, 4.1 hrs avg                     │
│    - Agent C: 88 resolved, 2.9 hrs avg                     │
│                                                             │
│ 2. Current Workload:                                       │
│    Ticket.aggregate([                                       │
│      { $match: {                                            │
│          customerDomain: "amazon.com",                     │
│          status: { $in: ["OPEN", "IN_PROGRESS"] }         │
│        }                                                    │
│      },                                                     │
│      { $group: {                                            │
│          _id: "$assignedTo",                               │
│          count: { $sum: 1 }                                │
│        }                                                    │
│      },                                                     │
│      { $lookup: {                                           │
│          from: "users",                                    │
│          localField: "_id",                                │
│          foreignField: "_id",                              │
│          as: "agent"                                       │
│        }                                                    │
│      }                                                      │
│    ])                                                       │
│                                                             │
│    RESULT:                                                  │
│    - Agent A: 12 active tickets                            │
│    - Agent B: 8 active tickets                             │
│    - Agent C: 15 active tickets (overloaded)               │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 2: TICKET TRENDS ANALYSIS
┌─────────────────────────────────────────────────────────────┐
│ DATABASE AGGREGATION:                                       │
│                                                             │
│ Ticket.aggregate([                                          │
│   { $match: {                                               │
│       customerDomain: "amazon.com",                        │
│       createdAt: { $gte: last30Days }                     │
│     }                                                       │
│   },                                                        │
│   { $group: {                                               │
│       _id: {                                                │
│         date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
│         status: "$status"                                   │
│       },                                                    │
│       count: { $sum: 1 }                                   │
│     }                                                       │
│   },                                                        │
│   { $sort: { "_id.date": 1 } }                            │
│ ])                                                          │
│                                                             │
│ RESULT: Daily ticket creation/resolution trends            │
│   - Oct 1: 15 created, 12 resolved                         │
│   - Oct 2: 18 created, 14 resolved                         │
│   - Oct 3: 22 created, 20 resolved                         │
│   - ... (trend visualization data)                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 3: PRIORITY DISTRIBUTION
┌─────────────────────────────────────────────────────────────┐
│ DATABASE AGGREGATION:                                       │
│                                                             │
│ Ticket.aggregate([                                          │
│   { $match: {                                               │
│       customerDomain: "amazon.com",                        │
│       status: { $ne: "CLOSED" }                            │
│     }                                                       │
│   },                                                        │
│   { $group: {                                               │
│       _id: "$priority",                                    │
│       count: { $sum: 1 },                                  │
│       avgAge: { $avg: "$ageInDays" }                       │
│     }                                                       │
│   }                                                         │
│ ])                                                          │
│                                                             │
│ RESULT: Priority breakdown                                  │
│   - URGENT: 5 tickets (avg 0.5 days old)                   │
│   - HIGH: 23 tickets (avg 2.1 days old)                    │
│   - MEDIUM: 67 tickets (avg 4.5 days old)                  │
│   - LOW: 45 tickets (avg 7.2 days old)                     │
└─────────────────────────────────────────────────────────────┘
                          ↓
Step 4: AUDIT ACTIVITY REPORT
┌─────────────────────────────────────────────────────────────┐
│ DATABASE AGGREGATION:                                       │
│                                                             │
│ AuditLog.aggregate([                                        │
│   { $match: {                                               │
│       domain: "amazon.com",                                │
│       createdAt: { $gte: last7Days }                       │
│     }                                                       │
│   },                                                        │
│   { $group: {                                               │
│       _id: "$action",                                      │
│       count: { $sum: 1 }                                   │
│     }                                                       │
│   },                                                        │
│   { $sort: { count: -1 } }                                 │
│ ])                                                          │
│                                                             │
│ RESULT: System activity breakdown                          │
│   - COMMENT_ADDED: 342 times                               │
│   - STATUS_CHANGED: 156 times                              │
│   - TICKET_CREATED: 89 times                               │
│   - LOGIN_SUCCESS: 567 times                               │
│   - TICKET_ASSIGNED: 87 times                              │
└─────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. Agent stats → Pre-calculated in User.agentStats
2. Aggregation queries → Real-time ticket analysis
3. Trend analysis → Time-based grouping
4. Virtual fields → Used in aggregations
5. Audit logs → Activity tracking

**Key Database Features Used:**
- Aggregation pipeline (group, lookup, sort)
- Pre-calculated stats (User.agentStats)
- Virtual fields in aggregations
- Compound indexes for filtering
- Date-based queries

---

## 🎯 **SUMMARY OF USE CASES**

| Use Case | Primary Collections | Key Operations | Audit Actions |
|----------|-------------------|----------------|---------------|
| **1. Customer Registration & Ticket Creation** | User, Ticket, AuditLog | INSERT (User, Ticket), Domain extraction | USER_CREATED, TICKET_CREATED |
| **2. Agent Assignment & Resolution** | Ticket, User, AuditLog | UPDATE (Ticket, User.agentStats), Array push (comments) | TICKET_ASSIGNED, STATUS_CHANGED, COMMENT_ADDED |
| **3. Multi-Tenant Filtering** | Ticket, User | QUERY with domain filter | N/A (read-only) |
| **4. Audit Trail & Compliance** | AuditLog | QUERY (ticketRef, performedBy), Populate | All 17 action types |
| **5. Customer Self-Service** | Ticket, AuditLog | QUERY (customer), UPDATE (comments), Virtual fields | COMMENT_ADDED |
| **6. Admin User Management** | User, Ticket, AuditLog | UPDATE (isActive), Cascade updates | USER_BLOCKED, USER_UNBLOCKED, LOGIN_FAILED |
| **7. Analytics & Reporting** | Ticket, User, AuditLog | AGGREGATE (group, lookup, sort), Stats calculation | N/A (read-only) |

---

## 🔄 **CROSS-CUTTING WORKFLOWS**

### **Automatic Audit Logging (All Use Cases)**
Every database operation triggers audit logging:
- User actions → LOGIN_SUCCESS, LOGOUT, LOGIN_FAILED
- Ticket operations → TICKET_CREATED, STATUS_CHANGED, etc.
- Comment operations → COMMENT_ADDED
- Admin actions → USER_BLOCKED, TICKET_ASSIGNED

### **Domain-Based Security (All Use Cases)**
Every query automatically filters by domain:
- User queries → `{ domain: currentUser.domain }`
- Ticket queries → `{ customerDomain: currentUser.domain }`
- AuditLog queries → `{ domain: currentUser.domain }`

### **Denormalization Pattern (Performance)**
Critical fields are cached to avoid joins:
- `customerName`, `customerEmail` in Ticket
- `assignedToName` in Ticket
- `authorName`, `authorRole` in Comment
- `performedByName`, `performedByRole` in AuditLog

---

## 🔐 **SYSTEM BEHAVIORS & CONSTRAINTS**

This section details critical business rules, access controls, and operational constraints that should be represented in your ER diagram through annotations, color coding, or supplementary diagrams.

---

### **1. ROLE-BASED ACCESS & ASSIGNMENT RULES** 👥

#### **Role Hierarchy & Permissions**

```
┌─────────────────────────────────────────────────────────────────────┐
│                         ROLE HIERARCHY                              │
│                                                                     │
│                          ┌──────────┐                               │
│                          │  ADMIN   │ (Highest Authority)           │
│                          └─────┬────┘                               │
│                                │                                    │
│                     ┌──────────┴──────────┐                         │
│                     ▼                     ▼                         │
│              ┌──────────┐          ┌──────────┐                     │
│              │  AGENT   │          │ CUSTOMER │                     │
│              └──────────┘          └──────────┘                     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

#### **Permission Matrix**

| Operation | Customer | Agent | Admin | Database Enforcement |
|-----------|----------|-------|-------|---------------------|
| **User Management** |
| Create own account | ✅ | ✅ | ✅ | Default role: 'customer' |
| View own profile | ✅ | ✅ | ✅ | Query: `{ _id: userId }` |
| Update own profile | ✅ | ✅ | ✅ | Middleware: validate userId |
| View all users (same domain) | ❌ | ❌ | ✅ | Query: `{ domain, role: admin }` |
| Block/Unblock users | ❌ | ❌ | ✅ | Update: `{ isActive: false }` |
| Change user roles | ❌ | ❌ | ✅ | Enum validation in schema |
| **Ticket Management** |
| Create ticket | ✅ | ✅ | ✅ | Auto-set: `customer: userId` |
| View own tickets | ✅ | ❌ | ❌ | Query: `{ customer: userId }` |
| View assigned tickets | ❌ | ✅ | ✅ | Query: `{ assignedTo: userId }` |
| View all tickets (domain) | ❌ | ❌ | ✅ | Query: `{ customerDomain: domain }` |
| Assign ticket to agent | ❌ | ❌ | ✅ | Validate: assignedTo is agent/admin |
| Update ticket status | ❌ | ✅ | ✅ | Condition: ticket.assignedTo === userId |
| Update priority | ❌ | ❌ | ✅ | Admin-only field update |
| Close/Reopen ticket | ❌ | ✅ | ✅ | Status transition validation |
| Delete ticket | ❌ | ❌ | ✅ | Hard delete + cascade to AuditLog |
| **Comment Management** |
| Add comment to own ticket | ✅ | ❌ | ❌ | Validate: ticket.customer === userId |
| Add comment to assigned ticket | ❌ | ✅ | ✅ | Validate: ticket.assignedTo === userId |
| View comments | ✅ | ✅ | ✅ | Based on ticket access rights |
| Edit/Delete comment | ❌ | ❌ | ❌ | Immutable (create new instead) |
| **Audit Logs** |
| View own activity | ✅ | ✅ | ✅ | Query: `{ performedBy: userId }` |
| View all audit logs (domain) | ❌ | ❌ | ✅ | Query: `{ domain: adminDomain }` |
| Delete audit logs | ❌ | ❌ | ❌ | Never deleted (compliance) |

#### **Assignment Rules & Constraints**

**Rule 1: Agent/Admin Only Assignment**
```javascript
// Schema validation
assignedTo: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  validate: {
    validator: async function(userId) {
      if (!userId) return true; // null is valid (unassigned)
      const user = await User.findById(userId);
      return user && ['agent', 'admin'].includes(user.role);
    },
    message: 'Can only assign tickets to agents or admins'
  }
}
```

**Rule 2: Domain-Based Assignment**
```javascript
// Application-level enforcement
async function assignTicket(ticketId, agentId, adminUser) {
  const ticket = await Ticket.findById(ticketId);
  const agent = await User.findById(agentId);
  
  // Validate same domain
  if (ticket.customerDomain !== agent.domain) {
    throw new Error('Cannot assign ticket to agent from different domain');
  }
  
  // Validate agent role
  if (!['agent', 'admin'].includes(agent.role)) {
    throw new Error('User must be agent or admin');
  }
  
  // Validate agent is active
  if (!agent.isActive) {
    throw new Error('Cannot assign to inactive agent');
  }
  
  // Update ticket
  ticket.assignedTo = agentId;
  ticket.assignedToName = agent.name;
  ticket.lastUpdatedBy = adminUser._id;
  await ticket.save();
}
```

**Rule 3: Single Assignment Only**
```
CONSTRAINT: One ticket can only be assigned to ONE agent at a time
DATABASE FIELD: assignedTo (ObjectId, not array)
BEHAVIOR: Reassignment overwrites previous assignment
AUDIT: Both unassignment and new assignment are logged
```

**Rule 4: Auto-Unassignment on User Block**
```javascript
// When admin blocks a user
User.findByIdAndUpdate(userId, { isActive: false });

// Cascade: Unassign all tickets
await Ticket.updateMany(
  { assignedTo: userId, status: { $in: ['OPEN', 'IN_PROGRESS'] } },
  { $set: { assignedTo: null, assignedToName: null } }
);

// Audit log both operations
await AuditLog.logAction({
  action: 'USER_BLOCKED',
  entityType: 'USER',
  entityId: userId,
  performedBy: adminId
});

await AuditLog.logAction({
  action: 'TICKET_UNASSIGNED',
  entityType: 'TICKET',
  changes: { before: { assignedTo: userId }, after: { assignedTo: null } }
});
```

#### **ER Diagram Annotations for Roles**

**Visual Representation:**
```
USER Entity:
  - Add color coding: 
    * Red border = Admin
    * Blue border = Agent
    * Green border = Customer
  
  - Add constraint note:
    "role ENUM: customer (default), agent, admin"
    "isActive BOOLEAN: false = soft deleted"

TICKET Entity (assignedTo relationship):
  - Add cardinality note: "0..1" (optional, max one agent)
  - Add constraint: "assignedTo.role IN ['agent', 'admin']"
  - Add constraint: "assignedTo.domain = customerDomain"
  - Add constraint: "assignedTo.isActive = true"
```

---

### **2. MULTI-TENANCY DOMAIN FILTERING & ISOLATION** 🏢

#### **Domain Extraction & Storage Architecture**

```
┌─────────────────────────────────────────────────────────────────────┐
│                  DOMAIN EXTRACTION WORKFLOW                         │
│                                                                     │
│  User Registration/Update                                           │
│         │                                                            │
│         ▼                                                            │
│  email: "john@amazon.com"                                          │
│         │                                                            │
│         ▼                                                            │
│  ┌──────────────────┐                                               │
│  │  Pre-Save Hook   │                                               │
│  │  (Middleware)    │                                               │
│  └────────┬─────────┘                                               │
│           │                                                          │
│           ▼                                                          │
│  Split email by '@'                                                 │
│  domain = parts[1].toLowerCase()                                    │
│           │                                                          │
│           ▼                                                          │
│  User.domain = "amazon.com"                                         │
│           │                                                          │
│           ▼                                                          │
│  INDEXED in database                                                │
│  Index: { domain: 1, role: 1 }                                     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

#### **Domain Isolation Enforcement Levels**

**Level 1: Database Schema (Pre-Save Middleware)**
```javascript
// User.js - Automatic domain extraction
userSchema.pre('save', async function (next) {
  if (this.isModified('email') && this.email) {
    const emailParts = this.email.split('@');
    if (emailParts.length === 2) {
      this.domain = emailParts[1].toLowerCase();
      console.log('Domain extracted:', this.domain);
    }
  }
  next();
});

// Ticket.js - Automatic domain extraction
ticketSchema.pre('save', function (next) {
  if (this.isModified('customerEmail') && this.customerEmail) {
    const emailParts = this.customerEmail.split('@');
    if (emailParts.length === 2) {
      this.customerDomain = emailParts[1].toLowerCase();
    }
  }
  next();
});
```

**Level 2: Application Middleware (Authentication Layer)**
```javascript
// auth.js - Extract domain from authenticated user
const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  const decoded = jwt.verify(token, SECRET);
  
  const user = await User.findById(decoded.userId);
  if (!user || !user.isActive) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  
  // Attach user and domain to request
  req.user = user;
  req.userDomain = user.domain; // ← Domain attached to all requests
  next();
};
```

**Level 3: Query-Level Filtering (All DB Operations)**
```javascript
// Automatic domain filtering in all controllers

// Example: Get all tickets
async function getTickets(req, res) {
  const tickets = await Ticket.find({
    customerDomain: req.userDomain  // ← Mandatory filter
  })
  .sort({ createdAt: -1 });
  
  res.json(tickets);
}

// Example: Get all users
async function getUsers(req, res) {
  const users = await User.find({
    domain: req.userDomain,  // ← Mandatory filter
    isActive: true
  })
  .sort({ role: 1, name: 1 });
  
  res.json(users);
}

// Example: Get audit logs
async function getAuditLogs(req, res) {
  const logs = await AuditLog.find({
    domain: req.userDomain  // ← Mandatory filter
  })
  .sort({ createdAt: -1 })
  .limit(100);
  
  res.json(logs);
}
```

#### **Cross-Domain Prevention Rules**

**Rule 1: Prevent Cross-Domain User Access**
```javascript
// Attempting to access user from different domain
const user = await User.findOne({
  _id: requestedUserId,
  domain: req.userDomain  // ← Security filter
});

if (!user) {
  return res.status(404).json({ 
    message: 'User not found or access denied' 
  });
}
```

**Rule 2: Prevent Cross-Domain Ticket Assignment**
```javascript
// Admin tries to assign ticket to agent from different domain
async function assignTicket(ticketId, agentId, req) {
  const ticket = await Ticket.findOne({
    _id: ticketId,
    customerDomain: req.userDomain  // ← Must match admin's domain
  });
  
  const agent = await User.findOne({
    _id: agentId,
    domain: req.userDomain,  // ← Agent must be from same domain
    role: { $in: ['agent', 'admin'] },
    isActive: true
  });
  
  if (!ticket || !agent) {
    throw new Error('Invalid ticket or agent, or domain mismatch');
  }
  
  // Safe to assign
  ticket.assignedTo = agentId;
  await ticket.save();
}
```

**Rule 3: Audit Log Domain Tagging**
```javascript
// All audit logs tagged with domain for filtering
await AuditLog.logAction({
  action: 'TICKET_CREATED',
  entityType: 'TICKET',
  entityId: ticket._id,
  performedBy: user._id,
  performedByName: user.name,
  performedByRole: user.role,
  domain: user.domain,  // ← Tagged for domain filtering
  metadata: { ipAddress: req.ip }
});
```

#### **Domain Isolation Examples**

**Scenario: Two Companies Using Same System**

```
┌─────────────────────────────────────────────────────────────────────┐
│                    AMAZON.COM (Domain 1)                            │
├─────────────────────────────────────────────────────────────────────┤
│ Users: alice@amazon.com (admin), mike@amazon.com (agent)           │
│ Tickets: 50 tickets from amazon.com customers                       │
│ Audit Logs: 500 actions with domain="amazon.com"                   │
│                                                                     │
│ DATABASE QUERIES:                                                   │
│ User.find({ domain: "amazon.com" })  → 15 users                    │
│ Ticket.find({ customerDomain: "amazon.com" })  → 50 tickets        │
│ AuditLog.find({ domain: "amazon.com" })  → 500 logs                │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                  MICROSOFT.COM (Domain 2)                           │
├─────────────────────────────────────────────────────────────────────┤
│ Users: bob@microsoft.com (admin), jane@microsoft.com (agent)       │
│ Tickets: 75 tickets from microsoft.com customers                    │
│ Audit Logs: 800 actions with domain="microsoft.com"                │
│                                                                     │
│ DATABASE QUERIES:                                                   │
│ User.find({ domain: "microsoft.com" })  → 20 users                 │
│ Ticket.find({ customerDomain: "microsoft.com" })  → 75 tickets     │
│ AuditLog.find({ domain: "microsoft.com" })  → 800 logs             │
└─────────────────────────────────────────────────────────────────────┘

ISOLATION GUARANTEE:
❌ Alice (Amazon admin) CANNOT see Microsoft tickets
❌ Bob (Microsoft admin) CANNOT see Amazon tickets
❌ Mike (Amazon agent) CANNOT be assigned Microsoft tickets
✅ Each domain operates independently
✅ Shared database, isolated data
```

#### **ER Diagram Annotations for Multi-Tenancy**

**Visual Representation:**
```
USER Entity:
  - Add field annotation: "domain: Auto-extracted from email"
  - Add index symbol: ⚡ on domain field
  - Add note: "Compound Index: { domain: 1, role: 1 }"

TICKET Entity:
  - Add field annotation: "customerDomain: Auto-extracted from customerEmail"
  - Add index symbol: ⚡ on customerDomain field
  - Add note: "Compound Index: { customerDomain: 1, status: 1 }"
  - Add security note: "All queries filtered by customerDomain"

AUDITLOG Entity:
  - Add field annotation: "domain: Copied from user.domain"
  - Add index symbol: ⚡ on domain field
  - Add retention note: "Never filtered out, always preserved"

Add Cross-Entity Constraint:
  "Ticket.customerDomain MUST EQUAL assignedTo.domain"
  "All operations enforce domain isolation at application layer"
```

---

### **3. AUDIT LOG GENERATION & RETENTION POLICIES** 📝

#### **Automatic Audit Logging Architecture**

```
┌─────────────────────────────────────────────────────────────────────┐
│                   AUDIT LOG TRIGGER FLOW                            │
│                                                                     │
│  User Action (API Request)                                          │
│         │                                                            │
│         ▼                                                            │
│  ┌──────────────────┐                                               │
│  │  Controller      │                                               │
│  │  (Business Logic)│                                               │
│  └────────┬─────────┘                                               │
│           │                                                          │
│           ├─────────────────────────────────────────┐               │
│           │                                         │               │
│           ▼                                         ▼               │
│  ┌──────────────────┐                    ┌──────────────────┐      │
│  │ Database         │                    │ AuditLog.logAction│      │
│  │ Operation        │                    │ (Async)           │      │
│  │ (Ticket/User)    │                    └─────────┬────────┘      │
│  └────────┬─────────┘                              │               │
│           │                                         │               │
│           │                          ┌──────────────┴──────┐       │
│           │                          │                     │       │
│           │                          ▼                     ▼       │
│           │                  Success: Log saved    Fail: Console   │
│           │                  Return operation      (Don't break)   │
│           │                                                        │
│           ▼                                                        │
│  Return Response to Client                                         │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

#### **Audit Log Generation Rules**

**Rule 1: Never Fail Main Operation**
```javascript
// AuditLog.logAction implementation
auditLogSchema.statics.logAction = async function (data) {
  try {
    const log = await this.create(data);
    console.log('✅ Audit Log Created:', log._id);
    return log;
  } catch (error) {
    // ❗ DON'T throw - just log error
    console.error('❌ Audit Log Failed (non-critical):', error.message);
    return null;  // Graceful degradation
  }
};

// Usage in controller
async function updateTicketStatus(ticketId, newStatus, req) {
  const ticket = await Ticket.findById(ticketId);
  const oldStatus = ticket.status;
  
  // Main operation
  ticket.status = newStatus;
  await ticket.save();  // ← This must succeed
  
  // Audit logging (fire and forget)
  AuditLog.logAction({
    action: 'STATUS_CHANGED',
    entityType: 'TICKET',
    entityId: ticketId,
    performedBy: req.user._id,
    changes: { before: { status: oldStatus }, after: { status: newStatus } }
  }); // ← If this fails, main operation still succeeds
  
  return ticket;
}
```

**Rule 2: Comprehensive Action Coverage**
```javascript
// All 17 auditable actions

// User Actions
USER_CREATED         → On user registration
USER_UPDATED         → On profile update
USER_DELETED         → On account deletion (rare)
USER_BLOCKED         → Admin blocks user (isActive: false)
USER_UNBLOCKED       → Admin unblocks user (isActive: true)

// Authentication Actions
LOGIN_SUCCESS        → Successful login
LOGIN_FAILED         → Failed login attempt (wrong password, inactive account)
LOGOUT               → User logs out

// Ticket Actions
TICKET_CREATED       → Customer creates ticket
TICKET_UPDATED       → Any field update (subject, description, etc.)
TICKET_ASSIGNED      → Admin/agent assigns ticket
TICKET_UNASSIGNED    → Admin removes assignment
TICKET_DELETED       → Admin hard-deletes ticket
STATUS_CHANGED       → Status transition (OPEN → IN_PROGRESS, etc.)
PRIORITY_CHANGED     → Priority update (LOW → HIGH, etc.)

// Comment Actions
COMMENT_ADDED        → User adds comment to ticket
COMMENT_UPDATED      → User edits comment (if allowed)
COMMENT_DELETED      → Admin deletes comment
```

**Rule 3: Change Tracking (Before/After States)**
```javascript
// Track state changes for critical fields
async function updateTicket(ticketId, updates, req) {
  const ticket = await Ticket.findById(ticketId);
  
  // Capture BEFORE state
  const before = {
    status: ticket.status,
    priority: ticket.priority,
    assignedTo: ticket.assignedTo,
    assignedToName: ticket.assignedToName
  };
  
  // Apply updates
  Object.assign(ticket, updates);
  await ticket.save();
  
  // Capture AFTER state
  const after = {
    status: ticket.status,
    priority: ticket.priority,
    assignedTo: ticket.assignedTo,
    assignedToName: ticket.assignedToName
  };
  
  // Log with before/after comparison
  await AuditLog.logAction({
    action: 'TICKET_UPDATED',
    entityType: 'TICKET',
    entityId: ticketId,
    performedBy: req.user._id,
    performedByName: req.user.name,
    performedByRole: req.user.role,
    changes: { before, after },  // ← Complete state tracking
    ticketRef: ticketId,
    domain: req.userDomain,
    metadata: {
      ipAddress: req.ip,
      userAgent: req.headers['user-agent']
    }
  });
}
```

**Rule 4: Metadata Capture**
```javascript
// Capture contextual information
{
  metadata: {
    ipAddress: "192.168.1.100",        // Request IP
    userAgent: "Mozilla/5.0...",       // Browser/client
    description: "Admin escalated priority due to SLA breach",
    additionalInfo: {
      slaDeadline: "2025-10-28T10:00:00Z",
      reasonCode: "SLA_BREACH"
    }
  }
}
```

#### **Retention Policies**

**Policy 1: Permanent Retention (Default)**
```javascript
// Audit logs are NEVER deleted automatically
// Reason: Compliance, legal, security

// ❌ NO automatic cleanup
// ❌ NO cascade delete when entity is deleted
// ❌ NO soft delete

// ✅ Preserve forever
// ✅ Keep even if user/ticket deleted
// ✅ Historical accuracy
```

**Policy 2: Archive Old Logs (Optional)**
```javascript
// Optional: Archive logs older than 7 years
// Implementation: Move to cold storage, not delete

async function archiveOldAuditLogs() {
  const sevenYearsAgo = new Date();
  sevenYearsAgo.setFullYear(sevenYearsAgo.getFullYear() - 7);
  
  // Query old logs
  const oldLogs = await AuditLog.find({
    createdAt: { $lt: sevenYearsAgo }
  });
  
  // Export to archive storage (S3, glacier, etc.)
  await exportToArchive(oldLogs);
  
  // Mark as archived (don't delete)
  await AuditLog.updateMany(
    { _id: { $in: oldLogs.map(l => l._id) } },
    { $set: { archived: true, archivedAt: new Date() } }
  );
  
  console.log(`Archived ${oldLogs.length} audit logs`);
}
```

**Policy 3: Query Performance Optimization**
```javascript
// Index strategy for old logs
auditLogSchema.index({ createdAt: -1 }); // Recent first
auditLogSchema.index({ archived: 1, createdAt: -1 }); // Separate archived

// Query only active logs by default
async function getRecentAuditLogs(domain, limit = 100) {
  return AuditLog.find({
    domain,
    archived: { $ne: true }  // Exclude archived
  })
  .sort({ createdAt: -1 })
  .limit(limit);
}
```

**Policy 4: Compliance Export**
```javascript
// Generate compliance reports
async function generateComplianceReport(domain, startDate, endDate) {
  const logs = await AuditLog.find({
    domain,
    createdAt: { $gte: startDate, $lte: endDate }
  })
  .sort({ createdAt: 1 })
  .populate('performedBy', 'name email role');
  
  // Group by action type
  const report = {
    domain,
    period: { start: startDate, end: endDate },
    summary: {},
    details: logs
  };
  
  // Count by action
  logs.forEach(log => {
    report.summary[log.action] = (report.summary[log.action] || 0) + 1;
  });
  
  return report;
}
```

#### **ER Diagram Annotations for Audit Logs**

**Visual Representation:**
```
AUDITLOG Entity:
  - Add special symbol: 🔒 (locked, never deleted)
  - Add note: "PERMANENT RETENTION - No cascade deletes"
  - Add note: "17 action types tracked"
  - Add indexes:
    * ⚡ { ticketRef: 1, createdAt: -1 }
    * ⚡ { performedBy: 1, createdAt: -1 }
    * ⚡ { domain: 1, createdAt: -1 }
    * ⚡ { action: 1, createdAt: -1 }

Relationships:
  - User → AuditLog: Add note "Preserved even if user deleted"
  - Ticket → AuditLog: Add note "Preserved even if ticket deleted"
  - Add constraint: "No ON DELETE CASCADE"

Add Policy Box:
  ┌────────────────────────────────────┐
  │   AUDIT LOG RETENTION POLICY       │
  ├────────────────────────────────────┤
  │ • Never auto-delete                │
  │ • Preserve on entity deletion      │
  │ • Optional archive after 7 years   │
  │ • Compliance export available      │
  │ • Before/after state tracking      │
  │ • IP & User-Agent captured         │
  └────────────────────────────────────┘
```

---

### **4. SOFT DELETE & DATA PRESERVATION STRATEGIES** 🗑️

#### **Soft Delete Architecture**

```
┌─────────────────────────────────────────────────────────────────────┐
│                      SOFT DELETE PATTERN                            │
│                                                                     │
│  Instead of:                        We use:                         │
│  ─────────────                      ────────                        │
│  User.deleteOne()                   User.updateOne()                │
│         │                                  │                        │
│         ▼                                  ▼                        │
│  ┌──────────────┐                  ┌──────────────┐                │
│  │ HARD DELETE  │                  │ SOFT DELETE  │                │
│  │ (PERMANENT)  │                  │ (REVERSIBLE) │                │
│  └──────┬───────┘                  └──────┬───────┘                │
│         │                                  │                        │
│         ▼                                  ▼                        │
│  Record LOST                        { isActive: false }             │
│  ❌ Data gone                       ✅ Data preserved               │
│  ❌ No recovery                     ✅ Can restore                  │
│  ❌ Breaks references               ✅ Maintains integrity          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

#### **Soft Delete Implementation**

**User Soft Delete**
```javascript
// Schema field
const userSchema = new mongoose.Schema({
  isActive: {
    type: Boolean,
    default: true
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
});

// Soft delete function
async function blockUser(userId, adminId) {
  const user = await User.findById(userId);
  
  // Soft delete
  user.isActive = false;
  user.deletedAt = new Date();
  user.deletedBy = adminId;
  await user.save();
  
  // Cascade: Unassign tickets
  await Ticket.updateMany(
    { assignedTo: userId, status: { $in: ['OPEN', 'IN_PROGRESS'] } },
    { $set: { assignedTo: null, assignedToName: null } }
  );
  
  // Audit log
  await AuditLog.logAction({
    action: 'USER_BLOCKED',
    entityType: 'USER',
    entityId: userId,
    performedBy: adminId,
    changes: {
      before: { isActive: true },
      after: { isActive: false, deletedAt: new Date() }
    }
  });
  
  return user;
}

// Restore function
async function unblockUser(userId, adminId) {
  const user = await User.findById(userId);
  
  // Restore
  user.isActive = true;
  user.deletedAt = null;
  user.deletedBy = null;
  await user.save();
  
  // Audit log
  await AuditLog.logAction({
    action: 'USER_UNBLOCKED',
    entityType: 'USER',
    entityId: userId,
    performedBy: adminId,
    changes: {
      before: { isActive: false },
      after: { isActive: true }
    }
  });
  
  return user;
}
```

**Query Filtering for Soft Deleted Records**
```javascript
// Always filter out soft-deleted users
async function getActiveUsers(domain) {
  return User.find({
    domain,
    isActive: true  // ← Exclude soft-deleted
  });
}

// Include soft-deleted for admin view
async function getAllUsers(domain, includeDeleted = false) {
  const query = { domain };
  if (!includeDeleted) {
    query.isActive = true;
  }
  return User.find(query);
}

// Login prevention for soft-deleted users
async function login(email, password) {
  const user = await User.findOne({
    email,
    isActive: true  // ← Blocked users can't login
  }).select('+password');
  
  if (!user) {
    throw new Error('Invalid credentials or account deactivated');
  }
  
  // Validate password...
}
```

#### **Data Preservation Strategies**

**Strategy 1: Preserve User Data After Deletion**
```
When user is soft-deleted (isActive: false):

✅ PRESERVE:
  - User document in database
  - User's created tickets (maintain customer reference)
  - User's comments (maintain authorship)
  - User's audit log entries (maintain history)
  - User profile information (for historical accuracy)

❌ PREVENT:
  - Login access
  - New ticket assignment
  - Appearing in active user lists
  - New operations/actions

📊 IMPACT:
  - Tickets show: "Created by: John Doe (Inactive)"
  - Comments show: "Author: John Doe (Inactive)"
  - Audit logs preserved with full context
```

**Strategy 2: Ticket Soft Delete (Optional)**
```javascript
// Add soft delete to tickets (if needed)
const ticketSchema = new mongoose.Schema({
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date,
    default: null
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
});

// Soft delete ticket
async function deleteTicket(ticketId, adminId) {
  const ticket = await Ticket.findById(ticketId);
  
  ticket.isDeleted = true;
  ticket.deletedAt = new Date();
  ticket.deletedBy = adminId;
  await ticket.save();
  
  // Audit log
  await AuditLog.logAction({
    action: 'TICKET_DELETED',
    entityType: 'TICKET',
    entityId: ticketId,
    performedBy: adminId,
    ticketRef: ticketId
  });
}

// Exclude deleted tickets from queries
async function getTickets(domain) {
  return Ticket.find({
    customerDomain: domain,
    isDeleted: { $ne: true }  // ← Exclude deleted
  });
}
```

**Strategy 3: Denormalized Data Preservation**
```javascript
// Why denormalization helps with soft deletes:

// PROBLEM with pure references:
{
  assignedTo: ObjectId("agent123"),  // If agent deleted, need to populate
  // ❌ If agent is deleted, .populate() returns null
}

// SOLUTION with denormalization:
{
  assignedTo: ObjectId("agent123"),
  assignedToName: "Sarah Smith",  // ✅ Preserved even if agent deleted
  assignedToRole: "agent"         // ✅ Historical snapshot
}

// BENEFIT:
// - Can display "Assigned to: Sarah Smith (Inactive)"
// - No broken UI when agent is soft-deleted
// - Historical accuracy maintained
```

**Strategy 4: Audit Trail Preservation**
```javascript
// Audit logs NEVER deleted (hard or soft)
// Reason: Legal compliance, security, accountability

// Example: User soft-deleted
await User.updateOne({ _id: userId }, { isActive: false });

// Audit logs still show full history:
const userHistory = await AuditLog.find({ performedBy: userId });
// Returns ALL actions by user, even though user is inactive

// Benefit: Complete audit trail
// - "Who created this ticket?" → Can still see
// - "Who commented here?" → Name preserved
// - "Who was assigned before?" → Full history available
```

#### **Cascade Behavior Matrix**

| Parent Entity | Child Entity | Soft Delete Behavior | Hard Delete Behavior |
|---------------|--------------|---------------------|---------------------|
| **User (soft delete)** | Tickets (as customer) | Preserve, mark customer inactive | N/A (soft delete only) |
| User (soft delete) | Tickets (as assignedTo) | Unassign (set to null) | N/A |
| User (soft delete) | Comments | Preserve, mark author inactive | N/A |
| User (soft delete) | AuditLogs | Always preserve | Always preserve |
| **Ticket (hard delete)** | Comments (embedded) | Auto-deleted | Auto-deleted |
| Ticket (hard delete) | Attachments (embedded) | Auto-deleted + cleanup files | Auto-deleted + cleanup files |
| Ticket (hard delete) | AuditLogs | Always preserve | Always preserve |
| **Ticket (soft delete)** | Comments | Preserve | N/A |
| Ticket (soft delete) | AuditLogs | Always preserve | Always preserve |

#### **Recovery Procedures**

**Recover Soft-Deleted User**
```javascript
async function recoverUser(userId, adminId) {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  if (user.isActive) {
    throw new Error('User is already active');
  }
  
  // Restore
  user.isActive = true;
  user.deletedAt = null;
  user.deletedBy = null;
  await user.save();
  
  // Audit log
  await AuditLog.logAction({
    action: 'USER_UNBLOCKED',
    entityType: 'USER',
    entityId: userId,
    performedBy: adminId,
    metadata: {
      description: 'User account recovered from soft delete'
    }
  });
  
  return user;
}
```

**Purge Permanently (Rare)**
```javascript
// Only for GDPR compliance or legal requirement
async function permanentlyDeleteUser(userId, adminId) {
  const user = await User.findById(userId);
  
  // Must be soft-deleted first
  if (user.isActive) {
    throw new Error('Must soft-delete before permanent deletion');
  }
  
  // Anonymize instead of delete (preserve data integrity)
  user.name = `[DELETED USER ${userId.slice(-6)}]`;
  user.email = `deleted-${userId}@system.local`;
  user.phone = null;
  user.profilePicture = null;
  await user.save();
  
  // Audit log (critical)
  await AuditLog.logAction({
    action: 'USER_DELETED',
    entityType: 'USER',
    entityId: userId,
    performedBy: adminId,
    metadata: {
      description: 'GDPR permanent deletion - user data anonymized'
    }
  });
  
  console.warn(`User ${userId} permanently anonymized`);
}
```

#### **ER Diagram Annotations for Soft Delete**

**Visual Representation:**
```
USER Entity:
  - Add field: isActive: Boolean (Default: true)
  - Add field: deletedAt: Date (Nullable)
  - Add field: deletedBy: ObjectId → User (Nullable)
  - Add special symbol: 🗑️ (soft delete enabled)
  - Add note: "Soft delete only - never hard delete"
  - Add constraint: "isActive: false blocks login & new assignments"

TICKET Entity:
  - Add optional fields (if soft delete implemented):
    * isDeleted: Boolean (Default: false)
    * deletedAt: Date (Nullable)
    * deletedBy: ObjectId → User (Nullable)
  - Add note: "Hard delete cascade: Comments + Attachments"
  - Add note: "Audit logs always preserved"

Relationships:
  - User (assignedTo) → Ticket:
    * Add cascade rule: "ON SOFT DELETE: SET assignedTo = NULL"
  
  - User (customer) → Ticket:
    * Add cascade rule: "ON SOFT DELETE: PRESERVE (mark inactive)"
  
  - Ticket → Comments (embedded):
    * Add cascade rule: "ON HARD DELETE: CASCADE DELETE"
  
  - Any Entity → AuditLog:
    * Add cascade rule: "NEVER DELETE (permanent retention)"

Add Strategy Box:
  ┌────────────────────────────────────┐
  │   DATA PRESERVATION STRATEGY       │
  ├────────────────────────────────────┤
  │ • Soft delete for users            │
  │ • Denormalized names preserved     │
  │ • Audit logs permanent             │
  │ • Recovery possible               │
  │ • GDPR: Anonymize not delete      │
  └────────────────────────────────────┘
```

---

## 🎨 **ER DIAGRAM ENHANCEMENT RECOMMENDATIONS**

### **Visual Encoding for Behaviors**

**Color Coding:**
- 🔴 **Red**: Admin-only operations, hard deletes
- 🟡 **Yellow**: Soft delete fields, reversible operations
- 🟢 **Green**: Automatic operations (middleware, triggers)
- 🔵 **Blue**: Multi-tenancy fields (domain)
- 🟣 **Purple**: Audit trail, permanent retention

**Symbol Legend:**
- ⚡ **Lightning**: Indexed field
- 🔒 **Lock**: Immutable, never deleted
- 🗑️ **Trash**: Soft delete enabled
- 🔄 **Arrows**: Cascade operations
- ⚙️ **Gear**: Automatic/middleware
- 🏢 **Building**: Domain-based isolation
- 👥 **People**: Role-based access

**Annotations:**
- Add constraint boxes for each entity
- Show cascade rules with arrow labels
- Indicate which fields are denormalized
- Mark virtual fields with dotted lines
- Show audit log triggers with dashed arrows

---

**This comprehensive behavior documentation ensures your ER diagram captures not just structure, but also the critical operational rules that govern your system!** 🎯🔐

---

## 🗂️ **ENTITY RELATIONSHIP DIAGRAM (ERD) DESCRIPTION**

### **Visual Representation:**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         USER (Users Collection)                              │
├─────────────────────────────────────────────────────────────────────────────┤
│ PK: _id                    ObjectId (Auto-generated)                         │
│ UK: email                  String (Unique, Indexed)                          │
│     name                   String (Required, Max: 100 chars)                 │
│     domain                 String (Extracted from email, Indexed)            │
│     password               String (Hashed, Select: false, Min: 6 chars)     │
│     role                   Enum ['customer', 'agent', 'admin'] (Indexed)    │
│     phone                  String (Optional)                                 │
│     department             String (Optional)                                 │
│     isActive               Boolean (Default: true, Indexed)                  │
│     lastLogin              Date (Nullable)                                   │
│     profilePicture         String (URL, Nullable)                            │
│     agentStats             Object (Nested Document)                          │
│       ├─ ticketsAssigned   Number (Default: 0)                               │
│       ├─ ticketsResolved   Number (Default: 0)                               │
│       └─ averageResolutionTime  Number (Default: 0, in hours)               │
│     createdAt              Date (Auto-generated)                             │
│     updatedAt              Date (Auto-generated)                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ 1:N (One user creates many tickets)
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TICKET (Tickets Collection)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│ PK: _id                    ObjectId (Auto-generated)                         │
│ FK: customer               ObjectId → User._id (Required, Indexed)           │
│     customerName           String (Denormalized from User)                   │
│     customerEmail          String (Denormalized from User)                   │
│     customerDomain         String (Extracted from email, Indexed)            │
│ FK: assignedTo             ObjectId → User._id (Nullable, Indexed)           │
│     assignedToName         String (Denormalized from User)                   │
│     subject                String (Required, Max: 200 chars)                 │
│     description            String (Required, Max: 2000 chars)                │
│     status                 Enum ['OPEN','IN_PROGRESS','RESOLVED','CLOSED']   │
│                            (Default: 'OPEN', Indexed)                        │
│     priority               Enum ['LOW','MEDIUM','HIGH','URGENT']             │
│                            (Default: 'MEDIUM', Indexed)                      │
│     category               Enum ['Technical','Billing','General',            │
│                            'Feature Request','Bug Report','Other']           │
│     tags                   Array<String> (Multiple tags)                     │
│     comments               Array<Comment> (Embedded documents)               │
│     attachments            Array<Attachment> (Embedded documents)            │
│ FK: lastUpdatedBy          ObjectId → User._id (Nullable)                    │
│     resolvedAt             Date (Nullable, Auto-set on RESOLVED)             │
│     closedAt               Date (Nullable, Auto-set on CLOSED)               │
│     createdAt              Date (Auto-generated, Indexed)                    │
│     updatedAt              Date (Auto-generated)                             │
│                                                                               │
│ VIRTUAL FIELDS (Computed, not stored):                                       │
│     ageInDays              Number (Calculated: now - createdAt)              │
│     resolutionTimeInHours  Number (Calculated: resolvedAt - createdAt)       │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ 1:N (One ticket has many comments)
                                      │
                                      ▼
        ┌───────────────────────────────────────────────────────────┐
        │         COMMENT (Embedded in Ticket)                      │
        ├───────────────────────────────────────────────────────────┤
        │ _id                ObjectId (Auto-generated)              │
        │ FK: author         ObjectId → User._id (Required)         │
        │ authorName         String (Denormalized)                  │
        │ authorRole         Enum ['admin','agent','customer']      │
        │ text               String (Required)                      │
        │ timestamp          Date (Default: now)                    │
        └───────────────────────────────────────────────────────────┘

        ┌───────────────────────────────────────────────────────────┐
        │       ATTACHMENT (Embedded in Ticket)                     │
        ├───────────────────────────────────────────────────────────┤
        │ _id                ObjectId (Auto-generated)              │
        │ filename           String                                 │
        │ url                String (Storage URL)                   │
        │ uploadedAt         Date (Default: now)                    │
        └───────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                      AUDITLOG (AuditLogs Collection)                         │
├─────────────────────────────────────────────────────────────────────────────┤
│ PK: _id                    ObjectId (Auto-generated)                         │
│     action                 Enum [17 actions] (Required, Indexed)             │
│                            ['TICKET_CREATED', 'TICKET_UPDATED',              │
│                            'STATUS_CHANGED', 'PRIORITY_CHANGED',             │
│                            'TICKET_ASSIGNED', 'TICKET_UNASSIGNED',           │
│                            'COMMENT_ADDED', 'COMMENT_UPDATED',               │
│                            'COMMENT_DELETED', 'TICKET_DELETED',              │
│                            'USER_CREATED', 'USER_UPDATED',                   │
│                            'USER_DELETED', 'USER_BLOCKED',                   │
│                            'USER_UNBLOCKED', 'LOGIN_SUCCESS',                │
│                            'LOGIN_FAILED', 'LOGOUT']                         │
│     entityType             Enum ['TICKET','USER','COMMENT','AUTH']           │
│                            (Required, Indexed)                               │
│     entityId               ObjectId (Required, Indexed - Generic reference)  │
│ FK: performedBy            ObjectId → User._id (Required, Indexed)           │
│     performedByName        String (Denormalized from User)                   │
│     performedByRole        Enum ['customer','agent','admin'] (Required)      │
│     changes                Object (Nested Document)                          │
│       ├─ before            Mixed (State before change)                       │
│       └─ after             Mixed (State after change)                        │
│     metadata               Object (Nested Document)                          │
│       ├─ ipAddress         String (Optional)                                 │
│       ├─ userAgent         String (Optional)                                 │
│       └─ description       String (Optional)                                 │
│ FK: ticketRef              ObjectId → Ticket._id (Nullable, Indexed)         │
│     domain                 String (Multi-tenancy support, Indexed)           │
│     createdAt              Date (Auto-generated, Indexed)                    │
│     updatedAt              Date (Auto-generated)                             │
│                                                                               │
│ VIRTUAL FIELDS (Computed, not stored):                                       │
│     formattedTimestamp     String (Locale formatted date)                    │
│     actionDescription      String (Human-readable action)                    │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔗 **RELATIONSHIP DETAILS**

### **1. USER ↔ TICKET Relationships**

#### **1.1 Customer Creates Tickets (One-to-Many)**
- **Cardinality:** 1:N (One User → Many Tickets)
- **Type:** Strong relationship
- **Foreign Key:** `Ticket.customer` → `User._id`
- **Denormalized Fields:**
  - `Ticket.customerName` (for performance)
  - `Ticket.customerEmail` (for filtering)
  - `Ticket.customerDomain` (for multi-tenancy)
- **Cascade Behavior:** No automatic cascade (preserve ticket history)
- **Business Rule:** A customer can create unlimited tickets

#### **1.2 Agent Assigned to Tickets (One-to-Many)**
- **Cardinality:** 1:N (One Agent → Many Tickets)
- **Type:** Weak relationship (optional assignment)
- **Foreign Key:** `Ticket.assignedTo` → `User._id` (Nullable)
- **Denormalized Fields:**
  - `Ticket.assignedToName` (for performance)
- **Cascade Behavior:** Set to NULL if agent is deleted
- **Business Rule:** Only users with role='agent' or 'admin' can be assigned

#### **1.3 User Updates Tickets (One-to-Many)**
- **Cardinality:** 1:N (One User → Many Updates)
- **Type:** Weak relationship
- **Foreign Key:** `Ticket.lastUpdatedBy` → `User._id` (Nullable)
- **Cascade Behavior:** Set to NULL if user is deleted
- **Business Rule:** Tracks last modifier for audit purposes

### **2. USER ↔ COMMENT Relationships**

#### **2.1 User Authors Comments (One-to-Many)**
- **Cardinality:** 1:N (One User → Many Comments)
- **Type:** Embedded relationship within Ticket
- **Foreign Key:** `Comment.author` → `User._id`
- **Denormalized Fields:**
  - `Comment.authorName` (snapshot at creation time)
  - `Comment.authorRole` (for display/filtering)
- **Cascade Behavior:** Comments preserved even if author deleted
- **Business Rule:** All authenticated users can comment on tickets they have access to

### **3. TICKET ↔ COMMENT Relationships**

#### **3.1 Ticket Contains Comments (One-to-Many Embedded)**
- **Cardinality:** 1:N (One Ticket → Many Comments)
- **Type:** Embedded document array
- **Implementation:** `Ticket.comments[]` array
- **Cascade Behavior:** Deleting ticket deletes all comments
- **Business Rule:** Comments ordered by timestamp (newest last)

### **4. TICKET ↔ ATTACHMENT Relationships**

#### **4.1 Ticket Contains Attachments (One-to-Many Embedded)**
- **Cardinality:** 1:N (One Ticket → Many Attachments)
- **Type:** Embedded document array
- **Implementation:** `Ticket.attachments[]` array
- **Cascade Behavior:** Deleting ticket should trigger file cleanup
- **Business Rule:** Files stored externally (URLs stored in DB)

### **5. USER ↔ AUDITLOG Relationships**

#### **5.1 User Performs Actions (One-to-Many)**
- **Cardinality:** 1:N (One User → Many Audit Logs)
- **Type:** Strong relationship
- **Foreign Key:** `AuditLog.performedBy` → `User._id`
- **Denormalized Fields:**
  - `AuditLog.performedByName` (snapshot)
  - `AuditLog.performedByRole` (snapshot)
- **Cascade Behavior:** Logs preserved for compliance
- **Business Rule:** All user actions are logged

### **6. TICKET ↔ AUDITLOG Relationships**

#### **6.1 Ticket Generates Audit Trail (One-to-Many)**
- **Cardinality:** 1:N (One Ticket → Many Audit Logs)
- **Type:** Reference relationship
- **Foreign Key:** `AuditLog.ticketRef` → `Ticket._id` (Nullable)
- **Cascade Behavior:** Logs preserved even if ticket deleted
- **Business Rule:** All ticket operations create audit logs

### **7. GENERIC ENTITY ↔ AUDITLOG Relationships**

#### **7.1 Polymorphic Audit Trail (One-to-Many)**
- **Cardinality:** 1:N (One Entity → Many Logs)
- **Type:** Polymorphic relationship
- **Implementation:**
  - `AuditLog.entityType` (discriminator field)
  - `AuditLog.entityId` (generic ObjectId reference)
- **Supported Entities:** USER, TICKET, COMMENT, AUTH
- **Business Rule:** Flexible logging for any entity type

---

## 📋 **COLLECTION SCHEMAS IN DETAIL**

### **COLLECTION 1: USER**

**Collection Name:** `users`  
**Purpose:** Store user accounts (customers, agents, admins)

#### **Fields:**

| Field Name | Data Type | Constraints | Description | Indexed |
|------------|-----------|-------------|-------------|---------|
| `_id` | ObjectId | Primary Key, Auto-generated | Unique identifier | Yes (implicit) |
| `name` | String | Required, Max: 100 chars, Trim | User's full name | No |
| `email` | String | Required, Unique, Lowercase, Trim, Email format | User's email (login credential) | Yes |
| `domain` | String | Auto-extracted, Lowercase, Trim | Email domain (e.g., 'gmail.com') | Yes (compound) |
| `password` | String | Required, Min: 6 chars, Hashed (bcrypt), Select: false | Encrypted password | No |
| `role` | Enum | Required, Values: ['customer','agent','admin'], Default: 'customer' | User authorization level | Yes (compound) |
| `phone` | String | Optional, Trim | Contact phone number | No |
| `department` | String | Optional, Trim | User's department/team | No |
| `isActive` | Boolean | Default: true | Account active status (soft delete) | Yes (compound) |
| `lastLogin` | Date | Nullable, Default: null | Last successful login timestamp | No |
| `profilePicture` | String | Nullable, URL format | Avatar/profile image URL | No |
| `agentStats` | Object | Nested document | Agent performance metrics | No |
| `agentStats.ticketsAssigned` | Number | Default: 0 | Total tickets assigned to agent | No |
| `agentStats.ticketsResolved` | Number | Default: 0 | Total tickets resolved by agent | No |
| `agentStats.averageResolutionTime` | Number | Default: 0 | Avg hours to resolve ticket | No |
| `createdAt` | Date | Auto-generated (timestamps: true) | Account creation date | No |
| `updatedAt` | Date | Auto-generated (timestamps: true) | Last modification date | No |

#### **Indexes:**
```javascript
{ email: 1 }                          // Unique index for login
{ role: 1, isActive: 1 }             // Query active users by role
{ domain: 1, role: 1 }               // Multi-tenancy filtering
```

#### **Virtual Fields:**
- `displayName` (getter): Returns `this.name`

#### **Pre-Save Middleware:**
1. **Domain Extraction:** Automatically extracts domain from email
2. **Password Hashing:** Uses bcrypt with salt rounds=10

#### **Instance Methods:**
- `comparePassword(candidatePassword)`: Validates password
- `getPublicProfile()`: Returns user object without password

#### **Static Methods:**
- `findByRole(role)`: Find all active users with specific role

#### **Validation Rules:**
- Email: Must match regex `/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/`
- Name: Cannot exceed 100 characters
- Password: Minimum 6 characters

---

### **COLLECTION 2: TICKET**

**Collection Name:** `tickets`  
**Purpose:** Store support tickets with comments and attachments

#### **Fields:**

| Field Name | Data Type | Constraints | Description | Indexed |
|------------|-----------|-------------|-------------|---------|
| `_id` | ObjectId | Primary Key, Auto-generated | Unique identifier | Yes (implicit) |
| `subject` | String | Required, Max: 200 chars, Trim | Ticket title/summary | No |
| `description` | String | Required, Max: 2000 chars, Trim | Detailed issue description | No |
| `status` | Enum | Required, Values: ['OPEN','IN_PROGRESS','RESOLVED','CLOSED'], Default: 'OPEN' | Current ticket state | Yes (compound) |
| `priority` | Enum | Values: ['LOW','MEDIUM','HIGH','URGENT'], Default: 'MEDIUM' | Issue urgency level | Yes (compound) |
| `customer` | ObjectId | Required, References: User._id | Ticket creator | Yes (compound) |
| `customerName` | String | Required, Denormalized | Snapshot of customer name | No |
| `customerEmail` | String | Required, Denormalized | Snapshot of customer email | No |
| `customerDomain` | String | Auto-extracted, Lowercase, Trim | Customer's email domain | Yes (compound) |
| `assignedTo` | ObjectId | Nullable, References: User._id | Currently assigned agent | Yes (compound) |
| `assignedToName` | String | Nullable, Denormalized | Snapshot of agent name | No |
| `comments` | Array | Embedded Comment documents | Conversation thread | No |
| `category` | Enum | Values: ['Technical','Billing','General','Feature Request','Bug Report','Other'], Default: 'General' | Ticket classification | No |
| `tags` | Array<String> | Multiple values, Trim | Searchable keywords | No |
| `attachments` | Array | Embedded Attachment documents | File references | No |
| `resolvedAt` | Date | Nullable, Auto-set on status='RESOLVED' | Resolution timestamp | No |
| `closedAt` | Date | Nullable, Auto-set on status='CLOSED' | Closure timestamp | No |
| `lastUpdatedBy` | ObjectId | Nullable, References: User._id | Last modifier | No |
| `createdAt` | Date | Auto-generated (timestamps: true) | Ticket creation date | Yes (compound) |
| `updatedAt` | Date | Auto-generated (timestamps: true) | Last modification date | No |

#### **Embedded Schema: COMMENT**

| Field Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `_id` | ObjectId | Auto-generated | Comment identifier |
| `text` | String | Required, Trim | Comment content |
| `author` | ObjectId | Required, References: User._id | Comment author |
| `authorName` | String | Required, Denormalized | Author name snapshot |
| `authorRole` | Enum | Values: ['admin','agent','customer'] | Author role snapshot |
| `timestamp` | Date | Default: Date.now | Comment creation time |

#### **Embedded Schema: ATTACHMENT**

| Field Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| `_id` | ObjectId | Auto-generated | Attachment identifier |
| `filename` | String | Required | Original filename |
| `url` | String | Required | Storage URL (S3, etc.) |
| `uploadedAt` | Date | Default: Date.now | Upload timestamp |

#### **Indexes:**
```javascript
{ status: 1, createdAt: -1 }         // List tickets by status
{ customer: 1, createdAt: -1 }       // Customer's tickets
{ assignedTo: 1, status: 1 }         // Agent's workload
{ priority: 1, status: 1 }           // Priority-based queries
{ customerDomain: 1, status: 1 }     // Multi-tenancy filtering
```

#### **Virtual Fields:**
- `ageInDays` (getter): `Math.floor((now - createdAt) / (1000 * 60 * 60 * 24))`
- `resolutionTimeInHours` (getter): `Math.floor((resolvedAt - createdAt) / (1000 * 60 * 60))`

#### **Pre-Save Middleware:**
1. **Domain Extraction:** Extracts domain from `customerEmail`
2. **Status Timestamps:**
   - Sets `resolvedAt` when status changes to 'RESOLVED'
   - Sets `closedAt` when status changes to 'CLOSED'

#### **Instance Methods:**
- `addComment(commentData)`: Adds comment and saves ticket

#### **Static Methods:**
- `getByStatus(status)`: Find tickets by status (sorted by date)
- `getCustomerTickets(customerId)`: Find customer's tickets
- `getAgentTickets(agentId)`: Find agent's assigned tickets

#### **Validation Rules:**
- Subject: Max 200 characters
- Description: Max 2000 characters

---

### **COLLECTION 3: AUDITLOG**

**Collection Name:** `auditlogs`  
**Purpose:** Track all user actions and system changes for compliance

#### **Fields:**

| Field Name | Data Type | Constraints | Description | Indexed |
|------------|-----------|-------------|-------------|---------|
| `_id` | ObjectId | Primary Key, Auto-generated | Unique identifier | Yes (implicit) |
| `action` | Enum | Required, 17 values | Type of action performed | Yes |
| `entityType` | Enum | Required, Values: ['TICKET','USER','COMMENT','AUTH'] | Type of entity affected | Yes (compound) |
| `entityId` | ObjectId | Required | ID of affected entity | Yes (compound) |
| `performedBy` | ObjectId | Required, References: User._id | Who performed action | Yes |
| `performedByName` | String | Required, Denormalized | Actor name snapshot | No |
| `performedByRole` | Enum | Required, Values: ['customer','agent','admin'] | Actor role snapshot | No |
| `changes` | Object | Nested document | State change tracking | No |
| `changes.before` | Mixed | Nullable | State before change | No |
| `changes.after` | Mixed | Nullable | State after change | No |
| `metadata` | Object | Nested document | Additional context | No |
| `metadata.ipAddress` | String | Optional | Request IP address | No |
| `metadata.userAgent` | String | Optional | Browser/client info | No |
| `metadata.description` | String | Optional | Human-readable description | No |
| `ticketRef` | ObjectId | Nullable, References: Ticket._id | Related ticket (if applicable) | Yes |
| `domain` | String | Lowercase, Trim | Multi-tenancy identifier | Yes |
| `createdAt` | Date | Auto-generated (timestamps: true) | Action timestamp | Yes |
| `updatedAt` | Date | Auto-generated (timestamps: true) | Last modification date | No |

#### **Action Enum Values (17 total):**
- **Ticket Actions:** `TICKET_CREATED`, `TICKET_UPDATED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `TICKET_ASSIGNED`, `TICKET_UNASSIGNED`, `TICKET_DELETED`
- **Comment Actions:** `COMMENT_ADDED`, `COMMENT_UPDATED`, `COMMENT_DELETED`
- **User Actions:** `USER_CREATED`, `USER_UPDATED`, `USER_DELETED`, `USER_BLOCKED`, `USER_UNBLOCKED`
- **Auth Actions:** `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGOUT`

#### **Indexes:**
```javascript
{ entityType: 1, entityId: 1, createdAt: -1 }  // Entity audit trail
{ performedBy: 1, createdAt: -1 }              // User activity history
{ ticketRef: 1, createdAt: -1 }                // Ticket audit trail
{ action: 1, createdAt: -1 }                   // Action-based queries
{ domain: 1, createdAt: -1 }                   // Multi-tenancy
{ createdAt: -1 }                              // Time-based queries
```

#### **Virtual Fields:**
- `formattedTimestamp` (getter): Locale-formatted date string
- `actionDescription` (getter): Human-readable action text
  - Example: `TICKET_CREATED` → "created ticket"

#### **Static Methods:**
- `logAction({action, entityType, entityId, performedBy, ...})`: Create audit log
- `getEntityAuditTrail(entityId, limit=50)`: Get entity history
- `getTicketAuditTrail(ticketId, limit=50)`: Get ticket history
- `getUserActivity(userId, limit=50)`: Get user's action history

#### **Error Handling:**
- Audit logging failures don't break main operations
- Errors logged but not thrown to prevent cascade failures

---

## 🔑 **KEY DESIGN PATTERNS**

### **1. Denormalization Strategy**
**Why:** Improve read performance, reduce JOIN operations

**Implemented In:**
- `Ticket.customerName` (instead of always populating `customer`)
- `Ticket.customerEmail` (for filtering without population)
- `Ticket.assignedToName` (for display without extra query)
- `Comment.authorName` + `Comment.authorRole` (snapshot pattern)
- `AuditLog.performedByName` + `performedByRole` (historical accuracy)

**Trade-off:** Data may become stale if source is updated (acceptable for historical records)

### **2. Embedded Documents**
**Why:** Logically group related data, reduce collection count

**Implemented In:**
- `Ticket.comments[]` (comments belong to ticket lifecycle)
- `Ticket.attachments[]` (attachments part of ticket)
- `User.agentStats` (stats calculated per user)
- `AuditLog.changes` + `AuditLog.metadata` (contextual data)

**Trade-off:** Document size limits (16MB max in MongoDB)

### **3. Polymorphic References**
**Why:** Flexible audit logging for multiple entity types

**Implemented In:**
- `AuditLog.entityType` (discriminator)
- `AuditLog.entityId` (generic ObjectId)

**Benefit:** Single collection tracks all entity changes

### **4. Soft Delete**
**Why:** Preserve data integrity, audit trail

**Implemented In:**
- `User.isActive` (instead of deleting user records)

**Query Impact:** Always filter by `isActive: true` for active users

### **5. Automatic Timestamp Tracking**
**Why:** Track creation and modification times

**Implemented In:**
- All collections use `timestamps: true`
- Additional custom timestamps: `resolvedAt`, `closedAt`, `lastLogin`

### **6. Domain Extraction Pattern**
**Why:** Multi-tenancy support, company-based filtering

**Implemented In:**
- `User.domain` (pre-save middleware extracts from email)
- `Ticket.customerDomain` (pre-save middleware)
- `AuditLog.domain` (for tenant isolation)

**Example:** `user@amazon.com` → `domain: 'amazon.com'`

---

## 📊 **INDEXES & PERFORMANCE**

### **Indexing Strategy:**

1. **Single Field Indexes:**
   - `User.email` (unique, for login)
   - `AuditLog.action` (for filtering actions)

2. **Compound Indexes:**
   - `{ role: 1, isActive: 1 }` (role-based queries on active users)
   - `{ domain: 1, role: 1 }` (multi-tenant user lookup)
   - `{ status: 1, createdAt: -1 }` (ticket listing with sorting)
   - `{ customer: 1, createdAt: -1 }` (customer ticket history)
   - `{ assignedTo: 1, status: 1 }` (agent workload)
   - `{ entityType: 1, entityId: 1, createdAt: -1 }` (audit trail)

3. **Sort Optimization:**
   - Most queries sort by `createdAt: -1` (newest first)
   - Index includes sort field as last component

### **Query Performance Considerations:**

**Efficient Queries:**
✅ Find tickets by status: `{ status: 'OPEN' }` (indexed)
✅ Find user by email: `{ email: 'user@example.com' }` (unique index)
✅ Agent's tickets: `{ assignedTo: agentId, status: 'IN_PROGRESS' }` (compound index)
✅ Domain filtering: `{ customerDomain: 'amazon.com' }` (indexed)

**Potentially Slow Queries:**
⚠️ Text search in description: Not indexed (consider full-text search)
⚠️ Tag-based search: Array field not indexed
⚠️ Comment author lookup across all tickets: Requires aggregation

---

## 🔒 **DATA INTEGRITY & CONSTRAINTS**

### **Required Fields:**
- **User:** name, email, password, role
- **Ticket:** subject, description, customer, customerName, customerEmail
- **AuditLog:** action, entityType, entityId, performedBy, performedByName, performedByRole

### **Unique Constraints:**
- `User.email` (enforced at DB level)

### **Referential Integrity:**
- **Foreign Keys:** Not enforced by MongoDB (application-level responsibility)
- **Orphan Prevention:** Application must handle:
  - Ticket assignment when agent is deleted → set `assignedTo: null`
  - Preserve audit logs even if user/ticket deleted
  - Comments preserved even if author deleted

### **Data Validation:**
- **Mongoose Schema Validation:** All fields have type/format validation
- **Custom Validators:** Email regex, string length limits
- **Enum Validation:** Strict allowed values for status, priority, role, etc.

---

## 🌐 **MULTI-TENANCY ARCHITECTURE**

### **Domain-Based Isolation:**

**Implementation:**
1. **Domain Extraction:** Automatic on user registration and ticket creation
2. **Domain Storage:** `domain` field in User, Ticket, AuditLog
3. **Query Filtering:** Application-level filtering by domain

**Example Workflow:**
```
1. User registers: john@amazon.com
   → User.domain = 'amazon.com'

2. User creates ticket:
   → Ticket.customerDomain = 'amazon.com'

3. Admin from amazon.com domain:
   → Can only see tickets where customerDomain = 'amazon.com'
   → Can only see users where domain = 'amazon.com'
```

**Security:**
- Domain filtering enforced in API middleware
- Prevents cross-tenant data access
- Audit logs track all access by domain

---

## 📈 **STATISTICS & ANALYTICS**

### **User-Level Metrics:**
- `agentStats.ticketsAssigned`: Total tickets assigned
- `agentStats.ticketsResolved`: Total tickets resolved
- `agentStats.averageResolutionTime`: Average hours to resolve

### **Ticket-Level Metrics:**
- Virtual `ageInDays`: Ticket age calculation
- Virtual `resolutionTimeInHours`: Time to resolution
- `comments.length`: Number of comments (for engagement metrics)

### **Audit Analytics:**
- User activity tracking via `performedBy` queries
- Action frequency via `action` aggregation
- Ticket modification history via `ticketRef` queries

---

## 🚨 **IMPORTANT BUSINESS RULES**

### **User Management:**
1. Email must be unique across system
2. Domain auto-extracted from email (cannot be manually set)
3. Password automatically hashed on creation/update
4. Soft delete via `isActive: false` (preserve data integrity)
5. Only 'agent' and 'admin' roles can be assigned tickets

### **Ticket Lifecycle:**
1. Status flow: OPEN → IN_PROGRESS → RESOLVED → CLOSED
2. `resolvedAt` auto-set when status becomes 'RESOLVED'
3. `closedAt` auto-set when status becomes 'CLOSED'
4. Domain extracted from customer email (for multi-tenancy)
5. Comments cannot be edited (create new comment instead)

### **Audit Logging:**
1. All ticket operations logged (create, update, assign, comment)
2. All user operations logged (create, update, block, login)
3. Logs preserved even if entity is deleted (compliance)
4. Audit failures don't break main operations (graceful degradation)
5. IP address and user agent captured for security

### **Assignment Rules:**
1. Only users with role='agent' or 'admin' can be assigned
2. One ticket can only be assigned to one agent at a time
3. Agent stats updated when ticket is resolved
4. Unassignment sets `assignedTo: null` (not deleted)

---

## 🛠️ **MONGODB FEATURES USED**

### **Schema Features:**
- ✅ Embedded Documents (comments, attachments, stats)
- ✅ References (ObjectId foreign keys)
- ✅ Virtuals (computed fields)
- ✅ Middleware (pre-save hooks)
- ✅ Instance Methods (comparePassword, addComment)
- ✅ Static Methods (findByRole, logAction)
- ✅ Indexes (single, compound, unique)
- ✅ Timestamps (auto createdAt/updatedAt)
- ✅ Enum Validation (strict value lists)
- ✅ Custom Validators (regex, length)

### **Data Types:**
- String, Number, Boolean, Date, ObjectId, Array, Mixed

### **Not Used (but available):**
- ❌ GridFS (for large files - using external storage URLs instead)
- ❌ Transactions (not required for current operations)
- ❌ Change Streams (no real-time sync requirement)
- ❌ Full-Text Search (basic queries sufficient)
- ❌ Geospatial Indexes (no location data)

---

## 📊 **CARDINALITY SUMMARY**

| Relationship | Cardinality | Type | Cascade Behavior |
|--------------|-------------|------|------------------|
| User → Ticket (customer) | 1:N | Strong | Preserve tickets |
| User → Ticket (assignedTo) | 1:N | Weak | Set NULL |
| User → Comment (author) | 1:N | Weak | Preserve comments |
| User → AuditLog (performedBy) | 1:N | Strong | Preserve logs |
| Ticket → Comment | 1:N | Embedded | Delete with ticket |
| Ticket → Attachment | 1:N | Embedded | Delete with ticket |
| Ticket → AuditLog | 1:N | Weak | Preserve logs |
| Entity → AuditLog (polymorphic) | 1:N | Weak | Preserve logs |

---

## 🎯 **ER DIAGRAM CREATION TIPS**

### **For Visual Diagram Tools (e.g., Lucidchart, draw.io, dbdiagram.io):**

**1. Create 3 Main Entities:**
   - USER (rectangle, primary color: blue)
   - TICKET (rectangle, primary color: green)
   - AUDITLOG (rectangle, primary color: orange)

**2. Add Embedded Entities Inside TICKET:**
   - COMMENT (smaller rectangle, light green)
   - ATTACHMENT (smaller rectangle, light green)

**3. Draw Relationships:**
   - USER → TICKET: Solid line, crow's foot at TICKET (1:N)
   - USER → COMMENT: Dashed line through TICKET (embedded)
   - USER → AUDITLOG: Solid line, crow's foot at AUDITLOG (1:N)
   - TICKET → AUDITLOG: Dashed line, labeled "ticketRef" (optional)

**4. Label All Foreign Keys:**
   - `customer` (User → Ticket)
   - `assignedTo` (User → Ticket)
   - `author` (User → Comment)
   - `performedBy` (User → AuditLog)
   - `ticketRef` (Ticket → AuditLog)

**5. Mark Denormalized Fields:**
   - Use different color/icon for: customerName, customerEmail, assignedToName, authorName, performedByName

**6. Show Indexes:**
   - Add lightning bolt ⚡ icon next to indexed fields

**7. Highlight Virtual Fields:**
   - Use italic font for: ageInDays, resolutionTimeInHours, displayName

---

## 📝 **SAMPLE DATA EXAMPLES**

### **Sample User (Agent):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "John Smith",
  "email": "john.smith@amazon.com",
  "domain": "amazon.com",
  "role": "agent",
  "phone": "+1-555-0123",
  "department": "Technical Support",
  "isActive": true,
  "lastLogin": "2025-10-27T08:30:00Z",
  "agentStats": {
    "ticketsAssigned": 45,
    "ticketsResolved": 38,
    "averageResolutionTime": 4.5
  },
  "createdAt": "2025-01-15T10:00:00Z",
  "updatedAt": "2025-10-27T08:30:00Z"
}
```

### **Sample Ticket:**
```json
{
  "_id": "507f1f77bcf86cd799439022",
  "subject": "Unable to access dashboard",
  "description": "Getting 403 error when trying to access analytics dashboard",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "customer": "507f1f77bcf86cd799439033",
  "customerName": "Jane Doe",
  "customerEmail": "jane.doe@amazon.com",
  "customerDomain": "amazon.com",
  "assignedTo": "507f1f77bcf86cd799439011",
  "assignedToName": "John Smith",
  "category": "Technical",
  "tags": ["dashboard", "403", "access-denied"],
  "comments": [
    {
      "_id": "507f1f77bcf86cd799439044",
      "text": "Investigating the issue",
      "author": "507f1f77bcf86cd799439011",
      "authorName": "John Smith",
      "authorRole": "agent",
      "timestamp": "2025-10-27T09:00:00Z"
    }
  ],
  "attachments": [
    {
      "_id": "507f1f77bcf86cd799439055",
      "filename": "error-screenshot.png",
      "url": "https://storage.example.com/uploads/error-screenshot.png",
      "uploadedAt": "2025-10-27T08:45:00Z"
    }
  ],
  "lastUpdatedBy": "507f1f77bcf86cd799439011",
  "createdAt": "2025-10-27T08:30:00Z",
  "updatedAt": "2025-10-27T09:00:00Z"
}
```

### **Sample AuditLog:**
```json
{
  "_id": "507f1f77bcf86cd799439066",
  "action": "STATUS_CHANGED",
  "entityType": "TICKET",
  "entityId": "507f1f77bcf86cd799439022",
  "performedBy": "507f1f77bcf86cd799439011",
  "performedByName": "John Smith",
  "performedByRole": "agent",
  "changes": {
    "before": { "status": "OPEN" },
    "after": { "status": "IN_PROGRESS" }
  },
  "metadata": {
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "description": "Agent started working on ticket"
  },
  "ticketRef": "507f1f77bcf86cd799439022",
  "domain": "amazon.com",
  "createdAt": "2025-10-27T09:00:00Z"
}
```

---

## ⚡ **PERFORMANCE CONSIDERATIONS & QUERY OPTIMIZATION**

This section identifies critical performance patterns, indexing strategies, and optimization opportunities that should be visualized in your ER diagram to ensure scalable, high-performance database operations.

---

### **1. INDEX STRATEGY & QUERY PATTERNS** 📊

#### **Index Coverage Matrix**

| Collection | Index Definition | Cardinality | Query Pattern | Performance Impact |
|------------|------------------|-------------|---------------|-------------------|
| **USER** |
| | `{ email: 1 }` | UNIQUE | Login, user lookup | ⚡⚡⚡ Critical (authentication) |
| | `{ role: 1, isActive: 1 }` | COMPOUND | Admin list, agent assignment | ⚡⚡ High (frequent) |
| | `{ domain: 1, role: 1 }` | COMPOUND | Multi-tenant user queries | ⚡⚡⚡ Critical (isolation) |
| **TICKET** |
| | `{ status: 1, createdAt: -1 }` | COMPOUND | Ticket listing, dashboard | ⚡⚡⚡ Critical (main view) |
| | `{ customer: 1, createdAt: -1 }` | COMPOUND | Customer ticket history | ⚡⚡ High (self-service) |
| | `{ assignedTo: 1, status: 1 }` | COMPOUND | Agent workload, task list | ⚡⚡⚡ Critical (agent view) |
| | `{ priority: 1, status: 1 }` | COMPOUND | Priority-based filtering | ⚡ Medium (reports) |
| | `{ customerDomain: 1, status: 1 }` | COMPOUND | Multi-tenant ticket queries | ⚡⚡⚡ Critical (isolation) |
| **AUDITLOG** |
| | `{ entityType: 1, entityId: 1, createdAt: -1 }` | COMPOUND | Entity audit trail | ⚡⚡ High (compliance) |
| | `{ performedBy: 1, createdAt: -1 }` | COMPOUND | User activity history | ⚡ Medium (analytics) |
| | `{ ticketRef: 1, createdAt: -1 }` | COMPOUND | Ticket history | ⚡⚡ High (investigations) |
| | `{ action: 1, createdAt: -1 }` | COMPOUND | Action-based reports | ⚡ Medium (analytics) |
| | `{ domain: 1, createdAt: -1 }` | COMPOUND | Multi-tenant audit logs | ⚡⚡ High (isolation) |
| | `{ createdAt: -1 }` | SINGLE | Time-based queries | ⚡ Medium (reports) |

**Performance Impact Legend:**
- ⚡⚡⚡ **Critical**: Used in every request, must be optimized
- ⚡⚡ **High**: Frequently used, significant impact
- ⚡ **Medium**: Periodic queries, moderate impact

---

#### **Hot Query Patterns (Optimized)**

**Pattern 1: Dashboard Ticket Listing**
```javascript
// ✅ OPTIMIZED: Uses compound index { customerDomain: 1, status: 1 }
// Expected execution: Index scan → 10-50ms for 1000 tickets

const tickets = await Ticket.find({
  customerDomain: 'amazon.com',  // ← Indexed (selective)
  status: 'OPEN'                  // ← Indexed (part of compound)
})
.sort({ createdAt: -1 })          // ← Needs separate sort (acceptable)
.limit(50)                         // ← Reduces result set
.select('subject status priority customer customerName assignedToName createdAt')
.lean();                           // ← No Mongoose hydration (faster)

// Index usage: customerDomain + status
// Estimated documents examined: 50-100
// Query time: 10-50ms
```

**Pattern 2: Agent Workload Query**
```javascript
// ✅ OPTIMIZED: Uses compound index { assignedTo: 1, status: 1 }
// Expected execution: Index scan → 5-20ms for 500 tickets

const agentTickets = await Ticket.find({
  assignedTo: agentId,                    // ← Indexed (highly selective)
  status: { $in: ['OPEN', 'IN_PROGRESS'] } // ← Indexed (part of compound)
})
.sort({ priority: -1, createdAt: -1 })    // ← In-memory sort (small dataset)
.populate('customer', 'name email')       // ← Single lookup (acceptable)
.lean();

// Index usage: assignedTo + status
// Estimated documents examined: 10-50
// Query time: 5-20ms
```

**Pattern 3: Customer Ticket History**
```javascript
// ✅ OPTIMIZED: Uses compound index { customer: 1, createdAt: -1 }
// Expected execution: Index scan → 10-30ms for 200 tickets

const customerTickets = await Ticket.find({
  customer: customerId,           // ← Indexed (highly selective)
  customerDomain: customerDomain  // ← Security filter (indexed separately)
})
.sort({ createdAt: -1 })          // ← Uses index for sort (efficient)
.limit(20)                         // ← Pagination
.select('subject status priority createdAt assignedToName')
.lean();

// Index usage: customer + createdAt (sort covered by index)
// Estimated documents examined: 20
// Query time: 10-30ms
```

**Pattern 4: Audit Trail Lookup**
```javascript
// ✅ OPTIMIZED: Uses compound index { ticketRef: 1, createdAt: -1 }
// Expected execution: Index scan → 5-15ms for 100 logs

const auditTrail = await AuditLog.find({
  ticketRef: ticketId             // ← Indexed (highly selective)
})
.sort({ createdAt: 1 })           // ← Chronological order (index supports)
.populate('performedBy', 'name role')  // ← Single lookup
.limit(50)
.lean();

// Index usage: ticketRef + createdAt (sort covered)
// Estimated documents examined: 10-50
// Query time: 5-15ms
```

---

#### **Problem Query Patterns (Needs Optimization)**

**⚠️ Anti-Pattern 1: Full Collection Scan**
```javascript
// ❌ SLOW: No index on tags field
// Expected execution: Collection scan → 500-2000ms for 10,000 tickets

const ticketsByTag = await Ticket.find({
  tags: 'urgent',                 // ❌ Array field, not indexed
  customerDomain: 'amazon.com'
});

// Documents examined: ALL tickets in domain (1000s)
// Query time: 500-2000ms

// ✅ OPTIMIZATION OPTIONS:
// Option 1: Add index { customerDomain: 1, tags: 1 }
// Option 2: Use aggregation with $match on customerDomain first
// Option 3: Implement full-text search for tag queries

// OPTIMIZED VERSION:
Ticket.createIndex({ customerDomain: 1, tags: 1 });

const optimized = await Ticket.find({
  customerDomain: 'amazon.com',   // ← Indexed first (selective)
  tags: 'urgent'                   // ← Now uses compound index
});
// Query time: 20-50ms
```

**⚠️ Anti-Pattern 2: Regex on Non-Indexed Field**
```javascript
// ❌ SLOW: Regex on description field (not indexed)
// Expected execution: Collection scan → 1000-3000ms

const searchResults = await Ticket.find({
  customerDomain: 'amazon.com',
  description: { $regex: 'database error', $options: 'i' }  // ❌ Full scan
});

// Documents examined: ALL tickets in domain
// Query time: 1000-3000ms

// ✅ OPTIMIZATION:
// Implement MongoDB Text Search or external search engine

// Add text index
Ticket.createIndex({ 
  subject: 'text', 
  description: 'text' 
}, {
  weights: { subject: 10, description: 5 }
});

// OPTIMIZED VERSION:
const optimized = await Ticket.find({
  customerDomain: 'amazon.com',
  $text: { $search: 'database error' }  // ✅ Uses text index
})
.sort({ score: { $meta: 'textScore' } });
// Query time: 50-200ms
```

**⚠️ Anti-Pattern 3: N+1 Query Problem**
```javascript
// ❌ SLOW: Multiple database calls in loop
// Expected execution: 50-500ms per ticket → 5-50 seconds for 100 tickets

const tickets = await Ticket.find({ status: 'OPEN' }).limit(100);

for (const ticket of tickets) {
  // ❌ N+1 problem: 1 query per ticket
  const customer = await User.findById(ticket.customer);
  ticket.customerInfo = customer;
}

// Total queries: 101 (1 for tickets + 100 for users)
// Query time: 5-50 seconds

// ✅ OPTIMIZATION: Use populate or denormalization

// Option 1: Populate (single additional query)
const optimized = await Ticket.find({ status: 'OPEN' })
  .limit(100)
  .populate('customer', 'name email phone');  // ✅ Single join
// Total queries: 2
// Query time: 50-200ms

// Option 2: Use denormalized fields (NO additional query)
const denormalized = await Ticket.find({ status: 'OPEN' })
  .limit(100)
  .select('subject customerName customerEmail status');  // ✅ Already in ticket
// Total queries: 1
// Query time: 20-100ms
```

---

### **2. DENORMALIZATION STRATEGY** 🔄

#### **Why Denormalize?**

```
┌─────────────────────────────────────────────────────────────────────┐
│              NORMALIZED vs DENORMALIZED COMPARISON                  │
│                                                                     │
│  FULLY NORMALIZED (No duplication):                                │
│  ─────────────────────────────────────                             │
│  Ticket: { customer: ObjectId("user123") }                         │
│         ↓ (requires populate/join)                                 │
│  User: { _id: "user123", name: "John Doe", email: "john@..." }   │
│                                                                     │
│  Query: Ticket.find().populate('customer')                         │
│  Performance: 2 queries, 50-200ms                                  │
│  👍 Pro: Single source of truth                                    │
│  👎 Con: Slower reads, extra query                                 │
│                                                                     │
│  ─────────────────────────────────────────────────────────────     │
│                                                                     │
│  DENORMALIZED (Strategic duplication):                             │
│  ──────────────────────────────────────                            │
│  Ticket: {                                                         │
│    customer: ObjectId("user123"),        ← Reference (for updates) │
│    customerName: "John Doe",              ← Cached for reads       │
│    customerEmail: "john@example.com"      ← Cached for reads       │
│  }                                                                  │
│                                                                     │
│  Query: Ticket.find() (no populate needed)                         │
│  Performance: 1 query, 10-50ms (2-4x faster)                       │
│  👍 Pro: Fast reads, no joins                                      │
│  👍 Pro: Historical accuracy (name preserved if user changes)      │
│  👎 Con: Data duplication                                          │
│  👎 Con: Potential staleness (if user updates name)               │
└─────────────────────────────────────────────────────────────────────┘
```

#### **Denormalized Fields Inventory**

| Source Entity | Target Entity | Denormalized Fields | Read Performance Gain | Update Strategy |
|---------------|---------------|---------------------|----------------------|-----------------|
| **User** | Ticket | `customerName`, `customerEmail`, `customerDomain` | 2-4x faster (no populate) | Snapshot on create (immutable) |
| **User** | Ticket | `assignedToName` | 2-3x faster | Update on reassignment |
| **User** | Comment (embedded) | `authorName`, `authorRole` | N/A (embedded) | Snapshot on create |
| **User** | AuditLog | `performedByName`, `performedByRole` | 2-4x faster | Snapshot on create |

**Denormalization Decision Matrix:**

```
Should I denormalize this field?
├─ Is it frequently read? (Every ticket display)
│  ├─ YES → Continue
│  └─ NO → Don't denormalize
│
├─ Does it change often? (User names rarely change)
│  ├─ RARELY → Continue
│  └─ OFTEN → Don't denormalize
│
├─ Is historical accuracy important? (Yes for audit)
│  ├─ YES → Denormalize (snapshot)
│  └─ NO → Use reference
│
└─ Performance benefit > 2x?
   ├─ YES → ✅ DENORMALIZE
   └─ NO → Use reference with populate
```

**Example: Customer Name in Ticket**

```javascript
// Create ticket with denormalization
async function createTicket(customerId, ticketData) {
  const customer = await User.findById(customerId);
  
  const ticket = new Ticket({
    ...ticketData,
    customer: customerId,               // ← Reference (for queries)
    customerName: customer.name,        // ← Denormalized (for display)
    customerEmail: customer.email,      // ← Denormalized (for filtering)
    customerDomain: customer.domain     // ← Denormalized (for multi-tenancy)
  });
  
  await ticket.save();
  return ticket;
}

// Fast read (no populate needed)
const tickets = await Ticket.find({ status: 'OPEN' })
  .select('subject customerName customerEmail status priority')
  .lean();

// Display: tickets[0].customerName ✅ Already available (fast)
// vs: await tickets[0].populate('customer') ❌ Extra query (slow)
```

**Update Strategy for Denormalized Data:**

```javascript
// Scenario: User changes their name
async function updateUserName(userId, newName) {
  // Update user
  await User.findByIdAndUpdate(userId, { name: newName });
  
  // Decision: Should we update denormalized customerName in tickets?
  
  // ❌ Option 1: Update all tickets (expensive)
  await Ticket.updateMany(
    { customer: userId },
    { $set: { customerName: newName } }
  );
  // Problem: Slow for users with many tickets (100s)
  
  // ✅ Option 2: Keep snapshot (recommended for our use case)
  // Reasoning: 
  // - Tickets show name at creation time (historical accuracy)
  // - Customer name changes are rare
  // - Performance impact of updates > benefit
  // - Use populate if fresh name needed
}
```

---

### **3. AGGREGATION PIPELINE OPTIMIZATION** 📈

#### **High-Performance Aggregation Patterns**

**Pattern 1: Agent Performance Metrics**
```javascript
// ✅ OPTIMIZED: Uses indexes + efficient pipeline

const agentMetrics = await Ticket.aggregate([
  // Stage 1: Filter by domain (uses index)
  { 
    $match: { 
      customerDomain: 'amazon.com',
      status: 'RESOLVED'
    } 
  },
  
  // Stage 2: Group by agent (reduces dataset)
  { 
    $group: {
      _id: '$assignedTo',
      ticketsResolved: { $sum: 1 },
      avgResolutionTime: { 
        $avg: { 
          $divide: [
            { $subtract: ['$resolvedAt', '$createdAt'] },
            1000 * 60 * 60  // Convert to hours
          ]
        }
      },
      priorities: { $push: '$priority' }
    }
  },
  
  // Stage 3: Lookup agent details (single join)
  {
    $lookup: {
      from: 'users',
      localField: '_id',
      foreignField: '_id',
      as: 'agent'
    }
  },
  
  // Stage 4: Unwind and project
  { $unwind: '$agent' },
  { 
    $project: {
      agentName: '$agent.name',
      ticketsResolved: 1,
      avgResolutionTime: { $round: ['$avgResolutionTime', 2] },
      department: '$agent.department'
    }
  },
  
  // Stage 5: Sort by performance
  { $sort: { ticketsResolved: -1 } },
  
  // Stage 6: Limit results
  { $limit: 10 }
]);

// Index usage: { customerDomain: 1, status: 1 }
// Pipeline stages: 6
// Estimated time: 50-200ms for 10,000 tickets
```

**Pattern 2: Daily Ticket Trends**
```javascript
// ✅ OPTIMIZED: Date grouping with index

const trends = await Ticket.aggregate([
  // Stage 1: Filter by date range (uses index on createdAt)
  {
    $match: {
      customerDomain: 'amazon.com',
      createdAt: { 
        $gte: new Date('2025-10-01'),
        $lte: new Date('2025-10-31')
      }
    }
  },
  
  // Stage 2: Group by date + status
  {
    $group: {
      _id: {
        date: { 
          $dateToString: { 
            format: '%Y-%m-%d', 
            date: '$createdAt' 
          }
        },
        status: '$status'
      },
      count: { $sum: 1 },
      avgPriority: { 
        $avg: {
          $switch: {
            branches: [
              { case: { $eq: ['$priority', 'LOW'] }, then: 1 },
              { case: { $eq: ['$priority', 'MEDIUM'] }, then: 2 },
              { case: { $eq: ['$priority', 'HIGH'] }, then: 3 },
              { case: { $eq: ['$priority', 'URGENT'] }, then: 4 }
            ],
            default: 2
          }
        }
      }
    }
  },
  
  // Stage 3: Sort by date
  { $sort: { '_id.date': 1 } }
]);

// Index usage: { customerDomain: 1, createdAt: -1 }
// Estimated time: 100-300ms for 1 month of data
```

---

### **4. PAGINATION & CURSOR-BASED LOADING** 📄

#### **Offset Pagination (Good for small datasets)**

```javascript
// ✅ Good for: First few pages (< 100)
// ❌ Bad for: Deep pagination (> 1000)

async function getTicketsOffsetPagination(page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  
  const tickets = await Ticket.find({
    customerDomain: 'amazon.com',
    status: 'OPEN'
  })
  .sort({ createdAt: -1 })
  .skip(skip)              // ⚠️ Gets slower as skip increases
  .limit(limit)
  .lean();
  
  const total = await Ticket.countDocuments({
    customerDomain: 'amazon.com',
    status: 'OPEN'
  });
  
  return {
    tickets,
    page,
    totalPages: Math.ceil(total / limit),
    total
  };
}

// Performance:
// Page 1 (skip 0): 10-30ms
// Page 10 (skip 180): 20-50ms
// Page 100 (skip 1980): 100-300ms ⚠️ Slow
// Page 1000 (skip 19980): 1000-3000ms ❌ Very slow
```

#### **Cursor-Based Pagination (Scalable)**

```javascript
// ✅ Good for: Infinite scroll, large datasets
// ✅ Performance: Constant time regardless of page depth

async function getTicketsCursorPagination(cursor = null, limit = 20) {
  const query = {
    customerDomain: 'amazon.com',
    status: 'OPEN'
  };
  
  if (cursor) {
    // Use cursor (last seen document's createdAt + _id)
    query.$or = [
      { createdAt: { $lt: cursor.createdAt } },
      { 
        createdAt: cursor.createdAt,
        _id: { $lt: cursor._id }
      }
    ];
  }
  
  const tickets = await Ticket.find(query)
    .sort({ createdAt: -1, _id: -1 })  // ← Compound sort for uniqueness
    .limit(limit + 1)                   // ← Fetch one extra to check hasMore
    .lean();
  
  const hasMore = tickets.length > limit;
  if (hasMore) tickets.pop();           // Remove extra item
  
  const nextCursor = hasMore && tickets.length > 0
    ? {
        createdAt: tickets[tickets.length - 1].createdAt,
        _id: tickets[tickets.length - 1]._id
      }
    : null;
  
  return {
    tickets,
    nextCursor,
    hasMore
  };
}

// Performance: 10-30ms (constant, regardless of page depth)
// Index usage: { customerDomain: 1, status: 1 } + sort on createdAt
```

---

### **5. CONNECTION POOLING & QUERY TIMEOUT** ⏱️

#### **MongoDB Connection Configuration**

```javascript
// Optimal connection settings for production

const mongoose = require('mongoose');

mongoose.connect(process.env.MONGODB_URI, {
  // Connection pool settings
  maxPoolSize: 50,           // Max connections in pool (default: 100)
  minPoolSize: 10,           // Min connections maintained (default: 0)
  
  // Socket timeout settings
  socketTimeoutMS: 45000,    // Close sockets after 45s inactivity
  serverSelectionTimeoutMS: 5000,  // Fail fast if no server in 5s
  
  // Connection retry settings
  retryWrites: true,         // Retry write operations on failure
  retryReads: true,          // Retry read operations on failure
  
  // Performance optimizations
  compressors: 'zlib',       // Enable compression (reduce network traffic)
  zlibCompressionLevel: 6,   // Compression level (1-9)
  
  // Read preference (for replica sets)
  readPreference: 'primaryPreferred',  // Read from primary, fall back to secondary
  
  // Write concern
  w: 'majority',             // Wait for majority acknowledgment
  wtimeoutMS: 5000           // Timeout for write concern
});

// Monitor connection pool
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected');
});
```

#### **Query Timeout Configuration**

```javascript
// Set max execution time for queries

// Method 1: Per-query timeout
const tickets = await Ticket.find({ status: 'OPEN' })
  .maxTimeMS(5000)  // ← Timeout after 5 seconds
  .lean();

// Method 2: Global query timeout middleware
mongoose.plugin((schema) => {
  schema.pre('find', function() {
    this.maxTimeMS(10000);  // 10 second timeout for all find queries
  });
  
  schema.pre('findOne', function() {
    this.maxTimeMS(5000);   // 5 second timeout for findOne
  });
  
  schema.pre('aggregate', function() {
    this.maxTimeMS(30000);  // 30 second timeout for aggregations
  });
});

// Method 3: Query monitoring
mongoose.set('debug', (collectionName, method, query, doc) => {
  const start = Date.now();
  
  // Log slow queries
  process.nextTick(() => {
    const duration = Date.now() - start;
    if (duration > 1000) {  // Queries slower than 1 second
      console.warn('⚠️ Slow query detected:', {
        collection: collectionName,
        method,
        query,
        duration: `${duration}ms`
      });
    }
  });
});
```

---

### **6. CACHING STRATEGIES** 💾

#### **Application-Level Caching (Redis)**

```javascript
// Cache frequently accessed, rarely changing data

const Redis = require('ioredis');
const redis = new Redis(process.env.REDIS_URL);

// Cache agent stats (updated infrequently)
async function getAgentStats(agentId) {
  const cacheKey = `agent:stats:${agentId}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    console.log('✅ Cache hit');
    return JSON.parse(cached);
  }
  
  // Cache miss - query database
  console.log('⚠️ Cache miss');
  const agent = await User.findById(agentId)
    .select('name agentStats')
    .lean();
  
  // Store in cache for 5 minutes
  await redis.setex(cacheKey, 300, JSON.stringify(agent));
  
  return agent;
}

// Invalidate cache on updates
async function updateAgentStats(agentId, updates) {
  await User.findByIdAndUpdate(agentId, { agentStats: updates });
  
  // Invalidate cache
  await redis.del(`agent:stats:${agentId}`);
}

// Cache ticket counts (dashboard)
async function getTicketCounts(domain) {
  const cacheKey = `tickets:counts:${domain}`;
  
  const cached = await redis.get(cacheKey);
  if (cached) return JSON.parse(cached);
  
  const counts = await Ticket.aggregate([
    { $match: { customerDomain: domain } },
    { 
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Cache for 1 minute (frequently updated)
  await redis.setex(cacheKey, 60, JSON.stringify(counts));
  
  return counts;
}
```

#### **Query Result Caching**

```javascript
// Cache expensive queries with TTL

const cache = new Map();  // Simple in-memory cache (use Redis in production)

async function getCachedQuery(cacheKey, queryFn, ttlSeconds = 300) {
  const now = Date.now();
  
  // Check cache
  if (cache.has(cacheKey)) {
    const { data, expiry } = cache.get(cacheKey);
    if (now < expiry) {
      return data;  // Cache hit
    }
    cache.delete(cacheKey);  // Expired
  }
  
  // Execute query
  const data = await queryFn();
  
  // Store with expiry
  cache.set(cacheKey, {
    data,
    expiry: now + (ttlSeconds * 1000)
  });
  
  return data;
}

// Usage
const analytics = await getCachedQuery(
  'analytics:amazon.com:2025-10',
  async () => {
    return Ticket.aggregate([/* expensive aggregation */]);
  },
  600  // Cache for 10 minutes
);
```

---

### **7. MONITORING & PROFILING** 📊

#### **Query Performance Monitoring**

```javascript
// Enable MongoDB profiling
// Run in MongoDB shell:
// db.setProfilingLevel(1, { slowms: 100 })  // Log queries > 100ms

// View slow queries:
// db.system.profile.find().sort({ ts: -1 }).limit(10)

// Application-level monitoring
const performanceMonitor = (schema) => {
  schema.pre(/^find/, function(next) {
    this._startTime = Date.now();
    next();
  });
  
  schema.post(/^find/, function(result, next) {
    if (this._startTime) {
      const duration = Date.now() - this._startTime;
      
      if (duration > 100) {  // Slow query threshold
        console.warn('⚠️ Slow Query:', {
          model: this.model.modelName,
          query: this.getQuery(),
          duration: `${duration}ms`,
          options: this.getOptions()
        });
      }
    }
    next();
  });
};

// Apply to all schemas
mongoose.plugin(performanceMonitor);
```

#### **Index Usage Analysis**

```javascript
// Explain query execution plan
const explain = await Ticket.find({
  customerDomain: 'amazon.com',
  status: 'OPEN'
}).explain('executionStats');

console.log('Query execution stats:', {
  indexUsed: explain.executionStats.executionStages.indexName,
  docsExamined: explain.executionStats.totalDocsExamined,
  docsReturned: explain.executionStats.nReturned,
  executionTimeMs: explain.executionStats.executionTimeMillis,
  indexBoundsUsed: explain.executionStats.executionStages.indexBounds
});

// Example output:
// {
//   indexUsed: 'customerDomain_1_status_1',
//   docsExamined: 50,
//   docsReturned: 50,
//   executionTimeMs: 12,
//   indexBoundsUsed: {
//     customerDomain: [["amazon.com", "amazon.com"]],
//     status: [["OPEN", "OPEN"]]
//   }
// }
```

---

### **8. ER DIAGRAM PERFORMANCE ANNOTATIONS** 🎨

#### **How to Visualize Performance in Your ER Diagram**

**Index Indicators:**
```
USER Entity:
  - email ⚡⚡⚡ [UNIQUE INDEX] (authentication hot path)
  - role + isActive ⚡⚡ [COMPOUND INDEX]
  - domain + role ⚡⚡⚡ [COMPOUND INDEX] (multi-tenancy critical)

TICKET Entity:
  - status + createdAt ⚡⚡⚡ [COMPOUND INDEX] (dashboard hot path)
  - customer + createdAt ⚡⚡ [COMPOUND INDEX]
  - assignedTo + status ⚡⚡⚡ [COMPOUND INDEX] (agent workload critical)
  - customerDomain + status ⚡⚡⚡ [COMPOUND INDEX] (multi-tenancy critical)
  - priority + status ⚡ [COMPOUND INDEX]

AUDITLOG Entity:
  - ticketRef + createdAt ⚡⚡ [COMPOUND INDEX]
  - performedBy + createdAt ⚡ [COMPOUND INDEX]
  - domain + createdAt ⚡⚡ [COMPOUND INDEX]
  - createdAt ⚡ [SINGLE INDEX]
```

**Denormalization Markers:**
```
TICKET Entity:
  - customer (ObjectId) → Reference [JOIN REQUIRED]
  - customerName (String) → 📋 DENORMALIZED [NO JOIN]
  - customerEmail (String) → 📋 DENORMALIZED [NO JOIN]
  - assignedTo (ObjectId) → Reference [JOIN REQUIRED]
  - assignedToName (String) → 📋 DENORMALIZED [NO JOIN]
  
  Performance Note: Denormalized fields provide 2-4x read speedup
```

**Query Pattern Annotations:**
```
Add boxes showing common queries:

┌─────────────────────────────────────┐
│   HOT QUERY PATHS (High Frequency)  │
├─────────────────────────────────────┤
│ Q1: Dashboard Ticket List           │
│     Index: customerDomain + status  │
│     Frequency: Every page load      │
│     Performance: 10-50ms            │
│                                     │
│ Q2: Agent Workload                  │
│     Index: assignedTo + status      │
│     Frequency: Every agent login    │
│     Performance: 5-20ms             │
│                                     │
│ Q3: Customer History                │
│     Index: customer + createdAt     │
│     Frequency: Self-service view    │
│     Performance: 10-30ms            │
└─────────────────────────────────────┘
```

**Performance Warning Box:**
```
┌─────────────────────────────────────┐
│   ⚠️ PERFORMANCE CONSIDERATIONS     │
├─────────────────────────────────────┤
│ • Use cursor pagination for > 1000  │
│ • Cache agent stats (5 min TTL)    │
│ • Avoid populate in loops (N+1)    │
│ • Monitor queries > 100ms           │
│ • Index all domain fields           │
│ • Use .lean() for read-only        │
└─────────────────────────────────────┘
```

---

## 📊 **PERFORMANCE OPTIMIZATION CHECKLIST**

### **Database Level:**
- ✅ All frequently queried fields are indexed
- ✅ Compound indexes match query patterns (order matters)
- ✅ Unique indexes on email (authentication)
- ✅ Domain fields indexed for multi-tenancy
- ✅ createdAt indexed for time-based queries
- ✅ Text indexes for search (if implemented)

### **Query Level:**
- ✅ Use `.lean()` for read-only queries (faster)
- ✅ Use `.select()` to limit returned fields
- ✅ Use `.limit()` for pagination
- ✅ Avoid populate in loops (N+1 problem)
- ✅ Use cursor-based pagination for large datasets
- ✅ Set query timeouts (maxTimeMS)

### **Application Level:**
- ✅ Cache frequently accessed data (Redis)
- ✅ Denormalize for read-heavy fields
- ✅ Connection pooling configured (10-50 connections)
- ✅ Monitor slow queries (> 100ms)
- ✅ Use aggregation pipelines for analytics
- ✅ Implement query result caching

### **Schema Level:**
- ✅ Embedded documents for 1:N relationships (comments, attachments)
- ✅ References for M:N relationships
- ✅ Denormalized names for historical accuracy
- ✅ Virtual fields for computed values (not stored)
- ✅ Pre-save middleware for automatic fields (domain extraction)

---

## 🎯 **PERFORMANCE BENCHMARKS (Expected)**

| Operation | Typical Volume | Expected Time | Index Used |
|-----------|----------------|---------------|------------|
| User login (by email) | 1 user | 5-15ms | email (unique) |
| Dashboard ticket list | 50 tickets | 10-50ms | customerDomain + status |
| Agent workload | 10-30 tickets | 5-20ms | assignedTo + status |
| Customer history | 20 tickets | 10-30ms | customer + createdAt |
| Ticket details | 1 ticket + comments | 15-40ms | _id (primary key) |
| Create ticket | 1 insert | 10-30ms | N/A |
| Update ticket status | 1 update | 10-25ms | _id |
| Audit trail lookup | 50 logs | 5-15ms | ticketRef + createdAt |
| Agent analytics | 1000 tickets | 100-300ms | Aggregation pipeline |
| Daily trends | 30 days | 100-300ms | Aggregation + date grouping |

**Scaling Estimates:**
- **10,000 tickets**: All queries < 100ms with proper indexes
- **100,000 tickets**: Queries < 200ms, use cursor pagination
- **1,000,000 tickets**: Consider sharding by domain, cache heavily

---

**With these performance optimizations and clear ER diagram annotations, your system will scale efficiently while maintaining fast response times!** ⚡🚀

---

## 🎓 **CONCLUSION**

This database schema is designed for:
- ✅ **Performance:** Strategic indexing and denormalization
- ✅ **Scalability:** Multi-tenancy support via domain isolation
- ✅ **Compliance:** Comprehensive audit logging
- ✅ **Flexibility:** Polymorphic references and embedded documents
- ✅ **Data Integrity:** Validation rules and soft deletes
- ✅ **User Experience:** Fast queries with optimized indexes

**Total Collections:** 3  
**Total Embedded Schemas:** 4 (Comment, Attachment, AgentStats, Changes/Metadata)  
**Total Indexes:** 14+  
**Total Relationships:** 8  
**Supports Multi-Tenancy:** Yes (domain-based)  
**Audit Trail:** Complete (all operations logged)  

Use this document as a reference to create detailed ER diagrams using any UML/database design tool!

---

**Document Version:** 1.0  
**Last Updated:** October 27, 2025  
**Database Schema Version:** Current Production  
