# BloodConnect — Smart Virtual Blood Donation Platform

A modern, high-performance, and secure web application rebuilding the BloodConnect Final Year Project (FYP). Engineered strictly following the **Waterfall Software Development Life Cycle (SDLC)** model with a decoupled yet unified first-party **Laravel 13 API Backend** and **React 19 TypeScript Single-Page Application (SPA)**.

---

## 1. System Architecture & Tech Stack

- **Backend**: Laravel 13.x on PHP 8.3+
  - First-party Laravel Sanctum session-cookie & CSRF protection (no exposed JWT tokens in localStorage).
  - Versioned RESTful JSON API under `/api/v1`.
  - Form Requests with multi-rule clinical and anti-spam validations.
  - Eloquent ORM with atomic database transactions.
  - Asynchronous background jobs and email mailables.
- **Frontend**: React 19.3+ with TypeScript & Vite 8.x
  - React Router v7 for client-side navigation.
  - Native `fetch` shared API client (`resources/js/api/client.ts`) with automatic CSRF token synchronization.
  - Bootstrap 5.3 + Bootstrap Icons for layout, responsive grid, and interface components.
  - Chart.js 4.4+ for interactive admin visual analytics (Blood group distribution & 12-month trends).
- **Database**: MySQL 8.4+
  - Composite uniqueness on `(email, role)` and `(cnic, role)`.
  - Performance indexing on `(blood_group, city, is_active)`, `last_donation_date`, and `(patient_cnic, status)`.
  - Strict foreign key relational integrity with cascade deletes.
- **Design Tokens**:
  - Primary Blood Red: `#E63946`
  - Navy Dark: `#1D3557`
  - Pale Green Accent: `#F1FAEE`
  - Blood Gradient: `linear-gradient(135deg, #E63946 0%, #A81C26 100%)`
  - Display Font: `Outfit`
  - Body Font: `Inter`
  - External CSS: all browser styling resides in `resources/css/app.css`.

---

## 2. Waterfall SDLC Summary

1. **Requirements Analysis (Phase 1)**:
   - Full human-authored audit of legacy reference application, PDF/DOCX reports, presentation slides, routes, Blade templates, and screenshots.
   - Identified and resolved source-vs-report mismatches: multi-role registration, clinical 90-day cooldown enforcement, dual-role recipient participation (`willing_to_donate`), and the 3 anti-spam request validation rules.
2. **System Design (Phase 2)**:
   - Recorded formal System Design specification (`system_design.md`).
   - Mapped all UI screens to dedicated versioned REST API endpoints.
   - Specified ERD schema, composite keys, CSRF cookie flow, and Chart.js integration.
3. **Implementation (Phase 3)**:
   - Built backend foundation, models, consolidated migrations, Form Requests, Sanctum auth, Mailables, and console commands.
   - Built React 19 SPA pages: Home, Find Donors, Stories, Login, Register, Verify OTP, Forgot/Reset Password, Donor/Recipient Dashboards, Create Request, Donation History, Profile Settings, and Admin Portal (Overview, Users, Requests, Donations, Reports, Stories).
4. **Verification (Phase 4)**:
   - Automated PHPUnit Feature test suite verifying 90-day cooldown, atomic donation transactions, OTP verification, anti-spam validation rules, system settings configuration, and admin authorization. 100% passing tests (15 tests, 60 assertions).
   - Compiled production assets via Vite (`npm run build`).
5. **Deployment & Handover (Phase 5)**:
   - Complete setup guide, deterministic database seeds, demo credentials, and CLI instructions.
6. **Maintenance Boundary (Phase 6)**:
   - Explicitly documented system boundaries and future scope.

---

## 3. Seeded Demo Accounts

All seeded accounts use password: `password`

| Role | Name | Email | Blood Group | City | Special Status |
|---|---|---|---|---|---|
| **Admin** | Platform Admin | `admin@bloodconnect.example.com` | O+ | Lahore | Platform Master Administrator |
| **Donor** | Ali Raza | `ali@example.com` | A+ | Lahore | **Eligible** (Last donated 5 months ago) |
| **Donor** | Ayesha Khan | `ayesha@example.com` | B+ | Karachi | **Eligible** (Last donated 6 months ago) |
| **Donor** | Usman Ahmed | `usman@example.com` | O- | Islamabad | **Resting** (25 days since donation; 65 days cooldown left) |
| **Donor** | Zainab Bibi | `zainab@example.com` | AB+ | Lahore | **Eligible** (First-time donor) |
| **Donor** | Bilal Tariq | `bilal@example.com` | O+ | Rawalpindi | **Resting** (45 days since donation; 45 days cooldown left) |
| **Recipient** | Sara Malik | `sara@example.com` | A+ | Lahore | **Dual Role** (`willing_to_donate` = true) |
| **Recipient** | Kamran Shah | `kamran@example.com` | B- | Karachi | Standard recipient account |
| **Recipient** | Faisal Qureshi | `faisal@example.com` | AB- | Multan | Standard recipient account |

---

## 4. Key Domain & Security Rules

### A. 90-Day Clinical Recovery Rule
WHO and clinical health standards require whole-blood donors to observe a minimum 90-day recovery rest. BloodConnect enforces this at the database and application levels:
- `User::isEligibleToDonate()` checks if `last_donation_date <= now()->subDays(90)`.
- Resting donors display a clinical recovery timer and progress percentage bar.
- Action buttons are locked, and API attempts to record donations while in cooldown are blocked (422 Unprocessable Entity).
- The scheduled Artisan command `php artisan donors:notify-eligible` scans daily for donors whose 90 days have elapsed and sends them a celebratory eligibility email.

### B. Anti-Spam Blood Request Validation
Emergency requests strictly enforce 3 server-side validation rules in `StoreBloodRequestRequest`:
1. **Daily Rate Limit**: Rejects a second blood request for the same Patient CNIC submitted on the same calendar day.
2. **Patient Identity Consistency**: Rejects any request where the submitted Patient Name does not match previously recorded requests for that Patient CNIC.
3. **Single Active Pending Request**: Restricts each Patient CNIC to at most one active `Pending` request.

### C. Multi-Role Composite Uniqueness
Composite unique indices `(email, role)` and `(cnic, role)` permit the same individual to legitimately register a Donor account and a Recipient account without database conflicts.

### D. CSV Formula Injection Sanitization
When administrators export CSV reports, all cells starting with `=`, `+`, `-`, `@`, `\t`, or `\r` are sanitized by prepending a single quote `'` to prevent spreadsheet macro execution.

---

## 5. Local Setup & Installation (Windows-Friendly)

### Prerequisites
- PHP 8.3+ with extensions: `curl`, `fileinfo`, `mbstring`, `openssl`, `pdo_mysql`, `zip`, `pdo_sqlite`
- Composer 2.x
- Node.js 20+ & npm
- MySQL 8.0+

### Step-by-Step Setup

1. **Navigate to the Project Directory**:
   ```powershell
   cd bloodconnect-react-laravel
   ```

2. **Environment Configuration**:
   Verify `.env` contains your MySQL database settings:
   ```env
   APP_NAME=BloodConnect
   APP_ENV=local
   APP_URL=http://localhost:8000

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=blood_donation_db
   DB_USERNAME=root
   DB_PASSWORD=

   SESSION_DRIVER=database
   QUEUE_CONNECTION=database
   MAIL_MAILER=log
   SANCTUM_STATEFUL_DOMAINS=localhost:8000,127.0.0.1:8000,localhost,127.0.0.1
   ```

3. **Install Dependencies**:
   ```powershell
   composer install
   npm.cmd install
   ```

4. **Migrate & Seed the Database**:
   ```powershell
   php artisan migrate:fresh --seed
   ```

5. **Build Production Assets**:
   ```powershell
   npm.cmd run build
   ```
   *(For active development with hot-reloading, run `npm.cmd run dev`)*

6. **Start the Laravel Application**:
   ```powershell
   php artisan serve
   ```
   Open [http://localhost:8000](http://localhost:8000) in your web browser.

7. **Start Background Queue Worker** (Optional for queued emails):
   ```powershell
   php artisan queue:work
   ```

8. **Test the Daily Recovery Scheduler**:
   ```powershell
   php artisan donors:notify-eligible
   ```

9. **Email Dispatch**:
   All OTP verification codes, password resets, and emergency donor alerts are dispatched directly to recipient inboxes via Gmail SMTP.

---

## 6. Complete API Contract (`/api/v1`)

| Method | URI | Description | Access |
|---|---|---|---|
| `GET` | `/sanctum/csrf-cookie` | CSRF cookie handshake | Public |
| `GET` | `/api/v1/public/stats` | Aggregated platform metrics | Public |
| `GET` | `/api/v1/public/donors` | Donor search with blood group & city filters | Public |
| `GET` | `/api/v1/public/stories` | Published photo and vlog stories | Public |
| `GET` | `/api/v1/public/settings` | Retrieve public contact info & helpline | Public |
| `POST` | `/api/v1/auth/register` | Register donor or recipient, send OTP | Public (Throttled) |
| `POST` | `/api/v1/auth/verify-otp` | Verify 6-digit OTP code, activate account | Public (Throttled) |
| `POST` | `/api/v1/auth/resend-otp` | Resend 6-digit OTP code | Public (Throttled) |
| `POST` | `/api/v1/auth/login` | Authenticate with session cookie | Public (Throttled) |
| `POST` | `/api/v1/auth/logout` | Terminate session and invalidate CSRF | Authenticated |
| `GET` | `/api/v1/auth/user` | Current authenticated user profile | Authenticated |
| `POST` | `/api/v1/auth/forgot-password` | Send password reset link | Public (Throttled) |
| `POST` | `/api/v1/auth/reset-password` | Reset password using token | Public (Throttled) |
| `GET` | `/api/v1/dashboard` | Role-specific dashboard payload | Authenticated |
| `GET` | `/api/v1/profile` | Read user profile settings | Authenticated |
| `PUT` | `/api/v1/profile` | Update profile settings and password | Authenticated |
| `POST` | `/api/v1/requests` | Post emergency blood request (anti-spam) | Authenticated |
| `GET` | `/api/v1/requests/{id}` | Read blood request details | Authenticated |
| `POST` | `/api/v1/requests/{id}/cancel` | Cancel own pending blood request | Authenticated |
| `POST` | `/api/v1/donations/confirm` | Confirm donation completion (DB transaction) | Donor / Willing Recipient |
| `GET` | `/api/v1/donations/history` | Personal donation history | Donor / Willing Recipient |
| `POST` | `/api/v1/alerts/{id}/read` | Mark donor alert as read | Donor / Willing Recipient |
| `POST` | `/api/v1/alerts/read-all` | Mark all alerts as read | Donor / Willing Recipient |
| `GET` | `/api/v1/admin/overview` | Admin KPIs and Chart.js datasets | Admin Only |
| `GET` | `/api/v1/admin/users` | Users management directory with filters | Admin Only |
| `GET` | `/api/v1/admin/users/{id}` | User detail | Admin Only |
| `PUT` | `/api/v1/admin/users/{id}` | Update user details and activation status | Admin Only |
| `DELETE` | `/api/v1/admin/users/{id}` | Delete user (prevents self-deletion) | Admin Only |
| `GET` | `/api/v1/admin/requests` | All requests moderation ledger | Admin Only |
| `PATCH` | `/api/v1/admin/requests/{id}/status` | Update blood request status | Admin Only |
| `GET` | `/api/v1/admin/donations` | All donations ledger | Admin Only |
| `GET` | `/api/v1/admin/reports/download` | Secure CSV export (Formula-escaped) | Admin Only |
| `GET` | `/api/v1/admin/stories` | Story management list | Admin Only |
| `POST` | `/api/v1/admin/stories` | Publish new photo/video story | Admin Only |
| `POST` | `/api/v1/admin/stories/{id}/move` | Reorder story position | Admin Only |
| `DELETE` | `/api/v1/admin/stories/{id}` | Delete story and unlink media asset | Admin Only |
| `GET` | `/api/v1/admin/settings` | Read current contact & platform settings | Admin Only |
| `PUT` | `/api/v1/admin/settings` | Update contact email, helpline & WhatsApp | Admin Only |

---

## 7. Automated Test Suite

Run all behavior-focused feature tests using PHPUnit / Artisan:

```powershell
php artisan test --testdox
```

### Verified Test Matrix
- `AdminSecurityTest`:
  - [x] Non-admin cannot access admin endpoints (403 Forbidden).
  - [x] Admin cannot delete their own account (422 Unprocessable Entity).
  - [x] CSV report export escapes formula injection characters (`=`, `+`, `-`, `@`).
- `AntiSpamBloodRequestTest`:
  - [x] Rejects second request for same patient CNIC on same day.
  - [x] Rejects request if patient CNIC is submitted with a different patient name.
  - [x] Restricts each patient CNIC to at most one active pending request.
- `DonationRestrictionTest`:
  - [x] Donor who donated within 90 days is resting and cannot donate.
  - [x] Eligible donor can confirm donation and triggers atomic database transaction.
- `RegistrationOtpTest`:
  - [x] User registration generates 6-digit OTP and requires verification.
  - [x] Multi-role composite uniqueness allows same email as donor and recipient.

---

## 8. Maintenance Boundary & Future Scope (Phase 6)

In accordance with the Waterfall SDLC specification, the current rebuild preserves all documented user-facing features while deliberately establishing the following boundaries:

1. **SMS Gateway Integration**: Emergency alerts and OTPs are dispatched via email directly to user inboxes. Direct GSM/SMS telco gateway integration is identified as future scope.
2. **Payment & Monetary Transactions**: BloodConnect is strictly a humanitarian volunteer donation network. Payment gateways, paid blood sales, or monetary transactions are explicitly prohibited and out of scope.
3. **GPS / Geolocation Mapping**: Donor search utilizes validated city indexing. Real-time GPS device tracking and live interactive map routing are reserved for future work.
4. **Blood Bank Cold-Chain Inventory**: BloodConnect facilitates peer-to-peer and hospital-directed donor matching. Formal hospital blood-bank inventory management (refrigeration temperatures, component separation, plasma/platelet storage) is categorized as hospital enterprise software and outside this project's boundary.
