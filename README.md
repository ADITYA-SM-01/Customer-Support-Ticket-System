# Customer Support Ticket System (CSTS)

![MERN Stack](https://img.shields.io/badge/Stack-MERN-green)
![Node.js](https://img.shields.io/badge/Node.js-18.x-brightgreen)
![MongoDB](https://img.shields.io/badge/MongoDB-7.0-green)
![React](https://img.shields.io/badge/React-18.x-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

A comprehensive, scalable Customer Support Ticket System built with the MERN stack (MongoDB, Express.js, React, Node.js). This system provides a centralized platform for managing customer support tickets with role-based access control, real-time status tracking, and collaborative features.

## 📋 Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Structure](#project-structure)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Features (MVP)
- **Ticket Management**: Create, view, update, and delete support tickets
- **Status Tracking**: Track tickets through OPEN → IN_PROGRESS → RESOLVED → CLOSED
- **Comments System**: Collaborative commenting for internal and customer-facing communications
- **Role-Based Access Control**: Three roles - Customer, Agent, and Admin
- **Real-time Dashboard**: Visual overview of ticket statistics and recent activity
- **Advanced Filtering**: Filter tickets by status, priority, and category
- **Audit Trail**: Complete history of ticket changes and updates

### User Roles

| Role | Permissions |
|------|-------------|
| **Customer** | Create tickets, view own tickets, add comments to own tickets |
| **Agent** | View all tickets, update ticket status, add comments, manage assigned tickets |
| **Admin** | Full access - create, read, update, delete all tickets and manage users |

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet security headers

## 🏗️ Architecture

The system follows a **3-tier architecture**:

```
┌─────────────────────────────────────────────┐
│          Frontend (React)                   │
│  - User Interface                          │
│  - State Management (React Query)          │
│  - Routing (React Router)                  │
└────────────────┬────────────────────────────┘
                 │ REST API
                 │
┌────────────────▼────────────────────────────┐
│       Backend (Node.js + Express)          │
│  - Business Logic                          │
│  - API Routes & Controllers                │
│  - Authentication & Authorization          │
│  - Input Validation                        │
└────────────────┬────────────────────────────┘
                 │ Mongoose ODM
                 │
┌────────────────▼────────────────────────────┐
│         Database (MongoDB)                  │
│  - Ticket Collection                       │
│  - User Collection                         │
│  - Indexes for Performance                 │
└─────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

### Backend
- **Node.js** (v18+) - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security middleware
- **cors** - Cross-origin resource sharing
- **morgan** - HTTP request logger

### Frontend
- **React** (v18+) - UI library
- **React Router** - Client-side routing
- **Tanstack React Query** - Data fetching and caching
- **Axios** - HTTP client
- **React Toastify** - Notifications
- **date-fns** - Date formatting
- **Lucide React** - Icons

### DevOps & Deployment
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **Kubernetes** - Container orchestration
- **AWS EKS** - Managed Kubernetes service
- **Jest** - Unit testing
- **Supertest** - API testing

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v7.0 or higher) - [Download](https://www.mongodb.com/try/download/community)
- **Git** - [Download](https://git-scm.com/)
- **Docker** (Optional, for containerized deployment) - [Download](https://www.docker.com/)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd srs-csts
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env file with your configuration
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd ../frontend

# Install dependencies
npm install

# Create .env file
copy .env.example .env

# Edit .env file with your configuration
```

## ⚙️ Configuration

### Backend Configuration (.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/csts

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# CORS Configuration
CLIENT_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Configuration (.env)

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=Customer Support Ticket System
```

## 🏃 Running the Application

### Development Mode

#### Option 1: Run Backend and Frontend Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

#### Option 2: Using Docker Compose

```bash
# From root directory
docker-compose up --build
```

Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health Check: http://localhost:5000/health

### Production Mode

```bash
# Backend
cd backend
npm start

# Frontend (build first)
cd frontend
npm run build
# Serve the build folder using a web server (nginx, apache, etc.)
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "customer",
  "phone": "+1234567890"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Ticket Endpoints

#### Create Ticket
```http
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json

{
  "subject": "Login Issue",
  "description": "Unable to login with correct credentials",
  "priority": "HIGH",
  "category": "Technical"
}
```

#### Get All Tickets
```http
GET /api/tickets?status=OPEN&priority=HIGH&page=1&limit=10
Authorization: Bearer <token>
```

#### Get Ticket by ID
```http
GET /api/tickets/:id
Authorization: Bearer <token>
```

#### Update Ticket Status
```http
PUT /api/tickets/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "IN_PROGRESS"
}
```

#### Add Comment
```http
POST /api/tickets/:id/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "comment": "We are investigating the issue."
}
```

#### Delete Ticket (Admin Only)
```http
DELETE /api/tickets/:id
Authorization: Bearer <token>
```

### Response Format

**Success Response:**
```json
{
  "status": "success",
  "message": "Operation successful",
  "data": {
    "ticket": { ... }
  }
}
```

**Error Response:**
```json
{
  "status": "error",
  "message": "Error description",
  "errors": [ ... ]
}
```

## 🧪 Testing

### Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
The test suite includes:
- ✅ Authentication tests (register, login, profile)
- ✅ Ticket CRUD operations
- ✅ Status updates and validation
- ✅ Comments functionality
- ✅ Role-based access control
- ✅ Error handling

## 🚢 Deployment

### Docker Deployment

#### Build Images
```bash
# Backend
cd backend
docker build -t csts-backend .

# Frontend
cd frontend
docker build -t csts-frontend .
```

#### Run with Docker Compose
```bash
docker-compose up -d
```

### Kubernetes Deployment

#### Prerequisites
- Kubernetes cluster (AWS EKS, GKE, or local with Minikube)
- kubectl configured

#### Deploy to Kubernetes
```bash
# Create namespace and deploy
kubectl apply -f kubernetes/deployment.yaml

# Check deployment status
kubectl get pods -n csts
kubectl get services -n csts

# View logs
kubectl logs -f <pod-name> -n csts
```

#### Scale Deployment
```bash
# Manual scaling
kubectl scale deployment backend --replicas=5 -n csts

# Auto-scaling is configured via HorizontalPodAutoscaler
```

### AWS EKS Deployment

```bash
# Create EKS cluster
eksctl create cluster --name csts-cluster --region us-east-1

# Deploy application
kubectl apply -f kubernetes/deployment.yaml

# Get LoadBalancer URL
kubectl get service frontend-service -n csts
```

## 📁 Project Structure

```
srs-csts/
├── backend/
│   ├── controllers/          # Route controllers
│   │   ├── authController.js
│   │   ├── ticketController.js
│   │   └── userController.js
│   ├── middleware/           # Custom middleware
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validators.js
│   ├── models/              # Mongoose models
│   │   ├── Ticket.js
│   │   └── User.js
│   ├── routes/              # API routes
│   │   ├── authRoutes.js
│   │   ├── ticketRoutes.js
│   │   └── userRoutes.js
│   ├── __tests__/           # Test files
│   │   ├── auth.test.js
│   │   └── ticket.test.js
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── package.json
│   └── server.js            # Entry point
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   └── Layout/
│   │   ├── context/         # React Context
│   │   │   └── AuthContext.js
│   │   ├── pages/          # Page components
│   │   │   ├── Admin/
│   │   │   ├── Auth/
│   │   │   ├── Dashboard/
│   │   │   ├── Profile/
│   │   │   └── Tickets/
│   │   ├── utils/          # Utility functions
│   │   │   └── api.js
│   │   ├── App.js          # Main app component
│   │   ├── index.css       # Global styles
│   │   └── index.js        # Entry point
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── kubernetes/
│   └── deployment.yaml      # Kubernetes manifests
├── srs/
│   └── srs.txt             # Software Requirements Specification
├── docker-compose.yml       # Docker Compose configuration
└── README.md               # This file
```

## 👥 Default Users

After deployment, you can register users or use these test credentials:

```javascript
// Admin User
Email: admin@csts.com
Password: admin123
Role: admin

// Agent User
Email: agent@csts.com
Password: agent123
Role: agent

// Customer User
Email: customer@csts.com
Password: customer123
Role: customer
```

## 🔒 Security Best Practices

1. **Change default secrets** in production
2. **Use environment variables** for sensitive data
3. **Enable HTTPS** in production
4. **Implement rate limiting** (already configured)
5. **Regular security audits** with `npm audit`
6. **Keep dependencies updated**
7. **Use strong JWT secrets** (min 32 characters)
8. **Enable MongoDB authentication** in production

## 📊 Performance Features

- ✅ MongoDB indexing for fast queries
- ✅ API response caching with React Query
- ✅ Pagination for large datasets
- ✅ Compression middleware
- ✅ Optimized bundle size
- ✅ Lazy loading for routes
- ✅ Horizontal pod autoscaling in Kubernetes

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl status mongod

# Docker
docker ps | grep mongo
```

### Port Already in Use
```bash
# Find and kill process using port 5000 (Backend)
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -i :5000
kill -9 <PID>
```

### CORS Errors
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL
- Check that CORS middleware is properly configured

## 📖 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**CSTS Team** - Customer Support Ticket System

## 🙏 Acknowledgments

- Built according to IEEE 830-1998 SRS Standards
- Follows OWASP API Security Guidelines
- Implements MERN stack best practices

## 📞 Support

For support, email support@csts.com or create an issue in the repository.

---

**Built with ❤️ using the MERN Stack**
