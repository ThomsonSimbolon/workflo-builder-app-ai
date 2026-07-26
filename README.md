# Workflow Builder

A scalable, drag-and-drop workflow automation platform built with modern web technologies. This project enables users to design, version, execute, and monitor complex workflows visually through a React Flow–powered editor, backed by a robust execution engine and role-based access control.

---

## 📑 Table of Contents

- [Project Overview](#-project-overview)
- [Tech Stack](#-tech-stack)
- [Architecture & Flow](#-architecture--flow)
- [Role-Based Access Control (RBAC)](#-role-based-access-control-rbac)
- [Features & Node Types](#-features--node-types)
- [Execution Engine](#-execution-engine)
- [Data Models](#-data-models)
- [Project Structure](#-project-structure)
- [WebSocket & Real-Time System](#-websocket--real-time-system)
- [Toast Notification System](#-toast-notification-system)
- [Landing Page](#-landing-page)
- [Scripts & Database Management](#-scripts--database-management)
- [Docker Compose Infrastructure](#-docker-compose-infrastructure)
- [API Reference](#-api-reference)
- [Configuration](#-configuration)
- [Getting Started](#-getting-started)
  - [Option A: Run Without Docker](#option-a-run-without-docker-recommended-for-development)
  - [Option B: Run With Docker](#option-b-run-with-docker)

---

## 🚀 Project Overview

Workflow Builder is a monorepo application designed for enterprise-grade workflow orchestration. It separates concerns into three services:

| Service | Role | Port |
|---------|------|------|
| **Client** (`/client`) | Visual UI & Editor | `5175` |
| **Server** (`/server`) | REST API & WebSocket Hub | `5065` |
| **Worker** (`/worker`) | Background Job Processor | N/A (consumes Redis queue) |

### Key Capabilities

- **Visual Drag-and-Drop Editor** — Design workflows with 9 node types on a React Flow canvas.
- **Versioning System** — Strict Draft → Active → Deprecated lifecycle with atomic publishing.
- **Real-Time Execution Monitoring** — Live node status updates via Socket.IO + Redis Pub/Sub.
- **Scalable Worker Architecture** — Decoupled BullMQ worker for asynchronous, reliable job processing.
- **RBAC (4 Roles)** — Granular permissions: Admin, Editor, Executor, Viewer.
- **Admin Dashboard** — KPI metrics, user management, audit logs, system health monitoring.
- **Audit Logging** — Tracks actions (workflow creation, publishing, role changes, user invitations).
- **Toast Notification System** — Non-blocking UI feedback for save/publish operations.

---

## 🛠 Tech Stack

### Frontend (`/client`)

| Category | Technology |
|----------|-----------|
| Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| State Management | Redux Toolkit (5 slices) |
| Diagramming | React Flow |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Real-time | Socket.IO Client |
| Auth Storage | localStorage + js-cookie |

### Backend (`/server`)

| Category | Technology |
|----------|-----------|
| Runtime | Node.js + TypeScript |
| Framework | Express.js |
| ORM | Sequelize (MySQL 8.0) |
| Queue | BullMQ (Redis) |
| Real-time | Socket.IO Server |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Pub/Sub | Redis Pub/Sub (ioredis) |

### Worker (`/worker`)

| Category | Technology |
|----------|-----------|
| Runtime | Node.js + TypeScript |
| Queue Consumer | BullMQ |
| Database | Sequelize (shared models) |
| Pub/Sub | Redis Pub/Sub (ioredis) |

### Infrastructure

| Service | Technology |
|---------|-----------|
| Database | MySQL 8.0 (Docker) |
| Cache/Queue | Redis (Docker) |
| DB Admin | PhpMyAdmin (Docker) |
| Orchestration | Docker Compose |

---

## 🏗 Architecture & Flow

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT                              │
│  Next.js 16 (App Router) + Redux Toolkit + React Flow       │
│                                                             │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────┐  │
│  │  Dashboard   │  │ Visual Editor│  │  Admin Dashboard   │  │
│  │  (All Roles) │  │ (Admin/Edit) │  │  (Admin Only)      │  │
│  └──────┬───────┘  └──────┬───────┘  └────────┬───────────┘  │
│         │                 │                    │              │
│         └────────┬────────┴────────────────────┘              │
│                  │ REST API + Socket.IO                       │
└──────────────────┼───────────────────────────────────────────┘
                   │
┌──────────────────┼───────────────────────────────────────────┐
│                SERVER (Express + TypeScript)                  │
│                  │                                            │
│  ┌───────────────┼────────────────────────────────────────┐   │
│  │   Middleware Chain:                                    │   │
│  │   authenticate → requireRole → requireOwnership       │   │
│  └───────────────┬────────────────────────────────────────┘   │
│                  │                                            │
│  ┌───────────────┼────────────────────────────────────────┐   │
│  │  Controllers: Auth | Workflow | Execution | Admin     │   │
│  └───────────────┬────────────────────────────────────────┘   │
│                  │                                            │
│          ┌───────┴────────┐                                   │
│          │    MySQL DB    │ ◄─── Sequelize ORM                │
│          └───────┬────────┘                                   │
│                  │                                            │
│          ┌───────┴────────┐      ┌─────────────────────┐      │
│          │  Redis Queue   │─────►│  Redis Pub/Sub      │      │
│          │  (BullMQ)      │      │  (Event Channel)    │      │
│          └───────┬────────┘      └──────────┬──────────┘      │
└──────────────────┼──────────────────────────┼────────────────┘
                   │                          │
┌──────────────────┼──────────────────────────┼────────────────┐
│                WORKER                       │                │
│                  │                          │                │
│  ┌───────────────┼─────────────┐            │                │
│  │  BullMQ Consumer           │  publishes  │                │
│  │  workflowWorker.ts         ├─────────────┘                │
│  └───────────────┬────────────┘                              │
│                  │                                            │
│  ┌───────────────┼────────────────────────────────────────┐   │
│  │           Node Executor Registry                      │   │
│  │  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌───────────┐ │   │
│  │  │ Trigger │ │Condition │ │  Switch  │ │HTTP Request│ │   │
│  │  ├─────────┤ ├──────────┤ ├──────────┤ ├───────────┤ │   │
│  │  │  Delay  │ │ For Each │ │Transform │ │Err Handler│ │   │
│  │  └─────────┘ └──────────┘ └──────────┘ └───────────┘ │   │
│  └────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

### Workflow Lifecycle (Versioning)

Every workflow follows a strict **Draft → Active → Deprecated** lifecycle:

```
                   ┌────────────────────────────────────────┐
                   │         PUBLISHING FLOW                │
                   │                                        │
   ┌───────┐  Publish  ┌────────┐  Auto-Deprecate  ┌────────────┐
   │ DRAFT ├──────────►│ ACTIVE ├──────────────────►│ DEPRECATED │
   │ (v2)  │           │ (v2)   │                   │ (v1)       │
   └───────┘           └────────┘                   └────────────┘
       ▲                    │
       │   Auto-Create      │
       │   New Draft (v3)   │
       └────────────────────┘
```

**Rules:**
1. **Draft** — Mutable. Only one draft per workflow at any time. Editable via the visual editor.
2. **Active** — Immutable. The currently "live" version used for execution. Only one active version per workflow.
3. **Deprecated** — Immutable. Historical record. Previous active versions are automatically deprecated.

**Publishing Transaction** (atomic, uses DB transaction):
1. Validate the Draft definition (trigger node required, no duplicate IDs, valid edges, retry ≤ 10).
2. Deprecate the current Active version (if any).
3. Promote Draft → Active, set `publishedAt` timestamp.
4. Update `Workflow.activeVersionId` to point to the newly active version.
5. Auto-create a new Draft (vNext) cloned from the current definition.
6. Write an audit log entry (`PUBLISH_VERSION`).

### Validation Rules (Pre-Publish)

Before a Draft can be published, the server validates:

| Rule | Description |
|------|-------------|
| **Trigger Node Required** | Workflow must contain at least one `trigger` node |
| **No Duplicate Node IDs** | All node IDs must be unique within the definition |
| **Valid Edge References** | All edge `source` and `target` must reference existing node IDs |
| **Retry Limit** | `executionPolicy.retryCount` cannot exceed 10 |
| **Valid Definition Structure** | `nodes` must be a valid array |

---

## 🔐 Role-Based Access Control (RBAC)

The system implements a 4-tier RBAC model enforced at **three layers**: Next.js Middleware (route protection), Server Middleware (API protection), and Client UI Guards (component visibility).

### Role Definitions

| Role | Description |
|------|-------------|
| **ADMIN** | Full system control. Manages users, views all workflows, accesses admin dashboard. |
| **EDITOR** | Creates, edits, publishes workflows. Cannot execute or manage users. |
| **EXECUTOR** | Runs (triggers) workflows. Cannot edit or publish. |
| **VIEWER** | Read-only access. Can view workflows and execution history. |

### Permission Matrix

| Action | ADMIN | EDITOR | EXECUTOR | VIEWER |
|--------|:-----:|:------:|:--------:|:------:|
| **Workflow: Read** | ✅ | ✅ | ✅ | ✅ |
| **Workflow: Create/Edit** | ✅ | ✅ | ❌ | ❌ |
| **Workflow: Publish** | ✅ | ✅ | ❌ | ❌ |
| **Workflow: Execute/Run** | ✅ | ❌ | ✅ | ❌ |
| **Execution: View History** | ✅ | ✅ | ✅ | ✅ |
| **Execution: Cancel** | ✅ | ❌ | ❌ | ❌ |
| **User Management** | ✅ | ❌ | ❌ | ❌ |
| **Admin Dashboard** | ✅ | ❌ | ❌ | ❌ |
| **Visual Editor Access** | ✅ | ✅ | ❌ | ❌ |
| **Audit Logs** | ✅ | ❌ | ❌ | ❌ |

### RBAC Enforcement Layers

#### Layer 1: Next.js Middleware (Client Route Protection)

| Route | Condition | Redirect |
|-------|-----------|----------|
| `/auth/*` | Logged-in ADMIN | → `/admin` |
| `/auth/*` | Logged-in Non-Admin | → `/dashboard` |
| `/dashboard/*` | ADMIN role | → `/admin` |
| `/admin/*` | Non-ADMIN role | → `/dashboard` |
| `/editor/*` | VIEWER or EXECUTOR | → `/dashboard` |
| `/dashboard/*`, `/admin/*`, `/editor/*` | Not logged in | → `/auth/login` |

#### Layer 2: Server Middleware (API Protection)

```
authenticate → requireRole([...]) → requireOwnership → Controller
```

| Middleware | Description |
|-----------|-------------|
| `authenticate` | Validates JWT from `Authorization: Bearer <token>`. Loads user from DB. |
| `canView` | Requires: ADMIN, EDITOR, EXECUTOR, VIEWER |
| `canEdit` | Requires: ADMIN, EDITOR |
| `canExecute` | Requires: ADMIN, EDITOR, EXECUTOR |
| `isAdmin` | Requires: ADMIN |
| `requireOwnership` | Ensures user owns the workflow (ADMIN bypasses this check) |

#### Layer 3: Client UI Guards (Component Visibility)

```tsx
<RequirePermission resource="workflow" action="write">
  <EditButton />  {/* Only visible to ADMIN & EDITOR */}
</RequirePermission>
```

The `can(user, resource, action)` function checks against `ROLE_CAPABILITIES` map to conditionally render UI elements.

### Role-Specific UI Experience

| Role | Dashboard | Editor | Admin Panel |
|------|-----------|--------|-------------|
| **ADMIN** | `/admin` — KPI cards, charts, user management, audit logs, system health | ✅ Full access | ✅ Full access |
| **EDITOR** | `/dashboard` — Workflow list with create/edit/publish actions | ✅ Full access | ❌ Not accessible |
| **EXECUTOR** | `/dashboard` — Workflow list with trigger/run button | ❌ Redirected | ❌ Not accessible |
| **VIEWER** | `/dashboard` — Read-only workflow list + info banner | ❌ Redirected | ❌ Not accessible |

### Ownership System

- Non-ADMIN users can only **modify** workflows they own (`ownerId === user.id`).
- **ADMIN** bypasses ownership checks and can manage any workflow.
- The `getWorkflows` API returns **all workflows** for ADMIN, but only **owned workflows** for other roles.

---

## 🧩 Features & Node Types

### Visual Editor Features

| Feature | Description |
|---------|-------------|
| **Drag-and-Drop Canvas** | React Flow canvas with grid snapping and zoom controls |
| **Node Sidebar** | Palette of available node types to drag onto the canvas |
| **Inspector Panel** | Right panel for configuring selected node properties |
| **Execution Policy** | Per-node retry count, timeout, and error strategy configuration |
| **Undo/Redo** | Local history management for workflow edits |
| **Auto-Save** | Draft changes saved via `PUT /api/workflows/:id/version` |
| **Real-Time Execution View** | Live node status overlay during workflow execution |
| **Toast Notifications** | Non-blocking success/error feedback for save and publish |
| **Dark Theme** | Full dark mode UI |

### Node Types (9 Types)

#### 1. Trigger Node (`trigger`)
> **Entry point** of every workflow. Required for publishing.

| Property | Description |
|----------|-------------|
| Purpose | Marks the start of execution |
| Handles | 1 output (bottom) |
| Executor | Passes through input data as-is |

#### 2. Action Node (`action`)
> **Generic task executor**. Sub-types determined by `actionType`.

| Sub-Type | `actionType` | Description |
|----------|-------------|-------------|
| HTTP Request | `HTTP_REQUEST` | Makes external HTTP calls (GET/POST/PUT/DELETE) |
| Generic | — | Simulates processing (200ms delay), passes through data |

**HTTP Request Configuration:**
- `url` — Target endpoint
- `method` — GET, POST, PUT, DELETE
- `headers` — Key-value pairs (JSON)
- `body` — Request payload (for POST/PUT)

#### 3. Condition Node (`condition`)
> **Binary branching** (if/else). Evaluates conditions and routes to `true` or `false` branches.

| Property | Description |
|----------|-------------|
| Handles | 1 input (top), 2 outputs: `true` (left), `false` (right) |
| Evaluation | Checks `field` against `value` using `operator` |
| Operators | `==`, `!=`, `>`, `<`, `>=`, `<=`, `contains`, `!contains` |

**Logic Flow:**
```
Input Data → Extract field → Apply operator → Route to true/false branch
```

**Example:** If `data.status == "approved"` → follow `true` edge, otherwise `false` edge.

#### 4. Switch Node (`switch`)
> **Multi-way branching**. Routes execution to one of multiple cases based on a field value.

| Property | Description |
|----------|-------------|
| Handles | 1 input (top), N outputs (one per case + `default`) |
| Evaluation | Matches `field` value against defined `cases` |
| Cases | Array of `{ value, label }` pairs |

**Logic Flow:**
```
Input Data → Extract field → Match against cases → Route to matched case handle → Fallback to 'default'
```

#### 5. Data Transformer Node (`transform`)
> **Data manipulation** node. Transforms input data using configured mapping rules.

| Property | Description |
|----------|-------------|
| Config | `mappings[]` — Array of `{ sourceField, targetField, transform }` |
| Transforms | `direct` (copy), `uppercase`, `lowercase`, `number`, `boolean`, `template` |

**Logic Flow:**
```
Input Data → Apply each mapping rule → Build transformed output → Pass to next node
```

#### 6. For Each (Iterator) Node (`iterator`)
> **Loop node**. Iterates over an array field and spawns parallel executions for downstream nodes.

| Property | Description |
|----------|-------------|
| Config | `arrayField` — Path to array in input data |
| System Action | `SPAWN_ITERATOR` — Creates one job per array item |

**Logic Flow:**
```
Input Data → Extract array from field → For each item: enqueue next node with item as input
```

> ⚠️ **Warning:** High-volume arrays can create many jobs. Production use should include batching.

#### 7. Delay Node (`delay`)
> **Pauses execution** for a configured duration before proceeding.

| Property | Description |
|----------|-------------|
| Config | `delayMs` — Milliseconds to wait (default: 1000, max: 300000) |
| Config (alt) | `delaySeconds` — Seconds to wait (converted to ms) |
| System Action | `DELAY` — Re-queues the same node with a BullMQ delay |

**Logic Flow:**
```
First execution → Return DELAY system action → Worker re-queues with delay
→ After delay: Resume execution → Proceed to next nodes
```

#### 8. Error Handler Node (`error_handler`)
> **Catches errors** from upstream nodes connected via `error` edge handles.

| Property | Description |
|----------|-------------|
| Input | Receives `{ error, failedNodeId, originalInput }` from failed nodes |
| Purpose | Logs errors, performs cleanup, or routes to recovery paths |

**Error Routing Flow:**
```
Node Fails → Check for 'error' sourceHandle edges → If found: route to Error Handler
                                                   → If not found: apply errorStrategy (FAIL/CONTINUE)
```

#### 9. Generic Action (Fallback)
> **Default executor** for unconfigured action nodes. Simulates 200ms of processing.

### Execution Policies (Per-Node)

Each node can define an `executionPolicy` in its configuration:

| Policy | Type | Description | Limit |
|--------|------|-------------|-------|
| `retryCount` | `number` | Number of retry attempts on failure | Max 10 |
| `timeout` | `number` | Maximum execution time in milliseconds | — |
| `errorStrategy` | `enum` | Behavior on final failure | `FAIL` or `CONTINUE` |

**Error Strategy Logic:**

| Strategy | Behavior |
|----------|----------|
| `FAIL` (default) | Stop the entire workflow. Mark execution as `FAILED`. |
| `CONTINUE` | Mark the node as `FAILED` but proceed to downstream nodes with `{ error, status: 'FAILED' }` as input. |

---

## ⚡ Execution Engine

### Trigger-to-Completion Flow

```
1. USER triggers via API          POST /api/executions/:workflowId/trigger
       │
2. SERVER validates               ├─ Find workflow + active version
       │                          ├─ Check singleton (409 if already running)
       │                          └─ Create WorkflowExecution (status: PENDING)
       │
3. SERVER enqueues                Push Trigger node job → Redis (BullMQ)
       │
4. WORKER consumes job            ├─ Transition execution PENDING → RUNNING
       │                          ├─ Find-or-create WorkflowExecutionStep
       │                          ├─ Publish 'step:start' event
       │                          ├─ Execute node logic (via Executor Registry)
       │                          ├─ Update step → COMPLETED
       │                          ├─ Publish 'step:complete' event
       │                          └─ Handle control flow:
       │                              ├─ DELAY     → Re-queue with delay
       │                              ├─ ITERATOR  → Spawn N jobs for each item
       │                              ├─ BRANCH    → Follow matching sourceHandle edges
       │                              └─ DEFAULT   → Follow all outgoing edges
       │
5. REPEAT for each downstream node
       │
6. FINALIZATION                   ├─ Check if all reachable nodes are terminal
                                  ├─ Determine final status (COMPLETED/FAILED)
                                  └─ Publish 'execution:complete' or 'execution:failed'
```

### Singleton Execution

The system enforces **one execution per workflow version** at a time:
- Before triggering, the server checks for any `RUNNING` or `PENDING` execution on the active version.
- If found, the trigger is rejected with **409 Conflict**.

### Error Handling Flow

```
Node Execution Fails
       │
       ├─► Has retries remaining?
       │      YES → BullMQ retries automatically (rethrow error)
       │      NO  → Last attempt:
       │              │
       │              ├─► Has 'error' edge? → Route to Error Handler node
       │              │
       │              ├─► errorStrategy === 'CONTINUE'?
       │              │      YES → Mark FAILED, pass error to downstream, continue
       │              │      NO  → Mark FAILED, halt workflow (execution → FAILED)
       │              │
       │              └─► errorStrategy === 'FAIL' (default)
       │                     Mark step FAILED → Mark execution FAILED → Publish event
```

### Real-Time Event System

```
WORKER ──publish──► Redis Pub/Sub (channel: 'workflow-events')
                          │
                    SERVER subscribes
                          │
                    Socket.IO emit to CLIENT
                          │
                    Redux dispatch updates UI
```

**Event Types:**

| Event | Data | Description |
|-------|------|-------------|
| `step:start` | `{ nodeId, status: 'RUNNING' }` | Node began execution |
| `step:complete` | `{ nodeId, status, output/error }` | Node finished (COMPLETED/FAILED) |
| `execution:complete` | `{ status: 'COMPLETED' }` | All nodes finished successfully |
| `execution:failed` | `{ status: 'FAILED', failedNodeId, error }` | Workflow failed |

### Execution Status State Machine

**WorkflowExecution:**
```
PENDING → RUNNING → COMPLETED
                  → FAILED
```

**WorkflowExecutionStep:**
```
PENDING → RUNNING → COMPLETED
                  → FAILED
                  → SKIPPED
```

---

## 📊 Data Models

### Entity Relationship

```
┌──────────┐       ┌──────────────────┐       ┌────────────────────┐
│   User   │       │    Workflow       │       │  WorkflowVersion   │
├──────────┤       ├──────────────────┤       ├────────────────────┤
│ id (UUID)│◄──────┤ ownerId          │       │ id (UUID)          │
│ email    │       │ id (UUID)        │──────►│ workflowId         │
│ password │       │ name             │       │ versionNumber      │
│ name     │       │ description      │       │ status (ENUM)      │
│ role     │       │ activeVersionId  ├──────►│ definition (JSON)  │
│ (ENUM)   │       └──────────────────┘       │ publishedAt        │
└──────────┘                                  └────────┬───────────┘
     │                                                 │
     │  actorId                                        │ workflowVersionId
     ▼                                                 ▼
┌──────────────┐                          ┌─────────────────────────┐
│  AuditLog    │                          │  WorkflowExecution      │
├──────────────┤                          ├─────────────────────────┤
│ id (UUID)    │                          │ id (UUID)               │
│ actorId      │                          │ workflowId              │
│ action       │                          │ workflowVersionId       │
│ entityType   │                          │ triggerType (ENUM)      │
│ entityId     │                          │ status (ENUM)           │
│ changes(JSON)│                          │ context (JSON)          │
└──────────────┘                          │ startedAt / completedAt │
                                          └───────────┬─────────────┘
                                                      │ executionId
                                                      ▼
                                          ┌─────────────────────────┐
                                          │ WorkflowExecutionStep   │
                                          ├─────────────────────────┤
                                          │ id (UUID)               │
                                          │ executionId             │
                                          │ nodeId (string)         │
                                          │ status (ENUM)           │
                                          │ input (JSON)            │
                                          │ output (JSON)           │
                                          │ error (TEXT)            │
                                          │ startedAt / completedAt │
                                          └─────────────────────────┘
```

### Enum Values

| Model | Field | Values |
|-------|-------|--------|
| User | `role` | `ADMIN`, `EDITOR`, `EXECUTOR`, `VIEWER` |
| WorkflowVersion | `status` | `DRAFT`, `ACTIVE`, `DEPRECATED` |
| WorkflowExecution | `triggerType` | `MANUAL`, `WEBHOOK`, `SCHEDULE` |
| WorkflowExecution | `status` | `PENDING`, `RUNNING`, `COMPLETED`, `FAILED` |
| WorkflowExecutionStep | `status` | `PENDING`, `RUNNING`, `COMPLETED`, `FAILED`, `SKIPPED` |

### Audit Log Actions

| Action | Entity Type | Trigger |
|--------|------------|---------|
| `CREATE_WORKFLOW` | Workflow | User creates a new workflow |
| `PUBLISH_VERSION` | WorkflowVersion | Draft is promoted to Active |
| `UPDATE_USER_ROLE` | User | Admin changes a user's role |
| `INVITE_USER` | User | Admin invites/creates a new user |

---

## 📂 Project Structure

```
workflow-builder/
├── client/                          # Frontend (Next.js 16)
│   └── src/
│       ├── app/
│       │   ├── page.tsx             # Landing page
│       │   ├── auth/                # Login / Register pages
│       │   ├── editor/              # Visual Workflow Editor page
│       │   └── (dashboard)/
│       │       ├── admin/           # Admin dashboard (ADMIN only)
│       │       │   ├── page.tsx     # KPI overview
│       │       │   ├── users/       # User management
│       │       │   ├── workflows/   # All workflows overview
│       │       │   ├── audit-logs/  # Audit trail
│       │       │   ├── settings/    # System settings
│       │       │   ├── realtime/    # Real-time monitoring
│       │       │   └── notifications/ # Notification center
│       │       └── dashboard/       # User dashboard (Non-Admin)
│       │           ├── page.tsx     # Workflow list
│       │           └── workflows/   # Workflow details
│       ├── components/
│       │   ├── admin/               # Admin-specific components
│       │   │   ├── AdminHeader.tsx   # Admin navbar with search
│       │   │   ├── AdminSidebar.tsx  # Admin navigation sidebar
│       │   │   ├── DashboardCharts.tsx # Analytics charts
│       │   │   ├── KPICard.tsx      # Metric display cards
│       │   │   └── NotificationPopover.tsx
│       │   ├── dashboard/           # Dashboard components
│       │   │   ├── DashboardHeader.tsx
│       │   │   ├── EmptyState.tsx
│       │   │   ├── LogoutButton.tsx
│       │   │   └── ViewerInfoBanner.tsx  # Read-only notice for VIEWER
│       │   ├── workflow/            # Editor components
│       │   │   ├── Header.tsx       # Editor toolbar (save, publish, run)
│       │   │   ├── canvas/          # React Flow canvas wrapper
│       │   │   ├── sidebar/         # Node palette sidebar
│       │   │   ├── inspector/       # Node configuration inspector
│       │   │   │   ├── InspectorPanel.tsx   # Main inspector with all node configs
│       │   │   │   ├── DelayConfig.tsx      # Delay node settings
│       │   │   │   ├── ForEachConfig.tsx    # Iterator node settings
│       │   │   │   ├── SwitchConfig.tsx     # Switch case configuration
│       │   │   │   └── TransformConfig.tsx  # Data transform mappings
│       │   │   ├── nodes/           # Custom React Flow node components
│       │   │   │   ├── BaseNode.tsx         # Shared node wrapper
│       │   │   │   ├── TriggerNode.tsx
│       │   │   │   ├── ActionNode.tsx
│       │   │   │   ├── ConditionNode.tsx
│       │   │   │   ├── SwitchNode.tsx
│       │   │   │   ├── DelayNode.tsx
│       │   │   │   ├── TransformNode.tsx
│       │   │   │   ├── IteratorNode.tsx
│       │   │   │   └── ErrorHandlerNode.tsx
│       │   │   └── panels/          # Execution & history panels
│       │   └── ui/                  # Reusable UI components
│       │       ├── Button.tsx
│       │       ├── Card.tsx
│       │       ├── Input.tsx
│       │       ├── Modal.tsx
│       │       ├── Toast.tsx
│       │       ├── ToastContainer.tsx
│       │       └── Logo.tsx
│       ├── lib/
│       │   ├── store/               # Redux store
│       │   │   ├── store.ts         # Store configuration
│       │   │   ├── hooks.ts         # Typed useSelector/useDispatch
│       │   │   └── slices/
│       │   │       ├── authSlice.ts       # Auth state, login/register thunks
│       │   │       ├── workflowSlice.ts   # Current workflow + version state
│       │   │       ├── executionSlice.ts  # Execution status, logs, history
│       │   │       ├── uiSlice.ts         # Sidebar, inspector, theme, toasts
│       │   │       └── nodeSlice.ts       # Available node type definitions
│       │   ├── rbac/                # Client-side RBAC
│       │   │   ├── roles.ts         # ROLE_CAPABILITIES map
│       │   │   ├── permissions.ts   # can() permission checker
│       │   │   └── guards.tsx       # <RequirePermission /> component
│       │   ├── socket.ts           # Socket.IO client setup
│       │   ├── routes.ts           # Route definitions
│       │   ├── auth.ts             # Auth utilities
│       │   └── utils.ts            # General utilities
│       ├── middleware.ts            # Next.js route protection middleware
│       ├── types/                   # TypeScript type definitions
│       └── services/                # API service functions
│
├── server/                          # Backend API (Express + TypeScript)
│   └── src/
│       ├── app.ts                   # Express app + server bootstrap
│       ├── config/                  # Environment config
│       ├── models/                  # Sequelize models
│       │   ├── index.ts             # DB connection + associations
│       │   ├── User.ts
│       │   ├── Workflow.ts
│       │   ├── WorkflowVersion.ts
│       │   ├── WorkflowExecution.ts
│       │   ├── WorkflowExecutionStep.ts
│       │   └── AuditLog.ts
│       ├── controllers/             # Route handlers
│       │   ├── AuthController.ts    # login, register, getMe
│       │   ├── WorkflowController.ts # CRUD, publish, validate
│       │   ├── ExecutionController.ts # trigger, history
│       │   └── AdminController.ts   # dashboard stats, users, audit
│       ├── middleware/              # Express middleware
│       │   ├── auth.ts              # JWT authentication
│       │   ├── rbac.ts              # Role-based guards
│       │   ├── ownership.ts         # Workflow ownership check
│       │   └── audit.ts             # Audit log utility
│       ├── routes/                  # Route definitions
│       │   ├── authRoutes.ts
│       │   ├── workflowRoutes.ts
│       │   ├── executionRoutes.ts
│       │   └── adminRoutes.ts
│       ├── services/                # Business logic
│       │   ├── queue.ts             # BullMQ queue setup
│       │   └── pubsub.ts           # Redis pub/sub
│       ├── websocket/               # Socket.IO server
│       │   └── socket.ts
│       ├── migrations/              # DB schema migrations
│       ├── scripts/                 # Utility scripts (seeding, etc.)
│       └── types/                   # TypeScript types
│
├── worker/                          # Background Worker (BullMQ)
│   └── src/
│       ├── index.ts                 # Worker entry point
│       ├── config/                  # Environment config
│       ├── models/                  # Shared Sequelize models
│       ├── jobs/                    # BullMQ job processors
│       │   └── workflowWorker.ts    # Main job consumer
│       ├── services/
│       │   ├── execution.ts         # Core execution orchestration
│       │   ├── queue.ts             # Queue helper (addNodeJob)
│       │   ├── pubsub.ts           # Redis pub/sub publisher
│       │   └── nodeExecutors/       # Node logic implementations
│       │       ├── index.ts               # Executor registry
│       │       ├── types.ts               # Shared types
│       │       ├── triggerExecutor.ts
│       │       ├── conditionExecutor.ts
│       │       ├── switchExecutor.ts
│       │       ├── httpRequestExecutor.ts
│       │       ├── dataTransformerExecutor.ts
│       │       ├── forEachExecutor.ts
│       │       ├── delayExecutor.ts
│       │       ├── errorHandlerExecutor.ts
│       │       └── __tests__/             # Unit tests
│       └── scripts/                 # Worker utility scripts
│
├── docs/                            # Documentation
│   ├── frontend-structure.md
│   └── ui-style-documentation.md
│
├── docker-compose.yml               # MySQL + Redis + PhpMyAdmin
├── .gitignore
└── README.md                        # This file
```

---

## 🔌 API Reference

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | ❌ | Register a new user (default role: VIEWER) |
| `POST` | `/api/auth/login` | ❌ | Login and receive JWT token (24h expiry) |
| `GET` | `/api/auth/me` | ✅ | Get current authenticated user |

**Login Response:**
```json
{
  "user": { "id": "uuid", "name": "...", "email": "...", "role": "EDITOR" },
  "token": "eyJhbGci..."
}
```

---

### Workflows (`/api/workflows`)

All endpoints require: `Authorization: Bearer <token>`

| Method | Endpoint | Guard | Description |
|--------|----------|-------|-------------|
| `POST` | `/api/workflows` | `canEdit` | Create a new workflow (auto-creates v1 Draft) |
| `GET` | `/api/workflows` | `canView` | List workflows (ADMIN: all, others: owned only) |
| `GET` | `/api/workflows/:id` | `canView` | Get workflow details + current draft |
| `PUT` | `/api/workflows/:id/version` | `canEdit` + `ownership` | Save definition to current Draft |
| `POST` | `/api/workflows/:id/publish` | `canEdit` + `ownership` | Publish Draft → Active (validated) |
| `GET` | `/api/workflows/:id/versions` | `canView` | List all version history |
| `GET` | `/api/workflows/:id/executions/current` | `canView` | Get currently running/pending execution |
| `POST` | `/api/workflows/validate` | `canView` | Validate a workflow definition (dry-run) |

---

### Executions (`/api/executions`)

| Method | Endpoint | Guard | Description |
|--------|----------|-------|-------------|
| `POST` | `/api/executions/:workflowId/trigger` | `canExecute` | Trigger execution (singleton enforced) |
| `GET` | `/api/executions/:workflowId` | `canView` | Get execution history (latest 20) |

**Trigger Response:**
```json
{
  "message": "Execution triggered successfully",
  "executionId": "uuid",
  "status": "PENDING"
}
```

**Error (409 - Already Running):**
```json
{
  "error": "Concurrent execution limit reached",
  "message": "An execution is already running for this workflow version.",
  "executionId": "existing-uuid"
}
```

---

### Admin (`/api/admin`)

All endpoints require: `authenticate` + `isAdmin`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/overview` | Dashboard KPI stats (users, workflows, 24h executions, success rate, avg latency) |
| `GET` | `/api/admin/users` | List users (paginated, searchable) |
| `PATCH` | `/api/admin/users/:id/role` | Update user role (cannot change own role) |
| `POST` | `/api/admin/users/invite` | Create/invite a new user with specified role |
| `GET` | `/api/admin/workflows` | List all workflows with execution stats |
| `GET` | `/api/admin/audit-logs` | Paginated audit trail |
| `GET` | `/api/admin/system-health` | Service health checks (API, DB, Redis, Worker) |

**Dashboard Stats Response:**
```json
{
  "usersCount": 12,
  "workflowsCount": 5,
  "executionsCount24h": 34,
  "successRate": "92.0",
  "avgLatencyMs": 1250,
  "activeNodes": 5,
  "statusDistribution": [{ "status": "COMPLETED", "count": 85 }],
  "recentLogs": [{ "action": "PUBLISH_VERSION", "actor": { "name": "Admin" } }]
}
```

---

## ⚙️ Configuration

The project uses environment variables. Create a `.env` file at the root:

```env
# ──── Infrastructure ────
DB_HOST=localhost
DB_PORT=3307
DB_USER=thomson
DB_PASSWORD=password
DB_NAME=workflow_builder

REDIS_HOST=localhost
REDIS_PORT=6379

# ──── Server ────
PORT=3001
JWT_SECRET=your_super_secret_key_123

# ──── Client ────
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

---

## 🚦 Getting Started

### Option A: Run Without Docker (Recommended for Development)

#### Prerequisites

- **Node.js** v18+
- **MySQL** 8.0+ (running locally on port 3306)
- **Redis** (running locally on port 6379)

#### Quick Start

1. **Setup & Install Dependencies**
   ```bash
   scripts\setup.bat
   ```

2. **Configure Database**
   - Edit `server\.env` and set your MySQL password:
     ```
     DB_PASSWORD=your_mysql_password
     ```
   - Make sure database `workflow_builder` exists:
     ```sql
     CREATE DATABASE workflow_builder;
     ```

3. **Initialize Database**
   ```bash
   scripts\init-db.bat
   ```

4. **Start All Services**
   ```bash
   scripts\start.bat
   ```

#### Access the Application

| URL | Description |
|-----|-------------|
| `http://localhost:5175` | Client UI |
| `http://localhost:5065` | API Server |

#### Individual Service Control

```bash
scripts\start-server.bat   # Start server only
scripts\start-worker.bat  # Start worker only
scripts\start-client.bat  # Start client only
scripts\stop.bat          # Stop all services
```

---

### Option B: Run With Docker

### 2. Install Dependencies

```bash
# Client
cd client && npm install

# Server
cd ../server && npm install

# Worker
cd ../worker && npm install
```

### 3. Run Database Migrations

```bash
cd server
npm run migrate
```

### 4. (Optional) Seed Initial Data

```bash
cd server
npm run seed
```

### 5. Run Development Servers

Open **three terminals** and run concurrently:

**Terminal 1 — API Server:**
```bash
cd server
npm run dev
# → http://localhost:5065
```

**Terminal 2 — Worker:**
```bash
cd worker
npm run dev
# → Connects to Redis & MySQL
```

**Terminal 3 — Frontend:**
```bash
cd client
npm run dev
# → http://localhost:5175
```

### Access the Application

| URL | Description |
|-----|-------------|
| `http://localhost:5175` | Landing page |
| `http://localhost:5175/auth/login` | Login page |
| `http://localhost:5175/dashboard` | User dashboard |
| `http://localhost:5175/admin` | Admin dashboard |
| `http://localhost:5175/editor/:id` | Visual workflow editor |

---

## 🔗 WebSocket & Real-Time System

The application uses **Socket.IO** combined with **Redis Pub/Sub** to deliver real-time execution updates from the Worker to the Client without polling.

### Architecture

```
WORKER                         SERVER                          CLIENT
  │                              │                               │
  │ publishEvent()               │                               │
  ├──► Redis Pub/Sub ───────────►│                               │
  │    (channel:                  │ subClient.subscribe()         │
  │     'workflow-events')        │      │                        │
  │                               │      ▼                        │
  │                               │  Parse JSON event             │
  │                               │      │                        │
  │                               │  io.to(`execution:${id}`)     │
  │                               │     .emit(type, data) ──────►│
  │                               │                               │ Redux dispatch
  │                               │                               │ updateNodeStatus()
  │                               │                               │ addLog()
  │                               │                               │ finishExecution()
```

### Server-Side Socket.IO (`server/src/websocket/socket.ts`)

#### Authentication

Socket connections require a valid JWT token, passed via `socket.handshake.auth.token`:

```typescript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  const decoded = jwt.verify(token, config.jwtSecret);
  socket.user = decoded;
  next();
});
```

#### Room System

| Room Pattern | Purpose | Joined When |
|---|---|---|
| `user:{userId}` | Personal notifications per user | On socket connection (automatic) |
| `execution:{executionId}` | Real-time updates for a specific execution run | Client emits `join:execution` event |

#### Event Flow

1. Worker publishes events to Redis channel `workflow-events`.
2. Server subscribes to `workflow-events` via `subClient`.
3. On each message, Server parses the JSON and extracts `{ executionId, type, data }`.
4. Server emits the event to the Socket.IO room `execution:{executionId}`.
5. Only clients that joined that specific execution room receive the update.

### Client-Side Socket.IO (`client/src/lib/socket.ts`)

| Function | Description |
|---|---|
| `getSocket(token)` | Creates and returns a singleton Socket.IO client instance with JWT auth |
| `connectSocket()` | Manually connects the socket (lazy connection via `autoConnect: false`) |
| `disconnectSocket()` | Disconnects the socket without destroying the instance |
| `resetSocket()` | Fully destroys the socket instance (used on logout to reset with new token) |

**Connection lifecycle:**
```
Login → getSocket(token) → connectSocket() → join:execution(id) → listen for events
Logout → resetSocket() → [socket = null]
```

### Redis Pub/Sub (`server/src/services/pubsub.ts`)

| Client | Purpose |
|---|---|
| `pubClient` | Used by Worker to publish events to `workflow-events` channel |
| `subClient` | Used by Server to subscribe and forward events to Socket.IO rooms |

Both clients connect to the same Redis instance. The `connectRedis()` function initializes both concurrently on server startup.

---

## 🔔 Toast Notification System

The Toast system provides non-blocking, auto-dismissing notifications managed through Redux state.

### Architecture

```
User Action (Save/Publish/Error)
       │
       ▼
dispatch(addToast({ type, title, message, duration }))
       │
       ▼
Redux uiSlice.toasts[] ──► <ToastContainer />
       │                        │
       │                        ├── <Toast type="success" />
       │                        ├── <Toast type="error" />
       │                        └── <Toast type="warning" />
       │
       ▼ (after duration ms)
dispatch(removeToast(id))  ←── setTimeout auto-dismiss
```

### Toast Types & Styling

| Type | Icon | Color | Use Case |
|---|---|---|---|
| `success` | ✅ CheckCircle | Green (`border-green-500`) | Workflow saved, published successfully |
| `error` | 🛑 AlertOctagon | Red (`border-red-500`) | Save failed, publish validation error |
| `warning` | ⚠️ AlertTriangle | Yellow (`border-yellow-500`) | Concurrent execution conflict |
| `info` | ℹ️ Info | Blue (`border-blue-500`) | General information, status updates |

### Toast Properties

| Property | Type | Default | Description |
|---|---|---|---|
| `id` | `string` | Auto-generated (`Date.now()`) | Unique identifier for removal |
| `type` | `enum` | `'info'` | Visual style variant |
| `title` | `string?` | — | Optional bold heading |
| `message` | `string` | Required | Body text content |
| `duration` | `number` | `3000` | Auto-dismiss time in ms (0 = persistent) |

### Component Structure

| Component | Location | Responsibility |
|---|---|---|
| `Toast.tsx` | `client/src/components/ui/Toast.tsx` | Individual toast with icon, text, close button, and auto-dismiss timer |
| `ToastContainer.tsx` | `client/src/components/ui/ToastContainer.tsx` | Fixed-position wrapper (bottom-right) that renders all active toasts from Redux |
| `uiSlice.ts` | `client/src/lib/store/slices/uiSlice.ts` | Redux state management (`addToast`, `removeToast` actions) |

### Visual Behavior

- **Position**: Fixed bottom-right (`bottom-4 right-4`), `z-index: 100`
- **Animation**: Slide-in from right (`animate-in slide-in-from-right-full`)
- **Backdrop**: Glassmorphism effect (`backdrop-blur-xl bg-slate-900/90`)
- **Stacking**: Multiple toasts stack vertically with `gap-2`
- **Max width**: `max-w-sm` (24rem)

---

## 🏠 Landing Page

The landing page (`client/src/app/page.tsx`) serves as the public-facing entry point with a modern, dark-themed design.

### Page Sections

| # | Section | Description |
|---|---|---|
| 1 | **Hero** | Headline "Build Smarter Workflows Powered by AI", subtext, CTA buttons (Get Started → Register, View Demo), and a mock workflow editor visual on the right |
| 2 | **How It Works** | 3-step process cards: Design Visually → Connect Logic → Run & Monitor |
| 3 | **Key Features Grid** | 6 feature cards: Visual Builder, Version Control, Real-time Monitoring, RBAC Security, Custom Nodes, AI Integration |
| 4 | **Workflow Preview** | Full-width screenshot placeholder section with dark card container |
| 5 | **CTA** | Glassmorphism card with gradient top border: "Ready to automate your workflows?" → Get Started Today button |

### Design System

| Element | Style |
|---|---|
| Background | `bg-slate-950` with radial gradient overlay (`from-blue-900/20`) |
| Typography | Gradient text (`bg-clip-text bg-gradient-to-br from-white to-slate-400`) |
| Cards | Glassmorphism with `border-white/10`, hover lift (`hover:-translate-y-1`) |
| CTA Badge | Pill badge with pulse animation ("v2.0 is now live") |
| Animations | Pulse, hover scale, translate transitions |

### Layout Components

| Component | File | Description |
|---|---|---|
| `Navbar` | `client/src/components/Navbar.tsx` | Top navigation with logo and auth links |
| `Footer` | `client/src/components/Footer.tsx` | Bottom footer with links |
| `Button` | `client/src/components/ui/Button.tsx` | Reusable button with variants (primary, outline) and sizes |
| `Card` | `client/src/components/ui/Card.tsx` | Container card with glass variant support |

---

## 🔧 Scripts & Database Management

The server includes several utility scripts in `server/src/scripts/`:

### Available Scripts

| Script | Command | Purpose |
|---|---|---|
| `init_db.ts` | `npm run init-db` | Creates the `workflow_builder` database and grants privileges to user `thomson` |
| `migrate.ts` | `npm run migrate` | Runs all pending database migrations using Umzug + Sequelize |
| `migrate.ts --undo` | `npm run migrate:undo` | Reverts the last applied migration |
| `generate_token.ts` | `npm run generate-token` | Creates an ADMIN user (`admin@workflow.com` / `password123`) and writes a 30-day JWT to `token.txt` |
| `verify_backend_features.ts` | — | End-to-end verification of backend API features |
| `verify_p1.ts` | — | Phase 1 verification script |

### Migration System

Migrations are managed by **Umzug** (programmatic runner for Sequelize):

```
server/src/migrations/
└── *.ts           # Migration files (timestamped)
```

| Feature | Detail |
|---|---|
| **Storage** | `sequelize_meta` table tracks applied migrations |
| **Runner** | Umzug with `SequelizeStorage` |
| **Direction** | Forward (`up`) and backward (`down`) support |

### Database Initialization Flow

```
1. docker-compose up -d          # Start MySQL container
2. npm run init-db                # Create database + fix user permissions
3. npm run migrate                # Apply all migration files
4. npm run generate-token         # (Optional) Create admin user + JWT
5. npm run dev                    # Start server
```

---

## 🐳 Docker Compose Infrastructure

The `docker-compose.yml` defines 3 containerized services for local development:

### Services

| Service | Image | Container Name | Host Port | Internal Port | Purpose |
|---|---|---|---|---|---|
| **MySQL** | `mysql:8.0` | `workflow-db` | `3307` | `3306` | Primary relational database |
| **Redis** | `redis:alpine` | `workflow-redis` | `6379` | `6379` | Job queue (BullMQ) + Pub/Sub |
| **PhpMyAdmin** | `phpmyadmin/phpmyadmin` | `workflow-phpmyadmin` | `8081` | `80` | Web-based MySQL admin UI |

### MySQL Configuration

| Setting | Value |
|---|---|
| Root Password | `password` |
| Default Database | `workflow_builder` |
| Application User | `thomson` (password: `password`) |
| Auth Plugin | `mysql_native_password` |
| Restart Policy | `always` |
| Data Persistence | Named volume `mysql_data` → `/var/lib/mysql` |
| Health Check | `mysqladmin ping` (timeout: 20s, retries: 10) |

### Redis Configuration

| Setting | Value |
|---|---|
| Image | `redis:alpine` (lightweight) |
| Logging | Disabled (`driver: none`) — reduces noise in development |
| Persistence | None (ephemeral — data lost on restart) |

### Networking

All services are connected via `workflow-network` (bridge network), enabling inter-service communication using container names as hostnames:

```
Server → mysql:3306     (connects to MySQL using container hostname)
Server → redis:6379     (connects to Redis using container hostname)
PhpMyAdmin → mysql:3306 (connects to MySQL via PMA_HOST)
```

### Volume Persistence

| Volume | Mount Point | Purpose |
|---|---|---|
| `mysql_data` | `/var/lib/mysql` | Persists MySQL data across container restarts |

> ⚠️ **Note**: Redis runs without persistence. Queue jobs and pub/sub channels are ephemeral. Restarting Redis will lose any pending BullMQ jobs.

### Quick Commands

```bash
# Start all services
docker-compose up -d

# View running containers
docker-compose ps

# View MySQL logs
docker-compose logs mysql

# Stop all services (data preserved)
docker-compose down

# Stop and DELETE all data (full reset)
docker-compose down -v
```

---

## 🛡 Security Summary

| Layer | Mechanism | Implementation |
|-------|-----------|----------------|
| **Authentication** | JWT Bearer tokens (24h expiry) | `server/src/middleware/auth.ts` |
| **Authorization** | Role-based middleware guards | `server/src/middleware/rbac.ts` |
| **Ownership** | Resource ownership verification | `server/src/middleware/ownership.ts` |
| **Route Protection** | Next.js middleware (client-side) | `client/src/middleware.ts` |
| **UI Guards** | Component-level permission checks | `client/src/lib/rbac/guards.tsx` |
| **Password Hashing** | bcryptjs (10 salt rounds) | `server/src/controllers/AuthController.ts` |
| **Audit Trail** | All critical actions logged to DB | `server/src/middleware/audit.ts` |
| **Validation** | Pre-publish definition validation | `server/src/controllers/WorkflowController.ts` |

---

*Workflow Builder — Built with Next.js, Express, BullMQ, and React Flow.*
