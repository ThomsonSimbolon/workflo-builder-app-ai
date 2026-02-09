# Workflow Builder Server

This is the backend implementation for the Enterprise Workflow Builder.

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    Copy `.env.example` to `.env` and configure your database credentials.
    ```bash
    cp .env.example .env
    ```

3.  **Database:**
    Ensure MySQL is running and the database specified in `.env` exists. The server will automatically sync models (create tables) on startup in development mode.

## Running

*   **Development:**
    ```bash
    npx ts-node src/app.ts
    ```
    or add a script to `package.json`: `"dev": "ts-node src/app.ts"`

## Architecture

*   **Models:** Sequelize (MySQL)
*   **Auth:** JWT + RBAC (Middleware)
*   **API:** Express
*   **Versioning:** Strict immutable workflow versioning.

## API Endpoints

*   **Auth:** `/api/auth/register`, `/api/auth/login`
*   **Workflows:** `/api/workflows` (CRUD, Publish)
*   **Executions:** `/api/executions/:workflowId/trigger`
