TABLES FOR SRS DOCUMENTATION

_________________________________________________________________________________

Table 4.1: Authentication & Authorization

| Feature                | Endpoint              | Method | Authentication | Role Required    |
|------------------------|-----------------------|--------|----------------|------------------|
| User Registration      | /api/auth/register    | POST   | None           | Public           |
| User Login             | /api/auth/login       | POST   | None           | Public           |
| Get Current User       | /api/auth/me          | GET    | JWT Token      | Any              |
| Update Profile         | /api/auth/profile     | PUT    | JWT Token      | Any              |
| Change Password        | /api/auth/password    | PUT    | JWT Token      | Any              |
| Delete Own Account     | /api/auth/account     | DELETE | JWT Token      | Any              |

_________________________________________________________________________________

Table 4.2: Ticket Management

| Feature                | Endpoint                  | Method | Role Required    | Description                      |
|------------------------|---------------------------|--------|------------------|----------------------------------|
| Create Ticket          | /api/tickets              | POST   | Customer         | Create new support ticket        |
| Get All Tickets        | /api/tickets              | GET    | Any              | List tickets (role-based filter) |
| Get Ticket by ID       | /api/tickets/:id          | GET    | Any              | View specific ticket details     |
| Update Ticket          | /api/tickets/:id          | PUT    | Agent, Admin     | Update ticket information        |
| Delete Ticket          | /api/tickets/:id          | DELETE | Admin            | Delete ticket permanently        |
| Assign Ticket          | /api/tickets/:id/assign   | PUT    | Agent, Admin     | Assign ticket to agent           |
| Update Status          | /api/tickets/:id/status   | PUT    | Agent, Admin     | Change ticket status             |
| Add Comment            | /api/tickets/:id/comment  | POST   | Any              | Add comment to ticket            |

_________________________________________________________________________________

Table 4.3: User & Role Management

| Feature                | Endpoint              | Method | Role Required | Description                      |
|------------------------|-----------------------|--------|---------------|----------------------------------|
| Get All Users          | /api/users            | GET    | Admin         | List all registered users        |
| Get User by ID         | /api/users/:id        | GET    | Admin         | View specific user details       |
| Update User            | /api/users/:id        | PUT    | Admin         | Modify user information          |
| Delete User            | /api/users/:id        | DELETE | Admin         | Delete user (cascade tickets)    |
| Update User Role       | /api/users/:id/role   | PUT    | Admin         | Change user role/permissions     |
| Activate/Deactivate    | /api/users/:id/status | PUT    | Admin         | Enable or disable user account   |

_________________________________________________________________________________

Table 4.4: Analytics & Reporting

| Metric                      | Endpoint                      | Method | Role Required | Description                           |
|-----------------------------|-------------------------------|--------|---------------|---------------------------------------|
| Dashboard Statistics        | /api/analytics/dashboard      | GET    | Agent, Admin  | Overview stats (tickets, users)       |
| Ticket Status Count         | /api/analytics/tickets/status | GET    | Agent, Admin  | Count tickets by status               |
| Ticket Priority Count       | /api/analytics/tickets/priority | GET  | Agent, Admin  | Count tickets by priority level       |
| Ticket Category Count       | /api/analytics/tickets/category | GET  | Agent, Admin  | Count tickets by category             |
| User Role Distribution      | /api/analytics/users/roles    | GET    | Admin         | Count users by role                   |
| Agent Performance           | /api/analytics/agents         | GET    | Admin         | Tickets handled by each agent         |
| Response Time Metrics       | /api/analytics/response-time  | GET    | Admin         | Average ticket response times         |

_________________________________________________________________________________

Table 4.5: Audit Trail & Logging

| Event Type              | Action Logged                          | Data Captured                           | Retention    |
|-------------------------|----------------------------------------|-----------------------------------------|--------------|
| User Registration       | New user account created               | User ID, email, role, timestamp         | Permanent    |
| User Login              | Successful/failed login attempt        | User ID, IP address, timestamp          | 90 days      |
| User Logout             | User session ended                     | User ID, session duration, timestamp    | 30 days      |
| Ticket Created          | New ticket submitted                   | Ticket ID, customer ID, timestamp       | Permanent    |
| Ticket Updated          | Ticket information modified            | Ticket ID, changed fields, user ID      | Permanent    |
| Ticket Deleted          | Ticket removed from system             | Ticket ID, deleted by user ID           | Permanent    |
| User Role Changed       | User permissions modified              | User ID, old role, new role, admin ID   | Permanent    |
| User Deleted            | User account removed                   | User ID, deleted by admin ID            | Permanent    |
| Password Changed        | User password updated                  | User ID, timestamp                      | 180 days     |
| Failed Authentication   | Invalid login credentials              | Email attempted, IP address, timestamp  | 30 days      |

_________________________________________________________________________________

Table 5.1: Unit Test Summary

| Test ID | Test Case                          | Component Tested     | Expected Result                | Status  |
|---------|------------------------------------|----------------------|--------------------------------|---------|
| UT1     | User Registration                  | authController       | Returns 201, user & token      | Passed  |
| UT2     | User Login (Valid Credentials)     | authController       | Returns 200, user & token      | Passed  |
| UT2.1   | User Login (Invalid Credentials)   | authController       | Returns 401, error message     | Passed  |
| UT3     | Input Validation (Missing Fields)  | validators           | Returns 400, validation errors | Passed  |
| UT4     | Create Ticket                      | ticketController     | Returns 201, ticket object     | Passed  |
| UT5     | Protected Route (No Token)         | auth middleware      | Returns 401, unauthorized      | Passed  |
| UT6     | Password Hashing                   | User model           | Password encrypted in DB       | Passed  |
| UT7     | JWT Token Generation               | authController       | Valid JWT token created        | Passed  |
| UT8     | Role-Based Access                  | auth middleware      | Returns 403 for invalid role   | Passed  |

_________________________________________________________________________________

Table 5.2: Integration Test Scenarios

| Test ID | Test Scenario                              | Steps                                                    | Expected Outcome                        | Status  |
|---------|-----------------------------------------------|----------------------------------------------------------|-----------------------------------------|---------|
| IT1     | Complete User Authentication Flow             | 1. Register user<br>2. Login user<br>3. Access profile  | All operations succeed, token valid     | Passed  |
| IT2     | Ticket Creation and Management Flow           | 1. Login customer<br>2. Create ticket<br>3. View ticket | Ticket created and retrieved            | Passed  |
| IT3     | Admin User Management Flow                    | 1. Login admin<br>2. Get users<br>3. Update user role   | Users listed, role updated              | Passed  |
| IT4     | Agent Ticket Assignment Flow                  | 1. Login agent<br>2. Get tickets<br>3. Assign ticket    | Ticket assigned successfully            | Passed  |
| IT5     | Cascade Delete Flow                           | 1. Create user<br>2. Create tickets<br>3. Delete user   | User and all tickets deleted            | Passed  |

_________________________________________________________________________________

Table 5.3: Security Test: JWT & Role Access

| Test ID | Security Test                    | Test Data                          | Expected Result                  | Actual Result | Status  |
|---------|----------------------------------|------------------------------------|----------------------------------|---------------|---------|
| ST1     | Access without Token             | No Authorization header            | 401 Unauthorized                 | 401           | Passed  |
| ST2     | Access with Invalid Token        | Malformed JWT token                | 401 Token failed                 | 401           | Passed  |
| ST3     | Access with Expired Token        | Expired JWT token                  | 401 Token expired                | 401           | Passed  |
| ST4     | Customer accessing Admin Route   | Customer token, /api/users         | 403 Access denied                | 403           | Passed  |
| ST5     | Agent accessing Admin Route      | Agent token, /api/users/:id/delete | 403 Access denied                | 403           | Passed  |
| ST6     | Password in Response             | Login request                      | Password not in response         | Excluded      | Passed  |
| ST7     | SQL Injection Prevention         | Malicious input in fields          | Input sanitized, no injection    | Sanitized     | Passed  |
| ST8     | CORS Protection                  | Request from unauthorized origin   | CORS error                       | Blocked       | Passed  |

_________________________________________________________________________________

End of Tables
