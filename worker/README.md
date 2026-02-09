# Workflow Builder Worker

The Worker service is responsible for executing workflows asynchronously. It consumes jobs from a Redis queue (BullMQ) and processes them step-by-step.

## Setup

1.  **Install Dependencies:**
    ```bash
    npm install
    ```

2.  **Environment Variables:**
    The worker reads from the root `.env` file (via `../../.env`). Ensure Redis and Database credentials are set.

## Running

*   **Development:**
    ```bash
    npm run dev
    ```

*   **Production:**
    ```bash
    npm run build
    npm start
    ```

## Architecture

*   **Queue:** BullMQ (Redis)
*   **Database:** Accesses the same MySQL database as the Server using shared (copied) Sequelize models.
*   **Logic:**
    *   `src/index.ts`: Worker entry point.
    *   `src/jobs/workflowWorker.ts`: Job processor.
    *   `src/services/execution.ts`: Core execution logic (node traversal, status updates).
