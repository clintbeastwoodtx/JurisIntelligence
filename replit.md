# Law Enforcement Platform

A secure, full-stack web application designed for law enforcement departments featuring AI-powered assistance, case management, and intelligence operations support.

## Project Overview

This platform provides law enforcement professionals with:
- **Secure Authentication**: Replit Auth with role-based access control
- **Project Management**: Cases, Intelligence Dossiers, and Operations tracking
- **AI Assistant**: LM Studio integration for policy, legal, and tactical analysis
- **Role-Based Permissions**: Detective, Officer, and Admin roles with appropriate access levels
- **Customizable Templates**: Configurable fields for each project type

## Architecture

### Tech Stack
- **Frontend**: React + TypeScript, TailwindCSS, Shadcn UI
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL via Drizzle ORM
- **Authentication**: Replit Auth (OpenID Connect)
- **AI Integration**: LM Studio (local AI inference)

### User Roles
1. **Officer** (default): Read-only access to projects
2. **Detective**: Can create and edit projects
3. **Admin**: Full access including project deletion and template customization

## Key Features

### 1. Authentication & Authorization
- Secure login via Replit Auth supporting Google, GitHub, email/password
- Session-based authentication with PostgreSQL storage
- Role-based access control on all API endpoints

### 2. Project Management
- Three project types: Case, Intelligence, Operation
- Status tracking: Pending, Active, Closed
- Priority levels: Low, Medium, High
- Assigned officers tracking
- Custom fields per project type
- Full CRUD operations with permission checks

### 3. AI Assistant
Four specialized question types with customizable prompts:
- **General AI**: General purpose assistance
- **Policy**: Department policies and procedures
- **Law**: Legal statutes and regulations
- **Scenario**: Tactical scenario analysis

### 4. Project Templates
Pre-configured templates for each project type:
- **Case**: Case number, incident date, location, suspects, evidence, witnesses
- **Intelligence**: Source, classification, threat level, subjects, analysis
- **Operation**: Code name, dates, objective, resources, team members

## Database Schema

### Tables
- `users`: User authentication and role management
- `projects`: Case/intelligence/operation records
- `ai_queries`: AI query history and responses
- `project_templates`: Customizable field definitions per project type
- `sessions`: Secure session storage

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user
- `GET /api/login` - Initiate login flow
- `GET /api/logout` - Log out user

### Projects
- `GET /api/projects` - List all projects (supports filtering by type, status, search)
- `GET /api/projects/:id` - Get single project
- `POST /api/projects` - Create project (Detective/Admin only)
- `PATCH /api/projects/:id` - Update project (Detective/Admin only)
- `DELETE /api/projects/:id` - Delete project (Admin only)

### AI Assistant
- `POST /api/ai/query` - Submit AI query with question type
- `GET /api/ai/history` - Get user's AI query history

### Templates
- `GET /api/templates/:projectType` - Get template for project type
- `PUT /api/templates` - Update template (Admin only)

## LM Studio Integration

### Setup
1. Install LM Studio on your local machine
2. Load a language model (recommended: 7B+ parameter model)
3. Start the local server in LM Studio
4. Set `LM_STUDIO_URL` environment variable (default: http://localhost:1234/v1/chat/completions)

### Prompt Templates
Each question type uses a specialized prompt template:
- **General**: Helpful AI assistant for law enforcement
- **Policy**: Expert on policies with comprehensive guidance
- **Law**: Legal expert citing statutes and case law
- **Scenario**: Tactical advisor with detailed analysis framework

### Fallback Behavior
If LM Studio is not available, the system provides informative error messages guiding users to set up the connection.

## Development

### Project Structure
```
client/                 # Frontend React application
  src/
    components/        # Reusable UI components
    pages/            # Route components
    hooks/            # React hooks (useAuth)
    lib/              # Utilities (queryClient, authUtils)
server/                # Backend Express application
  routes.ts           # API endpoint definitions
  storage.ts          # Database access layer
  replitAuth.ts       # Authentication setup
shared/
  schema.ts           # Database schema and types
```

### Running Locally
The application is configured to run with `npm run dev` which:
1. Starts the Express backend on port 5000
2. Starts the Vite frontend dev server
3. Serves both on the same port via Vite proxy

### Environment Variables
Required:
- `DATABASE_URL` - PostgreSQL connection string (auto-provided by Replit)
- `SESSION_SECRET` - Session encryption key (auto-provided by Replit)
- `REPLIT_DOMAINS` - Domains for auth callbacks (auto-provided by Replit)

Optional:
- `LM_STUDIO_URL` - LM Studio API endpoint (default: http://localhost:1234/v1/chat/completions)
- `ISSUER_URL` - OIDC issuer (default: https://replit.com/oidc)

## User Preferences
- Default theme: Light mode (toggle available)
- Role assignment: New users default to Officer role (can be updated by Admin via database)

## Recent Changes
- 2025-10-23: Initial platform development
  - Implemented complete authentication system with Replit Auth
  - Built project management CRUD with role-based permissions
  - Integrated LM Studio for AI-powered assistance
  - Created responsive dashboard with statistics
  - Added project detail page with inline editing
  - Configured project templates for all three project types
