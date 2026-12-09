# Quality Learners™ Bulletin Management System

Full-stack, MySQL-backed Bulletin Management Studio with strict **Role-Based Access Control (RBAC)**, **21 CFR Part 11 Electronic Signatures**, **Admin Console**, and **Dark / Light Mode**.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, React Router DOM
- **Backend:** Node.js, Express.js, JWT, bcrypt
- **Database:** MySQL (`mysql2/promise`)

## Setup & Run

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run dev
```
On startup, `backend/config/initSchema.js` automatically initializes any missing MySQL tables/columns, seeds the 10 canonical roles, and seeds starter role accounts (if not already present).

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Pre-Seeded Role Accounts (Default Password: `Password@123`)
| Role | Username |
|---|---|
| System Administrator | `sysadmin` (or existing `admin`) |
| Editorial Coordinator | `coordinator` |
| Contributor / Author | `author1` |
| Section Editor | `section_editor` |
| Technical Reviewer | `tech_reviewer` |
| Fact Checker | `fact_checker` |
| Editor-in-Chief | `uday_eic` |
| Graphics & Design Editor | `design_editor` |
| Final Publication Approver | `final_approver` |
| Reader | `reader1` |
