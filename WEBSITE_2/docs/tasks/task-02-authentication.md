# Task 02: Authentication, User Management & RBAC

## Objective
Implement secure registration, login, JWT authentication, bcrypt password hashing, profile management, password change, and 4-role RBAC enforcement.

## Requirements
1. Public registration (`POST /api/auth/register`) validates inputs, rejects duplicate emails (`409`), hashes passwords with bcrypt, and strictly assigns `sales_rep` (preventing self-assignment of elevated roles).
2. Login (`POST /api/auth/login`) verifies password hash and active account state, returning a signed JWT without `password`.
3. `protect` and `authorize(...roles)` middleware enforce authentication (`401`) and role permissions (`403`) on all private endpoints.
4. Admins manage users and assign roles via `/api/users`.

## Technical Constraints
- Backend validates every request (`express-validator`) and every `:id` parameter (`validateObjectId`).
- Frontend `ProtectedRoute` handles UX redirects without replacing backend security checks.

## Expected Files
- `backend/controllers/authController.js`, `backend/controllers/userController.js`
- `backend/routes/authRoutes.js`, `backend/routes/userRoutes.js`
- `backend/middleware/authMiddleware.js`, `backend/middleware/validateObjectId.js`, `backend/middleware/validateRequest.js`
- `frontend/src/context/AuthContext.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`, `UserManagementPage.jsx`, `ProfilePage.jsx`

## Acceptance Criteria
- Duplicate email returns `409`; invalid credentials return `401`; unauthorized endpoints return `401`; forbidden role calls return `403`.
- Public registration with `{ role: "admin" }` creates a `sales_rep` user only.
- Password change verifies `currentPassword` and hashes `newPassword`.

## Out of Scope
- OAuth2 social login or two-factor SMS/TOTP.
