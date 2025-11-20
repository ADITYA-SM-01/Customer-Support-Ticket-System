Customer Support Ticket System (CSTS)

Note: This document mirrors the structure in new.md. It is formatted for direct paste into MS Word (no Markdown tables or code blocks). Page breaks are marked and headings are pre-numbered for clarity.

ACKNOWLEDGEMENT
We sincerely thank our mentors, peers, and the open‑source community whose libraries and guidance enabled this project. Special appreciation to contributors of React, Node.js/Express, MongoDB/Mongoose, TanStack Query, Axios, Recharts, and the testing libraries used. Their tools and documentation were instrumental in building a robust and scalable Customer Support Ticket System. We also acknowledge the feedback from prospective users that influenced usability improvements such as clearer ticket status badges, a simplified dashboard, and the addition of an audit trail for accountability.

ABSTRACT
The Customer Support Ticket System (CSTS) is a full‑stack web application designed to streamline customer service operations by digitizing ticket intake, prioritization, assignment, and resolution. The system bridges the gap between manual support workflows and modern, data‑driven operations through a MERN architecture: React (frontend), Node.js with Express (backend), MongoDB/Mongoose (database/ODM), and JWT‑based authentication. Key features include role‑based access (customer, agent, admin), real‑time ticket status tracking, priority and SLA‑aware queues, analytics dashboards, and a complete audit trail of user actions. Security measures include token‑based authentication, role authorization, validation, and audit logging. Designed for scalability and usability, CSTS offers responsive UI, API‑first design, and cloud‑ready deployment. This report presents the system’s design, implementation, and testing outcomes, demonstrating successful alignment with objectives: improved support efficiency, transparency, and measurable service quality.

LIST OF TABLES
Table 4.1: Authentication & Authorization
Table 4.2: Ticket Management
Table 4.3: User & Role Management
Table 4.4: Analytics & Reporting
Table 4.5: Audit Trail & Logging
Table 5.1: Unit Test Summary
Table 5.2: Integration Test Scenarios
Table 5.3: Security Test – JWT & Role Access

LIST OF FIGURES
Figure 3.1: Tech Stack Overview (MERN)
Figure 4.1: Use Case Diagram (System)
Figure 4.2: Sequence Diagram – User Login
Figure 4.3: Sequence Diagram – Create Ticket
Figure 4.4: Data Flow Diagram
Figure 4.5: ER Diagram (Users, Tickets, AuditLogs)
Figure 4.6: Component / Deployment Diagram
Figure 5.1: Token Storage in Local Storage
Figure 5.2: API Authentication via Bearer Token
Figure A.2.1 – A.2.9: Application Screens (Landing, Login, Dashboard, Tickets, Admin, Analytics)

LIST OF ABBREVIATIONS
MERN – MongoDB, Express, React, Node.js
REST – Representational State Transfer
CRUD – Create, Read, Update, Delete
API – Application Programming Interface
UI – User Interface
UX – User Experience
JWT – JSON Web Token
HTTP/HTTPS – Hypertext Transfer Protocol (Secure)
JSON – JavaScript Object Notation
DB – Database
ODM – Object Data Modeling (Mongoose)
DFD – Data Flow Diagram
UML – Unified Modeling Language
SPA – Single Page Application
KPI – Key Performance Indicator
SLA – Service Level Agreement
CORS – Cross‑Origin Resource Sharing
CI/CD – Continuous Integration / Continuous Delivery
DOM – Document Object Model

<div style="page-break-after: always;"></div>

1 INTRODUCTION

1.1.1 OVERVIEW
CSTS is a web‑based platform that enables customers to raise support tickets, agents to triage and resolve them, and admins to monitor operations via analytics and audit trails. The platform brings order and visibility to support processes by standardizing how requests are captured, prioritized, tracked, and resolved. It provides:
- Role‑based access: customer, agent, admin
- Ticket lifecycle: create → assign → in‑progress → resolved
- Priorities and statuses: OPEN, IN_PROGRESS, RESOLVED; priorities LOW/MEDIUM/HIGH
- Dashboards and filters for rapid triage and workload balancing
- Complete audit logs for accountability and compliance
The project is production‑minded: authentication and authorization guard sensitive endpoints, the codebase separates concerns into controllers/routes/models, and the frontend uses a typed API client pattern with Axios and TanStack Query for predictable data fetching and caching.

1.1.2 COMPONENTS OF SYSTEM
- Frontend (React 18, React Router v6, TanStack Query, Axios, Toastify, Recharts)
- Backend (Node.js, Express, JWT, validation, centralized error handling)
- Database (MongoDB with Mongoose models for User, Ticket, AuditLog)
- Middleware (auth protection, role restriction, validators, error handler)
- Build/Runtime (CRA dev server, Node process, environment configs)

1.1.3 ADVANCED TECHNOLOGIES
- TanStack Query for declarative server state and caching with retry, refetch, and cache invalidation
- Axios with interceptors for token injection and centralized error handling (frontend/src/utils/api.js)
- Recharts for visual analytics in dashboards (status/priority breakdown and agent productivity)
- JWT auth with protected routes and role checks (backend/middleware/auth.js)
- Audit logging for security and compliance (backend/models/AuditLog.js)
- Optional animation libraries (GSAP/Framer Motion/AOS) for engaging UX in non‑critical views

1.1.4 GLOBAL PERSPECTIVES
CSTS is cloud‑ready, horizontally scalable, and suitable for globally distributed teams. The API‑first design supports integration with chat/email gateways, CRM/ERP systems, and identity providers. Internationalization can be layered on by mapping status/priority labels to locale packs, while the use of ISO timestamps preserves time zone correctness for global operations.

<div style="page-break-after: always;"></div>

2 SYSTEM ANALYSIS

2.1.1 EXISTING SYSTEM
In many organizations, customer queries arrive over email or phone and are routed informally. This leads to delays, lost context, duplicated effort, and frustrated customers. Reporting is manual and inconsistent, making it hard to identify bottlenecks or enforce SLAs. Security is ad hoc; sensitive change history is seldom logged.

2.1.2 DRAWBACKS
- No centralized tracking or status visibility across stakeholders
- Inconsistent prioritization and ownership causing queue starvation
- Limited analytics and performance feedback for leadership
- Poor auditability and compliance posture for regulated industries
- High onboarding time for new team members due to tribal knowledge processes

2.1.3 PROBLEM DEFINITION
Design a secure, scalable ticketing platform that provides end‑to‑end visibility, measurable KPIs, and streamlined workflows for different user roles. The system must reduce mean time to acknowledge (MTTA) and mean time to resolve (MTTR), increase first contact resolution (FCR), and provide leadership with reliable metrics.

2.1.4 PROPOSED SYSTEM
A MERN‑based ticketing system with role‑based access, prioritized queues, status tracking, analytics, and comprehensive audit logs. The frontend is a responsive SPA; the backend exposes REST APIs protected by JWT. Data is modeled with Mongoose for consistency and validation. An audit trail records meaningful actions (login, user update, ticket state change). The architecture favors modularity for future features like SLAs and omnichannel intake.

2.1.5 ADVANTAGES
- Faster resolution times with clear ownership and prioritized queues
- Transparency via dashboards, filters, and complete history
- Security through authentication, authorization, and auditing
- Extensible API and modular architecture allowing integrations and automation
- Lower onboarding friction due to predictable UX and documented flows

<div style="page-break-after: always;"></div>

3 SYSTEM REQUIREMENTS

3.1.1 HARDWARE REQUIREMENTS
- Developer machine: 8 GB RAM (minimum), 20 GB free storage, multi‑core CPU
- Recommended: 16 GB RAM for smoother local DB + frontend + backend concurrent runs
- Production: Sized per workload; suitable for container or VM deployments; SSD storage preferred

3.1.2 SOFTWARE REQUIREMENTS
- Node.js (LTS), npm
- MongoDB Community Server
- Git, VS Code (with useful extensions: ESLint, Prettier, REST Client)
- Optional: Docker, Postman/Insomnia, PlantUML, Jest watch extensions

3.1.3 SOFTWARE DESCRIPTION
- Frontend SPA served by CRA dev server; consumes REST APIs using Axios; caching with TanStack Query
- Backend REST APIs with Express; JWT for auth; Mongoose ODM for models and schema validation
- Environment configuration via .env in both frontend/ and backend/
- Logging & audit captured via AuditLog model and controller flows

3.1.4 FRONTEND
Key files and roles:
- Entry: frontend/src/index.js, frontend/src/App.js
- Layout: frontend/src/components/Layout/* (Navbar, Sidebar, Layout shell)
- Context: frontend/src/context/AuthContext.js (login, logout, persist user)
- Pages: frontend/src/pages/* (Dashboard, Tickets, Admin, Auth, Documentation, etc.)
- API client: frontend/src/utils/api.js (Axios instance, base URL, interceptors)
Functional highlights:
- Auth (login/register), protected routes, role‑aware UI rendering
- Ticket list/detail/create with filters, badges, and recent list
- Admin pages for user and audit management
- Dashboard cards, charts, and recent activity tiles

3.1.5 BACKEND
Key files and roles:
- Server: backend/server.js, backend/package.json
- Routes: backend/routes/* (auth, tickets, users, analytics, audit)
- Controllers: backend/controllers/* (auth, ticket, user, analytics, audit)
- Models: backend/models/* (User.js, Ticket.js, AuditLog.js)
- Middleware: backend/middleware/* (auth, validators, error handler)
- Tests: backend/__tests__/* (e.g., auth.test.js, ticket.test.js)
Features:
- JWT auth, role restriction (restrictTo('admin'|'agent'|'customer'))
- Validation, centralized error handling via errorHandler
- Audit logging of sensitive actions
- Analytics endpoints for overviews and breakdowns (e.g., /tickets/stats/overview)

<div style="page-break-after: always;"></div>

4 SYSTEM DESIGN

4.1 MODULE DESCRIPTION

4.1.1 AUTHENTICATION & AUTHORIZATION
Endpoints:
- /api/auth/register, /api/auth/login, /api/auth/me
- /api/auth/profile, /api/auth/change-password, /api/auth/logout
- /api/auth/account (self‑delete; also cascades delete of user’s tickets)
Flow summary:
1) User logs in → JWT issued with user id
2) Frontend stores token in memory/local storage and attaches it via Axios interceptor
3) Protected endpoints verify token, then enforce role via middleware
Data:
- User(id, name, email, role, phone, department, isActive, lastLogin, createdAt)

4.1.2 TICKET MANAGEMENT
Endpoints:
- /api/tickets (list/create), /api/tickets/:id (get/update)
- /api/tickets/stats/overview (aggregate stats for dashboard)
Lifecycle:
- OPEN → IN_PROGRESS → RESOLVED
Data model (simplified):
- Ticket(_id, subject, description, status, priority, customer, createdAt, updatedAt)

4.1.3 USER & ROLE MANAGEMENT
- Admin can list users, update status/role; customers manage profile data
- Self‑service profile update and password change via Auth endpoints
- Guard rails prevent self‑deletion via admin endpoint but allow self‑service delete via /auth/account

4.1.4 ANALYTICS & REPORTING
- Overview KPIs: total tickets, open/in‑progress/resolved counts
- Status and priority breakdowns displayed via Recharts
- Time‑based trends (extensions ready) and agent performance metrics

4.1.5 AUDIT TRAIL & LOGGING
- Model: AuditLog with action, entityType, entityId, performedBy, metadata
- Examples: LOGIN_SUCCESS/FAILED, USER_UPDATED, USER_DELETED, TICKET_UPDATED
- Enables forensics and compliance reviews

4.2 USE CASE DIAGRAM
Primary actors: Customer, Agent, Admin.
Key use cases: Register/Login, Create Ticket, Update Status, Assign, View Reports, Manage Users.
Reference: See PlantUML files for renderable diagrams.

4.3 SEQUENCE DIAGRAMS
User Login:
1) Client → POST /api/auth/login (email, password)
2) Server validates → returns JWT + user payload
3) Client stores JWT and calls protected APIs with Authorization: Bearer <token>
Create Ticket:
1) Customer → POST /api/tickets (subject, description, priority)
2) API persists ticket; returns ticket id
3) Dashboard updates counts; recent list shows the new ticket

4.4 DATA FLOW DIAGRAM
Context: Client submits requests → API → DB; API returns data → client renders. TanStack Query caches data per queryKey and invalidates on mutations for consistent UI refresh without manual state plumbing.

4.5 ER DIAGRAM
Entities and relationships:
- User 1..* Ticket (customer → tickets)
- User 1..* AuditLog (actor → logs)
- Ticket embeds minimal metadata; comments can be added in future versions

4.6 COMPONENT / DEPLOYMENT DIAGRAM
Components: React SPA, Express API, MongoDB, Auth middleware, Audit logger.
Deployment: Single VM/Container stack; supports horizontal scaling for API/SPA with a managed MongoDB cluster.

<div style="page-break-after: always;"></div>

5 TESTING

5.1 UNIT TESTING
Backend unit tests live in backend/__tests__/auth.test.js and backend/__tests__/ticket.test.js. They cover controller happy paths and edge cases, including:
- Login with valid/invalid credentials
- Protected route access with/without JWT
- Ticket creation validation errors and success responses
Unit test summary (replacing table with list):
- UT1 | Auth | Login with valid credentials — Expected: 200 OK; token + user payload
- UT2 | Auth | Login with wrong password — Expected: 401 Unauthorized
- UT3 | Tickets | Create ticket missing subject — Expected: 400 Validation error
- UT4 | Tickets | Create ticket valid payload — Expected: 201 Created with ticket id
- UT5 | Auth | Change password with wrong current pass — Expected: 401 Unauthorized

5.2 INTEGRATION TESTING
Integration tests exercise API endpoints against a test database, verifying auth middleware, role checks, and model persistence. Recommended practices include isolated test DB, seeding users (customer, agent, admin) and tickets, and asserting responses plus side‑effects (e.g., audit entries).
Integration scenarios (replacing table with list):
- IT1 | Auth + Me — Register → Login → GET /auth/me — Expected: 200 OK; correct user payload
- IT2 | Ticket CRUD — Login → Create → List → Get → Update status — Expected: all endpoints succeed; status flows as designed
- IT3 | Admin Users — Admin login → GET /users → PUT /users/:id — Expected: role‑guarded success; non‑admin gets 403
- IT4 | Dashboard Stats — Create tickets across statuses/priorities → GET /tickets/stats/overview — Expected: aggregates match distribution

5.3 SECURITY AND AUTHENTICATION
Controls implemented:
- JWT validation and rotation policy (via re‑login)
- Role‑based guards on sensitive endpoints
- Input validation and error sanitization
- Account deletion requires password re‑entry and cascades delete of user tickets
Threat considerations and mitigations:
- Token theft → Avoid long‑lived tokens; invalidate via password change
- Broken access control → Centralize protect and restrictTo middleware; test negative cases
- Injection → Use validators and Mongoose schema types; never execute user‑supplied code

5.4 TEST CASES

5.4.1 TEST CASE I – User Login (Happy Path)
Precondition: Registered active user.
Steps: POST /api/auth/login → receive JWT → GET /api/auth/me.
Expected: 200 OK; user profile returned; protected route accessible.

5.4.2 TEST CASE II – Create Ticket (Customer)
Precondition: Logged‑in customer with JWT.
Steps: POST /api/tickets with subject/description/priority.
Expected: 201 Created; ticket appears in recent list and counts.

<div style="page-break-after: always;"></div>

6 CONCLUSION AND FUTURE WORK

6.1 CONCLUSION
CSTS fulfills core objectives: structured ticketing, role‑aware workflows, user‑friendly dashboards, visibility through analytics, and robust auditing. The architecture cleanly separates concerns, enabling iterative addition of features like SLAs and omnichannel intake. The result is a maintainable, scalable foundation for modern customer support operations.

6.2 FUTURE WORK
- SLA engine (timers, escalations, breach reports)
- Attachments and rich comments on tickets (mentions, links)
- Email/SMS/Chat integrations; omnichannel intake and notifications
- SSO/Enterprise directory integration and SCIM provisioning
- Multi‑tenant support with domain isolation and advanced RBAC

<div style="page-break-after: always;"></div>

7 APPENDICES

APPENDIX I – SOURCE CODE
Key folders/files (condensed):
- backend/
  - server.js
  - routes/ (authRoutes.js, ticketRoutes.js, userRoutes.js, analyticsRoutes.js, auditRoutes.js)
  - controllers/ (...Controller.js)
  - models/ (User.js, Ticket.js, AuditLog.js)
  - middleware/ (auth.js, validators.js, errorHandler.js)
  - __tests__/ (auth.test.js, ticket.test.js)
- frontend/
  - src/
    - App.js, index.js, context/AuthContext.js
    - pages/ (Dashboard, Tickets, Admin, Auth, etc.)
    - utils/api.js
  - public/

Suggested API quick reference (subset):
- POST /api/auth/register — Public — Create account
- POST /api/auth/login — Public — Obtain JWT
- GET /api/auth/me — Private — Current user profile
- PUT /api/auth/profile — Private — Update profile
- PUT /api/auth/change-password — Private — Change password
- DELETE /api/auth/account — Private — Self‑delete (+ cascade tickets)
- GET /api/tickets — Private — List tickets
- POST /api/tickets — Private — Create ticket
- GET /api/tickets/:id — Private — Get ticket detail
- PUT /api/tickets/:id — Private — Update status/fields
- GET /api/tickets/stats/overview — Private — Dashboard aggregates

APPENDIX II – SCREENSHOTS
Suggested screenshots for the report:
- Landing Page, Login, Register
- Dashboard (cards, charts)
- Ticket List and Ticket Detail
- Create Ticket form
- Admin: User Management, Audit Trail
- Profile page (account info, password change, delete account modal)

REFERENCES
- React, React Router, TanStack Query, Axios documentation
- Node.js, Express, Mongoose documentation
- JSON Web Tokens (jwt.io)
- Testing frameworks and tools used
