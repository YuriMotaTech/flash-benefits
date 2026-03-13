## Flash Benefits

Full-stack learning project simulating a flexible corporate benefits platform inspired by Flash.  
Built with **NestJS**, **Next.js**, **MongoDB**, **Redis** and **BullMQ**, focusing on clean architecture, event-driven patterns and high-quality frontend flows.

### Goals

- Demonstrate strong TypeScript skills across backend and frontend.
- Practice DDD-inspired design for a benefits domain (companies, employees, cards, transactions).
- Explore event-driven architecture with queues (BullMQ) and caching (Redis).
- Provide a portfolio-ready public repository with good tests, documentation and DX.

### High-level Architecture

- `backend/` – NestJS codebase, structured in layers (domain, application, infrastructure) and multiple services (API gateway, core benefits, notifications).
- `frontend/` – Next.js App Router application with separate admin and employee areas.
- `docs/` – Domain and technical documentation (context, architecture diagrams, trade-offs).

### Getting Started (preview)

> Detailed instructions will live here as the project evolves.

Basic idea:

```bash
git clone git@github.com:YuriMotaTech/flash-benefits.git
cd flash-benefits

# Install dependencies per package
cd backend && npm install
cd ../frontend && npm install

# Start services with Docker Compose (to be wired)
docker compose up
```

