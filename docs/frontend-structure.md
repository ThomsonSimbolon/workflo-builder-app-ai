# Frontend Folder Structure & Guidelines

This document outlines the organization of the Next.js frontend application (`client/`).

## Directory Structure

```plaintext
client/
├── public/                     # Static assets
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Authentication routes group
│   │   │   ├── login/          # Login page
│   │   │   └── layout.tsx      # Auth layout
│   │   ├── (dashboard)/        # Main dashboard routes group
│   │   │   ├── workflows/      # Workflow management
│   │   │   ├── execution/      # Execution monitoring
│   │   │   └── page.tsx        # Dashboard home
│   │   ├── editor/             # Workflow Editor
│   │   │   └── [workflowId]/   # Editor for specific workflow
│   │   │       └── page.tsx    # Editor canvas page
│   │   ├── api/                # Next.js API Routes (if needed for proxy)
│   │   ├── layout.tsx          # Root layout with Providers
│   │   └── page.tsx            # Landing page (redirect to dashboard)
│   ├── components/
│   │   ├── ui/                 # Reusable UI components (Button, Input, etc.)
│   │   ├── layout/             # Layout components (Sidebar, TopBar)
│   │   ├── workflow/           # Workflow-specific components
│   │   │   ├── canvas/         # React Flow canvas wrapper
│   │   │   ├── nodes/          # Custom Node Components
│   │   │   │   ├── TriggerNode.tsx
│   │   │   │   ├── ActionNode.tsx
│   │   │   │   └── BaseNode.tsx
│   │   │   ├── sidebar/        # Node Library Sidebar
│   │   │   └── inspector/      # Node Properties Inspector
│   │   ├── execution/          # Execution visualization components
│   │   └── shared/             # Shared components across features
│   ├── hooks/                  # Custom React hooks
│   ├── lib/
│   │   ├── api.ts              # API client (Axios/Ky)
│   │   ├── store.ts            # Redux Store configuration
│   │   ├── slices/             # Redux Slices
│   │   │   ├── authSlice.ts    # Authentication state
│   │   │   ├── workflowSlice.ts# Workflow editor state
│   │   │   ├── uiSlice.ts      # UI state (sidebar open, theme)
│   │   │   └── executionSlice.ts # Live execution data
│   │   └── utils.ts            # Utility functions (cn, date format)
│   ├── types/                  # TypeScript definitions
│   │   ├── workflow.ts         # Workflow strict types
│   │   ├── execution.ts        # Execution & Event types
│   │   └── api.ts              # API Response types
│   └── styles/
│       └── globals.css         # Global styles (Tailwind base)
├── tailwind.config.ts          # Tailwind configuration (Glassmorphism theme)
└── next.config.mjs             # Next.js configuration
```

## State Management Strategy

1.  **Redux Toolkit**: Used for global state that persists across components.
    *   `auth`: User session, token.
    *   `workflow`: Current workflow metadata (ID, version), unsaved changes status.
    *   `ui`: Sidebar visibility, active panels, modals.
    *   `execution`: Realtime execution status map (Node ID -> Status), logs.

2.  **React Flow Internal State**: Used for the visual graph (nodes position, connections).
    *   We sync React Flow changes *to* Redux/Backend on save, but keep transient drag/drop state local to React Flow for performance.

3.  **React Query (TanStack Query)**: (Optional/Future) For server state caching (fetching lists of workflows). For now, simple `useEffect` + Redux or direct API calls in Server Components will suffice.

## Styling Guidelines (Glassmorphism)

*   **Backgrounds**: Use `bg-slate-900` or `bg-gray-950` as base.
*   **Panels**: Use `bg-white/5` or `bg-slate-800/50` with `backdrop-blur-md`.
*   **Borders**: `border-white/10` for subtle separation.
*   **Active Elements**: `ring-2 ring-blue-500/50` or `shadow-[0_0_15px_rgba(59,130,246,0.5)]`.
*   **Text**: `text-slate-200` primary, `text-slate-400` secondary.

## Key Libraries
*   `reactflow`: Graph visualization.
*   `@reduxjs/toolkit` + `react-redux`: Global state.
*   `lucide-react`: Icons.
*   `clsx` + `tailwind-merge`: Class name utility (`cn`).
