# AGENTS.md

## Project
GymHub: a single-page web application for managing a gym.
Roles: admin and member.

## Tech stack
- Frontend: HTML, CSS, JavaScript, Bootstrap 5, jQuery, spapp (SPA routing)
- Backend: PHP, FlightPHP (REST API), PDO
- Database: MySQL

## Structure
- frontend/index.html: page shell (sidebar, top bar, <main id="spapp">)
- frontend/views/: one HTML fragment per page
- frontend/js/app.js: spapp setup, active menu link, auth layout
- frontend/css/: style.css (theme), spapp.css (page switching)
- backend/rest/routes, services, dao: backend layers
- backend/middleware, config, logs
- docs/: ERD and AI log

## Architecture
routes -> services -> dao. Routes handle HTTP only, services contain business
logic, DAOs are the only layer that talks to the database.

## Conventions
- All UI text and documentation are in English.
- View files are HTML fragments without <html>, <head> or <body>.
- Every <section> id in index.html matches its hash link (#trainers -> id="trainers").
- The dashboard section must stay the last <section> (default view).
- Theme colors are CSS variables in style.css (--navy, --accent).

## Rules for AI assistants
- Do not change the folder structure without asking.
- Never put secrets (passwords, API keys) in code; use backend/config/config.php (not committed).
- Explain every change; keep code simple enough for the student to explain.
- Do not call the external API from the frontend; go through the backend.

## Database and DAO rules
- All SQL lives in DAO classes (backend/rest/dao), nowhere else.
- Always use prepared statements; never concatenate user input into SQL.
- Column names in insert/update come from code, never from raw user input.
- Passwords are stored only as bcrypt hashes (password_hash / password_verify).
- Database credentials come from Config (config.php, not committed).

## Services, routes and API rules
- Routes (backend/rest/routes) only read the request, call a service and return JSON. No business logic.
- Services (backend/rest/services) hold validation and business rules and are the only layer that calls DAOs.
- Services signal problems with exceptions that carry an HTTP status (utils/exceptions.php);
  one error handler in index.php turns them into JSON. Unexpected errors return 500 with a generic message.
- Services keep only whitelisted fields (allowed_fields) before they reach a DAO.
- The password hash is never returned. The external API key stays on the backend (config.php, not committed).
- Every new endpoint must be added to docs/api.http and documented in backend/public/v1/docs/paths.
- Never log secrets.

## Middleware, security and frontend rules (Milestone 4)
- Protected routes live in the `Flight::group(...)` with `AuthMiddleware` in index.php; public routes are only `GET /` and the auth routes.
- Admin-only routes get `->addMiddleware(new RoleMiddleware([Roles::ADMIN]))`. "Own data only" rules use `Access::require_self_or_admin()`.
- A member's user id always comes from the token (`Flight::get('user')`), never from the request body.
- Registration always creates a member; the client never chooses a role.
- Log with `Logger` (info.log, error.log); never log passwords, tokens or API keys. Unexpected errors return a generic 500 message.
- Frontend: view -> controller -> service -> RestClient. Only RestClient calls `$.ajax`. Services know URLs, controllers know the HTML.
- Every value that comes from the server and goes into HTML must pass through `Utils.escape` (XSS).
- Hidden buttons are only convenience; real access control is on the backend.
- Element ids must be unique across all views (spapp keeps every loaded view in the same page).



## Project Overview
**GymHub** is a responsive single-page web application (SPA) for [brief 1-sentence description of GymHub, e.g., managing workouts, members, plans, and fitness tracking].
- **Live URL:** `https://gymhub.site.je`
- **Database:** MySQL (6 tables: `[list your 6 tables, e.g., users, ...]`)
- **Roles:** At least 2 roles (`admin`, `user` — [adjust if named differently])
- **External API:** API Ninjas (integrated via server-side cURL with timeout, error handling, and logging)

## Technology Stack
- **Backend:** Pure PHP, FlightPHP REST framework, PHP PDO, JWT authentication & role-based authorization, OpenAPI / Swagger UI (`swagger.php`), Composer
- **Frontend:** Pure HTML, CSS, JavaScript (SPA, mobile-friendly) `[add libraries if used, e.g., Bootstrap, DataTables, Chart.js/Highcharts]`
- **Database:** MySQL (`database/gymhub.sql`)
- **Hosting (Milestone 5):** InfinityFree free shared PHP hosting (FTP/WinSCP upload, no SSH or Composer on server)

## Architecture Rules
1. **Strict Backend / Frontend Separation:** Backend is pure PHP (REST API returning JSON). Frontend is pure HTML, CSS, and JS. Never mix PHP views into frontend code.
2. **Backend Layered Architecture:**
   - **Routes** handle HTTP routing, request parsing, status codes (`200`, `201`, `400`, `401`, `403`, `404`, `500`), and JSON responses.
   - **Services** contain business logic, server-side validations, and constraints. Only services call DAOs.
   - **DAOs** extend a base DAO and execute SQL strictly with PDO prepared statements.
   - **Middleware** is reusable and registered in FlightPHP: JWT authentication (`401`), role-based authorization (`403`), request logging (`info.log`), and global error handling (`error.log`, no stack traces, SQL queries, or file paths exposed to clients).
3. **Frontend MVC Rule (Milestone 5):**
   - Only **service** files communicate with the backend API.
   - **Controllers** and **views** must NEVER contain direct AJAX / `fetch` calls.
   - On `401`, redirect the user to the login view; on `403`, show a clear error message.
   - UI reflects user roles (admin-only actions/pages hidden or restricted for regular users).
4. **Validation & Security:**
   - Validate all forms on both **client side** and **server side** (required fields, email format, string lengths, numeric ranges) with clear UI error messages.
   - Never commit secrets (`backend/config/config.php`, DB passwords, `JWT_SECRET`, `EXTERNAL_API_KEY`, FTP credentials). Commit `config.example.php` instead.
   - Keep `backend/.htaccess` blocking direct HTTP access to internal directories (`logs`, `config`, `vendor`, `rest`, `middleware`, `utils`, `tests`).
5. **External API Integration:**
   - Calls must run server-side (never expose `EXTERNAL_API_KEY` in frontend code).
   - Configure timeouts, handle HTTP/network errors, log calls to `info.log` and failures to `error.log`, and return user-friendly messages so the app continues working if the API is down.
6. **Logging:**
   - Info log (`backend/logs/info.log`): requests, successful logins/registrations, external API calls.
   - Error log (`backend/logs/error.log`): exceptions, DB errors, failed logins, `401`/`403` rejections, external API failures.

## Folder Structure
```text
.
├── AGENTS.md                  # AI coding context and architecture rules
├── README.md                  # Project overview, setup, live link, test accounts
├── .gitignore                 # Excludes secrets, logs, vendor, deploy/
├── docs/
│   └── AI_LOG.md              # Per-milestone AI usage log and AI mistakes
├── database/
│   └── gymhub.sql             # Local MySQL schema + sample data
├── frontend/                  # SPA: HTML, CSS, JS (MVC: views, controllers, services)
│   └── config.js              # Uses /api/ outside localhost
└── backend/                   # FlightPHP REST API (deployed to /htdocs/api/)
    ├── .htaccess              # Routing + Authorization header + 403 folder protection
    ├── index.php              # API entry point / router
    ├── swagger.php            # OpenAPI documentation generator
    ├── config/                # config.example.php committed; config.php ignored
    ├── logs/                  # info.log, error.log (excluded from Git)
    ├── middleware/            # Auth, role authorization, logging, error handling
    ├── rest/                  # Routes, services, DAOs [adjust if organized differently]
    ├── utils/                 # Helper utilities
    ├── tests/                 # Excluded from production deploy/
    └── vendor/                # Composer packages (excluded from Git)
```
*(Note: `deploy/` and `database/gymhub_hosting.sql` are local-only deployment artifacts and must not be committed to Git.)*

## Naming Conventions
- `[Keep or adjust to match your repo: e.g., PascalCase for PHP classes/files, camelCase for JS functions and variables, snake_case for SQL tables/columns, lowercase kebab-case for REST routes.]`

## Deployment Notes (InfinityFree)
- No SSH/Composer on server: build locally into `deploy/` (`frontend/*` -> `deploy/`, `backend/` -> `deploy/api/` without `tests/` or logs), run `composer install --no-dev --optimize-autoloader` inside `deploy/api/`, edit only `deploy/api/config/config.php`, and upload `deploy/` contents into `/htdocs` via WinSCP (with hidden files enabled so `.htaccess` transfers).
- InfinityFree enforces a JavaScript + cookie security check. The browser app and Swagger UI work normally on the same origin (`/` and `/api/`), and outbound cURL requests to API Ninjas work from PHP, while Postman, cURL, and `api.http` are blocked on the hosted version (they work normally locally).

## Rules for AI Coding Assistants
1. Follow the strict backend/frontend separation and Frontend MVC rule (never put `fetch`/AJAX inside controllers or views).
2. Never hardcode credentials, secrets, API keys, or `localhost` URLs in production code; read backend settings from `Config` and use relative `/api/` on non-localhost frontends.
3. Always use PDO prepared statements and keep SQL inside DAOs (never inside routes or services).
4. Keep reusable auth, authorization, logging, and error handling inside middleware rather than duplicating logic per route.
5. Never suggest committing `deploy/`, `backend/config/config.php`, `backend/vendor/`, or `backend/logs/*.log`.
6. Update both `AGENTS.md` and `docs/AI_LOG.md` at the end of every milestone.
7. Never put multi-line Apache `.htaccess` directives onto a single line.
8. Git workflow: work on the dedicated milestone branch (`milestone1`–`milestone5`), open a PR to `main` with `ibu-web-programming2001` as reviewer, and never merge the milestone branch into `main`.