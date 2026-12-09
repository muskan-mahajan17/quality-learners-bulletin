# Quality Learners™ Bulletin Management System

A full-stack Bulletin Management System built using React, Node.js, Express.js and MySQL.

## Features

- Role-Based Access Control (RBAC)
- User Authentication and JWT
- Bulletin Management
- Article Submission and Management
- Editorial Review Workflow
- Technical Review and Fact Checking
- Editor-in-Chief Approval
- Bulletin Studio and Proofreading
- Final Publication Approval
- Published Editions
- Admin Console and User Management
- Notifications
- Dark and Light Mode
- Electronic Signature and Audit Logs

## Technology Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- React Router DOM

**Backend**
- Node.js
- Express.js
- MySQL2
- JWT Authentication
- bcrypt

**Database**
- MySQL

## Project Structure

```text
quality-learners-bulletin/
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── quality_learners_schema.sql
└── README.md
```

## Requirements

Install the following before running the project:

- Node.js and npm
- MySQL Server
- MySQL Workbench
- Git

## Installation and Setup

### 1. Clone Repository

```bash
git clone https://github.com/muskan-mahajan17/quality-learners-bulletin.git
cd quality-learners-bulletin
```

### 2. Database Setup

1. Open MySQL Workbench.
2. Create a database named `quality_learners`.
3. Open `quality_learners_schema.sql`.
4. Execute the SQL script against the `quality_learners` database.
5. Confirm that the database tables have been created.

### 3. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a template.

Configure your local database credentials:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=quality_learners
JWT_SECRET=your_private_random_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in the terminal, usually:

`http://localhost:5173`

## Demo Accounts

The backend initializes demo accounts for the available roles when they do not already exist.

Default demo password:

`Password@123`

Demo accounts are intended only for local testing. Change default passwords before using the application in a public or production environment.

## Database Initialization

The backend includes `config/initSchema.js` to initialize additional tables, columns, roles, departments and demo data.

Import the base database schema before starting the backend.

## Contributors

- Muskan Mahajan
- Aarti Patel

## Repository

https://github.com/muskan-mahajan17/quality-learners-bulletin


