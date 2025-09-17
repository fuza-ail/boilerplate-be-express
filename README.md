# SaaS Backend Architecture Documentation

## 1. Overview

This backend boilerplate is designed for building scalable SaaS applications using Node.js, Express, TypeScript. It includes:

- Modular, feature-based architecture
- PostgreSQL via Prisma ORM
- Redis caching & job queues
- Authentication (JWT, OAuth, Magic Link)
- Payment integrations (Stripe, LemonSqueezy)
- File storage (AWS S3)
- Email service (Resend)
- Zod DTOs for type-safe validation
- Logging & monitoring
- Code quality enforcement (ESLint, Prettier, Husky)
- CI/CD with GitHub Actions

## 2. High-Level Architecture

```text
Developer
   |
   v
[Code Commit & Push]
   |
   v
[Pre-commit Hooks: Husky + lint-staged + TypeScript check]
   |
   v
[GitHub Actions CI/CD Pipeline]
   |-- Linting, Formatting, Type-check
   |-- Tests (Unit & Integration)
   |-- Build & Deployment
   |
   v
[API Gateway / Express App]
   |-- Middlewares (Auth, Validation, Logging, Rate-limiting)
   |
   v
[Feature Modules / Domain Layer]
   |-- Controllers
   |-- Services
   |-- DTOs (Zod)
   |-- Types / Interfaces
   |
   v
[Data Layer & External Services]
   |-- PostgreSQL (Prisma)
   |-- Redis (Caching & Job Queues)
   |-- S3 (File Storage)
   |-- Stripe / LemonSqueezy (Payments)
   |-- Resend (Email)
   |-- Search / Indexing
   |
   v
[Background Jobs / Worker Layer]
   |-- BullMQ / Redis
   |-- Email Jobs
   |-- Payment Jobs
   |-- Analytics / Report Generation
```

## 3. Folder Structure

```bash
backend/
├─ src/
│  ├─ config/                 # Environment & service configs
│  │  ├─ db.ts
│  │  ├─ redis.ts
│  │  ├─ s3.ts
│  │  ├─ mailer.ts
│  │  ├─ auth.ts
│  │  ├─ payment.ts
│  │  └─ index.ts
│  │
│  ├─ modules/
│  │  ├─ auth/
│  │  │  ├─ auth.controller.ts
│  │  │  ├─ auth.service.ts
│  │  │  ├─ auth.routes.ts
│  │  │  ├─ auth.dto.ts
│  │  │  └─ auth.types.ts
│  │  │
│  │  ├─ user/
│  │  │  ├─ user.controller.ts
│  │  │  ├─ user.service.ts
│  │  │  ├─ user.routes.ts
│  │  │  ├─ user.dto.ts
│  │  │  └─ user.model.ts
│  │  │
│  │  ├─ payment/
│  │  │  ├─ payment.controller.ts
│  │  │  ├─ payment.service.ts
│  │  │  ├─ payment.routes.ts
│  │  │  └─ payment.dto.ts
│  │  │
│  │  ├─ files/
│  │  │  ├─ file.controller.ts
│  │  │  ├─ file.service.ts
│  │  │  ├─ file.routes.ts
│  │  │  └─ file.dto.ts
│  │  │
│  │  └─ notifications/
│  │      ├─ notification.service.ts
│  │      └─ notification.dto.ts
│  │
│  ├─ middlewares/
│  │  ├─ errorHandler.ts
│  │  ├─ authMiddleware.ts
│  │  ├─ validate.ts
│  │  ├─ rateLimiter.ts
│  │  └─ logging.ts
│  │
│  ├─ services/
│  │  ├─ resend.service.ts
│  │  ├─ stripe.service.ts
│  │  ├─ lemonsqueezy.service.ts
│  │  └─ search.service.ts
│  │
│  ├─ jobs/
│  │  ├─ emailJob.ts
│  │  ├─ paymentJob.ts
│  │  └─ analyticsJob.ts
│  │
│  ├─ prisma/
│  │  ├─ schema.prisma
│  │  └─ seed.ts
│  │
│  ├─ utils/
│  │  ├─ logger.ts
│  │  ├─ validator.ts
│  │  └─ helpers.ts
│  │
│  ├─ app.ts                  # Express app bootstrap
│  └─ server.ts               # Server entrypoint
│
├─ tests/
├─ scripts/
├─ .env
├─ package.json
├─ tsconfig.json
├─ .eslintrc.js
├─ .prettierrc
├─ .editorconfig
├─ .husky/
├─ lint-staged.config.js
├─ commitlint.config.js
├─ .github/
│  └─ workflows/ci-cd.yml    # GitHub Actions CI/CD workflow
└─ README.md
```

## 4. Layer Responsibilities

### A. API Gateway / Express App

- Entry point for HTTP requests
- Applies global middlewares:
  - Authentication & session
  - Request validation
  - Logging & monitoring
  - Security & rate-limiting

### B. Modules / Domain Layer

- Feature-based organization
- Each module contains:
  - **Controller**: Handles HTTP requests/responses
  - **Service**: Business logic & orchestration
  - **DTOs**: Zod schemas for validation
  - **Types/Interfaces**: TypeScript typings

### C. Services / External Integrations

- Encapsulate third-party APIs
- Stripe, LemonSqueezy, Resend, S3, Search
- Keeps domain modules decoupled & testable

### D. Data Layer

- Prisma ORM + PostgreSQL
- Redis for caching, session, rate-limiting
- S3 for file storage
- Optional: Meilisearch / Elasticsearch

### E. Background Jobs

- BullMQ + Redis queue
- Handles asynchronous tasks:
  - Emails
  - Payment processing
  - Analytics & reports

### F. Code Quality Layer

- ESLint, Prettier for consistent code
- Husky + lint-staged for pre-commit checks
- TypeScript type checking
- Optional: Commitlint for conventional commits
- EditorConfig for editor consistency

### G. CI/CD

- GitHub Actions workflow:
  - Lint, format, type-check
  - Run tests
  - Build project
  - Deploy to staging/production

### H. Caching Strategy

- Redis caches:
  - User sessions & auth tokens
  - Frequently accessed user data
  - Checkout/payment sessions
  - Dashboard analytics
  - S3 pre-signed URLs
- TTL applied to prevent stale data

## 5. Benefits

- **Scalable & Modular**: Easy to extend modules
- **Type-Safe & Reliable**: TypeScript + Zod ensures correctness
- **Maintainable**: Clear separation of concerns
- **Production Ready**: Logging, monitoring, background jobs, payments
- **Developer-Friendly**: Preconfigured code quality tools
- **Automated CI/CD**: Ensures reliable deployments
- **Reusable Boilerplate**: Can spawn multiple SaaS apps quickly
