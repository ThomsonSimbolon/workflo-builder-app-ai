# Workflow Builder

A scalable, drag-and-drop workflow automation platform built with modern web technologies. This project enables users to design, version, execute, and monitor complex workflows visually.

## 🚀 Project Overview

Workflow Builder is a monorepo application designed to handle enterprise-grade workflow orchestration. It separates concerns between the user interface, API management, and heavy background processing to ensure scalability and reliability.

### Key Features
- **Visual Editor**: Drag-and-drop interface powered by React Flow.
- **Versioning System**: Robust Draft/Active/Deprecated versioning for workflows. Changes are safe and atomic.
- **Real-Time Execution**: Watch workflows execute in real-time with live status updates (via Socket.IO).
- **Scalable Architecture**: decoupled **Worker** service for processing nodes, using Redis queues (BullMQ).
- **Audit Logging**: Tracks all major actions (Creation, Publishing) for compliance.
- **Operational Resiliency**: Dockerized infrastructure for MySQL and Redis.

## 🛠 Tech Stack

### Frontend (`/client`)
- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19
- **State Management**: Redux Toolkit
- **Visuals**: Tailwind CSS v4, Lucide React
- **Diagramming**: React Flow
- **Real-time**: Socket.IO Client

### Backend (`/server`)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: MySQL 8.0 (via Sequelize ORM)
- **Caching/Queues**: Redis (BullMQ)
- **Real-time**: Socket.IO Server
- **Authentication**: JWT-based (implied by middleware)

### Worker (`/worker`)
- **Runtime**: Node.js & TypeScript
- **Queue Consumer**: BullMQ
- **Job Processing**: Decoupled execution logic for scalability.

### Infrastructure
- **Docker Compose**: Orchestrates MySQL, Redis, and PhpMyAdmin.

## 🏗 Architecture & Flow

### 1. Workflow Lifecycle
The system follows a strict versioning lifecycle to prevent breaking active processes:
- **Draft**: The editable state. Every workflow has at most one draft. Autosaved as you edit.
- **Active**: The immutable, currently running version.
- **Deprecated**: Previous active versions, kept for history.

**Publishing Flow**: `Draft` -> Promoted to `Active` -> Old `Active` becomes `Deprecated` -> New `Draft` created (vNext).

### 2. Execution Engine
1.  **Trigger**: User triggers a workflow via API (`POST /execution/:workflowId/trigger`).
2.  **Dispatch**: Server finds the `active` version and pushes the `Trigger` node job to Redis (BullMQ).
    *   **Concurrency Control**: The system enforces **Singleton Execution** per workflow version. If an execution is already `RUNNING` or `PENDING` for a version, new trigger attempts are rejected (409 Conflict).
3.  **Processing**: The **Worker** service consumes the job:
    *   Executes the node logic (simulated async work).
    *   **Execution Policies**: Workers enforced node-level policies defined in the workflow:
        *   `retryCount`: Number of retries on failure (mapped to job attempts).
        *   `timeout`: Maximum execution time (milliseconds).
        *   `errorStrategy`: `FAIL` (stop workflow) or `CONTINUE` (mark failed but proceed).
    *   Updates status in MySQL (`WorkflowExecutionStep`).
    *   Emits real-time events (`step:start`, `step:complete`) via Redis Pub/Sub to the Server -> Client.
    *   Identifies next nodes via edges and enqueues them.
4.  **Completion**: Execution continues until no reachable nodes remain.

## 📂 Project Structure & Architecture

### 1. Client (`/client`)
Built with **Next.js 16** (App Router) and **Redux Toolkit**, the client is designed as a Single Page Application (SPA) experience within a server-rendered framework.

#### **Key Components**
- **State Management**: Redux Toolkit `(@/lib/store)` manages global state.
  - `workflowSlice`: Handles the current workflow definition (nodes, edges) and local history (undo/redo).
  - `executionSlice`: live execution status, logs, and step details.
  - `uiSlice`: Manages sidebar visibility, active panels, and modal states.
  - `nodeSlice`: Stores available node types and their configuration schemas.
- **Visual Editor**: Powered by **React Flow**.
  - Custom Nodes: Located in `components/workflow/nodes` (e.g., `TriggerNode`, `ActionNode`, `ConditionNode`).
  - **Canvas**: Handles drag-and-drop events, connecting nodes, and updating the Redux state.
- **Real-Time Updates**:
  - Socket.IO client (`@/lib/socket.ts`) connects to the server to receive `execution:step` and `execution:finish` events, updating the UI instantly without polling.

### 2. Server (`/server`)
A RESTful API built with **Express** and **TypeScript**. It serves as the control plane for workflows.

#### **Core Data Models** (MySQL / Sequelize)
- **Workflow**: The container object. Tracks ownership and the pointer to the `activeVersionId`.
- **WorkflowVersion**: Immutable snapshots of a workflow.
  - `status`: `DRAFT` (Mutable), `ACTIVE` (Immutable, Running), `DEPRECATED`.
  - `definition`: JSON blob containing the entire node/edge graph.
- **WorkflowExecution**: Represents a single run of a workflow.
- **WorkflowExecutionStep**: Granular logs for each node's execution (Input, Output, Status, Duration).

#### **Security & Middleware**
- **Authentication**: `authenticate` middleware verifies JWT tokens from the `Authorization` header.
- **RBAC**: `canEdit` and `canExecute` middleware enforce role-based access control (Admin, Editor, Executor, Viewer).

### 3. Worker (`/worker`)
A dedicated microservice for executing workflow logic. It is decoupled from the API to ensure long-running jobs don't block HTTP requests.

#### **Job Processing Pipeline**
1.  **Queue**: Uses **BullMQ** (Redis) to act as a reliable job queue.
2.  **Job Processor**: `workflowWorker.ts` picks up jobs.
3.  **Execution Service**:
    - Loads the `WorkflowVersion` to understand the graph.
    - Executes the specific node's logic.
    - Stores the result in `WorkflowExecutionStep`.
    - **Traverses the Graph**: Identifies connected nodes and enqueues **new jobs** for them.
    - **Event Publishing**: Publishes events to Redis Pub/Sub, which the Server subscribes to and forwards to the Client.

---

## ⚙️ Configuration

The project uses a centralized `.env` file at the root.

**Example `.env`**:
```env
# Infrastructure
DB_HOST=localhost
DB_PORT=3307
DB_USER=thomson
DB_PASSWORD=password
DB_NAME=workflow_builder

REDIS_HOST=localhost
REDIS_PORT=6379

# Server
PORT=3001
JWT_SECRET=your_super_secret_key_123

# Client
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

## 🚦 Getting Started

### Prerequisites
- Node.js (v18+)
- Docker & Docker Compose

### 1. Start Infrastructure
Run the database and queue services:
```bash
docker-compose up -d
```
*Access PhpMyAdmin at `http://localhost:8080` (User: `root`, Pass: `password`)*

### 2. Install Dependencies
Install dependencies for all workspaces:
```bash
# In root (if using workspaces) or individually:
cd client && npm install
cd ../server && npm install
cd ../worker && npm install
```

### 3. Run Development Servers
You need to run all three services concurrently.

**Terminal 1 (Server):**
```bash
cd server
npm run dev
# Runs on Port 3001 (default)
```

**Terminal 2 (Worker):**
```bash
cd worker
npm run dev
# Connects to Redis & MySQL
```

**Terminal 3 (Frontend):**
```bash
cd client
npm run dev
# accessible at http://localhost:3000
```

## 🔌 API Reference

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/workflows` | List all workflows |
| `POST` | `/api/workflows` | Create a new workflow |
| `GET` | `/api/workflows/:id` | Get workflow details (inc. Draft) |
| `PUT` | `/api/workflows/:id/version` | Save updates to current Draft |
| `POST` | `/api/workflows/:id/publish` | Publish Draft to Active |
| `GET` | `/api/workflows/:id/versions` | List version history |
| `POST` | `/api/workflows/validate` | Validate workflow definition |

### Executions
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/executions/:workflowId/trigger` | Trigger a new execution |
| `GET` | `/api/executions/:workflowId` | Get execution history |
| `GET` | `/api/workflows/:id/executions/current` | Get currently running execution |

## 🛡 Security & Validation
- **Authentication**: Usage of `authenticate` middleware implies JWT/Session based auth.
- **RBAC**: `canEdit` and `canExecute` permissions protect critical routes.
- **Validation**: Server-side validation ensures no cycles, disconnected nodes, or invalid node configurations before publishing.

---
*Generated for Workflow Builder Project.*
