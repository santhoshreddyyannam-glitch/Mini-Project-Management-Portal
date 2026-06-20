# o2h Mini Project Management Portal

A premium, full-featured Task Management Web Application built for the **o2h Full Stack Application Developer Fresher Hiring Assessment**. 

This application implements the **Advanced Version** of the hiring task, incorporating User Authentication (JWT), real-time search, category filters, date sorting, dashboard statistics, dark/light visual modes, glassmorphic UI styling, and Express API integration tests.

---

## 🎨 Design & Theme
- **Glassmorphic UI**: High-end styling using CSS `backdrop-filter` blur effects, translucent borders, and custom HSL gradients.
- **Micro-Animations**: Custom hover transformations on task cards, input validation glow effects, and toast alert slide-in transitions.
- **Adaptive Dark Mode**: Toggle between light and dark themes; dark mode is active by default to showcase premium gradients. Preference state persists across reloads via `localStorage`.

---

## 🚀 Key Features

### Basic Requirements
- **Dashboard View**: View task title, description, status badge, and creation date.
- **Create Task**: Set up new tasks with custom details.
- **Complete & Delete**: Toggle tasks as Completed or delete them with confirm prompts.
- **Status Filtering**: Filter tasks in the viewport by Status (Pending, In Progress, Completed, All).
- **Form Validations**: Title is required; description has a real-time character count tracker and enforces a 20-character minimum constraint.

### Advanced Requirements
- **User Authentication (JWT)**: Login/Register screens protecting all backend endpoints with encrypted token storage.
- **Workspace Search**: Real-time debounced keyword searching across task titles and descriptions.
- **Sorting**: Toggle sorting by Creation Date (Newest First vs. Oldest First) and Task Title (A-Z vs. Z-A).
- **Pagination**: Paginated grids displaying a maximum of 6 cards per page.
- **Dashboard Statistics**: Dynamic numerical indicators presenting Total, Pending, In Progress, and Completed task counts in the workspace.
- **API Unit Tests**: Core endpoints covered by Jest + Supertest verification suites (11 tests, 100% pass rate).

---

## 🛠️ Project Folder Structure
The repository is organized exactly according to the folder constraints:
```
project-root/
├─ backend/
│  ├─ config/
│  │  └─ db.js               # Database pool setup & auto-DDL scripts
│  ├─ controllers/
│  │  ├─ authController.js   # User registration & login controllers
│  │  └─ taskController.js   # Task CRUD, filters, and stats controllers
│  ├─ middlewares/
│  │  └─ authMiddleware.js   # JWT validator middleware
│  ├─ models/
│  │  ├─ userModel.js        # User database queries
│  │  └─ taskModel.js        # Task database queries
│  ├─ routes/
│  │  ├─ authRoutes.js       # Auth routes mapper
│  │  └─ taskRoutes.js       # Task CRUD routes mapper
│  ├─ tests/
│  │  ├─ auth.test.js        # Auth integration test suite
│  │  └─ task.test.js        # Tasks integration test suite
│  ├─ server.js              # Express app launcher entry point
│  └─ package.json
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  │  ├─ Navbar.jsx       # Header & Theme Toggle
│  │  │  ├─ Stats.jsx        # Statistics Summary Board
│  │  │  ├─ TaskCard.jsx     # Individual Task layout & handlers
│  │  │  ├─ TaskFilter.jsx   # Search, filter, and sorting controls
│  │  │  ├─ ProtectedRoute.jsx # Route guarding checks
│  │  │  └─ Toast.jsx        # Floating notifications system
│  │  ├─ pages/
│  │  │  ├─ Auth.jsx         # Access screen (Login & Register)
│  │  │  ├─ Dashboard.jsx    # Core Workspace Dashboard
│  │  │  └─ AddTask.jsx      # Validate task creation form
│  │  ├─ services/
│  │  │  └─ api.js           # Central Axios client and interceptors
│  │  ├─ App.jsx             # Main layout & router maps
│  │  ├─ index.css           # Premium Vanilla CSS styling variables
│  │  └─ main.jsx
│  ├─ vite.config.js
│  └─ package.json
├─ run.bat                   # Convenience Launcher Script
└─ README.md
```

---

## ⚙️ Setup & Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (Version >= 18.0.0 recommended)
- MySQL Server 8.0 installed on the system (executable `mysqld` should be present in `C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe`).

### 2. Quick Setup & Run (One-Click)
We have provided a convenience batch file `run.bat` in the root folder. Simply double-click `run.bat` (or execute it in terminal) to:
1. Initialize a local, sandboxed user-space database engine (`mysql-data`).
2. Run the database server daemon on port `3306`.
3. Launch the API Server on port `5000`.
4. Launch the React Vite frontend on port `5173`.

```bash
# In the project root, simply execute:
run.bat
```

### 3. Manual Step-by-Step Setup
If you prefer starting components manually:

#### A. Initialize & Run Local Database
```bash
# 1. Create data directory
mkdir mysql-data

# 2. Initialize database engine (Insecure creates 'root' with empty password)
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --initialize-insecure --datadir=./mysql-data --console

# 3. Start MySQL Daemon on port 3306
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe" --datadir=./mysql-data --port=3306 --console
```

#### B. Setup & Run Backend API
```bash
cd backend
npm install
npm start
```
*The database table script will run automatically. Note: Environmental config variables are defined in `backend/.env`.*

#### C. Setup & Run Frontend Dev Server
```bash
cd frontend
npm install
npm run dev
```

---

## 📑 REST API Documentation

All routes (except Auth) are protected and require a `Bearer <JWT_TOKEN>` authorization header.

### 🔑 Authentication Endpoints

#### `POST /api/auth/register`
Creates a new user.
- **Request Body**:
  ```json
  {
    "username": "tester",
    "email": "tester@example.com",
    "password": "password123"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "message": "Registration successful! You can now log in.",
    "user": { "id": 1, "username": "tester", "email": "tester@example.com" }
  }
  ```

#### `POST /api/auth/login`
Authenticates a user and issues a JSON Web Token.
- **Request Body**:
  ```json
  {
    "identifier": "tester@example.com", 
    "password": "password123"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Login successful!",
    "token": "eyJhbGciOi...",
    "user": { "id": 1, "username": "tester", "email": "tester@example.com" }
  }
  ```

---

### 📋 Task Management Endpoints

#### `GET /api/tasks`
Retrieves a paginated list of tasks matching search, status filter, and sort queries.
- **Query Parameters**:
  - `search` (default: `""`): Match keyword in Title or Description.
  - `status` (default: `"All"`): Filter by `Pending`, `In Progress`, or `Completed`.
  - `sortBy` (default: `"created_at"`): Sort by `created_at` or `title`.
  - `sortOrder` (default: `"DESC"`): Sort direction `ASC` or `DESC`.
  - `page` (default: `1`): Current page number.
  - `limit` (default: `6`): Items per page.
- **Response (200 OK)**:
  ```json
  {
    "tasks": [
      {
        "id": 1,
        "title": "Build Login Page",
        "description": "Create a responsive login page for validation",
        "status": "Pending",
        "user_id": 1,
        "created_at": "2026-06-20T05:21:46.000Z"
      }
    ],
    "pagination": {
      "totalItems": 1,
      "totalPages": 1,
      "currentPage": 1,
      "limit": 6
    }
  }
  ```

#### `POST /api/tasks`
Creates a new task for the authenticated user.
- **Request Body**:
  ```json
  {
    "title": "Build Login Page",
    "description": "Create a responsive login page for validation",
    "status": "Pending"
  }
  ```
- **Response (201 Created)**:
  ```json
  {
    "message": "Task created successfully!",
    "task": { "id": 1, "title": "Build Login Page", "description": "...", "status": "Pending" }
  }
  ```

#### `PUT /api/tasks/:id`
Updates the status of a specific task.
- **Request Body**:
  ```json
  {
    "status": "Completed"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "message": "Task status updated to Completed successfully!",
    "task": { "id": 1, "title": "Build Login Page", "status": "Completed" }
  }
  ```

#### `DELETE /api/tasks/:id`
Deletes a task.
- **Response (200 OK)**:
  ```json
  {
    "message": "Task deleted successfully!"
  }
  ```

#### `GET /api/tasks/stats`
Retrieves cumulative stats counts for dashboard widget displays.
- **Response (200 OK)**:
  ```json
  {
    "total": 5,
    "pending": 2,
    "inProgress": 1,
    "completed": 2
  }
  ```

---

## 🧪 Running Unit Tests

Integration tests cover endpoint route schemas, validations, and MySQL query flows.
```bash
cd backend
npm test
```

---

## 💡 Assumptions Made

1. **Local Sandbox MySQL Database**: It is assumed that the global database services might be stopped or locked behind admin permissions in sandbox environments. As a result, the launcher initialization script spins up an isolated, password-less local MySQL server data structure (`mysql-data`) directly in the workspace directory under port `3306`.
2. **One User Space**: Each user logged into the system manages their own isolated list of tasks. The database handles mapping task lists to specific `user_id` values.
3. **Status Transitions**: The application allows updating status from `Pending` -> `In Progress` -> `Completed` for maximum flexibility in task lifecycles.
