# LAND PORTAL — FULL-STACK IMPLEMENTATION SPECIFICATION

## 1. PURPOSE

Build a complete, runnable SIH-style prototype called **Land Portal** for digital land acquisition management.

This document is the **single source of truth for implementation**.

The coding agent/developer must create the complete application from scratch in a clean repository. Do not merely create mock screens. The final prototype must have:

- React frontend
- Node.js + Express backend
- PostgreSQL database
- Real API communication between frontend and backend
- Real database persistence
- Separate login users
- Automatic role detection from the logged-in user's email/account
- Role-based permissions
- End-to-end land acquisition workflow
- Notifications
- Activity history
- Case timeline
- Demo/seed data
- Clear setup instructions

The prototype is for demonstration and development. It does NOT require real government integrations, Aadhaar integration, real banking/payment gateways, e-signature, or production deployment.

---

# 2. NON-NEGOTIABLE RULES

1. Create a working application, not a collection of static pages.
2. Do not use localStorage as the primary database.
3. PostgreSQL must be the source of truth.
4. The React frontend must communicate with the Express backend through HTTP APIs.
5. Do not put database queries directly in React.
6. Do not put passwords in the frontend source code.
7. Passwords must be hashed in the backend using bcrypt.
8. The login page must NOT display demo credentials.
9. The login page must NOT have a role selector.
10. The user's role must be determined by the authenticated account stored in PostgreSQL.
11. Never trust a role sent by the frontend.
12. Backend authorization must check the authenticated user's role.
13. Every important workflow action must be persisted in PostgreSQL.
14. Important workflow actions must create an activity log entry.
15. Actions that require another user to act must create a notification.
16. No major button should be decorative or dead.
17. Every page must have proper loading, empty, and error states.
18. Use fictional demo data only.
19. Do not claim that the prototype is production-ready.
20. Do not remove existing useful UI ideas merely to simplify implementation.

---

# 3. TECHNOLOGY STACK

## Frontend

- React 18+
- Vite
- JavaScript
- React Router v6+
- Axios
- Lucide React
- Recharts
- Leaflet + React-Leaflet
- Plain CSS using CSS variables
- No TypeScript unless the team explicitly chooses to migrate later

## Backend

- Node.js
- Express
- JavaScript
- Prisma ORM
- PostgreSQL
- bcryptjs
- JSON Web Token (JWT)
- Zod for request validation
- CORS
- dotenv
- Helmet
- Morgan or equivalent request logging

## Database

- PostgreSQL
- Prisma migrations
- Prisma seed script

Use Prisma migrations so the database structure is reproducible.

---

# 4. REPOSITORY STRUCTURE

Create:

```text
SIH2026/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── constants/
│   │   ├── contexts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   ├── ministry/
│   │   │   ├── state/
│   │   │   ├── district/
│   │   │   ├── landowner/
│   │   │   ├── larr/
│   │   │   └── admin/
│   │   ├── router/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── database/
│   ├── README.md
│   └── sample-data.md
│
├── README.md
└── .gitignore
```

Do not commit:

```text
node_modules/
.env
.env.*
dist/
```

Commit `.env.example`.

---

# 5. USER ROLES

There are exactly six main roles:

```text
MINISTRY
STATE
DISTRICT
LANDOWNER
LARR
ADMIN
```

Display names:

```text
MINISTRY   → Central Ministry
STATE      → State Department
DISTRICT   → District Officer
LANDOWNER  → Landowner
LARR       → LARR Authority
ADMIN      → Administrator
```

Central Ministry may be associated with a ministry type:

```text
Road Transport
Railway
Power
Urban Development
```

---

# 6. LOGIN REQUIREMENTS

## Login UI

Do NOT show:

- role dropdown
- demo credentials list
- "Use this role" buttons

The page should contain only:

```text
LAND PORTAL

Email / Username
[________________]

Password
[________________]

[ Login ]
```

Optional:

- Remember me
- Forgot password placeholder

Do not display passwords on the page.

## Login behavior

User enters an email and password.

Backend:

1. Finds the user by email.
2. Compares password using bcrypt.
3. Creates a JWT.
4. Returns safe user information:
   - id
   - name
   - email
   - role
   - ministry type if applicable
5. Frontend redirects automatically according to returned role.

Example:

```text
central@example.com
    → Central Ministry Dashboard

state@example.com
    → State Department Dashboard

district@example.com
    → District Dashboard

landowner@example.com
    → Landowner Dashboard

larr@example.com
    → LARR Dashboard

admin@example.com
    → Admin Dashboard
```

The frontend must never ask the user to choose a role.

---

# 7. AUTHENTICATION AND AUTHORIZATION

Implement:

```text
POST /api/auth/login
GET  /api/auth/me
POST /api/auth/logout
```

JWT should be stored securely.

For a prototype, an HTTP-only cookie is preferred.

Backend middleware:

```text
authenticate
requireRole(...)
```

Example:

```text
requireRole("MINISTRY")
requireRole("STATE")
requireRole("DISTRICT")
```

Never authorize based only on a frontend route.

Example:

A Landowner must not be able to call:

```text
POST /api/proposals/:id/forward
```

even if they manually type the API request.

---

# 8. DATABASE MODEL

Create these main models.

## User

Fields:

```text
id
name
email
passwordHash
role
phone
isActive
createdAt
updatedAt
```

Optional:

```text
ministryType
stateId
districtId
```

---

## State

```text
id
name
code
createdAt
```

---

## District

```text
id
name
code
stateId
createdAt
```

Relationship:

```text
State 1 ─── many Districts
```

---

## Project

```text
id
projectCode
title
projectType
ministryId
stateId
districtId
description
estimatedBudget
areaRequired
status
createdAt
updatedAt
```

---

## Proposal

```text
id
proposalNumber
projectId
createdById
title
description
stateId
districtId
areaRequired
estimatedBudget
status
submittedAt
createdAt
updatedAt
```

Proposal statuses:

```text
DRAFT
SUBMITTED
SENT_TO_STATE
UNDER_STATE_REVIEW
RETURNED_BY_STATE
FORWARDED_TO_DISTRICT
REJECTED
CONVERTED_TO_CASE
```

---

## Landowner

Either use User with role LANDOWNER or create a separate profile.

Preferred:

```text
LandownerProfile
id
userId
address
village
taluk
districtId
stateId
createdAt
updatedAt
```

---

## LandParcel

```text
id
caseId
surveyNumber
area
unit
latitude
longitude
landType
address
createdAt
updatedAt
```

---

## Case

```text
id
caseNumber
proposalId
landownerId
projectId
districtId
assignedOfficerId
status
createdAt
updatedAt
```

Case statuses:

```text
RECEIVED
ASSIGNED
SURVEY_PENDING
SURVEY_COMPLETED
COMPENSATION_PENDING
COMPENSATION_OFFERED
LANDOWNER_DECISION_PENDING
ACCEPTED
OBJECTION_RAISED
LARR_REVIEW
LARR_RESOLVED
PAYMENT_PENDING
PAYMENT_COMPLETED
RR_PENDING
RR_COMPLETED
POSSESSION_PENDING
COMPLETED
CANCELLED
```

---

## Survey

```text
id
caseId
surveyedById
surveyDate
measuredArea
latitude
longitude
notes
status
createdAt
updatedAt
```

---

## Compensation

```text
id
caseId
amount
currency
basis
offeredAt
decision
decisionAt
preparedById
createdAt
updatedAt
```

Decision:

```text
PENDING
ACCEPTED
OBJECTED
```

---

## Objection

```text
id
caseId
raisedById
reason
description
status
raisedAt
resolvedAt
```

Status:

```text
PENDING
UNDER_REVIEW
RESOLVED
REJECTED
```

---

## LarrResolution

```text
id
objectionId
caseId
officerId
decision
remarks
resolvedAt
createdAt
```

---

## Payment

```text
id
caseId
amount
paymentReference
status
paidAt
createdAt
updatedAt
```

Status:

```text
PENDING
PROCESSING
COMPLETED
FAILED
```

For this prototype, payment is simulated. No real banking integration.

---

## Rehabilitation / Resettlement

```text
id
caseId
status
details
completedAt
createdAt
updatedAt
```

Status:

```text
PENDING
IN_PROGRESS
COMPLETED
```

---

## Possession

```text
id
caseId
status
possessionDate
remarks
createdAt
updatedAt
```

Status:

```text
PENDING
COMPLETED
```

---

## Document

```text
id
caseId
uploadedById
name
type
fileUrl
mimeType
size
createdAt
```

For the prototype, files may be stored locally or represented as metadata. The database must store the metadata.

Do not implement real government document storage unless specifically requested.

---

## Notification

```text
id
userId
title
message
type
isRead
createdAt
```

Types:

```text
INFO
ACTION_REQUIRED
SUCCESS
WARNING
```

---

## ActivityLog

```text
id
userId
caseId
proposalId
action
description
createdAt
```

This records important actions such as:

```text
Proposal created
Proposal forwarded to State
State reviewed proposal
Case assigned
Survey completed
Compensation offered
Landowner accepted compensation
Landowner raised objection
LARR resolved objection
Payment completed
Possession completed
```

---

# 9. CORE WORKFLOW

The system must support this complete workflow:

```text
CENTRAL MINISTRY
      |
      | Create Proposal
      v
PROPOSAL SUBMITTED
      |
      | Forward to State
      v
STATE DEPARTMENT
      |
      | Review
      +------ Return ------> Ministry
      |
      | Forward
      v
DISTRICT OFFICER
      |
      | Assign / Survey
      v
SURVEY COMPLETED
      |
      v
COMPENSATION OFFERED
      |
      v
LANDOWNER
      |
      +-------------------+
      |                   |
      | Accept            | Object
      v                   v
PAYMENT              LARR AUTHORITY
      |                   |
      |                   | Resolve
      |                   v
      |             Compensation
      |             decision again
      |                   |
      +---------<---------+
      |
      v
R&R
      |
      v
POSSESSION
      |
      v
COMPLETED
```

Every transition must be validated on the backend.

Do not allow arbitrary status changes.

---

# 10. MINISTRY FEATURES

## Dashboard

Display:

- Active Proposals
- Under Review
- Forwarded
- Area Proposed
- Recent Cases
- Workflow overview
- Pending actions

The **View All** button must open a page containing all cases the Ministry is permitted to view.

## Create Proposal

Fields:

```text
Project Title
State
District
Area Required
Estimated Budget
Project Type
Purpose / Description
```

Inputs should use clear placeholders such as:

```text
Enter "Project Title"
Enter "State"
Enter "District"
Enter "Area Required"
Enter "Estimated Budget"
Enter "Purpose / Description"
```

Do not use the field label itself as the placeholder.

On submit:

```text
POST /api/proposals
```

Persist to PostgreSQL.

## My Proposals

Display proposals created by the Ministry.

Each proposal must have an action:

```text
Forward to State
```

When clicked:

1. Confirm action.
2. Backend validates the current status.
3. Change status to `SENT_TO_STATE`.
4. Create activity log.
5. Create State notification.
6. Update UI.

Do not show the button when the proposal is no longer eligible for forwarding.

## Notifications

If there are no notifications:

```text
No notifications yet
```

If there are notifications, display them in an email-like format:

```text
------------------------------------------------
Subject: Proposal LP-1001 forwarded for review

From: Land Portal System
Date: 05 Sep 2026

Your proposal has been forwarded to the State
Department for review.

[View Proposal]
------------------------------------------------
```

Unread notifications should be visually distinct.

---

# 11. STATE DEPARTMENT FEATURES

Dashboard:

- Incoming proposals
- Under review
- Forwarded
- Returned

Incoming Proposals:

Display proposals with:

```text
Proposal ID
Project
Ministry
District
Area
Budget
Status
```

Actions:

```text
Review
Forward to District
Return to Ministry
```

On forwarding:

- Update proposal status
- Create case if appropriate
- Notify District Officer
- Log activity

---

# 12. DISTRICT OFFICER FEATURES

Dashboard:

- Assigned Cases
- Survey Pending
- Compensation Pending
- Completed

Assigned Cases:

Show cases assigned to the officer.

Survey:

Fields:

```text
Case ID
Survey Number
Parcel Area
Latitude
Longitude
Survey Date
Survey Notes
```

Save through:

```text
POST /api/cases/:id/survey
```

Update case status to:

```text
SURVEY_COMPLETED
```

Show parcel on a Leaflet map.

Compensation:

Allow District Officer to prepare an offer.

```text
POST /api/cases/:id/compensation
```

Notify the Landowner.

---

# 13. LANDOWNER FEATURES

Landowner sees only their own cases.

Dashboard:

```text
Case Status
Compensation
Documents
Notifications
```

My Case:

Display:

- Project
- Case number
- Parcel
- Survey
- Current status
- Timeline
- Compensation offer

Compensation:

Display the amount and details.

Actions:

```text
Accept Offer
Raise Objection
```

Accept:

```text
POST /api/cases/:id/compensation/accept
```

This must:

- set compensation decision to ACCEPTED
- set case status to ACCEPTED
- create activity
- notify District Officer
- create the next payment task/state

Objection:

```text
POST /api/cases/:id/objections
```

Must:

- store objection
- set case status to OBJECTION_RAISED
- notify LARR
- create activity

---

# 14. LARR FEATURES

Dashboard:

- Pending disputes
- Under review
- Resolved this month
- Average resolution time

Disputes:

Display:

```text
Case
Landowner
Project
Compensation
Objection reason
Date
Status
```

Actions:

```text
Review
Resolve
Reject
```

Resolution must store:

- decision
- remarks
- officer
- date

Then update the case so the compensation workflow can continue.

---

# 15. ADMIN FEATURES

Admin can view:

- Users
- Projects
- Cases
- Reports
- Analytics
- Documents
- Activity logs

Admin should have read access across the prototype.

Admin may manage demo users:

```text
activate/deactivate user
```

Do not allow normal users to access Admin APIs.

---

# 16. NOTIFICATION SYSTEM

Whenever an important action occurs, create a notification.

Examples:

### Ministry forwards proposal

Notify:

```text
State Department
```

### State forwards case

Notify:

```text
District Officer
```

### Compensation offered

Notify:

```text
Landowner
```

### Landowner objects

Notify:

```text
LARR Authority
```

### LARR resolves

Notify:

```text
District Officer
Landowner
```

### Payment completed

Notify:

```text
Landowner
```

Notifications must be stored in PostgreSQL.

API:

```text
GET  /api/notifications
PATCH /api/notifications/:id/read
PATCH /api/notifications/read-all
```

---

# 17. ACTIVITY TIMELINE

Every important action creates an ActivityLog.

Frontend should display:

```text
05 Sep 2026  10:30 AM
Proposal forwarded to State Department
by Ministry Officer

05 Sep 2026  12:15 PM
Proposal reviewed
by State Department Officer

06 Sep 2026  09:20 AM
Case assigned to District Officer
```

API:

```text
GET /api/cases/:id/timeline
GET /api/activity
```

---

# 18. API DESIGN

Create REST APIs.

## Authentication

```text
POST   /api/auth/login
GET    /api/auth/me
POST   /api/auth/logout
```

## Users

```text
GET    /api/users
GET    /api/users/:id
PATCH  /api/users/:id/status
```

## Projects

```text
GET    /api/projects
POST   /api/projects
GET    /api/projects/:id
PATCH  /api/projects/:id
```

## Proposals

```text
GET    /api/proposals
POST   /api/proposals
GET    /api/proposals/:id
PATCH  /api/proposals/:id
POST   /api/proposals/:id/forward
POST   /api/proposals/:id/review
POST   /api/proposals/:id/return
POST   /api/proposals/:id/reject
```

## Cases

```text
GET    /api/cases
GET    /api/cases/:id
POST   /api/cases/:id/assign
POST   /api/cases/:id/survey
GET    /api/cases/:id/timeline
```

## Compensation

```text
GET    /api/cases/:id/compensation
POST   /api/cases/:id/compensation
POST   /api/cases/:id/compensation/accept
```

## Objections

```text
GET    /api/objections
POST   /api/cases/:id/objections
GET    /api/objections/:id
POST   /api/objections/:id/resolve
POST   /api/objections/:id/reject
```

## Payments

```text
GET    /api/cases/:id/payment
POST   /api/cases/:id/payment
POST   /api/cases/:id/payment/complete
```

## R&R

```text
GET    /api/cases/:id/rr
POST   /api/cases/:id/rr
POST   /api/cases/:id/rr/complete
```

## Possession

```text
GET    /api/cases/:id/possession
POST   /api/cases/:id/possession
POST   /api/cases/:id/possession/complete
```

## Documents

```text
GET    /api/documents
POST   /api/documents
GET    /api/documents/:id
DELETE /api/documents/:id
```

## Notifications

```text
GET    /api/notifications
PATCH  /api/notifications/:id/read
PATCH  /api/notifications/read-all
```

## Dashboard

Create role-specific summary endpoints:

```text
GET /api/dashboard/ministry
GET /api/dashboard/state
GET /api/dashboard/district
GET /api/dashboard/landowner
GET /api/dashboard/larr
GET /api/dashboard/admin
```

---

# 19. BACKEND SERVICE DESIGN

Do not put all logic in route files.

Use:

```text
routes
  ↓
controllers
  ↓
services
  ↓
Prisma
  ↓
PostgreSQL
```

Example:

```text
proposal.routes.js
proposal.controller.js
proposal.service.js
```

The proposal service should contain workflow rules.

Example:

```text
canForwardToState(proposal)
forwardProposalToState(proposalId, userId)
```

The service should perform database updates in transactions where multiple records change together.

For example:

Forward proposal:

```text
update Proposal
create ActivityLog
create Notification
```

These should happen in one transaction.

---

# 20. DATABASE SAFETY

Use:

- Foreign keys
- Unique constraints
- Required fields
- Enum values where appropriate
- Indexes for commonly searched fields
- Transactions for multi-step workflow operations

Important unique fields:

```text
User.email
Project.projectCode
Proposal.proposalNumber
Case.caseNumber
```

---

# 21. SEED DATA

The database seed must create enough realistic fictional data to demonstrate every role.

Create at minimum:

### Users

At least:

```text
1 Central Ministry user
1 State Department user
1 District Officer
2 Landowners
1 LARR Authority
1 Administrator
```

All passwords must be hashed.

The seed script may define development-only credentials internally, but **do not display them on the login page**.

Put development login information in a clearly marked section of the root README or separate developer documentation if necessary.

Do not use real people's data.

### Projects

At least:

```text
5 projects
```

Examples:

```text
NH-44 Widening — Madurai
Southern Rail Corridor
Green Power Transmission Line
Urban Ring Road
Rural Connectivity Project
```

### Proposals

At least:

```text
10 proposals
```

### Cases

At least:

```text
10 cases
```

Cover multiple statuses.

### Notifications

At least:

```text
20 notifications
```

### Activity logs

At least:

```text
20 activity records
```

---

# 22. FRONTEND API LAYER

Create:

```text
frontend/src/api/client.js
```

Configure Axios with:

```text
baseURL from VITE_API_URL
```

Create API modules:

```text
authApi.js
proposalApi.js
caseApi.js
compensationApi.js
objectionApi.js
paymentApi.js
notificationApi.js
documentApi.js
dashboardApi.js
```

React pages should call these API modules.

Do NOT call Axios directly from every component.

---

# 23. FRONTEND AUTH CONTEXT

Create an AuthContext.

It should maintain:

```text
user
loading
login()
logout()
refreshUser()
```

On application startup:

```text
GET /api/auth/me
```

If authenticated:

```text
load user
redirect to role dashboard
```

If not:

```text
show login
```

---

# 24. ROLE-BASED FRONTEND ROUTING

Create protected routes.

Example:

```text
/ministry/*
/state/*
/district/*
/landowner/*
/larr/*
/admin/*
```

If the user is authenticated but accesses another role's route:

```text
/unauthorized
```

However, remember:

**Frontend route protection is only for user experience. Backend authorization is the actual security boundary.**

---

# 25. FRONTEND DESIGN

Maintain a professional government-sector design.

Style:

```text
Trustworthy
Institutional
Modern
Clean
Data-rich
Easy to understand
```

Primary colors:

```text
Deep Navy: #0B1F3A
Navy:      #12294F
Brand Blue:#1B3A6B
Blue:      #2563A6
Light Blue:#E7F0FA
Saffron:   #E08A2C
```

Use saffron sparingly.

Background:

```text
#F4F6F9
```

Use:

- cards
- tables
- status badges
- timelines
- progress steppers
- clear forms
- confirmation dialogs
- toast messages
- empty states
- loading states
- error states

Avoid:

- gaming aesthetics
- excessive gradients
- generic banking UI
- generic startup SaaS appearance
- overly rounded components
- dead buttons

---

# 26. IMPORTANT EMPTY STATES

Notifications:

```text
No notifications yet
```

Proposals:

```text
No proposals yet
```

Cases:

```text
No cases found
```

Documents:

```text
No documents available
```

Disputes:

```text
No pending disputes
```

Each empty state should have a useful explanation and, where appropriate, an action button.

---

# 27. MINISTRY "VIEW ALL" BEHAVIOR

The Ministry dashboard's:

```text
View all
```

button must NOT simply show the same four static prototype rows.

It must navigate to a proper case listing page.

Example:

```text
/ministry/cases
```

That page should load:

```text
GET /api/cases
```

and display all cases the authenticated Ministry user is permitted to view.

Add:

- search
- status filter
- district filter
- pagination if needed
- case details action

---

# 28. PROPOSAL FORWARDING

Each eligible Ministry proposal should show:

```text
Forward to State
```

When clicked:

```text
confirmation dialog
        ↓
POST /api/proposals/:id/forward
        ↓
database transaction
        ↓
status = SENT_TO_STATE
        ↓
activity log
        ↓
State notification
        ↓
frontend refresh
```

After forwarding, replace the button with:

```text
Sent to State
```

or the current status.

Prevent duplicate forwarding.

---

# 29. DOCUMENTS

Implement document metadata.

The prototype may initially use a simple local upload folder on the backend.

Store:

```text
filename
mimeType
size
path/url
uploadedBy
case
createdAt
```

Validate:

- allowed file types
- maximum file size

Do not expose arbitrary filesystem paths.

---

# 30. MAP

Use React-Leaflet.

Show:

- fictional parcel coordinates
- marker
- popup
- basic map controls

No real land registry integration.

Example fictional coordinates can be around:

```text
Madurai
Trichy
Salem
Coimbatore
```

---

# 31. DASHBOARDS

Dashboard statistics must come from backend APIs.

Do NOT hardcode:

```text
24 active proposals
18 incoming proposals
```

The numbers should be calculated from PostgreSQL.

Use Recharts for useful prototype analytics:

- proposals by status
- cases by stage
- compensation summary
- disputes
- monthly completion

---

# 32. SEARCH AND FILTERING

Implement backend-supported filtering where practical.

Examples:

```text
GET /api/proposals?status=SENT_TO_STATE&district=Madurai
GET /api/cases?status=COMPENSATION_PENDING
```

Do not download every database record and filter everything in React if the dataset is large.

---

# 33. ERROR HANDLING

Backend responses should use consistent JSON:

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Proposal cannot be forwarded in its current status."
}
```

Frontend must show friendly messages.

Never expose stack traces to normal users.

Development logs may contain technical details.

---

# 34. VALIDATION

Validate requests on the backend using Zod.

Examples:

Proposal:

```texttitle required
state required
district required
areaRequired positive
estimatedBudget non-negative
projectType valid
```

Objection:

```textreason required
description required
```

Payment:

```textamount positive
```

Never rely only on HTML form validation.

---

# 35. TESTING REQUIREMENTS

At minimum manually test:

## Authentication

- Correct Ministry login
- Correct State login
- Correct District login
- Correct Landowner login
- Correct LARR login
- Correct Admin login
- Wrong password
- Wrong email
- Access protected page while logged out
- Access another role's page

## Proposal

- Create proposal
- View proposal
- Forward proposal
- Verify State notification
- Verify status change
- Verify activity log

## State

- View incoming proposal
- Review
- Forward to District
- Return proposal

## District

- Receive case
- Assign case
- Save survey
- Save compensation

## Landowner

- View own case
- View compensation
- Accept compensation
- Raise objection

## LARR

- See objection
- Resolve objection
- Verify case update
- Verify notifications

## Completion

- Payment
- R&R
- Possession
- Completed status

## Persistence

Stop/restart backend and verify database data remains.

---

# 36. DEVELOPMENT COMMANDS

Root README must document:

## Prerequisites

```text
Node.js 18+
PostgreSQL 14+
npm
```

## Backend

```bash
cd backend
npm install
```

Create:

```text
backend/.env
```

Example:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/land_portal"
JWT_SECRET="replace-with-development-secret"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

Then:

```bash
npx prisma migrate dev
npm run seed
npm run dev
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Create:

```text
frontend/.env
```

```env
VITE_API_URL=http://localhost:5000/api
```

The final README must state exactly how to start both applications.

---

# 37. PACKAGE SCRIPTS

Backend should provide:

```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "prisma:migrate": "prisma migrate dev",
    "prisma:generate": "prisma generate",
    "seed": "node prisma/seed.js"
  }
}
```

Frontend:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

---

# 38. DATABASE SETUP DOCUMENTATION

`database/README.md` must explain:

1. Install PostgreSQL.
2. Create database:

```sql
CREATE DATABASE land_portal;
```

3. Set `DATABASE_URL`.
4. Run Prisma migration.
5. Run seed.
6. Verify tables.

---

# 39. GITHUB REQUIREMENTS

The project is intended for:

```text
https://github.com/Alwaysaswin/SIH2026
```

The root repository should clearly separate:

```text
frontend/
backend/
database/
```

Backend/database developers must be able to clone the repository and work independently.

Document the division:

```text
Frontend:
React UI and API integration

Backend:
Express API and business workflow

Database:
PostgreSQL schema, Prisma migrations and seed
```

---

# 40. README REQUIREMENTS

The root README must contain:

```text
Project name
Project description
Features
Architecture
Folder structure
Prerequisites
Database setup
Backend setup
Frontend setup
Environment variables
Seed data
Development accounts
API overview
Workflow
Team responsibilities
Troubleshooting
```

Clearly mark development credentials as:

```text
DEVELOPMENT ONLY
```

Do not display them in the application UI.

---

# 41. DEVELOPMENT CREDENTIALS

Seed separate accounts for testing.

Use safe fictional accounts such as:

```text
central@example.com
state@example.com
district@example.com
landowner@example.com
landowner2@example.com
larr@example.com
admin@example.com
```

Use one development password for seeded accounts if convenient, but:

- Hash it with bcrypt.
- Never display it on the login screen.
- Document it only in developer documentation.
- Never use real personal credentials.

---

# 42. NO REAL INTEGRATIONS

Do not implement:

- Aadhaar
- PAN verification
- real government API
- real payment gateway
- real bank transfer
- real e-sign
- real land registry
- real legal database
- real production cloud storage

Use clear prototype labels where appropriate.

---

# 43. PERFORMANCE AND CODE QUALITY

Use:

- reusable React components
- reusable API modules
- service-layer backend architecture
- database indexes
- pagination where useful
- clear naming
- meaningful comments only where needed
- no giant single-file application

Do not recreate the entire application inside one `App.jsx`.

---

# 44. MIGRATION FROM CURRENT PROTOTYPE

The current frontend prototype may contain localStorage code such as:

```text
landportal_user
landportal_proposals
```

In the new full-stack implementation:

- remove localStorage as the source of truth
- remove fake proposal persistence
- remove hardcoded workflow state
- replace with API calls
- keep useful visual components and styling concepts
- keep the six-role navigation
- preserve the professional Land Portal appearance

The new application should be cleaner than the prototype.

---

# 45. IMPLEMENTATION ORDER

The coding agent MUST implement in this order:

### Phase 1 — Project setup

Create:

```text
frontend
backend
database
```

Install dependencies.

### Phase 2 — Database

Create Prisma schema.

Create migrations.

Create seed data.

Verify PostgreSQL connection.

### Phase 3 — Backend foundation

Create Express app.

Add:

- CORS
- Helmet
- JSON parsing
- error middleware
- authentication middleware
- role middleware

### Phase 4 — Authentication

Implement:

```text
login
me
logout
```

Test all six roles.

### Phase 5 — Users / Projects / Proposals

Implement CRUD and workflow.

### Phase 6 — Cases / Survey

Implement district workflow.

### Phase 7 — Compensation / Landowner decisions

Implement accept/object.

### Phase 8 — LARR

Implement objections and resolutions.

### Phase 9 — Payment / R&R / Possession

Implement completion workflow.

### Phase 10 — Notifications / Activity

Implement persistent notifications and timeline.

### Phase 11 — Frontend API integration

Replace mock/localStorage data.

### Phase 12 — Dashboards

Load real statistics.

### Phase 13 — Documents / Maps

Implement prototype functionality.

### Phase 14 — Testing

Run complete end-to-end workflow.

### Phase 15 — Documentation

Finish README and developer instructions.

---

# 46. DEFINITION OF DONE

The project is NOT considered complete until this exact demonstration works:

```text
1. Start PostgreSQL
2. Start backend
3. Start frontend
4. Login as Ministry
5. Create proposal
6. Proposal is saved to PostgreSQL
7. Ministry sees proposal in My Proposals
8. Ministry clicks Forward to State
9. State receives notification
10. Logout
11. Login as State
12. State sees incoming proposal
13. State forwards to District
14. District receives case
15. District performs survey
16. District prepares compensation
17. Landowner receives notification
18. Logout
19. Login as Landowner
20. Landowner sees compensation
21. Landowner accepts OR objects
22. If objected, LARR receives notification
23. Login as LARR
24. LARR resolves objection
25. Workflow continues
26. Payment is completed
27. R&R is completed
28. Possession is completed
29. Case becomes COMPLETED
30. Timeline shows all important actions
31. Notifications show the relevant messages
32. Refreshing/restarting does not lose database data
```

---

# 47. FINAL AGENT INSTRUCTION

Build the application completely according to this document.

Do not stop after creating the frontend.

Do not create fake API responses when PostgreSQL functionality is required.

Do not replace PostgreSQL with localStorage, JSON files, SQLite, Firebase, or another database.

Do not leave major workflow buttons unimplemented.

Do not show demo credentials or a role selector on the login screen.

Do not ask the user to manually create dozens of files if the coding environment can create them automatically.

After implementation:

1. Install all dependencies.
2. Generate Prisma client.
3. Create/apply database migrations.
4. Seed the database.
5. Start backend.
6. Start frontend.
7. Verify the health endpoint.
8. Verify login.
9. Verify at least one complete Ministry → State → District → Landowner → LARR → Payment → R&R → Possession flow.
10. Fix errors before declaring the implementation complete.
11. Provide exact commands for the user to run.
12. Explain any step that still requires a human action, such as installing PostgreSQL or creating the local database.

The final result must be a **proper working full-stack prototype**, not just a UI mockup.
