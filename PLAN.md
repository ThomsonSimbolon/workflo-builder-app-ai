# Enterprise-Grade Implementation Plan: Workflow Builder

## Overview
Transformasi Workflow Builder dari MVP ke enterprise-grade dengan fokus pada security, reliability, dan user experience.

---

## Phase 1: Security Hardening (HIGH Priority)

### 1.1 Rate Limiting Implementation

**Files to create:**
- `server/src/middleware/rateLimit.ts`

**Files to modify:**
- `server/src/app.ts`

**Implementation:**
```typescript
// Rate limit rules:
- Auth routes: 5 requests/minute per IP (brute force protection)
- API routes: 100 requests/minute per user
- Execution trigger: 10 requests/minute per workflow
- Admin routes: 50 requests/minute per user
```

**Steps:**
1. Install `express-rate-limit` dan `rate-limit-redis`
2. Create rate limit middleware dengan Redis store
3. Apply different limits ke different route groups
4. Add rate limit headers (X-RateLimit-*)
5. Add custom error response for rate limited requests

### 1.2 Input Sanitization

**Files to create:**
- `server/src/utils/sanitize.ts`
- `server/src/utils/validation.ts`

**Files to modify:**
- `server/src/controllers/*.ts`
- `server/src/models/*.ts`

**Implementation:**
1. Create sanitization utility:
   - Strip HTML tags dari text inputs
   - Escape SQL special characters (already handled by Sequelize)
   - Validate UUID format for all ID parameters
   - Sanitize JSON body size (max 1MB)

2. Add Zod validation schemas untuk:
   - User registration/login
   - Workflow creation/update
   - Workflow definition structure
   - Execution trigger payload

3. Update all controllers untuk use validation schemas

### 1.3 Security Headers

**Files to modify:**
- `server/src/app.ts`

**Implementation:**
Add Helmet.js middleware:
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security
- X-XSS-Protection

---

## Phase 2: Error Handling & Reliability (MEDIUM Priority)

### 2.1 Server-Side Error Boundaries

**Files to create:**
- `server/src/middleware/errorHandler.ts`

**Files to modify:**
- `server/src/app.ts`
- `server/src/controllers/*.ts`

**Implementation:**
1. Create centralized error handler middleware:
   - Log full error dengan stack trace
   - Return sanitized error response (no internal details to client)
   - Track error metrics

2. Create custom error classes:
   - ValidationError
   - NotFoundError
   - UnauthorizedError
   - ForbiddenError
   - RateLimitError

3. Update all controllers untuk use these error classes

### 2.2 Client-Side Error Boundaries

**Files to create:**
- `client/src/components/ErrorBoundary.tsx`
- `client/src/components/ErrorFallback.tsx`

**Files to modify:**
- `client/src/app/layout.tsx`
- `client/src/app/*/layout.tsx`
- `client/src/components/Providers.tsx`

**Implementation:**
1. Create generic ErrorBoundary component
2. Create specific ErrorFallback UIs:
   - Full page crash recovery
   - Component-level recovery
   - Toast notification for non-critical errors
3. Wrap critical sections:
   - Layout components
   - Page components
   - Critical UI components

### 2.3 API Error Response Standardization

**Files to modify:**
- `server/src/controllers/*.ts`

**Implementation:**
Standard error response format:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human readable message",
    "details": [] // Only in dev mode
  }
}
```

---

## Phase 3: Testing Infrastructure (MEDIUM Priority)

### 3.1 Jest Setup

**Files to create:**
- `client/jest.config.ts`
- `client/jest.setup.ts`
- `client/src/__tests__/utils.test.ts`
- `client/src/__tests__/components/*.test.tsx`
- `client/src/__tests__/lib/*.test.ts`

**Files to modify:**
- `client/package.json`

**Implementation:**
1. Install Jest dependencies
2. Configure Jest for Next.js/React
3. Add test scripts to package.json
4. Create utility tests (cn, validateWorkflow)
5. Create component snapshot tests
6. Create Redux slice tests

### 3.2 Playwright Setup

**Files to create:**
- `client/playwright.config.ts`
- `client/tests/e2e/auth.spec.ts`
- `client/tests/e2e/workflow-editor.spec.ts`
- `client/tests/e2e/admin.spec.ts`

**Files to modify:**
- `client/package.json`

**Implementation:**
1. Install Playwright
2. Configure test environment
3. Create E2E test suites:
   - Authentication flows (login, register, logout)
   - Workflow CRUD operations
   - Admin dashboard functionality
4. Setup CI integration

### 3.3 Server Integration Tests

**Files to create:**
- `server/src/__tests__/routes/*.test.ts`
- `server/src/__tests__/controllers/*.test.ts`
- `server/src/__tests__/setup.ts`

**Files to modify:**
- `server/package.json`

---

## Phase 4: Feature Enhancements (MEDIUM Priority)

### 4.1 Workflow Import/Export

**Files to create:**
- `server/src/controllers/ImportExportController.ts`
- `server/src/routes/importExportRoutes.ts`
- `client/src/lib/exportWorkflow.ts`
- `client/src/lib/importWorkflow.ts`
- `client/src/components/modals/ImportModal.tsx`
- `client/src/components/modals/ExportModal.tsx`

**Files to modify:**
- `client/src/app/editor/[workflowId]/page.tsx`
- `client/src/app/(dashboard)/dashboard/workflows/page.tsx`

**Implementation:**
1. Server-side:
   - Export: Serialize workflow definition + metadata to JSON
   - Import: Validate and deserialize JSON, create new workflow

2. Client-side:
   - Download as .workflow.json file
   - Upload and preview before import
   - Handle version compatibility

### 4.2 Theme System

**Files to create:**
- `client/src/lib/theme-provider.tsx`
- `client/src/lib/themes.ts`
- `client/src/components/theme-toggle.tsx`

**Files to modify:**
- `client/src/app/globals.css`
- `client/tailwind.config.ts`
- `client/src/components/Navbar.tsx`

**Implementation:**
1. Create theme context and provider
2. Define light/dark theme tokens
3. Persist theme preference in localStorage
4. Add theme toggle button in UI
5. Update all components untuk use theme variables

### 4.3 Mobile Responsiveness

**Files to modify:**
- `client/src/app/globals.css`
- Multiple component files

**Implementation:**
1. Add responsive breakpoints untuk:
   - Dashboard pages
   - Workflow list views
   - Sidebar (collapsible on mobile)
   - Canvas (touch gestures)
2. Add mobile-specific navigation
3. Improve touch interactions for workflow editor

---

## Phase 5: Performance & Monitoring (LOW Priority)

### 5.1 Performance Monitoring

**Files to create:**
- `server/src/middleware/performance.ts`
- `server/src/services/metrics.ts`

**Implementation:**
1. Add request duration tracking
2. Add memory/CPU usage monitoring
3. Add slow query logging
4. Setup metrics dashboard

---

## Implementation Order (Dependencies)

```
Phase 1 (Security) ─────────────────┐
    │                                │
    ▼                                │
Phase 2 (Error Handling) ◄───────────┘
    │
    ▼
Phase 3 (Testing) ───────────────────┐
    │                                │
    ▼                                │
Phase 4 (Features) ◄─────────────────┘
    │
    ▼
Phase 5 (Monitoring)
```

---

## Estimated Effort

| Phase | Tasks | Estimated Time |
|-------|-------|---------------|
| Phase 1: Security | 3 major tasks | 4-6 hours |
| Phase 2: Error Handling | 3 major tasks | 3-4 hours |
| Phase 3: Testing | 3 major tasks | 8-12 hours |
| Phase 4: Features | 3 major tasks | 6-8 hours |
| Phase 5: Monitoring | 1 major task | 2-3 hours |

**Total: 23-33 hours**

---

## Success Criteria

1. ✅ All API endpoints protected by rate limiting
2. ✅ All user inputs validated and sanitized
3. ✅ Zero internal error details exposed to clients
4. ✅ All critical flows have test coverage
5. ✅ Workflow import/export functional
6. ✅ Theme toggle working
7. ✅ Mobile-responsive dashboard

---

## Rollback Plan

Each phase creates a deployable checkpoint:
- Phase 1 complete → Security-hardened baseline
- Phase 2 complete → Production-ready error handling
- Phase 3 complete → Testable codebase
- Phase 4 complete → Feature-complete MVP
