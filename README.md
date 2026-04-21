# QuantiFlow — Angular Frontend

Angular 17 frontend for the **Quantity Measurement** backend (ASP.NET Core).

---

## Project Structure

```
src/
├── app/
│   ├── app.component.ts          # Root component
│   ├── app.config.ts             # Standalone app config (HTTP, Router, Interceptors)
│   ├── app.routes.ts             # All routes with lazy loading + guards
│   │
│   ├── core/
│   │   ├── models/
│   │   │   ├── auth.model.ts     # RegisterRequest, LoginRequest, AuthResponse, UserInfo
│   │   │   ├── quantity.model.ts # QuantityDTO, ConvertRequest, ArithmeticRequest, UNITS map
│   │   │   └── admin.model.ts    # AdminUser, UserStatistics
│   │   ├── services/
│   │   │   ├── auth.service.ts     # login, register, logout, refreshToken, getProfile
│   │   │   ├── quantity.service.ts # compare, convert, add, subtract, divide, history
│   │   │   └── admin.service.ts    # getAllUsers, getStatistics, updateRole, deactivate
│   │   ├── interceptors/
│   │   │   └── auth.interceptor.ts # Attaches Bearer token, auto-refreshes on 401
│   │   └── guards/
│   │       ├── auth.guard.ts       # Redirects to /auth/login if not logged in
│   │       ├── admin.guard.ts      # Redirects to /dashboard if not Admin
│   │       └── guest.guard.ts      # Redirects to /dashboard if already logged in
│   │
│   ├── shared/
│   │   └── components/
│   │       └── shell/              # Sidebar + layout wrapper for all protected pages
│   │
│   └── features/
│       ├── auth/
│       │   ├── auth-layout/        # Centred wrapper for login/register
│       │   ├── login/              # Login form (JWT + Google OAuth)
│       │   ├── register/           # Registration form
│       │   ├── profile/            # GET /auth/profile
│       │   └── auth-callback/      # Handles Google OAuth redirect
│       ├── dashboard/              # Operation counts + quick actions
│       ├── converter/              # POST /quantities/convert
│       ├── arithmetic/             # POST add / subtract / divide / compare (tabbed)
│       ├── history/                # GET history by operation / type / errors
│       └── admin/
│           ├── users/              # GET/PUT admin/users  (Admin only)
│           └── stats/              # GET admin/statistics (Admin only)
│
├── environments/
│   ├── environment.ts              # apiBaseUrl: http://localhost:5000/api/v1
│   └── environment.production.ts
│
├── styles.css                      # Global design tokens + utility classes
└── index.html
```

---

## Backend API Mapping

| Feature | Angular Route | Backend Endpoint |
|---|---|---|
| Login | `/auth/login` | `POST /api/v1/auth/login` |
| Register | `/auth/register` | `POST /api/v1/auth/register` |
| Google OAuth | redirect | `GET /api/v1/auth/google/login` |
| Profile | `/profile` | `GET /api/v1/auth/profile` |
| Convert | `/convert` | `POST /api/v1/quantities/convert` |
| Add | `/arithmetic` (tab) | `POST /api/v1/quantities/add` |
| Subtract | `/arithmetic` (tab) | `POST /api/v1/quantities/subtract` |
| Divide | `/arithmetic` (tab) | `POST /api/v1/quantities/divide` |
| Compare | `/arithmetic` (tab) | `POST /api/v1/quantities/compare` |
| History by operation | `/history` | `GET /api/v1/quantities/history/operation/{op}` |
| History by type | `/history` | `GET /api/v1/quantities/history/type/{type}` |
| Error history | `/history` | `GET /api/v1/quantities/history/errored` |
| Dashboard counts | `/dashboard` | `GET /api/v1/quantities/count/{op}` |
| Admin users | `/admin/users` | `GET /api/v1/admin/users` |
| Admin stats | `/admin/statistics` | `GET /api/v1/admin/statistics` |
| Update role | `/admin/users` | `PUT /api/v1/admin/users/{id}/role` |
| Deactivate user | `/admin/users` | `PUT /api/v1/admin/users/{id}/deactivate` |

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set the backend URL
Edit `src/environments/environment.ts`:
```ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:5000/api/v1'   // ← your backend port
};
```

### 3. Allow Angular's port in the backend CORS
In your backend `Program.cs`, the `AllowFrontend` policy already allows ports 3000, 5173.  
Add Angular's default port `4200` if needed:
```csharp
.WithOrigins("http://localhost:4200", ...)
```
Or use the `AllowAll` policy during development (it's already wired up in your `Program.cs`).

### 4. Start the dev server
```bash
npm start
# → http://localhost:4200
```

---

## Authentication Flow

1. User logs in → backend returns `accessToken` + `refreshToken`
2. Both stored in `localStorage`
3. `auth.interceptor.ts` attaches `Authorization: Bearer <token>` to every request
4. On `401` the interceptor calls `POST /auth/refresh-token` automatically, retries the original request
5. If refresh also fails, user is redirected to `/auth/login`

### Google OAuth Flow
1. Frontend redirects to `GET /api/v1/auth/google/login`
2. Backend redirects to Google
3. Google redirects to `GET /api/v1/auth/google/callback`
4. Backend redirects to `http://localhost:4200/auth/callback?accessToken=...&user=...`
5. `AuthCallbackComponent` picks up the query params and stores the session

---

## Supported Units (matches backend enums exactly)

| Type | Units |
|---|---|
| Length | Feet, Inch, Yard, Centimeter |
| Weight | Kilogram, Gram, Pound |
| Volume | Litre, Millilitre, Gallon |
| Temperature | Celsius, Fahrenheit, Kelvin |

---

## Build for Production
```bash
npm run build
# Output → dist/quantity-measurement-ui/
```
