# 📡 **API DOCUMENTATION**# API Documentation

## Customer Support Ticket System (CSTS)

## Overview

**Version:** 1.0  

**Base URL:** `http://localhost:5000/api`  The Customer Support Ticket System (CSTS) provides a RESTful API for managing support tickets, users, and authentication. All API endpoints return JSON responses and use standard HTTP status codes.

**Last Updated:** October 27, 2025

## Base URL

---

```

## 📋 **TABLE OF CONTENTS**http://localhost:5000/api

```

1. [Overview](#overview)

2. [Authentication](#authentication)## Authentication

3. [API Endpoints](#api-endpoints)

   - [Auth Routes](#auth-routes)The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

   - [User Routes](#user-routes)

   - [Ticket Routes](#ticket-routes)```

   - [Audit Routes](#audit-routes)Authorization: Bearer <your_jwt_token>

   - [Analytics Routes](#analytics-routes)```

4. [Request/Response Formats](#requestresponse-formats)

5. [Error Handling](#error-handling)## HTTP Status Codes

6. [Rate Limiting](#rate-limiting)

7. [Code Examples](#code-examples)| Code | Description |

|------|-------------|

---| 200 | OK - Request successful |

| 201 | Created - Resource created successfully |

## 🔍 **OVERVIEW**| 400 | Bad Request - Invalid input |

| 401 | Unauthorized - Invalid or missing token |

The CSTS API is a RESTful API built with Node.js, Express, and MongoDB. It provides comprehensive ticket management, user authentication, audit logging, and analytics capabilities.| 403 | Forbidden - Insufficient permissions |

| 404 | Not Found - Resource not found |

### **Key Features:**| 429 | Too Many Requests - Rate limit exceeded |

- ✅ JWT-based authentication| 500 | Internal Server Error |

- ✅ Role-based access control (Customer, Agent, Admin)

- ✅ Multi-tenancy support (domain-based isolation)## Rate Limiting

- ✅ Comprehensive audit logging

- ✅ Real-time analytics and reporting- **Limit**: 100 requests per 15 minutes per IP address

- ✅ Rate limiting and security middleware- **Headers**: Rate limit info included in response headers



### **Technology Stack:**## Endpoints

- **Runtime:** Node.js

- **Framework:** Express.js### Health Check

- **Database:** MongoDB with Mongoose ODM

- **Authentication:** JWT (JSON Web Tokens)#### GET /health

- **Security:** Helmet, CORS, Rate Limiting

- **Validation:** Express ValidatorCheck API health status.



---**Response:**

```json

## 🔐 **AUTHENTICATION**{

  "status": "ok",

All protected routes require a valid JWT token in the request header.  "timestamp": "2024-01-15T10:30:00.000Z"

}

### **Authentication Header Format:**```

```http

Authorization: Bearer <your_jwt_token>---

```

## Authentication Endpoints

### **Token Expiration:**

- Default: 7 days### Register User

- Configurable via `JWT_EXPIRE` environment variable

#### POST /api/auth/register

### **Authentication Flow:**

1. **Register** → POST `/api/auth/register` → Receive tokenCreate a new user account.

2. **Login** → POST `/api/auth/login` → Receive token

3. **Use Token** → Include in `Authorization` header for protected routes**Request Body:**

4. **Logout** → POST `/api/auth/logout` → Token invalidation```json

{

---  "name": "John Doe",

  "email": "john@example.com",

## 🛣️ **API ENDPOINTS**  "password": "Password123!",

  "role": "customer",

---  "phone": "+1234567890",

  "department": "Sales"

## **AUTH ROUTES**}

```

### 1. **Register User**

Creates a new user account.**Validation Rules:**

- `name`: Required, 2-50 characters

**Endpoint:** `POST /api/auth/register`  - `email`: Required, valid email format

**Access:** Public  - `password`: Required, min 6 characters

**Rate Limit:** 100 requests per 15 minutes- `role`: Optional, one of: customer, agent, admin (default: customer)

- `phone`: Optional

#### Request Body:- `department`: Optional

```json

{**Response (201):**

  "name": "John Doe",```json

  "email": "john@example.com",{

  "password": "securePassword123",  "status": "success",

  "role": "customer",          // Optional: "customer" (default), "agent", "admin"  "message": "User registered successfully",

  "phone": "+1234567890",      // Optional  "data": {

  "department": "Engineering"  // Optional    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",

}    "user": {

```      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

      "name": "John Doe",

#### Validation Rules:      "email": "john@example.com",

- `name`: Required, 2-50 characters      "role": "customer",

- `email`: Required, valid email format, unique      "phone": "+1234567890",

- `password`: Required, minimum 6 characters      "department": "Sales",

- `role`: Optional, enum: ["customer", "agent", "admin"]      "createdAt": "2024-01-15T10:30:00.000Z"

    }

#### Success Response (201):  }

```json}

{```

  "status": "success",

  "message": "User registered successfully",**Errors:**

  "data": {- 400: Email already registered

    "user": {- 400: Invalid input data

      "id": "507f1f77bcf86cd799439011",

      "name": "John Doe",---

      "email": "john@example.com",

      "role": "customer",### Login

      "domain": "example.com"

    },#### POST /api/auth/login

    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

  }Authenticate user and receive JWT token.

}

```**Request Body:**

```json

#### Error Responses:{

```json  "email": "john@example.com",

// 400 - Validation Failed  "password": "Password123!"

{}

  "status": "error",```

  "message": "Validation failed",

  "errors": [**Response (200):**

    {```json

      "field": "email",{

      "message": "Please provide a valid email"  "status": "success",

    }  "message": "Login successful",

  ]  "data": {

}    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",

    "user": {

// 400 - User Already Exists      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

{      "name": "John Doe",

  "status": "error",      "email": "john@example.com",

  "message": "User with this email already exists"      "role": "customer"

}    }

```  }

}

---```



### 2. **Login User****Errors:**

Authenticates a user and returns a JWT token.- 401: Invalid credentials



**Endpoint:** `POST /api/auth/login`  ---

**Access:** Public  

**Rate Limit:** 100 requests per 15 minutes### Get Current User



#### Request Body:#### GET /api/auth/me

```json

{Get authenticated user's profile.

  "email": "john@example.com",

  "password": "securePassword123"**Headers:**

}```

```Authorization: Bearer <token>

```

#### Validation Rules:

- `email`: Required, valid email format**Response (200):**

- `password`: Required```json

{

#### Success Response (200):  "status": "success",

```json  "data": {

{    "user": {

  "status": "success",      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

  "message": "Login successful",      "name": "John Doe",

  "data": {      "email": "john@example.com",

    "user": {      "role": "customer",

      "id": "507f1f77bcf86cd799439011",      "phone": "+1234567890",

      "name": "John Doe",      "department": "Sales",

      "email": "john@example.com",      "createdAt": "2024-01-15T10:30:00.000Z"

      "role": "customer",    }

      "department": "Engineering",  }

      "domain": "example.com"}

    },```

    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

  }---

}

```### Update Profile



#### Error Responses:#### PUT /api/auth/profile

```json

// 401 - Invalid CredentialsUpdate authenticated user's profile.

{

  "status": "error",**Headers:**

  "message": "Invalid email or password"```

}Authorization: Bearer <token>

```

// 403 - Account Blocked

{**Request Body:**

  "status": "error",```json

  "message": "Your account has been blocked by an administrator. Please contact support."{

}  "name": "John Smith",

```  "phone": "+1234567891",

  "department": "Marketing"

---}

```

### 3. **Get Current User**

Retrieves the authenticated user's profile.**Response (200):**

```json

**Endpoint:** `GET /api/auth/me`  {

**Access:** Private (All authenticated users)    "status": "success",

**Authentication:** Required  "message": "Profile updated successfully",

  "data": {

#### Request Headers:    "user": {

```http      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

Authorization: Bearer <your_jwt_token>      "name": "John Smith",

```      "email": "john@example.com",

      "phone": "+1234567891",

#### Success Response (200):      "department": "Marketing"

```json    }

{  }

  "status": "success",}

  "data": {```

    "user": {

      "_id": "507f1f77bcf86cd799439011",---

      "name": "John Doe",

      "email": "john@example.com",### Change Password

      "role": "customer",

      "phone": "+1234567890",#### PUT /api/auth/change-password

      "department": "Engineering",

      "domain": "example.com",Change authenticated user's password.

      "isActive": true,

      "createdAt": "2025-10-01T10:00:00.000Z",**Headers:**

      "lastLogin": "2025-10-27T08:30:00.000Z"```

    }Authorization: Bearer <token>

  }```

}

```**Request Body:**

```json

---{

  "currentPassword": "Password123!",

### 4. **Update Profile**  "newPassword": "NewPassword456!"

Updates the authenticated user's profile information.}

```

**Endpoint:** `PUT /api/auth/profile`  

**Access:** Private (All authenticated users)  **Response (200):**

**Authentication:** Required```json

{

#### Request Body:  "status": "success",

```json  "message": "Password changed successfully"

{}

  "name": "John Smith",         // Optional```

  "phone": "+1234567890",       // Optional

  "department": "Support"       // Optional**Errors:**

}- 401: Current password is incorrect

```- 400: New password must be at least 6 characters



#### Success Response (200):---

```json

{## Ticket Endpoints

  "status": "success",

  "message": "Profile updated successfully",### Create Ticket

  "data": {

    "user": {#### POST /api/tickets

      "_id": "507f1f77bcf86cd799439011",

      "name": "John Smith",Create a new support ticket.

      "email": "john@example.com",

      "phone": "+1234567890",**Headers:**

      "department": "Support",```

      "role": "customer",Authorization: Bearer <token>

      "domain": "example.com"```

    }

  }**Request Body:**

}```json

```{

  "subject": "Unable to login",

---  "description": "I'm getting an error when trying to login with my credentials",

  "priority": "HIGH",

### 5. **Change Password**  "category": "Technical"

Changes the authenticated user's password.}

```

**Endpoint:** `PUT /api/auth/change-password`  

**Access:** Private (All authenticated users)  **Validation Rules:**

**Authentication:** Required- `subject`: Required, 5-200 characters

- `description`: Required, min 10 characters

#### Request Body:- `priority`: Optional, one of: LOW, MEDIUM, HIGH, URGENT (default: MEDIUM)

```json- `category`: Optional

{

  "currentPassword": "oldPassword123",**Response (201):**

  "newPassword": "newSecurePassword456"```json

}{

```  "status": "success",

  "message": "Ticket created successfully",

#### Validation Rules:  "data": {

- `currentPassword`: Required    "ticket": {

- `newPassword`: Required, minimum 6 characters      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",

      "ticketNumber": "TKT-20240115-0001",

#### Success Response (200):      "subject": "Unable to login",

```json      "description": "I'm getting an error when trying to login with my credentials",

{      "status": "OPEN",

  "status": "success",      "priority": "HIGH",

  "message": "Password changed successfully"      "category": "Technical",

}      "customer": {

```        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

        "name": "John Doe",

#### Error Responses:        "email": "john@example.com"

```json      },

// 401 - Incorrect Current Password      "comments": [],

{      "createdAt": "2024-01-15T10:30:00.000Z",

  "status": "error",      "updatedAt": "2024-01-15T10:30:00.000Z"

  "message": "Current password is incorrect"    }

}  }

}

// 400 - Password Too Short```

{

  "status": "error",---

  "message": "New password must be at least 6 characters"

}### Get All Tickets

```

#### GET /api/tickets

---

Get all tickets with optional filtering and pagination.

### 6. **Logout**

Logs out the authenticated user.**Headers:**

```

**Endpoint:** `POST /api/auth/logout`  Authorization: Bearer <token>

**Access:** Private (All authenticated users)  ```

**Authentication:** Required

**Query Parameters:**

#### Success Response (200):- `status`: Filter by status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)

```json- `priority`: Filter by priority (LOW, MEDIUM, HIGH, URGENT)

{- `category`: Filter by category

  "status": "success",- `page`: Page number (default: 1)

  "message": "Logout successful"- `limit`: Items per page (default: 10)

}- `search`: Search in subject/description

```

**Examples:**

---```

GET /api/tickets?status=OPEN&priority=HIGH

## **USER ROUTES**GET /api/tickets?page=2&limit=20

GET /api/tickets?search=login

### 1. **Get All Users**```

Retrieves all users in the system.

**Response (200):**

**Endpoint:** `GET /api/users`  ```json

**Access:** Private (Admin only)  {

**Authentication:** Required  "status": "success",

  "data": {

#### Query Parameters:    "tickets": [

```      {

None        "_id": "65a1b2c3d4e5f6g7h8i9j0k2",

```        "ticketNumber": "TKT-20240115-0001",

        "subject": "Unable to login",

#### Success Response (200):        "status": "OPEN",

```json        "priority": "HIGH",

{        "customer": {

  "status": "success",          "name": "John Doe",

  "results": 25,          "email": "john@example.com"

  "data": {        },

    "users": [        "createdAt": "2024-01-15T10:30:00.000Z"

      {      }

        "_id": "507f1f77bcf86cd799439011",    ],

        "name": "John Doe",    "pagination": {

        "email": "john@example.com",      "page": 1,

        "role": "customer",      "limit": 10,

        "domain": "example.com",      "totalPages": 5,

        "isActive": true,      "totalItems": 47

        "createdAt": "2025-10-01T10:00:00.000Z"    }

      }  }

      // ... more users}

    ]```

  }

}**Role-Based Behavior:**

```- **Customer**: Only sees their own tickets

- **Agent**: Sees all tickets

---- **Admin**: Sees all tickets



### 2. **Get User by ID**---

Retrieves a specific user's details.

### Get Ticket by ID

**Endpoint:** `GET /api/users/:id`  

**Access:** Private (All authenticated users - own profile, Admin - any profile)  #### GET /api/tickets/:id

**Authentication:** Required

Get detailed information about a specific ticket.

#### Path Parameters:

- `id`: MongoDB ObjectId of the user**Headers:**

```

#### Success Response (200):Authorization: Bearer <token>

```json```

{

  "status": "success",**Response (200):**

  "data": {```json

    "user": {{

      "_id": "507f1f77bcf86cd799439011",  "status": "success",

      "name": "John Doe",  "data": {

      "email": "john@example.com",    "ticket": {

      "role": "customer",      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",

      "phone": "+1234567890",      "ticketNumber": "TKT-20240115-0001",

      "department": "Engineering",      "subject": "Unable to login",

      "domain": "example.com",      "description": "I'm getting an error when trying to login with my credentials",

      "isActive": true,      "status": "IN_PROGRESS",

      "agentStats": {      "priority": "HIGH",

        "ticketsAssigned": 0,      "category": "Technical",

        "ticketsResolved": 0,      "customer": {

        "averageResolutionTime": 0        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

      },        "name": "John Doe",

      "createdAt": "2025-10-01T10:00:00.000Z",        "email": "john@example.com",

      "lastLogin": "2025-10-27T08:30:00.000Z"        "phone": "+1234567890"

    }      },

  }      "assignedTo": {

}        "_id": "65a1b2c3d4e5f6g7h8i9j0k3",

```        "name": "Agent Smith",

        "email": "agent@example.com"

---      },

      "comments": [

### 3. **Update User**        {

Updates a user's information (Admin only).          "_id": "65a1b2c3d4e5f6g7h8i9j0k4",

          "text": "We are investigating this issue",

**Endpoint:** `PUT /api/users/:id`            "author": {

**Access:** Private (Admin only)              "name": "Agent Smith",

**Authentication:** Required            "role": "agent"

          },

#### Request Body:          "createdAt": "2024-01-15T11:00:00.000Z"

```json        }

{      ],

  "name": "John Smith",         // Optional      "createdAt": "2024-01-15T10:30:00.000Z",

  "email": "john@example.com",  // Optional      "updatedAt": "2024-01-15T11:00:00.000Z"

  "role": "agent",              // Optional: "customer", "agent", "admin"    }

  "phone": "+1234567890",       // Optional  }

  "department": "Support",      // Optional}

  "isActive": true              // Optional: true/false (soft delete)```

}

```**Errors:**

- 404: Ticket not found

#### Success Response (200):- 403: Not authorized to view this ticket

```json

{---

  "status": "success",

  "message": "User updated successfully",### Update Ticket

  "data": {

    "user": {#### PUT /api/tickets/:id

      "_id": "507f1f77bcf86cd799439011",

      "name": "John Smith",Update ticket details (subject, description, priority, category).

      "email": "john@example.com",

      "role": "agent",**Headers:**

      "isActive": true```

    }Authorization: Bearer <token>

  }```

}

```**Permissions:** Customer (own tickets), Agent, Admin



---**Request Body:**

```json

### 4. **Delete User**{

Soft deletes a user (sets isActive to false).  "subject": "Updated: Unable to login",

  "description": "Updated description with more details",

**Endpoint:** `DELETE /api/users/:id`    "priority": "URGENT",

**Access:** Private (Admin only)    "category": "Technical"

**Authentication:** Required}

```

#### Success Response (200):

```json**Response (200):**

{```json

  "status": "success",{

  "message": "User deleted successfully"  "status": "success",

}  "message": "Ticket updated successfully",

```  "data": {

    "ticket": { /* updated ticket object */ }

---  }

}

### 5. **Get Available Agents**```

Retrieves all active agents for ticket assignment.

---

**Endpoint:** `GET /api/users/agents/available`  

**Access:** Private (Agent, Admin)  ### Update Ticket Status

**Authentication:** Required

#### PUT /api/tickets/:id/status

#### Success Response (200):

```jsonUpdate ticket status and optionally assign to an agent.

{

  "status": "success",**Headers:**

  "results": 10,```

  "data": {Authorization: Bearer <token>

    "agents": [```

      {

        "_id": "507f1f77bcf86cd799439012",**Permissions:** Agent, Admin only

        "name": "Jane Smith",

        "email": "jane@example.com",**Request Body:**

        "domain": "example.com",```json

        "department": "Support",{

        "agentStats": {  "status": "IN_PROGRESS",

          "ticketsAssigned": 15,  "assignedTo": "65a1b2c3d4e5f6g7h8i9j0k3"

          "ticketsResolved": 12,}

          "averageResolutionTime": 4.5```

        }

      }**Valid Status Transitions:**

      // ... more agents- OPEN → IN_PROGRESS

    ]- IN_PROGRESS → RESOLVED

  }- RESOLVED → CLOSED

}- Any status → OPEN (reopen)

```

**Response (200):**

---```json

{

### 6. **Get User Statistics**  "status": "success",

Retrieves user statistics (Admin only).  "message": "Ticket status updated successfully",

  "data": {

**Endpoint:** `GET /api/users/stats/overview`      "ticket": { /* updated ticket object */ }

**Access:** Private (Admin only)    }

**Authentication:** Required}

```

#### Success Response (200):

```json**Errors:**

{- 403: Insufficient permissions

  "status": "success",- 400: Invalid status value

  "data": {- 404: Assigned agent not found

    "totalUsers": 150,

    "activeUsers": 145,---

    "inactiveUsers": 5,

    "roleBreakdown": [### Add Comment

      { "_id": "customer", "count": 120 },

      { "_id": "agent", "count": 25 },#### POST /api/tickets/:id/comments

      { "_id": "admin", "count": 5 }

    ],Add a comment to a ticket.

    "domainBreakdown": [

      { "_id": "example.com", "count": 80 },**Headers:**

      { "_id": "company.com", "count": 70 }```

    ]Authorization: Bearer <token>

  }```

}

```**Request Body:**

```json

---{

  "comment": "I've tried resetting my password but still can't login"

## **TICKET ROUTES**}

```

### 1. **Create Ticket**

Creates a new support ticket.**Validation:**

- `comment`: Required, min 1 character

**Endpoint:** `POST /api/tickets`  

**Access:** Private (All authenticated users)  **Response (201):**

**Authentication:** Required```json

{

#### Request Body:  "status": "success",

```json  "message": "Comment added successfully",

{  "data": {

  "subject": "Cannot access my account",    "ticket": {

  "description": "I've been trying to log in for the past hour but keep getting an error message.",      "_id": "65a1b2c3d4e5f6g7h8i9j0k2",

  "priority": "HIGH",                    // Optional: "LOW", "MEDIUM", "HIGH", "URGENT" (default: "MEDIUM")      "comments": [

  "category": "Account Access",          // Optional (default: "General")        {

  "tags": ["login", "access", "urgent"]  // Optional          "_id": "65a1b2c3d4e5f6g7h8i9j0k5",

}          "text": "I've tried resetting my password but still can't login",

```          "author": {

            "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

#### Validation Rules:            "name": "John Doe",

- `subject`: Required, 5-200 characters            "role": "customer"

- `description`: Required, 10-2000 characters          },

- `priority`: Optional, enum: ["LOW", "MEDIUM", "HIGH", "URGENT"]          "createdAt": "2024-01-15T12:00:00.000Z"

- `category`: Optional, string        }

- `tags`: Optional, array of strings      ]

    }

#### Success Response (201):  }

```json}

{```

  "status": "success",

  "message": "Ticket created successfully",---

  "data": {

    "ticket": {### Delete Ticket

      "_id": "507f1f77bcf86cd799439013",

      "subject": "Cannot access my account",#### DELETE /api/tickets/:id

      "description": "I've been trying to log in...",

      "status": "OPEN",Delete a ticket (admin only).

      "priority": "HIGH",

      "category": "Account Access",**Headers:**

      "tags": ["login", "access", "urgent"],```

      "customer": "507f1f77bcf86cd799439011",Authorization: Bearer <token>

      "customerName": "John Doe",```

      "customerEmail": "john@example.com",

      "customerDomain": "example.com",**Permissions:** Admin only

      "assignedTo": null,

      "assignedToName": null,**Response (200):**

      "comments": [],```json

      "attachments": [],{

      "createdAt": "2025-10-27T10:00:00.000Z",  "status": "success",

      "updatedAt": "2025-10-27T10:00:00.000Z"  "message": "Ticket deleted successfully"

    }}

  }```

}

```**Errors:**

- 403: Admin access required

---- 404: Ticket not found



### 2. **Get All Tickets**---

Retrieves tickets with filtering, pagination, and sorting.

### Get Ticket Statistics

**Endpoint:** `GET /api/tickets`  

**Access:** Private (All authenticated users)  #### GET /api/tickets/stats

**Authentication:** Required

Get ticket statistics for dashboard.

#### Access Rules:

- **Customer:** Only sees their own tickets**Headers:**

- **Agent:** Sees all tickets from their domain```

- **Admin:** Sees all tickets from their domainAuthorization: Bearer <token>

```

#### Query Parameters:

```**Response (200):**

?status=OPEN                  // Filter by status: OPEN, IN_PROGRESS, RESOLVED, CLOSED```json

?priority=HIGH                // Filter by priority: LOW, MEDIUM, HIGH, URGENT{

?category=Account%20Access    // Filter by category  "status": "success",

?page=1                       // Page number (default: 1)  "data": {

?limit=10                     // Items per page (default: 10)    "totalTickets": 150,

?sortBy=-createdAt            // Sort field (prefix with - for descending)    "openTickets": 45,

```    "inProgressTickets": 32,

    "resolvedTickets": 58,

#### Example Request:    "closedTickets": 15,

```http    "byPriority": {

GET /api/tickets?status=OPEN&priority=HIGH&page=1&limit=20&sortBy=-createdAt      "LOW": 30,

Authorization: Bearer <token>      "MEDIUM": 65,

```      "HIGH": 40,

      "URGENT": 15

#### Success Response (200):    },

```json    "byStatus": {

{      "OPEN": 45,

  "status": "success",      "IN_PROGRESS": 32,

  "results": 15,      "RESOLVED": 58,

  "pagination": {      "CLOSED": 15

    "page": 1,    },

    "limit": 20,    "recentTickets": [

    "total": 15,      { /* 5 most recent tickets */ }

    "pages": 1    ]

  },  }

  "data": {}

    "tickets": [```

      {

        "_id": "507f1f77bcf86cd799439013",---

        "subject": "Cannot access my account",

        "status": "OPEN",## User Management Endpoints (Admin Only)

        "priority": "HIGH",

        "category": "Account Access",### Get All Users

        "customer": {

          "_id": "507f1f77bcf86cd799439011",#### GET /api/users

          "name": "John Doe",

          "email": "john@example.com",Get all users in the system.

          "domain": "example.com"

        },**Headers:**

        "customerName": "John Doe",```

        "customerEmail": "john@example.com",Authorization: Bearer <token>

        "assignedTo": null,```

        "assignedToName": null,

        "createdAt": "2025-10-27T10:00:00.000Z",**Permissions:** Admin only

        "updatedAt": "2025-10-27T10:00:00.000Z"

      }**Response (200):**

      // ... more tickets```json

    ]{

  }  "status": "success",

}  "data": {

```    "users": [

      {

---        "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

        "name": "John Doe",

### 3. **Get Ticket by ID**        "email": "john@example.com",

Retrieves a specific ticket with full details.        "role": "customer",

        "phone": "+1234567890",

**Endpoint:** `GET /api/tickets/:id`          "department": "Sales",

**Access:** Private (Ticket owner, Agents/Admins from same domain)          "createdAt": "2024-01-15T10:30:00.000Z"

**Authentication:** Required      }

    ]

#### Path Parameters:  }

- `id`: MongoDB ObjectId of the ticket}

```

#### Success Response (200):

```json---

{

  "status": "success",### Get User by ID

  "data": {

    "ticket": {#### GET /api/users/:id

      "_id": "507f1f77bcf86cd799439013",

      "subject": "Cannot access my account",Get detailed information about a specific user.

      "description": "I've been trying to log in for the past hour...",

      "status": "OPEN",**Headers:**

      "priority": "HIGH",```

      "category": "Account Access",Authorization: Bearer <token>

      "tags": ["login", "access", "urgent"],```

      "customer": {

        "_id": "507f1f77bcf86cd799439011",**Permissions:** Admin only

        "name": "John Doe",

        "email": "john@example.com",**Response (200):**

        "phone": "+1234567890",```json

        "domain": "example.com"{

      },  "status": "success",

      "customerName": "John Doe",  "data": {

      "customerEmail": "john@example.com",    "user": {

      "customerDomain": "example.com",      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",

      "assignedTo": {      "name": "John Doe",

        "_id": "507f1f77bcf86cd799439012",      "email": "john@example.com",

        "name": "Jane Smith",      "role": "customer",

        "email": "jane@example.com",      "phone": "+1234567890",

        "department": "Support",      "department": "Sales",

        "domain": "example.com"      "createdAt": "2024-01-15T10:30:00.000Z",

      },      "ticketCount": 12

      "assignedToName": "Jane Smith",    }

      "comments": [  }

        {}

          "_id": "507f1f77bcf86cd799439014",```

          "text": "I'm looking into this issue for you.",

          "author": {---

            "_id": "507f1f77bcf86cd799439012",

            "name": "Jane Smith",### Update User

            "email": "jane@example.com",

            "role": "agent"#### PUT /api/users/:id

          },

          "authorName": "Jane Smith",Update user information (admin only).

          "authorRole": "agent",

          "timestamp": "2025-10-27T10:15:00.000Z"**Headers:**

        }```

      ],Authorization: Bearer <token>

      "attachments": [],```

      "createdAt": "2025-10-27T10:00:00.000Z",

      "updatedAt": "2025-10-27T10:15:00.000Z",**Permissions:** Admin only

      "lastUpdatedBy": {

        "_id": "507f1f77bcf86cd799439012",**Request Body:**

        "name": "Jane Smith",```json

        "email": "jane@example.com"{

      },  "name": "John Smith",

      "ageInDays": 0,  "role": "agent",

      "resolutionTimeInHours": null  "phone": "+1234567891",

    }  "department": "Support"

  }}

}```

```

**Response (200):**

---```json

{

### 4. **Update Ticket Status**  "status": "success",

Updates a ticket's status.  "message": "User updated successfully",

  "data": {

**Endpoint:** `PUT /api/tickets/:id/status`      "user": { /* updated user object */ }

**Access:** Private (Agent, Admin - only assigned agent can update)    }

**Authentication:** Required}

```

#### Request Body:

```json---

{

  "status": "IN_PROGRESS"  // Required: "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"### Delete User

}

```#### DELETE /api/users/:id



#### Success Response (200):Delete a user (admin only).

```json

{**Headers:**

  "status": "success",```

  "message": "Ticket status updated successfully",Authorization: Bearer <token>

  "data": {```

    "ticket": {

      "_id": "507f1f77bcf86cd799439013",**Permissions:** Admin only

      "subject": "Cannot access my account",

      "status": "IN_PROGRESS",**Response (200):**

      "updatedAt": "2025-10-27T10:30:00.000Z"```json

    }{

  }  "status": "success",

}  "message": "User deleted successfully"

```}

```

#### Error Responses:

```json---

// 400 - Invalid Status

{## Error Response Format

  "status": "error",

  "message": "Invalid status. Must be one of: OPEN, IN_PROGRESS, RESOLVED, CLOSED"All errors follow this format:

}

```json

// 403 - Not Authorized{

{  "status": "error",

  "status": "error",  "message": "Error description",

  "message": "You can only update tickets assigned to you"  "errors": [

}    {

```      "field": "email",

      "message": "Email is already registered"

---    }

  ]

### 5. **Update Ticket**}

Updates ticket details (subject, description, priority, assignment, etc.).```



**Endpoint:** `PUT /api/tickets/:id`  ## Examples

**Access:** Private (Agent, Admin - only assigned agent can update)  

**Authentication:** Required### Example: Create and Update Ticket Flow



#### Request Body:```javascript

```json// 1. Login

{const loginResponse = await fetch('http://localhost:5000/api/auth/login', {

  "subject": "Updated subject",              // Optional  method: 'POST',

  "description": "Updated description",      // Optional  headers: { 'Content-Type': 'application/json' },

  "priority": "URGENT",                      // Optional  body: JSON.stringify({

  "category": "Technical Support",           // Optional    email: 'customer@example.com',

  "assignedTo": "507f1f77bcf86cd799439012", // Optional (agent/admin ObjectId)    password: 'password123'

  "tags": ["urgent", "escalated"]           // Optional  })

}});

```const { data: { token } } = await loginResponse.json();



#### Success Response (200):// 2. Create Ticket

```jsonconst createResponse = await fetch('http://localhost:5000/api/tickets', {

{  method: 'POST',

  "status": "success",  headers: {

  "message": "Ticket updated successfully",    'Content-Type': 'application/json',

  "data": {    'Authorization': `Bearer ${token}`

    "ticket": {  },

      "_id": "507f1f77bcf86cd799439013",  body: JSON.stringify({

      "subject": "Updated subject",    subject: 'Login Issue',

      "priority": "URGENT",    description: 'Cannot access my account',

      "assignedTo": "507f1f77bcf86cd799439012",    priority: 'HIGH'

      "assignedToName": "Jane Smith",  })

      "updatedAt": "2025-10-27T11:00:00.000Z"});

    }const { data: { ticket } } = await createResponse.json();

  }

}// 3. Add Comment

```await fetch(`http://localhost:5000/api/tickets/${ticket._id}/comments`, {

  method: 'POST',

---  headers: {

    'Content-Type': 'application/json',

### 6. **Add Comment**    'Authorization': `Bearer ${token}`

Adds a comment to a ticket.  },

  body: JSON.stringify({

**Endpoint:** `POST /api/tickets/:id/comments`      comment: 'Additional information: Using Chrome browser'

**Access:** Private (Ticket owner, Agents, Admins)    })

**Authentication:** Required});

```

#### Request Body:

```json## Postman Collection

{

  "comment": "I've reset your password. Please try logging in again."Import the Postman collection for easy API testing:

}[Download Collection](./postman_collection.json)

```

#### Validation Rules:
- `comment`: Required, non-empty string

#### Success Response (201):
```json
{
  "status": "success",
  "message": "Comment added successfully",
  "data": {
    "ticket": {
      "_id": "507f1f77bcf86cd799439013",
      "comments": [
        {
          "_id": "507f1f77bcf86cd799439015",
          "text": "I've reset your password. Please try logging in again.",
          "author": "507f1f77bcf86cd799439012",
          "authorName": "Jane Smith",
          "authorRole": "agent",
          "timestamp": "2025-10-27T11:30:00.000Z"
        }
      ]
    }
  }
}
```

---

### 7. **Delete Ticket**
Deletes a ticket (hard delete).

**Endpoint:** `DELETE /api/tickets/:id`  
**Access:** Private (Admin or ticket owner)  
**Authentication:** Required

#### Success Response (200):
```json
{
  "status": "success",
  "message": "Ticket deleted successfully"
}
```

---

### 8. **Get Ticket Statistics**
Retrieves ticket statistics.

**Endpoint:** `GET /api/tickets/stats/overview`  
**Access:** Private (Agent, Admin)  
**Authentication:** Required

#### Access Rules:
- **Agent:** Stats for their domain only
- **Admin:** Stats for their domain only

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "totalTickets": 150,
    "openTickets": 45,
    "resolvedTickets": 80,
    "closedTickets": 25,
    "statusBreakdown": [
      { "_id": "OPEN", "count": 45 },
      { "_id": "IN_PROGRESS", "count": 20 },
      { "_id": "RESOLVED", "count": 60 },
      { "_id": "CLOSED", "count": 25 }
    ],
    "priorityBreakdown": [
      { "_id": "LOW", "count": 30 },
      { "_id": "MEDIUM", "count": 70 },
      { "_id": "HIGH", "count": 40 },
      { "_id": "URGENT", "count": 10 }
    ],
    "categoryBreakdown": [
      { "_id": "Account Access", "count": 40 },
      { "_id": "Technical Support", "count": 60 },
      { "_id": "Billing", "count": 30 },
      { "_id": "General", "count": 20 }
    ]
  }
}
```

---

## **AUDIT ROUTES**

### 1. **Get Recent Activity**
Retrieves recent audit activity feed.

**Endpoint:** `GET /api/audit/recent`  
**Access:** Private (All authenticated users)  
**Authentication:** Required

#### Query Parameters:
```
?limit=20   // Number of recent activities (default: 20)
```

#### Success Response (200):
```json
{
  "status": "success",
  "results": 20,
  "data": {
    "activities": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "action": "TICKET_CREATED",
        "entityType": "TICKET",
        "entityId": "507f1f77bcf86cd799439013",
        "performedBy": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "performedByName": "John Doe",
        "performedByRole": "customer",
        "changes": {
          "after": {
            "subject": "Cannot access my account",
            "priority": "HIGH",
            "status": "OPEN"
          }
        },
        "metadata": {
          "ipAddress": "192.168.1.100",
          "userAgent": "Mozilla/5.0...",
          "description": "Created ticket: Cannot access my account"
        },
        "ticketRef": "507f1f77bcf86cd799439013",
        "domain": "example.com",
        "createdAt": "2025-10-27T10:00:00.000Z"
      }
      // ... more activities
    ]
  }
}
```

---

### 2. **Get Ticket Audit Trail**
Retrieves complete audit trail for a specific ticket.

**Endpoint:** `GET /api/audit/ticket/:ticketId`  
**Access:** Private (All authenticated users with ticket access)  
**Authentication:** Required

#### Path Parameters:
- `ticketId`: MongoDB ObjectId of the ticket

#### Success Response (200):
```json
{
  "status": "success",
  "results": 8,
  "data": {
    "auditLogs": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "action": "TICKET_CREATED",
        "performedBy": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "John Doe"
        },
        "performedByName": "John Doe",
        "performedByRole": "customer",
        "changes": {
          "after": {
            "subject": "Cannot access my account",
            "status": "OPEN"
          }
        },
        "metadata": {
          "description": "Created ticket: Cannot access my account"
        },
        "createdAt": "2025-10-27T10:00:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439021",
        "action": "TICKET_ASSIGNED",
        "performedByName": "Admin User",
        "performedByRole": "admin",
        "changes": {
          "before": { "assignedTo": null },
          "after": { "assignedTo": "507f1f77bcf86cd799439012" }
        },
        "metadata": {
          "description": "Assigned ticket to Jane Smith"
        },
        "createdAt": "2025-10-27T10:10:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439022",
        "action": "STATUS_CHANGED",
        "performedByName": "Jane Smith",
        "performedByRole": "agent",
        "changes": {
          "before": { "status": "OPEN" },
          "after": { "status": "IN_PROGRESS" }
        },
        "metadata": {
          "description": "Changed status from OPEN to IN_PROGRESS"
        },
        "createdAt": "2025-10-27T10:30:00.000Z"
      }
      // ... more audit entries
    ]
  }
}
```

---

### 3. **Get User Activity**
Retrieves all audit logs for a specific user.

**Endpoint:** `GET /api/audit/user/:userId`  
**Access:** Private (User themselves, Admins)  
**Authentication:** Required

#### Path Parameters:
- `userId`: MongoDB ObjectId of the user

#### Query Parameters:
```
?page=1      // Page number (default: 1)
?limit=50    // Items per page (default: 50)
```

#### Success Response (200):
```json
{
  "status": "success",
  "results": 50,
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 150,
    "pages": 3
  },
  "data": {
    "auditLogs": [
      {
        "_id": "507f1f77bcf86cd799439023",
        "action": "LOGIN_SUCCESS",
        "entityType": "AUTH",
        "performedByName": "John Doe",
        "metadata": {
          "ipAddress": "192.168.1.100",
          "description": "Successful login: john@example.com"
        },
        "createdAt": "2025-10-27T08:30:00.000Z"
      }
      // ... more logs
    ]
  }
}
```

---

### 4. **Get All Audit Logs**
Retrieves all audit logs (Admin only).

**Endpoint:** `GET /api/audit`  
**Access:** Private (Admin only)  
**Authentication:** Required

#### Query Parameters:
```
?action=TICKET_CREATED        // Filter by action type
?entityType=TICKET            // Filter by entity type
?performedBy=<userId>         // Filter by user
?startDate=2025-10-01         // Filter by date range
?endDate=2025-10-31
?page=1
?limit=100
```

#### Success Response (200):
```json
{
  "status": "success",
  "results": 100,
  "pagination": {
    "page": 1,
    "limit": 100,
    "total": 1500,
    "pages": 15
  },
  "data": {
    "auditLogs": [
      // ... audit log entries
    ]
  }
}
```

---

### 5. **Get Audit Statistics**
Retrieves audit log statistics (Admin only).

**Endpoint:** `GET /api/audit/stats`  
**Access:** Private (Admin only)  
**Authentication:** Required

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "totalLogs": 5000,
    "actionBreakdown": [
      { "_id": "TICKET_CREATED", "count": 800 },
      { "_id": "STATUS_CHANGED", "count": 1200 },
      { "_id": "COMMENT_ADDED", "count": 1500 },
      { "_id": "TICKET_ASSIGNED", "count": 600 },
      { "_id": "LOGIN_SUCCESS", "count": 900 }
    ],
    "entityTypeBreakdown": [
      { "_id": "TICKET", "count": 3500 },
      { "_id": "AUTH", "count": 1000 },
      { "_id": "USER", "count": 500 }
    ],
    "userActivityTop10": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "actionCount": 150
      }
      // ... top 10 users
    ]
  }
}
```

---

## **ANALYTICS ROUTES**

### 1. **Get Dashboard Analytics**
Retrieves dashboard analytics data.

**Endpoint:** `GET /api/analytics/dashboard`  
**Access:** Private (All authenticated users)  
**Authentication:** Required

#### Access Rules:
- **Customer:** Only their own ticket statistics
- **Agent:** Statistics for their domain
- **Admin:** Complete system statistics for their domain

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "overview": {
      "totalTickets": 150,
      "openTickets": 45,
      "inProgressTickets": 20,
      "resolvedTickets": 60,
      "closedTickets": 25,
      "averageResolutionTime": 3.5
    },
    "recentTickets": [
      {
        "_id": "507f1f77bcf86cd799439013",
        "subject": "Cannot access my account",
        "status": "OPEN",
        "priority": "HIGH",
        "createdAt": "2025-10-27T10:00:00.000Z"
      }
      // ... 5-10 recent tickets
    ],
    "priorityDistribution": [
      { "_id": "LOW", "count": 30 },
      { "_id": "MEDIUM", "count": 70 },
      { "_id": "HIGH", "count": 40 },
      { "_id": "URGENT", "count": 10 }
    ],
    "categoryDistribution": [
      { "_id": "Technical Support", "count": 60 },
      { "_id": "Account Access", "count": 40 },
      { "_id": "Billing", "count": 30 },
      { "_id": "General", "count": 20 }
    ]
  }
}
```

---

### 2. **Get Ticket Trends**
Retrieves ticket trend data over time.

**Endpoint:** `GET /api/analytics/trends`  
**Access:** Private (Agent, Admin)  
**Authentication:** Required

#### Query Parameters:
```
?startDate=2025-10-01   // Start date (default: 30 days ago)
?endDate=2025-10-31     // End date (default: today)
?groupBy=day            // Grouping: day, week, month (default: day)
```

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "trends": [
      {
        "date": "2025-10-01",
        "created": 15,
        "resolved": 10,
        "closed": 8,
        "open": 5
      },
      {
        "date": "2025-10-02",
        "created": 20,
        "resolved": 15,
        "closed": 12,
        "open": 3
      }
      // ... daily trends
    ],
    "summary": {
      "totalCreated": 450,
      "totalResolved": 380,
      "totalClosed": 320,
      "averagePerDay": 15
    }
  }
}
```

---

### 3. **Get Agent Performance**
Retrieves agent performance metrics.

**Endpoint:** `GET /api/analytics/agent-performance`  
**Access:** Private (Agent - own stats, Admin - all agents)  
**Authentication:** Required

#### Query Parameters:
```
?agentId=<userId>       // Specific agent (Admin only, optional)
?startDate=2025-10-01   // Start date
?endDate=2025-10-31     // End date
```

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "agents": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Jane Smith",
        "email": "jane@example.com",
        "department": "Support",
        "metrics": {
          "ticketsAssigned": 25,
          "ticketsResolved": 20,
          "ticketsInProgress": 5,
          "averageResolutionTime": 4.2,
          "resolutionRate": 80,
          "customerSatisfaction": 4.5
        }
      },
      {
        "_id": "507f1f77bcf86cd799439014",
        "name": "Bob Johnson",
        "email": "bob@example.com",
        "department": "Technical",
        "metrics": {
          "ticketsAssigned": 30,
          "ticketsResolved": 28,
          "ticketsInProgress": 2,
          "averageResolutionTime": 3.8,
          "resolutionRate": 93.3,
          "customerSatisfaction": 4.7
        }
      }
      // ... more agents
    ],
    "teamAverage": {
      "averageResolutionTime": 4.0,
      "resolutionRate": 86.7,
      "customerSatisfaction": 4.6
    }
  }
}
```

---

### 4. **Get Satisfaction Metrics**
Retrieves customer satisfaction metrics (Admin only).

**Endpoint:** `GET /api/analytics/satisfaction`  
**Access:** Private (Admin only)  
**Authentication:** Required

#### Query Parameters:
```
?startDate=2025-10-01
?endDate=2025-10-31
```

#### Success Response (200):
```json
{
  "status": "success",
  "data": {
    "overall": {
      "averageRating": 4.5,
      "totalResponses": 250,
      "satisfactionRate": 90
    },
    "byCategory": [
      {
        "category": "Technical Support",
        "averageRating": 4.7,
        "responses": 100
      },
      {
        "category": "Account Access",
        "averageRating": 4.3,
        "responses": 80
      }
    ],
    "byAgent": [
      {
        "agent": "Jane Smith",
        "averageRating": 4.8,
        "responses": 50
      }
    ],
    "trends": [
      {
        "date": "2025-10-01",
        "averageRating": 4.4
      }
      // ... daily trends
    ]
  }
}
```

---

## 📝 **REQUEST/RESPONSE FORMATS**

### **Standard Success Response:**
```json
{
  "status": "success",
  "message": "Optional success message",
  "data": {
    // Response data here
  }
}
```

### **Standard Error Response:**
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [  // Optional, for validation errors
    {
      "field": "fieldName",
      "message": "Field-specific error message"
    }
  ]
}
```

### **Pagination Response:**
```json
{
  "status": "success",
  "results": 10,
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 150,
    "pages": 15
  },
  "data": {
    // Paginated data here
  }
}
```

---

## ⚠️ **ERROR HANDLING**

### **HTTP Status Codes:**

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Successful GET, PUT, DELETE request |
| 201 | Created | Successful POST request (resource created) |
| 400 | Bad Request | Invalid request body or parameters |
| 401 | Unauthorized | Missing or invalid authentication token |
| 403 | Forbidden | Authenticated but not authorized for this action |
| 404 | Not Found | Resource not found |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server-side error |

### **Common Error Examples:**

#### **401 Unauthorized:**
```json
{
  "status": "error",
  "message": "Not authorized, token failed"
}
```

#### **403 Forbidden:**
```json
{
  "status": "error",
  "message": "You do not have permission to access this resource"
}
```

#### **404 Not Found:**
```json
{
  "status": "error",
  "message": "Ticket not found"
}
```

#### **429 Rate Limit Exceeded:**
```json
{
  "status": "error",
  "message": "Too many requests from this IP, please try again later."
}
```

#### **500 Internal Server Error:**
```json
{
  "status": "error",
  "message": "Something went wrong on the server"
}
```

---

## 🚦 **RATE LIMITING**

The API implements rate limiting to prevent abuse.

### **Default Limits:**
- **Window:** 15 minutes
- **Max Requests:** 100 requests per IP per window

### **Rate Limit Headers:**
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 85
X-RateLimit-Reset: 1698412800000
```

### **Rate Limit Response (429):**
```json
{
  "status": "error",
  "message": "Too many requests from this IP, please try again later."
}
```

---

## 💻 **CODE EXAMPLES**

### **JavaScript (Fetch API):**

#### **Login:**
```javascript
const login = async (email, password) => {
  try {
    const response = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (data.status === 'success') {
      // Store token
      localStorage.setItem('token', data.data.token);
      console.log('Logged in:', data.data.user);
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};
```

#### **Get Tickets (Authenticated):**
```javascript
const getTickets = async (filters = {}) => {
  try {
    const token = localStorage.getItem('token');
    const queryParams = new URLSearchParams(filters).toString();
    
    const response = await fetch(
      `http://localhost:5000/api/tickets?${queryParams}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (data.status === 'success') {
      return data.data.tickets;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Get tickets error:', error);
    throw error;
  }
};

// Usage:
const tickets = await getTickets({ 
  status: 'OPEN', 
  priority: 'HIGH',
  page: 1,
  limit: 20 
});
```

#### **Create Ticket:**
```javascript
const createTicket = async (ticketData) => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch('http://localhost:5000/api/tickets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(ticketData),
    });

    const data = await response.json();

    if (data.status === 'success') {
      console.log('Ticket created:', data.data.ticket);
      return data.data.ticket;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Create ticket error:', error);
    throw error;
  }
};

// Usage:
const newTicket = await createTicket({
  subject: 'Cannot access my account',
  description: 'I have been trying to log in...',
  priority: 'HIGH',
  category: 'Account Access',
  tags: ['login', 'urgent']
});
```

#### **Add Comment:**
```javascript
const addComment = async (ticketId, commentText) => {
  try {
    const token = localStorage.getItem('token');
    
    const response = await fetch(
      `http://localhost:5000/api/tickets/${ticketId}/comments`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ comment: commentText }),
      }
    );

    const data = await response.json();

    if (data.status === 'success') {
      return data.data.ticket;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('Add comment error:', error);
    throw error;
  }
};

// Usage:
await addComment('507f1f77bcf86cd799439013', 'Thank you for your help!');
```

---

### **Python (Requests):**

#### **Login:**
```python
import requests

def login(email, password):
    url = "http://localhost:5000/api/auth/login"
    payload = {
        "email": email,
        "password": password
    }
    
    response = requests.post(url, json=payload)
    data = response.json()
    
    if data['status'] == 'success':
        token = data['data']['token']
        return token
    else:
        raise Exception(data['message'])

# Usage:
token = login('john@example.com', 'password123')
```

#### **Get Tickets:**
```python
def get_tickets(token, filters=None):
    url = "http://localhost:5000/api/tickets"
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    response = requests.get(url, headers=headers, params=filters)
    data = response.json()
    
    if data['status'] == 'success':
        return data['data']['tickets']
    else:
        raise Exception(data['message'])

# Usage:
tickets = get_tickets(token, {'status': 'OPEN', 'priority': 'HIGH'})
```

#### **Create Ticket:**
```python
def create_ticket(token, ticket_data):
    url = "http://localhost:5000/api/tickets"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(url, headers=headers, json=ticket_data)
    data = response.json()
    
    if data['status'] == 'success':
        return data['data']['ticket']
    else:
        raise Exception(data['message'])

# Usage:
new_ticket = create_ticket(token, {
    'subject': 'Cannot access my account',
    'description': 'I have been trying to log in...',
    'priority': 'HIGH',
    'category': 'Account Access'
})
```

---

### **cURL:**

#### **Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "customer"
  }'
```

#### **Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### **Get Tickets:**
```bash
curl -X GET "http://localhost:5000/api/tickets?status=OPEN&page=1&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

#### **Create Ticket:**
```bash
curl -X POST http://localhost:5000/api/tickets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "subject": "Cannot access my account",
    "description": "I have been trying to log in for the past hour...",
    "priority": "HIGH",
    "category": "Account Access"
  }'
```

#### **Update Ticket Status:**
```bash
curl -X PUT http://localhost:5000/api/tickets/507f1f77bcf86cd799439013/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "status": "IN_PROGRESS"
  }'
```

#### **Add Comment:**
```bash
curl -X POST http://localhost:5000/api/tickets/507f1f77bcf86cd799439013/comments \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "comment": "Thank you for your help!"
  }'
```

---

## 🔒 **SECURITY CONSIDERATIONS**

### **Best Practices:**

1. **Token Storage:**
   - Store JWT tokens securely (localStorage for web, secure storage for mobile)
   - Never expose tokens in URLs or logs
   - Implement token refresh mechanism

2. **HTTPS:**
   - Always use HTTPS in production
   - Never send credentials over HTTP

3. **Password Security:**
   - Minimum 6 characters (recommend 8+)
   - Use strong passwords with mixed characters
   - Implement password reset functionality

4. **Rate Limiting:**
   - Respect rate limits
   - Implement exponential backoff on failures

5. **Error Handling:**
   - Don't expose sensitive information in error messages
   - Log errors securely on the server

6. **CORS:**
   - Configure allowed origins properly
   - Don't use wildcard (*) in production

---

## 📚 **ADDITIONAL RESOURCES**

### **Environment Variables:**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/csts

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d

# Client Configuration
CLIENT_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100
```

### **Health Check:**
```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "status": "success",
  "message": "CSTS API is running",
  "timestamp": "2025-10-27T10:00:00.000Z",
  "uptime": 3600,
  "database": "connected"
}
```

---

## 📞 **SUPPORT**

For issues or questions:
- **Documentation:** This file
- **Database Schema:** See `DATABASE_SCHEMA_ER_DIAGRAM.md`
- **GitHub Issues:** [Your Repository URL]
- **Email:** support@example.com

---

**Document Version:** 1.0  
**Last Updated:** October 27, 2025  
**Maintained By:** CSTS Development Team

---

**🎉 Happy Coding!**
