# Commit Plan – Flash Benefits

This document describes the initial plan for how to structure commits in this
repository. The goal is to keep each step small, reviewable and aligned with
the learning objectives of the project.

## Phase 0 – Bootstrap (done)

1. **chore: bootstrap flash-benefits monorepo**
   - Monorepo structure under `node/flash-benefits`.
   - Root files: `.gitignore`, `Makefile`, `package.json`, `README.md`.
   - `backend/` and `frontend/` folders with minimal configs (TypeScript,
     Nest-like layout, Next.js app router), `docker-compose.yml`,
     `.env.example` files and `docs/` folder.

## Phase 1 – Backend core (domain + API)

2. **feat(backend): add domain entities with tdd**
   - Add aggregates and value objects in `backend/libs/domain`:
     `Company`, `Employee`, `Card`, `Transaction`, policies and balances.
   - Implement invariants:
     - Transaction cannot exceed available category balance.
     - Daily/monthly limits respected.
     - Card only usable if company and card are active.
   - Add unit tests covering these invariants (TDD style).

3. **feat(backend): add application use cases**
   - Add use cases in `backend/libs/application`:
     - Create company and policies.
     - Register employee and issue card.
     - Get card balance by category.
     - Process purchase (sync validation, async post-processing hook).
   - Unit tests for each use case, mocking repositories.

4. **feat(backend): add infrastructure repositories and wiring**
   - Implement Mongo/Redis repositories in `backend/libs/infrastructure`.
   - Add configuration modules for Mongo and Redis.
   - Wire domain + application + infrastructure into `api-gateway` (Nest
     modules).

5. **feat(api): expose balance and transaction endpoints**
   - Controllers and DTOs for:
     - `GET /cards/:id/balance`
     - `POST /cards/:id/transactions`
   - Basic validation and error handling.
   - Integration tests for these critical endpoints.

## Phase 2 – Events and notifications

6. **feat(backend): add bullmq queues and events**
   - Configure BullMQ queues for transaction processing/notifications.
   - Emit events from the core use cases when a transaction is completed.
   - Tests for enqueueing events.

7. **feat(backend): add notifications service**
   - Implement the `notifications` app to consume queues.
   - Simulate sending emails/notifications (logs or DB records).
   - Wire queues in `docker-compose.yml` and, optionally, Bull Board.

## Phase 3 – Frontend admin/employee flows

8. **feat(frontend): add admin and employee shells**
   - Create `app/admin` and `app/employee` routes and layouts.
   - Setup React Query, Zustand and Styled-components.

9. **feat(frontend): implement admin flows**
   - Admin dashboard with list of employees and aggregate balances.
   - Forms for creating employees and triggering monthly reload.

10. **feat(frontend): implement employee flows**
    - Employee dashboard with category balance cards.
    - Transactions list and “new purchase” modal wired to backend.

## Phase 4 – UX, quality and docs

11. **feat(frontend): improve ux and responsiveness**
    - Loading skeletons, toasts, empty states.
    - Responsive layout and basic accessibility improvements.

12. **chore: add tests, ci and documentation**
    - Strengthen test coverage on backend and frontend.
    - Add Husky + lint-staged and GitHub Actions workflow.
    - Update `README.md`, `docs/CONTEXT-PROJECT.md`, `docs/architecture.md`
      and `docs/tradeoffs.md`.

