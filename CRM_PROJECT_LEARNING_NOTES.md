# CRM Project Learning Notes & Interview Guide

These notebook-style notes explain **what each file in your CRM does, which programming concepts it actually uses, why those choices were made, and how to explain them in Junior React / Full-Stack interviews**.

---

## Part 1: Concept Map (Where Each Concept Appears in Your Code)

### 1. JavaScript Concepts
- **`const` and `let`:** `const` is used by default everywhere for values that won't be reassigned (API responses, helper functions, SQL strings); `let` is used when a variable is updated conditionally (e.g., `let status = "PRESENT"` in `attendanceController.js`, `let sql = ...` for dynamic filters in `calendarController.js`).
- **Data Types:** Strings (`name`, `email`), Numbers (`user.id`, `totalHours`), Booleans (`loading`, `modalOpen`), `null`/`undefined` (optional `assigned_to`, `next_followup_date`), Arrays (`leads`, `selectedIds`), Objects (`form`, `req.user`).
- **Functions & Arrow Functions:** Named `async function` declarations are used in Express controllers (`authController.js`, `leadController.js`) for clear stack traces; arrow functions are used for React components, event handlers (`onChange={(e) => ...}`), and array callbacks.
- **Conditions (`if/else`, ternary, short-circuit `&&`):** Used for validation, RBAC checks (`if (req.user.role !== "admin")`), and conditional UI rendering (`{loading ? <LoadingSpinner /> : ...}`).
- **Loops (`for...of`, `.forEach`):** `for (const file of req.files)` in `cloudinaryUpload.js` and `archiveHelper.js` handles sequential `await` inside loops cleanly; `.forEach` appends `FormData` files in React.
- **Arrays & Objects (`map`, `filter`, `includes`):**
  - `.filter()` powers live search and status/priority dropdown filtering in `Leads.jsx`, `MyTasks.jsx`, `Users.jsx`, etc.
  - `.map()` renders table rows, mobile cards, dropdown `<option>`s, and Recharts data arrays.
  - *Related concept note:* `Array.prototype.reduce()` is not needed in the refactored code because SQL `COUNT(*)` and `SUM(CASE WHEN ...)` compute totals directly in MySQL; in JavaScript, `reduce()` is used when you want to collapse an array into a single sum or lookup object (for example, `tasks.reduce((sum, t) => sum + 1, 0)`).
- **Destructuring & Spread Operator (`...`):**
  - Destructuring: `const { user, logout } = useAuth();`, `const { id } = req.params;`.
  - Spread operator: `setForm({ ...form, [e.target.name]: e.target.value })` creates a new state object without mutating existing state; `[...existingAttachments, ...newUploadedUrls]` merges attachment lists.
- **Promises, `async/await` & `try/catch`:**
  - Every controller uses `mysql2`'s `pool.promise()` with `await db.query(...)` inside `try/catch`.
  - `Promise.all([...])` is used in `Users.jsx`, `Tasks.jsx`, and `Attendance.jsx` to fetch independent API endpoints in parallel instead of waiting one by one.
- **Modules (CommonJS vs. ES Modules):**
  - Backend (Node.js) uses CommonJS: `require("./config/db")` and `module.exports = { ... }`.
  - Frontend (Vite + React) uses ES Modules: `import api from "../utils/RoutingApi"` and `export default Leads`.

### 2. Object-Oriented Programming (OOP) — Actual Usage vs. Related Concepts
- **Where OOP actually appears in this codebase:**
  - **Objects & Encapsulation:** `db` (`pool.promise()` in `backend/config/db.js`) is an object encapsulating connection pooling, queuing, and socket handling; `api` (`axios.create(...)` in `RoutingApi.jsx`) encapsulates `baseURL` and `withCredentials`.
  - **Classes & Constructors:** Express `Server` from `socket.io` is instantiated with a constructor: `new Server(httpServer, { cors: ... })` in `backend/server.js`. Built-in constructors like `new Date()`, `new FormData()`, `new Error()`, and `new Blob()` create instances with methods (`.toISOString()`, `.append()`).
- **Where OOP is intentionally NOT forced:**
  - React components are written as **functional components with Hooks** (`useState`, `useEffect`, `useContext`) rather than `class ... extends React.Component`, because Hooks are simpler, require less boilerplate, and are the modern React standard.
  - Backend controllers are plain `async` functions grouped into module files rather than `class LeadController`, avoiding unnecessary `this` binding issues.
- **Inheritance (Related Concept):**
  - While our app does not define custom `class Child extends Parent` hierarchies, JavaScript's `Error` subclasses or `React.Component` inheritance are classic examples of inheritance—where a child class reuses properties and methods from a parent class. In React, we achieve reuse through **composition** (`DashboardLayout` wrapping `{children}`, `Modal` wrapping form content) instead of inheritance.

### 3. React Concepts
- **Components & JSX:** Reusable UI blocks (`StatCard`, `Badge`, `Modal`, `PageHeader`) and full page components return JSX.
- **Props:** Parent components configure children via props (e.g., `<StatCard title="Total Leads" value={totalLeads} color="blue" />`, `<MonthView isAdmin={true} />`).
- **State (`useState`) & Side Effects (`useEffect`):** `useState` tracks form fields, modal visibility, loading spinners, and fetched lists; `useEffect` loads initial API data on mount and cleans up Socket.io listeners / timers.
- **Context API (`AuthContext.jsx`):** Shares `user`, `loading`, `logout`, and `refreshUser` across the entire component tree without passing props down every level.
- **Event Handling & Controlled Forms:** Inputs bind `value={form.name}` and `onChange={...}` so React always owns the form's state, making validation before submit straightforward.
- **Conditional Rendering:** Shows `<LoadingSpinner />` while fetching, `<EmptyState />` when `length === 0`, and role-specific menus in `Sidebar.jsx`.
- **React Router (`BrowserRouter`, `Routes`, `Route`, `Outlet`, `Navigate`, `useNavigate`):** Maps URLs to pages and guards role routes via `<ProtectedRoutes allowedRoles={["admin"]} />`.

### 4. Backend & MySQL Concepts
- **Node.js & Express.js:** Non-blocking event-driven runtime + lightweight HTTP routing/middleware framework.
- **Routes, Controllers, Middleware:** Clear separation of URL definitions (`routes/`), request/response business logic (`controllers/`), and cross-cutting checks (`middleware/authMiddleware.js`).
- **JWT & RBAC:** Stateless signed tokens stored in HTTP-only cookies + role verification (`authorize("admin")`) + ownership checks.
- **Socket.io:** Bidirectional WebSocket channel with user rooms (`user_<id>`) for private notifications and entity update events.
- **MySQL:** Relational tables with Primary Keys (`id`, `project_id`, `department_id`), Foreign Keys (`user_id` → `users.id`), `JOIN` (`LEFT JOIN` to include unassigned leads, `INNER JOIN` for meeting participants), and **parameterized queries (`?`)** so user input is never concatenated into SQL strings (preventing SQL injection).

---

## Part 2: Module-by-Module Study Notes

### Module 1: Authentication & Session Management
- **Files:**
  - Frontend: `frontend/src/context/AuthContext.jsx`, `frontend/src/utils/ProtectedRoutes.jsx`, `frontend/src/pages/Login.jsx`, `frontend/src/pages/Register.jsx`, `frontend/src/pages/ForgotPassword.jsx`, `frontend/src/hooks/useIdleLogout.js`
  - Backend: `backend/routes/authRoutes.js`, `backend/controllers/authController.js`, `backend/middleware/authMiddleware.js`, `backend/utils/mailer.js`
  - Database: `users` table (`id`, `email`, `password`, `role`, `reset_otp`, `otp_expiry`)
- **Purpose:** Authenticates users securely, handles registration with Cloudinary photo upload, resets forgotten passwords via 6-digit email OTP, and enforces role access.
- **Key Functions:** `register()`, `login()`, `getMe()`, `changePassword()`, `forgotPassword()`, `verifyOtp()`, `resetPassword()`, `verifyToken()`, `authorize()`.
- **Real-Life Example:** Like an office badge issued at the front desk (`login`): security checks your ID (`bcrypt.compare`), gives you a tamper-proof visitor pass (`JWT` in HTTP-only cookie), and guards check your pass before letting you enter restricted rooms (`authorize("admin")`).
- **Interview Explanation:** *"We use cookie-based JWT authentication instead of `localStorage` to protect tokens from XSS. Passwords are hashed with `bcrypt`, routes are guarded on both React (`ProtectedRoutes`) and Express (`verifyToken` + `authorize`), and an inactivity hook auto-logs out idle sessions."*

### Module 2: Layout, Navigation & Real-Time Notifications
- **Files:**
  - Frontend: `frontend/src/components/layout/DashboardLayout.jsx`, `Sidebar.jsx`, `Navbar.jsx`, `frontend/src/components/ui/NotificationPanel.jsx`, `frontend/src/utils/socket.js`, `frontend/src/hooks/useSocket.js`
  - Backend: `backend/server.js`, `backend/utils/notificationHelper.js`, `backend/controllers/notificationController.js`, `backend/routes/notificationRoutes.js`
  - Database: `notifications` table (`id`, `user_id`, `title`, `message`, `reference_type`, `reference_id`, `status`)
- **Purpose:** Provides a unified responsive SaaS layout (desktop sidebar + mobile slide-over drawer + top bar with bell alerts, profile, role badge, logout).
- **Data Flow:** Backend `createNotification` saves a row in `notifications` and emits `"notification:new"` to `io.to("user_" + user_id)`. `NotificationPanel` listens via `socket.on` and fetches `/notifications` to update the unread badge in real time.
- **Real-Life Example:** Like a pager or mobile push notification sent only to the specific employee assigned to a task—not broadcast over the office loudspeaker to everyone.

### Module 3: Dashboards & Analytics
- **Files:**
  - Frontend: `frontend/src/components/admin/AdminDashboard.jsx`, `frontend/src/components/user/UserDashboard.jsx`, `frontend/src/components/common/StatCard.jsx`
  - Backend: `backend/routes/dashboardRoutes.js`, `backend/controllers/dashboardController.js`
  - Database: Aggregates `leads`, `tasks`, `projects`, `meetings`, `attendance`, `departments`, `designations`, `users`.
- **Purpose:** Gives Admin and Employee roles immediate visibility into KPIs, lead conversion trends, task stages, and attendance using live MySQL queries (`SUM(CASE WHEN ...)` and `GROUP BY`).
- **Why Consolidated Endpoint (`GET /dashboard/admin`):** Previously the frontend fired 18 separate HTTP requests on mount; combining them into one endpoint reduces network latency and simplifies loading/error state.

### Module 4: Employees, Departments & Designations
- **Files:**
  - Frontend: `frontend/src/pages/admin/Users.jsx`, `Departments.jsx`, `Designations.jsx`, `frontend/src/components/admin/ExportToExcel.jsx`
  - Backend: `userRoutes.js`/`userController.js`, `departmentRoutes.js`/`departmentController.js`, `designationRoutes.js`/`designationController.js`
  - Database: `users`, `departments`, `designations`
- **Purpose:** Manages organizational structure, cascading Department → Designation dropdowns, employee CRUD, and safe Excel exports (explicitly excluding `password`, `reset_otp`, and `otp_expiry`).

### Module 5: Leads, Follow-Ups, Calls & SMS
- **Files:**
  - Frontend: `frontend/src/pages/admin/Leads.jsx`, `FollowUps.jsx`, `CallHistory.jsx`, `SmsHistory.jsx`; `frontend/src/pages/user/MyLeads.jsx`, `MyFollowUps.jsx`, `MyCallHistory.jsx`, `MySmsLogs.jsx`
  - Backend: `leadController.js`, `followupController.js`, `communicationController.js`
  - Database: `leads`, `followups`, `followup_requests`, `call_history`, `sms_logs`
- **Purpose:** Full lead lifecycle—Admin creates, assigns, bulk-deletes, and exports leads; Employee calls (`tel:` + call disposition logging), sends Twilio SMS, updates status, and logs follow-ups (which automatically sync next follow-up dates to `calendar_events`).

### Module 6: Tasks, Projects & Project Reports
- **Files:**
  - Frontend: `frontend/src/pages/admin/Tasks.jsx`, `Projects.jsx`, `Report.jsx`; `frontend/src/pages/user/MyTasks.jsx`, `MyProjects.jsx`
  - Backend: `taskController.js`, `projectController.js`, `uploadMiddleware.js`, `cloudinaryUpload.js`, `archiveHelper.js`
  - Database: `tasks`, `projects`, `project_reports`
- **Purpose:** Assigns deliverables with multi-file Cloudinary attachments, streams multi-file ZIP downloads via `archiver`, tracks employee start/close work sessions (`project_reports`), and requires completion notes/proof files before closing tasks or projects.

### Module 7: Meetings & Calendar
- **Files:**
  - Frontend: `frontend/src/pages/admin/Meetings.jsx`, `frontend/src/pages/user/MyMeetings.jsx`, `frontend/src/pages/Calendar.jsx`, `frontend/src/calendar/components/MonthView.jsx`, `DayView.jsx`, `DayCell.jsx`, `MobileCalendar.jsx`, `frontend/src/utils/dateUtils.js`
  - Backend: `meetingController.js`, `calendarController.js`, `backend/utils/calendarHelper.js`
  - Database: `meetings`, `meeting_participants`, `calendar_events`
- **Purpose:** Admin schedules meetings with multiple employees via the `meeting_participants` join table; tasks, meetings, projects, and follow-ups automatically appear in one color-coded monthly/day/mobile calendar.

### Module 8: Attendance & Leave Management
- **Files:**
  - Frontend: `frontend/src/pages/admin/Attendance.jsx`, `frontend/src/pages/user/MyAttendance.jsx`
  - Backend: `attendanceController.js`, `backend/utils/geoHelper.js`, `backend/utils/dateHelper.js`
  - Database: `attendance`, `leave_requests`
- **Purpose:** Uses browser `navigator.geolocation` + the **Haversine formula** (`calculateDistanceKm`) to verify the employee is within 100 meters of the office before check-in, calculates status (`PRESENT`, `LATE`, `HALF_DAY`) in IST, computes worked hours on check-out, and handles leave applications/approvals.

---

## Part 3: Complete File Inventory & Responsibilities

### Backend (`backend/`)
| File | Responsibility |
|---|---|
| `backend/server.js` | Express + Socket.io entry point, env validation, CORS, cookie socket rooms, route mounting, error middleware |
| `backend/config/db.js` | `mysql2` connection pool exported with `.promise()` for `async/await` queries |
| `backend/config/cloudinary.js` | Unified Cloudinary SDK configuration |
| `backend/middleware/authMiddleware.js` | `verifyToken` (JWT cookie check), `authorize` (RBAC), and `getCookieOptions` |
| `backend/middleware/uploadMiddleware.js` | Multer disk temp-storage setup (`os.tmpdir()`, 15 MB limit) |
| `backend/middleware/errorMiddleware.js` | Centralized `notFoundHandler` (404) and `errorHandler` (safe JSON errors) |
| `backend/utils/cloudinaryUpload.js` | Uploads single/multiple files to Cloudinary, deletes temp files, parses attachment JSON |
| `backend/utils/archiveHelper.js` | Safely resolves local paths and streams attachments as downloadable ZIPs |
| `backend/utils/notificationHelper.js` | Inserts DB notifications and emits `"notification:new"` to `user_<id>` rooms |
| `backend/utils/calendarHelper.js` | Syncs tasks, projects, meetings, and follow-ups into `calendar_events` |
| `backend/utils/geoHelper.js` | Office coordinates and Haversine GPS distance calculation |
| `backend/utils/mailer.js` | Gmail Nodemailer transporter and OTP email template |
| `backend/utils/dateHelper.js` | IST date/time helpers (`getTodayIST`, `getMonthYearIST`) |
| `backend/controllers/authController.js` | Register, login, logout, `/me`, change password, OTP forgot/verify/reset password |
| `backend/controllers/userController.js` | Safe employee CRUD and `/user/profile` |
| `backend/controllers/departmentController.js` | Department CRUD and Excel export query |
| `backend/controllers/designationController.js` | Designation CRUD and Excel export query |
| `backend/controllers/dashboardController.js` | Consolidated `/dashboard/admin` & `/dashboard/user` plus legacy metric endpoints |
| `backend/controllers/leadController.js` | Lead CRUD, bulk delete, assignment, status update, ownership checks, export |
| `backend/controllers/followupController.js` | Follow-up logging, calendar sync, and admin follow-up reminder requests |
| `backend/controllers/taskController.js` | Task CRUD, Cloudinary completion proof upload, ZIP/file downloads |
| `backend/controllers/projectController.js` | Project CRUD, assignment, start/close work sessions, complete/reopen, reports |
| `backend/controllers/meetingController.js` | Meeting scheduling, participants join table, status updates |
| `backend/controllers/calendarController.js` | Admin team calendar and user personal calendar queries |
| `backend/controllers/attendanceController.js` | Geolocation check-in, check-out hours, logs, monthly summary, leave workflow |
| `backend/controllers/communicationController.js` | Twilio SMS sending/logs and call logging/disposition updates |
| `backend/controllers/notificationController.js` | Fetch notifications, unread count, mark all read, clear all, report feedback |
| `backend/routes/*.js` (14 files) | Maps REST endpoints to middleware and controller functions |

### Database (`database/`)
| File | Responsibility |
|---|---|
| `database/railway.sql` | Full MySQL schema (18 tables) and initial data dump |
| `database/migrations.sql` | Non-destructive ENUM expansions, attendance deduplication + unique index, optional FK guide |

### Frontend (`frontend/src/`)
| File | Responsibility |
|---|---|
| `main.jsx` | Mounts React app with `axios.defaults.withCredentials = true` |
| `App.jsx` | Wraps app in `AuthProvider`, activates idle logout when authenticated, defines role-guarded routes |
| `index.css` | Tailwind CSS v4 import, Poppins font, custom scrollbar, animations |
| `context/AuthContext.jsx` | Global auth state (`user`, `loading`, `refreshUser`, `logout`) |
| `utils/RoutingApi.jsx` | Shared Axios instance configured with `VITE_BACKEND_URL` and `withCredentials` |
| `utils/ProtectedRoutes.jsx` | Route guard checking authentication and `allowedRoles` |
| `utils/socket.js` | Socket.io client connection with credentials and auto-reconnect |
| `utils/formatters.js` | Shared `formatDate`, `formatDateTime`, `formatTime`, `toInputDate` |
| `utils/dateUtils.js` | Calendar month grid (`42` day cells) and date comparison helpers |
| `hooks/useSocket.js` | Subscribes/unsubscribes to Socket.io events cleanly in `useEffect` |
| `hooks/useIdleLogout.js` | 20-minute inactivity auto-logout timer active only for logged-in users |
| `components/common/*` | Reusable `Badge`, `StatCard`, `Modal`, `PageHeader`, `EmptyState`, `LoadingSpinner` |
| `components/layout/*` | Unified `DashboardLayout`, responsive `Sidebar`, and top `Navbar` |
| `components/ui/NotificationPanel.jsx` | Real-time bell badge and notification drawer |
| `components/admin/ExportToExcel.jsx` | Converts JSON API data to `.xlsx` using `xlsx` and `file-saver` |
| `components/admin/AdminDashboard.jsx` & `components/user/UserDashboard.jsx` | Role-specific dashboards with Recharts analytics and KPIs |
| `calendar/components/*` | Unified `MonthView`, `DayView`, `DayCell`, and `MobileCalendar` |
| `pages/Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `Logout.jsx` | Public authentication flows |
| `pages/shared/Profile.jsx`, `Settings.jsx`, `pages/Calendar.jsx` | Shared pages used by both Admin and Employee roles |
| `pages/admin/*` (12 pages) | Admin management views (`Users`, `Departments`, `Designations`, `Leads`, `FollowUps`, `Tasks`, `Projects`, `Report`, `Meetings`, `Attendance`, `CallHistory`, `SmsHistory`) |
| `pages/user/*` (8 pages) | Employee views (`MyLeads`, `MyFollowUps`, `MyTasks`, `MyProjects`, `MyMeetings`, `MyAttendance`, `MyCallHistory`, `MySmsLogs`) |

---

## Part 4: Interview Questions & Answers (Based on Your Actual Project)

1. **How does authentication work in your CRM, and why did you use HTTP-only cookies instead of `localStorage`?**
   - *Answer:* On login, Express verifies the bcrypt password hash, signs a 1-day JWT containing `{ id, email, role }`, and sends it in an `httpOnly` cookie. Because JavaScript cannot access `httpOnly` cookies, the token is protected against XSS theft, and the browser sends it automatically when Axios sets `withCredentials: true`.

2. **How did you implement Role-Based Access Control (RBAC)?**
   - *Answer:* On the frontend, `ProtectedRoutes` reads `user.role` from `AuthContext` and enforces `allowedRoles` (`["admin"]` vs `["user"]`). On the backend—where real security lives—`verifyToken` decodes the JWT into `req.user`, `authorize("admin")` restricts admin endpoints with HTTP `403`, and shared endpoints verify ownership (e.g., `lead.assigned_to === req.user.id`).

3. **How do you protect against SQL Injection in Node.js + MySQL?**
   - *Answer:* Every query in the backend uses parameterized placeholders (`?`) with `mysql2`'s `db.query(sql, [param1, param2])`. MySQL treats user inputs strictly as data values, never as executable SQL syntax.

4. **How do real-time notifications work without sending alerts to the wrong user?**
   - *Answer:* When a user connects to Socket.io, the server parses and verifies the JWT cookie from the handshake headers and joins the socket to a private room `user_<id>`. When `createNotification` saves a notification, it emits `"notification:new"` via `io.to("user_" + user_id)` instead of `io.emit`.

5. **How does file upload work in your Tasks and Projects modules?**
   - *Answer:* Multer temporarily stores multipart files in `os.tmpdir()`, `cloudinaryUpload.js` uploads them to Cloudinary (`resource_type: "auto"`), removes the temp files inside a `finally` block so disk space doesn't leak, and saves the Cloudinary URLs as a JSON array in MySQL. For bulk downloads, `archiver` streams remote/local files into a single `.zip` response.

6. **How did you implement office-location attendance check-in?**
   - *Answer:* The browser requests GPS coordinates via `navigator.geolocation.getCurrentPosition`, sends `{ latitude, longitude }` to `POST /attendance/check-in`, and the backend computes the straight-line distance to the office using the Haversine formula (`geoHelper.js`). If within 100 meters, it determines `PRESENT`, `LATE`, or `HALF_DAY` using IST time (`dateHelper.js`) and enforces one check-in per user per day.

7. **Why did you replace 18 dashboard API calls with `/dashboard/admin`?**
   - *Answer:* Making 18 separate requests on mount increased connection overhead and caused partial UI updates. Consolidating them into a single `GET /dashboard/admin` controller query reduces round-trips, simplifies React state, and keeps charts and KPI cards synchronized.

8. **What happens if someone triggers Forgot Password?**
   - *Answer:* It uses a 3-step OTP flow: `POST /forgot-password` generates a 6-digit OTP with a 10-minute `otp_expiry` in MySQL and emails it via Nodemailer; `POST /verify-otp` checks `reset_otp = ? AND otp_expiry > NOW()`; `POST /reset-password` re-verifies the OTP, hashes the new password with bcrypt, and clears `reset_otp` and `otp_expiry`.

9. **Why did you use `AuthContext` in React instead of fetching `/me` in multiple components?**
   - *Answer:* Previously `ProtectedRoutes`, `Calendar`, and even every `DayCell` fetched `/me` independently (causing 42 extra requests on calendar render). `AuthContext` checks `/me` once at app startup and shares `{ user, loading, logout }` across all components.

10. **What database improvements did you design without breaking existing data?**
    - *Answer:* In `database/migrations.sql`, we expanded ENUMs non-destructively (e.g., adding `'urgent'` to `calendar_events.priority` and `'CLOSED'` to `meetings.status`), deduplicated duplicate daily attendance rows, added a `UNIQUE (user_id, date)` index, and documented Foreign Key verification checks before adding constraints.
