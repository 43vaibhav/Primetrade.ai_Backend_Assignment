# ⚡ TaskFlow API — Production-Ready REST API with RBAC

A **production-ready, scalable REST API** built with Node.js, Express, PostgreSQL, and JWT Authentication, complete with a React frontend UI. Built following industry best practices for a Backend Developer Internship assignment.

---

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 20+ |
| Framework | Express.js 4 |
| Database | PostgreSQL 16 + Sequelize ORM |
| Authentication | JWT (jsonwebtoken) |
| Password Hashing | bcryptjs (12 salt rounds) |
| Validation | Joi |
| API Docs | Swagger (OpenAPI 3.0) |
| Frontend | React 18 + React Router 6 |
| HTTP Client | Axios |
| Logging | Winston |
| Security | Helmet, express-rate-limit, CORS |
| Containerization | Docker + Docker Compose |

---

## 🗂️ Project Structure

```
taskflow-api/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js       # Sequelize PostgreSQL setup
│   │   │   └── swagger.js        # OpenAPI spec config
│   │   ├── controllers/
│   │   │   ├── authController.js # Register, Login, Me, Logout
│   │   │   ├── taskController.js # CRUD for tasks
│   │   │   └── userController.js # Admin user management
│   │   ├── middleware/
│   │   │   ├── auth.js           # JWT verify + RBAC authorize()
│   │   │   ├── errorHandler.js   # Global error handler
│   │   │   └── validate.js       # Joi validation factory
│   │   ├── models/
│   │   │   ├── User.js           # User schema + bcrypt hooks
│   │   │   ├── Task.js           # Task schema
│   │   │   └── index.js          # Associations
│   │   ├── routes/
│   │   │   ├── authRoutes.js     # /api/v1/auth/*
│   │   │   ├── taskRoutes.js     # /api/v1/tasks/*
│   │   │   └── userRoutes.js     # /api/v1/users/*
│   │   ├── services/
│   │   │   ├── authService.js    # Auth business logic
│   │   │   ├── taskService.js    # Task business logic
│   │   │   └── userService.js    # User business logic
│   │   ├── utils/
│   │   │   ├── AppError.js       # Custom error class
│   │   │   ├── logger.js         # Winston logger
│   │   │   └── response.js       # Standardized responses
│   │   ├── validators/
│   │   │   └── schemas.js        # All Joi validation schemas
│   │   ├── app.js                # Express app setup
│   │   └── server.js             # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   └── AuthContext.js    # Global auth state
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Tasks.js          # Full CRUD UI
│   │   │   └── AdminUsers.js
│   │   ├── services/
│   │   │   └── api.js            # Axios instance + interceptors
│   │   ├── App.js
│   │   ├── App.css
│   │   └── index.js
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ running locally **or** Docker

---

### Option A: Local Setup (Manual)

**1. Clone and navigate**
```bash
git clone <your-repo>
cd taskflow-api
```

**2. Setup Backend**
```bash
cd backend
cp .env.example .env
# Edit .env with your PostgreSQL credentials
npm install
npm run dev
```

**3. Setup Frontend**
```bash
cd frontend
npm install
npm start
```

Once both backend and frontend are running:

- Open `http://localhost:3000`
- Go to **Register** to create your first user (no demo users are pre-seeded)
- Then log in with the same email/password on the **Login** screen

**4. Create PostgreSQL database**
```sql
CREATE DATABASE taskflow_db;
```
The backend will auto-sync tables via Sequelize on first run.

---

### Option B: Docker Compose (Recommended)

```bash
# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up --build

# Stop all
docker-compose down
```

---

## 🌐 Service URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| Swagger Docs | http://localhost:5000/api-docs |
| Health Check | http://localhost:5000/health |

---

## 🔑 Example .env (Backend)

```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskflow_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_min_32_chars_change_in_production
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
ALLOWED_ORIGINS=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

---

## 📡 API Endpoints

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/me` | Auth | Get current profile |
| POST | `/logout` | Auth | Logout |

### Tasks (`/api/v1/tasks`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/` | Auth | Create task |
| GET | `/` | Auth | List tasks (admin: all, user: own) |
| GET | `/:id` | Auth | Get task by ID |
| PUT | `/:id` | Auth | Update task (owner or admin) |
| DELETE | `/:id` | Auth | Delete task (owner or admin) |

**Query params for GET /tasks:**
`?page=1&limit=10&status=todo&search=keyword&sortBy=createdAt&sortOrder=DESC`

### Users (`/api/v1/users`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Admin | List all users |
| GET | `/stats` | Admin | Platform statistics |
| GET | `/:id` | Auth | Get user by ID |
| PUT | `/:id` | Auth (own/admin) | Update user |
| DELETE | `/:id` | Admin | Delete user |

---

## 🔒 Security Features

- **Password Hashing**: bcryptjs with 12 salt rounds
- **JWT**: Signed tokens with expiry; verified on every protected request
- **Rate Limiting**: 100 req/15min globally; 20 req/15min on auth endpoints
- **Helmet**: Sets security HTTP headers
- **CORS**: Whitelist-based origin control
- **Input Validation**: Joi schemas strip unknown fields and validate types
- **Ownership Checks**: Users can only modify their own resources
- **Error Sanitization**: Production mode never leaks stack traces
- **Body Size Limit**: 10kb max to prevent payload attacks

---

## 🏗️ Scalability Design

### Current Architecture
```
Client → Nginx → React Frontend
Client → Express API → PostgreSQL
```

### How it Scales

#### 1. Microservices Evolution
The service layer (`authService`, `taskService`, `userService`) is already decoupled. Each can become an independent microservice:
- **Auth Service** — handles registration/login, issues tokens
- **Task Service** — handles all task CRUD
- **User Service** — handles admin user management

Add an API Gateway (e.g., Kong, AWS API Gateway) to route between services.

#### 2. Caching with Redis
Add Redis for:
- **Session/token blacklisting** (JWT revocation on logout)
- **Response caching** for GET /tasks with same filters
- **Rate limiting** storage (replace in-memory with Redis for multi-instance)

```js
// Example: cache task list for 60 seconds
const cacheKey = `tasks:user:${userId}:page:${page}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
// ... fetch from DB, then store
await redis.setex(cacheKey, 60, JSON.stringify(result));
```

#### 3. Load Balancing
With stateless JWT auth, horizontal scaling is straightforward:
- Run multiple backend instances
- Place Nginx or AWS ALB in front
- Use Redis for shared rate-limit state across instances

#### 4. Database Scaling
- **Read replicas** for GET-heavy workloads
- **Connection pooling** (already configured via Sequelize pool)
- **Indexes** already defined on `createdBy`, `status`, `createdAt`

#### 5. Containerization
Docker Compose is provided for local dev. For production:
- Use **Kubernetes** (K8s) for orchestration
- Set replica counts per service
- Use **ConfigMaps** and **Secrets** for env vars

---

## 📋 API Response Format

All responses follow this standard envelope:

**Success:**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully.",
  "data": { "tasks": [...] },
  "meta": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Validation Error: Title must be at least 3 characters."
}
```

---

## 🧪 Testing

```bash
cd backend
npm test
```

---

## 📚 API Documentation

Full interactive docs available at **http://localhost:5000/api-docs** after starting the backend.

Includes request/response examples, authentication setup, and model schemas.
