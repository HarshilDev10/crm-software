# CRM Application Architecture

This document explains how the refactored CRM application works end to end—from React UI components to Express APIs, MySQL tables, JWT security, RBAC, and Socket.io real-time notifications.

---

## 1. Overall System Architecture

The application follows a **3-Tier Client–Server Architecture**:

1. **Frontend (React SPA — `frontend/`):** Built with React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Recharts, and `socket.io-client`.
2. **Backend (Node.js + Express 5 + Socket.io — `backend/`):** Organized into `config/`, `middleware/`, `routes/`, `controllers/`, and `utils/`.
3. **Database & External Services (`database/` + Cloud):** MySQL (`mysql2` connection pool), Cloudinary (file/image storage), Gmail via Nodemailer (OTP emails), and Twilio (SMS).

```mermaid
flowchart LR
    U["User Browser (React + Vite)"] -->|"HTTPS / Axios (withCredentials: true)"| API["Express 5 Server (backend/server.js)"]
    U <-->|"WebSocket (Socket.io + JWT Cookie)"| API
    API -->|"Parameterized SQL (mysql2 pool)"| DB["MySQL Database"]
    API -->|"Upload Files / Images"| CLD["Cloudinary Storage"]
    API -->|"Send OTP Emails"| MAIL["Nodemailer (Gmail)"]
    API -->|"Send Lead SMS"| TW["Twilio SMS API"]
```

---

## 2. Frontend-to-Backend Communication

1. Every API request goes through the shared Axios instance in `frontend/src/utils/RoutingApi.jsx`:
   - `baseURL` reads `import.meta.env.VITE_BACKEND_URL` (defaults to `http://localhost:5000`).
   - `withCredentials: true` tells the browser to attach the HTTP-only `token` cookie automatically on every request.
2. Express enables CORS with `credentials: true` in `backend/server.js` so cross-origin cookies work between local dev (`http://localhost:5173`) or Vercel and the backend server.
3. Express parses incoming JSON (`express.json()`), form data (`multer` in `uploadMiddleware.js`), and cookies (`cookie-parser`) before passing control to route controllers.

---

## 3. Authentication Flow (Cookie-Based JWT)

When a user logs in, the JWT is **not** stored in `localStorage` (which JavaScript can read and is vulnerable to XSS). Instead, it is stored in an **HTTP-only cookie** managed by the browser.

```mermaid
sequenceDiagram
    actor User
    participant Login as "Login.jsx"
    participant API as "authRoutes / authController"
    participant DB as "MySQL (users)"
    participant Ctx as "AuthContext.jsx"
    participant Guard as "ProtectedRoutes.jsx"

    User->>Login: Submit email & password
    Login->>API: POST /login (withCredentials: true)
    API->>DB: SELECT * FROM users WHERE LOWER(email) = ?
    DB-->>API: User row (hashed password + role)
    API->>API: bcrypt.compare(plainPassword, user.password)
    API->>API: jwt.sign({ id, email, role }, JWT_SECRET, 1d)
    API-->>Login: Set-Cookie: token=<jwt>; HttpOnly + JSON { id, name, email, role }
    Login->>Ctx: setUser(userData)
    Login->>Guard: Navigate to /admin/dashboard or /user/dashboard
    Guard->>Ctx: Read user & role
    Guard-->>User: Render DashboardLayout + Dashboard
```

### Step-by-Step Beginner Explanation
1. **Login Form (`Login.jsx`):** Captures email and password via controlled React state, trims/lowercases email, and sends `POST /login`.
2. **Auth Controller (`authController.js`):** Looks up the user in MySQL using a parameterized query (`?`).
3. **Password Verification (`bcrypt.compare`):** Compares the typed password against the stored bcrypt hash—plain passwords are never stored in the database.
4. **JWT Generation (`jwt.sign`):** Creates a signed token containing `{ id, email, role }` valid for 1 day (`1d`).
5. **HTTP-Only Cookie (`res.cookie`):** Attaches the token as an HTTP-only cookie so the browser sends it automatically without exposing it to frontend scripts.
6. **Frontend Session Check (`AuthContext.jsx`):** On page reload, `AuthContext` calls `GET /me`. `verifyToken` middleware verifies the cookie and returns the current user's safe fields.
7. **Inactivity Auto-Logout (`useIdleLogout.js`):** When `user` is logged in, a 20-minute timer listens for mouse/keyboard/scroll events and logs the user out automatically if idle.

---

## 4. Authorization Flow (Role-Based Access Control — RBAC)

Security is enforced on **both** the frontend (for good UX) and the backend (for real security):

```mermaid
flowchart TD
    R["Incoming Request (with token cookie)"] --> VT["verifyToken Middleware"]
    VT -->|"Missing or Invalid JWT"| E401["401 Unauthorized"]
    VT -->|"Valid JWT -> req.user = { id, email, role }"| AUTH["authorize('admin') Middleware"]
    AUTH -->|"req.user.role !== 'admin'"| E403["403 Access Denied"]
    AUTH -->|"req.user.role === 'admin'"| CTRL["Controller Executes Query"]
    CTRL -->|"Owner check for employee routes (e.g. assigned_to === req.user.id)"| RES["200 JSON Response"]
```

- **Frontend Guard (`ProtectedRoutes.jsx`):** Wraps `/admin/*` with `allowedRoles={["admin"]}` and `/user/*` with `allowedRoles={["user"]}`. If an employee manually types `/admin/users` in the URL bar, they are redirected back to `/user/dashboard`.
- **Backend Guard (`authMiddleware.js`):** Even if someone calls an API with Postman or `curl`, `verifyToken` + `authorize("admin")` rejects non-admins with `403 Access denied`, and shared routes (like `GET /leads/:id`, `PUT /tasks/status/:taskId`, `PUT /calls/:id/status`) check record ownership (`assigned_to === req.user.id`).

---

## 5. CRUD Operation Flow (Example: Creating & Assigning a Task)

```mermaid
flowchart LR
    F["Admin Tasks.jsx Form"] -->|"POST /tasks/add (FormData + files)"| MW["verifyToken + authorize('admin') + Multer"]
    MW -->|"Files saved to os.tmpdir()"| CLD["cloudinaryUpload.js -> Cloudinary URLs"]
    CLD -->|"Temp files deleted"| CTRL["taskController.addTask"]
    CTRL -->|"INSERT INTO tasks"| DB["MySQL tasks table"]
    CTRL -->|"syncCalendarEvent()"| CAL["MySQL calendar_events table"]
    CTRL -->|"createNotification()"| NOTIF["MySQL notifications + Socket.io room"]
    CTRL -->|"io.emit('task:created')"| UI["Employee MyTasks & AdminDashboard Refresh"]
```

---

## 6. Database Relationships

Below is the entity relationship overview across the 18 tables in `database/railway.sql` (and `database/migrations.sql`).

```mermaid
erDiagram
    DEPARTMENTS ||--o{ DESIGNATIONS : "has"
    DEPARTMENTS ||--o{ USERS : "contains"
    DESIGNATIONS ||--o{ USERS : "defines role"
    USERS ||--o{ LEADS : "assigned_to"
    LEADS ||--o{ FOLLOWUPS : "has history"
    FOLLOWUPS ||--o{ FOLLOWUP_REQUESTS : "triggers"
    USERS ||--o{ TASKS : "assigned_to"
    USERS ||--o{ PROJECTS : "assigned_to / assigned_by"
    PROJECTS ||--o{ PROJECT_REPORTS : "tracks sessions"
    USERS ||--o{ PROJECT_REPORTS : "submitted by"
    USERS ||--o{ MEETINGS : "created_by"
    MEETINGS ||--o{ MEETING_PARTICIPANTS : "includes"
    USERS ||--o{ MEETING_PARTICIPANTS : "attends"
    USERS ||--o{ ATTENDANCE : "daily logs"
    USERS ||--o{ LEAVE_REQUESTS : "applies"
    USERS ||--o{ NOTIFICATIONS : "receives"
    USERS ||--o{ CALENDAR_EVENTS : "owns schedule"
    USERS ||--o{ CALL_HISTORY : "logs calls"
    USERS ||--o{ SMS_LOGS : "sends sms"
```

---

## 7. Socket.io Real-Time Notification Flow

1. **Client Connection (`frontend/src/utils/socket.js`):** Connects to `VITE_BACKEND_URL` with `withCredentials: true`, so the browser sends the HTTP-only `token` cookie during the WebSocket handshake.
2. **Server Room Assignment (`backend/server.js`):** On `"connection"`, `parseCookieHeader` reads `token`, verifies it with `jwt.verify`, and joins the socket to `user_<id>` and `role_<role>`.
3. **Targeted Notification (`backend/utils/notificationHelper.js`):** When a lead/task/project is assigned or a meeting/follow-up reminder is created, `createNotification` inserts a row into `notifications` and calls:
   ```javascript
   io.to(`user_${user_id}`).emit("notification:new", notificationPayload);
   ```
   Only that specific employee's connected devices receive the `"notification:new"` alert.
4. **Module Sync (`frontend/src/hooks/useSocket.js` & `NotificationPanel.jsx`):** Pages subscribe to domain events (`lead:updated`, `task:created`, `meeting:created`, `attendance:updated`) and refresh their list cleanly on arrival.

---

## 8. Admin vs. Employee Workflows

### Admin Workflow
1. Logs in → lands on **Admin Dashboard** (`GET /dashboard/admin`: KPI cards, Lead Trend line chart, Task Distribution bar chart, Leads Breakdown pie chart, Today's Attendance, Recent Leads, Recent Activities).
2. Sets up **Departments**, **Designations**, and **Users (Employees)** (or approves self-registered employees).
3. Creates/imports **Leads**, assigns them to employees, monitors **Follow-Ups** and sends reminder requests.
4. Creates **Tasks** and **Projects** with attachments, assigns employees, and reviews **Project Reports** (with feedback notifications).
5. Schedules **Meetings** with participant checkboxes (auto-syncs to everyone's **Calendar** and sends notifications).
6. Monitors daily **Attendance**, approves/rejects **Leave Requests**, audits **Call History** and **SMS History**, and exports reports to Excel.

### Employee Workflow
1. Registers or logs in → lands on **My Dashboard** (`GET /dashboard/user`: personal lead/task/project/meeting counts + monthly attendance summary).
2. Marks daily **Attendance** (GPS geolocation verified within office radius on check-in; working hours calculated on check-out) and submits **Leave Requests**.
3. Works on **My Leads**: calls leads (`tel:` dialer + disposition modal), sends Twilio SMS, updates status, and logs **Follow-Ups**.
4. Updates **My Tasks** (uploads proof files to Cloudinary before marking `COMPLETED`).
5. Tracks **My Projects**: starts and closes work sessions (`project_reports`), uploads completion ZIP/files, and checks **My Meetings** & **My Calendar**.
6. Manages personal **Profile** and updates password in **Settings**.

