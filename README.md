# DevOpsHub – Cloud Deployment & Project Management Platform

DevOpsHub is a MERN-stack web application designed to help teams manage projects, track deployment activity, and monitor incidents through a centralized dashboard.

The application simulates important DevOps workflows, including deployment status tracking and automatic incident creation when a production deployment fails. It is an educational project and does not perform actual cloud deployments.

## Features

### Dashboard
- Overview of projects, deployments, and incidents.
- Deployment status and environment visualizations.
- Incident severity and status summaries.
- Deployment trend chart for recent activity.
- Recent deployment and incident information.

### Project Management
- Create, view, update, and delete projects.
- Track project details, owners, and status.
- Associate deployments and incidents with projects.

### Deployment Management
- Create and view deployment records.
- Track environments: development, staging, and production.
- Track statuses: pending, success, failed, and rolled back.
- Filter deployments by environment, status, and project.
- Delete deployment records.

### Incident Management
- Automatically create an incident when a production deployment fails through the webhook workflow.
- Track incident severity: low, medium, high, and critical.
- Track incident status: open, investigating, and resolved.
- Update incident status.
- Add activity notes to an incident and view its update history.
- Avoid creating duplicate webhook incidents for the same project and version.

### Webhook Integration
- Receive deployment status updates through a webhook endpoint.
- Validate incoming webhook requests using a shared secret.
- Update deployment status.
- Automatically create or reopen an incident for a failed production deployment.

## Technology Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- Recharts
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Development and AI assistance**
- Visual Studio Code
- Code0 VS Code extension

**Testing and API verification**
- Postman
- Manual frontend and API workflow testing

## Project Structure

```text
Devopshub/
├── client/
│   └── src/
│       ├── pages/
│       │   ├── Dashboard.jsx
│       │   ├── Projects.jsx
│       │   ├── Deployments.jsx
│       │   └── Incidents.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
├── server/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── server.js
│   └── .env.example
├── docs/
├── screenshots/
├── .gitignore
├── CODE0_LOG.md
└── README.md
```

## Prerequisites

Install the following before running the application:

- Node.js and npm
- MongoDB Atlas account or another MongoDB deployment that supports transactions
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Akshaya282/DevopsHub.git
cd DevopsHub
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Configure backend environment variables

Create a `.env` file inside the `server` directory.

Add the following variables using your own values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
WEBHOOK_SECRET=your_webhook_secret
```

Do not commit your `.env` file or share its credentials.

### 4. Start the backend

From the `server` directory, run:

```bash
node server.js
```

The API should be available at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Open the Vite URL displayed in your terminal, usually:

`http://localhost:5173`

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | Get all projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get a project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |
| GET | `/api/deployments` | Get deployments |
| POST | `/api/deployments` | Create a deployment |
| PUT | `/api/deployments/:id` | Update a deployment |
| DELETE | `/api/deployments/:id` | Delete a deployment |
| GET | `/api/incidents` | Get incidents |
| POST | `/api/incidents` | Create an incident through the API |
| PUT | `/api/incidents/:id` | Update an incident |
| POST | `/api/incidents/:id/updates` | Add an incident activity update |
| GET | `/api/stats` | Get dashboard statistics |
| POST | `/api/webhooks/deployments` | Receive deployment webhook updates |

List endpoints support the filters implemented by the application.

## Deployment Webhook Workflow

The application provides a simulated deployment webhook workflow.

1. A deployment record is created.
2. An external caller sends a status update to the deployment webhook endpoint.
3. The webhook request is authenticated using the `x-webhook-secret` header.
4. The deployment status is updated.
5. If a production deployment fails, the application creates an incident automatically.
6. Duplicate failures for the same project and version are handled using the incident webhook key. An existing resolved incident can be reopened when the failure occurs again.

The webhook endpoint is:

`POST /api/webhooks/deployments`

The request must include the configured `x-webhook-secret` header and a valid payload for the deployment.

## Testing and Verification

The following workflows were manually exercised during development:

- Project creation, editing, and deletion through the frontend.
- Deployment creation, listing, filtering, and deletion.
- Incident status updates.
- Adding incident activity notes and checking that they persist after refresh.
- Webhook requests for deployment status updates.
- Automatic incident handling for failed production deployments.
- Dashboard statistics retrieved from the API.

Postman was used to verify API responses and backend workflows.

## Code0 and AI-Assisted Development

The Code0 VS Code extension was used as a development review assistant during the project.

It helped with:
- Reviewing the project structure and application architecture.
- Reviewing backend configuration and implementation.
- Checking deployment and incident workflows.
- Reviewing webhook behavior and identifying potential edge cases.
- Performing a final review for security, reliability, documentation, and submission readiness.

Code0 suggestions were reviewed independently. Relevant changes were checked against the source code and, where applicable, verified through API requests or frontend testing. The development activity log documents the tasks, suggestions, verification, and outcomes.

### Specific Code0 Development Activities

The following activities were performed using the Code0 VS Code extension:

1. **Project Architecture Review:** Used Code0 to review the repository structure and understand the organization of the frontend and backend.

2. **Backend Configuration Review:** Used Code0 to inspect backend configuration and identify implementation gaps.

3. **Deployment Module Review:** Used Code0 to review deployment models, controllers, API routes, and project relationships.

4. **Incident and Webhook Review:** Used Code0 to examine incident management, webhook authentication, automatic incident creation, and duplicate handling.

5. **Final Code Review:** Used Code0 to identify security concerns, database reliability issues, documentation gaps, and GitHub submission improvements.

For each activity, suggestions were assessed against the actual implementation. Relevant changes and workflows were independently checked before being accepted.

## Known Limitations

- This application simulates deployment management; it does not deploy applications to real cloud infrastructure.
- Authentication, user accounts, and role-based access control are not implemented.
- The webhook is a simulated integration point and requires a caller to send deployment updates.
- Incident creation through the frontend is intentionally automated for failed production deployments; the backend also exposes an incident creation API.
- Pagination and production-grade monitoring integrations are not implemented.
- Dashboard deployment trends are based on the deployment records available to the application and their recorded status.

## Future Improvements

- Add authentication and role-based access control.
- Integrate with real CI/CD platforms.
- Add pagination and more advanced filtering.
- Add production monitoring and alert integrations.
- Improve automated test coverage.
- Add deployment history and audit reporting.

## Repository

GitHub: https://github.com/Akshaya282/DevopsHub

## Author

Developed as part of a MERN Stack Software Developer Intern practical assessment.
