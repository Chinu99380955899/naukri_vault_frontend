# NaukriVault — Single Source of Truth (Project Documentation)

> **Audience:** You (backend: Spring Boot + PostgreSQL + Redis, new-but-capable in Spring) and any teammate/AI generating the frontend.
> **Status:** Living document. This is the authoritative spec for product, architecture, data, APIs, and delivery.
> **Frontend reality check:** The React frontend already exists in this repo (`src/`). Its data shapes, routes, and the recruiter/candidate flows below are derived from that code so the backend you build will plug straight in. Today the frontend talks to a **mock API** in `src/services/api.js`; the goal is to swap that mock for the real backend defined here without changing the React components.

**Conventions used in this doc**
- API base path: `/api/v1`
- Auth: stateless **JWT** (access + refresh). "Auth" column = required role(s).
- IDs: `BIGINT` (DB) exposed as numbers/strings in JSON; public-facing slugs where useful.
- Money: salaries stored in **LPA** (lakhs per annum) as `NUMERIC` to match the frontend.
- Dates/times: `TIMESTAMPTZ` in DB, ISO-8601 in JSON.

---

## Table of Contents
1. [Project Overview](#1-project-overview)
2. [BRD — Business Requirements Document](#2-brd--business-requirements-document)
3. [Technology Stack & Justifications](#3-technology-stack--justifications)
4. [System Design & Scalable Architecture](#4-system-design--scalable-architecture)
5. [Database Schema (PostgreSQL)](#5-database-schema-postgresql)
6. [Complete API Specification](#6-complete-api-specification)
7. [Backend Structure (Spring Boot)](#7-backend-structure-spring-boot)
8. [Frontend Explanation](#8-frontend-explanation)
9. [Scrum Master Section — Sprint Planning](#9-scrum-master-section--sprint-planning)

---

## 1. Project Overview

### 1.1 Vision
NaukriVault is a modern, India-first job portal that connects **candidates** with **recruiters** through a fast, beautiful, and trustworthy experience. Candidates discover and apply to relevant jobs at zero cost; recruiters post jobs, search a candidate database, and manage their entire hiring pipeline (an ATS) from one dashboard.

### 1.2 Problem Statement
Job seekers face noisy, low-signal listings, opaque application status, and clunky UX. Recruiters juggle spreadsheets, scattered email threads, and slow shortlisting. NaukriVault solves both sides:
- **Candidates** get relevant search, one-click apply, saved jobs, and transparent application tracking.
- **Recruiters** get job management, an applicant pipeline (New → Shortlisted → Interview → Offer → Hired), candidate search, and hiring analytics.

### 1.3 Target Users
| Role | Description | Primary jobs-to-be-done |
|---|---|---|
| **Candidate** | Job seeker (fresher to senior) | Build profile, search/filter jobs, apply, save jobs, track applications, get alerts |
| **Recruiter** | Employer / TA / HR | Post & manage jobs, review applicants, move candidates through pipeline, search resume DB, view analytics |
| **Admin** | Platform operator | Moderate jobs & users, verify companies, view platform metrics, handle abuse reports |

### 1.4 Core Feature List — MVP vs. Future

**MVP (v1)**
- Email/password auth with roles (CANDIDATE, RECRUITER, ADMIN), JWT.
- Candidate profile (headline, skills, experience, education, expected CTC, notice period, resume upload).
- Job search with filters (keyword, location, work mode, salary band, department, experience) + sorting + pagination.
- Job detail page with "similar jobs".
- Apply to job (one application per candidate per job) + saved jobs.
- Candidate application tracking (Applied / Interviewing / Offered / Rejected).
- Recruiter: post/edit/pause/close/delete jobs.
- Recruiter ATS pipeline: move applicants across stages.
- Recruiter candidate search (resume database).
- Recruiter dashboard stats + hiring funnel.
- In-app notifications (new applicant, status change).
- Company profiles.

**Future (v2+)**
- Full-text & relevance search via OpenSearch/Elasticsearch; AI match scoring.
- Resume parsing (extract skills/experience from PDF).
- Email/SMS notifications via async workers + templates.
- Recommendations ("jobs for you", "candidates for this job").
- Recruiter billing/subscriptions & credits (Stripe/Razorpay).
- Employer branding pages, company reviews & ratings.
- Real-time chat between recruiter and candidate.
- Interview scheduling with calendar integration.
- Analytics dashboards, exports, and reporting.
- Mobile apps (React Native).

---

## 2. BRD — Business Requirements Document

### 2.1 Business Goals
| # | Goal | Success metric |
|---|---|---|
| G1 | Acquire candidates & recruiters | Weekly active users; recruiter signups |
| G2 | Drive applications | Applications per active job; apply conversion rate |
| G3 | Reduce time-to-hire | Median days from post → hire |
| G4 | Trust & quality | Verified companies %, spam-job rate < 1% |
| G5 | Monetization (v2) | Paid recruiter plans, resume-credit consumption |

### 2.2 Functional Requirements (FR)
| ID | Requirement |
|---|---|
| FR-1 | Users can register/login as candidate or recruiter; passwords hashed (BCrypt). |
| FR-2 | Candidates manage a profile (skills, experience, education, expected CTC, notice period, resume). |
| FR-3 | Candidates search/filter/sort/paginate jobs. |
| FR-4 | Candidates apply once per job and can save/unsave jobs. |
| FR-5 | Candidates view application status history. |
| FR-6 | Recruiters create, edit, pause, close, delete job posts (with draft state). |
| FR-7 | Recruiters view applicants per job and across all jobs. |
| FR-8 | Recruiters move applicants between pipeline stages. |
| FR-9 | Recruiters search the candidate database with filters. |
| FR-10 | Recruiters see dashboard stats (active jobs, applicants, interviews, hires, funnel). |
| FR-11 | System generates in-app notifications on key events. |
| FR-12 | Admins moderate users/jobs and verify companies. |
| FR-13 | Job views are counted; applicant counts are accurate. |

### 2.3 Non-Functional Requirements (NFR)
| Category | Requirement |
|---|---|
| **Performance** | p95 API latency < 300 ms for reads (cached), < 800 ms for search; job list first paint < 2 s. |
| **Scalability** | Stateless API horizontally scalable; target 10k concurrent users, 1M jobs, 10M applications without redesign. |
| **Availability** | 99.9% monthly; graceful degradation if Redis/search down. |
| **Security** | JWT auth, RBAC, BCrypt, input validation, OWASP Top 10 mitigations, rate limiting, HTTPS only, no secrets in code. |
| **Reliability** | DB backups + PITR; idempotent writes where relevant; transactions for multi-step writes. |
| **Observability** | Structured logs, request tracing, metrics (Actuator/Prometheus), health checks. |
| **Maintainability** | Layered architecture, DTO boundaries, tests (unit + slice + integration), DB migrations (Flyway). |
| **Compliance/Privacy** | PII minimization, soft-delete + data export/erasure path (v2), audit log for admin actions. |

### 2.4 User Roles & Permissions (RBAC)
| Capability | Candidate | Recruiter | Admin |
|---|:---:|:---:|:---:|
| Browse/search jobs & companies | ✅ | ✅ | ✅ |
| Manage own candidate profile | ✅ | — | ✅ |
| Apply / save jobs | ✅ | — | — |
| View own applications | ✅ | — | ✅ |
| Post/manage jobs | — | ✅ (own) | ✅ (any) |
| View applicants & move stages | — | ✅ (own jobs) | ✅ |
| Search candidate database | — | ✅ | ✅ |
| Recruiter dashboard/stats | — | ✅ | ✅ |
| Moderate users/jobs, verify companies | — | — | ✅ |
| Platform analytics | — | — | ✅ |

### 2.5 Key User Stories & Acceptance Criteria

> Format: **As a `<role>`, I want `<goal>` so that `<benefit>`.** Acceptance criteria use Given/When/Then.

**US-1 — Candidate registration**
As a candidate, I want to register with email/password so that I can apply to jobs.
- Given a unique email and valid password (≥8 chars), When I submit, Then an account is created with role CANDIDATE and I receive access+refresh tokens.
- Given an email already in use, When I submit, Then I get `409 Conflict`.
- Passwords are never stored in plaintext.

**US-2 — Job search with filters**
As a candidate, I want to filter jobs by keyword, location, work mode, salary, and experience so that I see relevant roles.
- Given filters in query params, When I call `GET /jobs`, Then results match all filters and are paginated (`page`, `size`, `total`).
- Given `sort=salary_desc`, Then results are ordered by `salary_max` descending.
- Given no results, Then `200` with empty `content[]`.

**US-3 — Apply to a job**
As a candidate, I want to apply once per job so that recruiters receive my application.
- Given I'm authenticated and haven't applied, When I `POST /jobs/{id}/apply`, Then an application is created with stage `NEW` and `201`.
- Given I already applied, Then `409 Conflict`.
- Given the job is closed, Then `422 Unprocessable Entity`.
- A notification is created for the job's recruiter.

**US-4 — Recruiter posts a job**
As a recruiter, I want to post a job so that candidates can find and apply.
- Given valid fields, When I `POST /jobs`, Then a job is created under my company with status `ACTIVE` (or `DRAFT`) and `201`.
- Validation: title required, `exp_min ≤ exp_max`, `salary_min ≤ salary_max`, ≥1 location.
- Only RECRUITER/ADMIN can create.

**US-5 — Recruiter moves applicant through pipeline**
As a recruiter, I want to move an applicant to another stage so that I can track hiring progress.
- Given I own the job, When I `PATCH /applications/{id}/stage` with a valid stage, Then the stage updates and `200`.
- A stage-change event is logged and the candidate is notified.
- Given I don't own the job, Then `403 Forbidden`.

**US-6 — Candidate tracks applications**
As a candidate, I want to see all my applications and their statuses so that I know where I stand.
- Given I'm authenticated, When I `GET /applications`, Then I see my applications with job summary + current stage + last update.

**US-7 — Recruiter searches candidates**
As a recruiter, I want to search candidates by skill/location/experience so that I can source talent.
- Given filters, When I `GET /search/candidates`, Then matching candidate profiles are returned (paginated), excluding private/blocked users.

**US-8 — Admin moderates a job**
As an admin, I want to flag/remove a spam job so that the platform stays trustworthy.
- Given a reported job, When I `PATCH /admin/jobs/{id}/moderate` with action `REMOVE`, Then the job becomes `REMOVED` and is hidden from search.

---

## 3. Technology Stack & Justifications

| Layer | Choice | Why (lead-developer rationale) |
|---|---|---|
| **Language/Runtime** | Java 21 (LTS) | Mature, strongly typed, huge ecosystem, great tooling; LTS for long support. |
| **Framework** | Spring Boot 3.x | Industry standard for backend APIs; convention-over-config, auto-config, embedded server, first-class security/data/validation/actuator. Lowers your ramp-up. |
| **Persistence** | Spring Data JPA + Hibernate | Removes boilerplate JDBC; you write interfaces, get queries. Entities map to tables cleanly. |
| **Primary DB** | **PostgreSQL 16** | See justification below. |
| **Cache / in-memory** | **Redis 7** | Caching, rate limiting, refresh-token/blacklist store, hot counters (job views), pub/sub for notifications. |
| **Auth** | Spring Security + **JWT** (access+refresh), BCrypt | Stateless auth scales horizontally (no server session affinity); RBAC via roles/authorities. |
| **DB migrations** | Flyway | Versioned, repeatable schema changes in source control — essential for teams. |
| **Validation** | Jakarta Bean Validation (`@Valid`) | Declarative request validation at the controller boundary. |
| **API docs** | springdoc-openapi (Swagger UI) | Auto-generated, testable API docs that stay in sync with code. |
| **Build** | Maven (or Gradle) | Dependency management + reproducible builds. |
| **Async/Queue** | Spring `@Async` + `ApplicationEvent` (MVP) → **RabbitMQ/Kafka** (v2) | Start simple (in-process events for notifications/emails); graduate to a broker when email/SMS/search-indexing volume grows or needs durability. |
| **Object storage** | S3-compatible (AWS S3 / MinIO) | Resumes & company logos don't belong in Postgres; store files in object storage, keep URLs in DB. |
| **Search (v2)** | OpenSearch/Elasticsearch | Postgres full-text is great for MVP; move to a search engine for relevance ranking & facets at scale. |
| **Frontend** | React 19 + Vite + Tailwind + React Router (already in repo) | Fast SPA, component-driven, matches existing codebase. |
| **Observability** | Spring Actuator + Micrometer/Prometheus + Grafana | Health, metrics, tracing without bolt-ons. |
| **Containerization** | Docker (+ Compose for local) | Reproducible envs; easy path to k8s later. |

### 3.1 Why PostgreSQL (vs MySQL / NoSQL) for this use case
A job portal is **relational and transactional**: users ↔ profiles ↔ applications ↔ jobs ↔ companies have strict foreign-key relationships and integrity rules (e.g., *one application per candidate per job*). That favors a relational DB. Among relational/NoSQL options:

- **vs NoSQL (MongoDB/DynamoDB):** Our core access patterns are joins and constraints (uniqueness, FKs, multi-table transactions for "apply + notify + count"). NoSQL would push that integrity into application code and risk inconsistency. NoSQL shines for schemaless, denormalized, massive-write workloads — not our MVP. We can still get document flexibility *inside* Postgres via `JSONB` (e.g., flexible profile extras) — best of both worlds.
- **vs MySQL:** Postgres has stronger SQL features we'll actually use:
  - **`JSONB`** with GIN indexing for semi-structured fields.
  - **Array types** + **`tsvector` full-text search** with GIN — good-enough search for MVP without a separate engine.
  - **`pg_trgm`** for fuzzy/ILIKE search on titles/skills.
  - Rich indexing (partial, expression, GIN/GiST), powerful window functions, and robust concurrency (MVCC).
  - Strict SQL standard compliance and transactional DDL.
- **Operational fit:** Mature replication (streaming read replicas), connection pooling (PgBouncer), and PITR backups — everything we need to scale reads and stay durable.

**Verdict:** PostgreSQL gives relational integrity + JSON/array/full-text flexibility + a clean scaling story. It is the right backbone; we layer Redis for speed and (later) a search engine for relevance.

---

## 4. System Design & Scalable Architecture

### 4.1 High-Level Architecture

```mermaid
flowchart TB
    subgraph Clients
        Web["React SPA (Vite/Tailwind)"]
        Mobile["Mobile (future)"]
    end

    CDN["CDN / Static hosting<br/>(SPA assets, images)"]
    LB["Load Balancer / API Gateway<br/>(TLS, routing, rate-limit edge)"]

    subgraph API["Spring Boot API (stateless, N instances)"]
        direction TB
        SEC["Security filter (JWT, RBAC)"]
        CTRL["Controllers (REST)"]
        SVC["Services (business logic)"]
        REPO["Repositories (Spring Data JPA)"]
    end

    subgraph Cache["Redis (cluster)"]
        RC["Cache: job lists, company profiles"]
        RL["Rate limiting counters"]
        RT["Refresh tokens / JWT blacklist"]
        CNT["Hot counters: job views"]
        PS["Pub/Sub: notifications fan-out"]
    end

    subgraph DB["PostgreSQL"]
        PGW["Primary (writes)"]
        PGR1["Read replica 1"]
        PGR2["Read replica 2"]
    end

    OBJ["Object Storage (S3/MinIO)<br/>resumes, logos"]
    MQ["Message broker (v2)<br/>RabbitMQ/Kafka"]
    WORK["Async workers<br/>email/SMS, search indexing"]
    SEARCH["Search engine (v2)<br/>OpenSearch"]

    Web --> CDN
    Web -->|HTTPS /api/v1| LB
    Mobile -->|HTTPS| LB
    LB --> API

    SEC --> CTRL --> SVC --> REPO
    SVC <--> RC
    SEC <--> RL
    SEC <--> RT
    SVC <--> CNT
    SVC --> PS

    REPO -->|writes| PGW
    REPO -->|reads| PGR1
    REPO -->|reads| PGR2
    PGW -->|streaming replication| PGR1
    PGW -->|streaming replication| PGR2

    SVC --> OBJ
    SVC --> MQ --> WORK
    WORK --> SEARCH
    SVC -. query .-> SEARCH
```

### 4.2 What Redis is used for (exactly)
| Use | How | Why |
|---|---|---|
| **Read cache** | Cache hot, read-heavy responses: job search pages, job detail, company profiles, recruiter stats. Key e.g. `jobs:search:{hash(filters)}`, TTL 30–120 s. Invalidate on job create/update. | Cuts DB load and latency dramatically; search/list endpoints are the hottest. |
| **Rate limiting** | Per-IP / per-user counters with `INCR` + `EXPIRE` (token bucket / fixed window) at the API filter. | Protect login, apply, and search from abuse/scraping. |
| **Refresh-token store / JWT denylist** | Store valid refresh tokens (or a denylist of revoked access tokens) with TTL = token lifetime. | JWT is stateless, but logout/rotation needs server-side revocation. |
| **Hot counters** | `INCR job:views:{id}` on each view; periodically flush to Postgres. | Avoid a DB write on every page view; batch them. |
| **Pub/Sub (notifications)** | Publish events; instances subscribed push to connected clients (SSE/WebSocket) and/or enqueue async work. | Real-time-ish notifications and decoupling. |
| **Distributed locks (occasional)** | `SET key val NX PX ttl` (Redlock-style) for one-off critical sections. | Prevent double-processing in scheduled jobs. |

> **Degradation rule:** if Redis is unavailable, the app **must still work** by hitting Postgres directly (cache is an optimization, not a source of truth).

### 4.3 How it scales
- **Stateless API + horizontal scaling:** No server-side HTTP session (JWT in header), so any instance handles any request. Add instances behind the load balancer to scale throughput.
- **Load balancing:** L7 LB (Nginx/ALB) terminates TLS, spreads traffic, does health checks, optional edge rate-limit.
- **Caching strategy:** Cache-aside (look-aside). Read → check Redis → on miss read DB → populate cache. Writes invalidate affected keys. Short TTLs for search; longer for slowly-changing company profiles.
- **Read replicas:** Route heavy read queries (search, browse) to replicas; writes go to primary. Use a routing datasource (e.g., `@Transactional(readOnly = true)` → replica). Accept mild replication lag for browse.
- **Connection pooling:** HikariCP in the app (bounded pool, e.g., 10–20 per instance). In front of Postgres, **PgBouncer** (transaction pooling) so many app instances don't exhaust DB connections.
- **DB scaling path:** vertical first (bigger primary), then read replicas, then partition large tables (`applications`, `notifications`) by time/range, then move search to OpenSearch.
- **Async offloading:** Push email/SMS/indexing to a broker + workers so request latency stays low.
- **Static/asset scaling:** Serve the SPA + images via CDN; API only handles data.

### 4.4 JWT authentication flow (for a Spring newcomer)

```mermaid
sequenceDiagram
    participant U as Browser (React)
    participant API as Spring Boot API
    participant R as Redis
    participant DB as PostgreSQL

    U->>API: POST /auth/login {email, password}
    API->>DB: find user by email
    API->>API: BCrypt.matches(password, hash)
    API->>R: store refresh token (TTL)
    API-->>U: 200 {accessToken (15m), refreshToken (7d)}
    Note over U: store tokens (memory + httpOnly cookie for refresh)

    U->>API: GET /applications (Authorization: Bearer access)
    API->>API: JwtFilter validates signature + expiry + role
    API->>DB: query applications for userId
    API-->>U: 200 data

    U->>API: POST /auth/refresh {refreshToken}
    API->>R: check token is valid/not revoked
    API-->>U: 200 {new accessToken}

    U->>API: POST /auth/logout
    API->>R: revoke refresh token
    API-->>U: 204
```

---

## 5. Database Schema (PostgreSQL)

### 5.1 Design notes
- Single `users` table holds auth + role; **profile data is split** into `candidate_profiles` and `recruiter_profiles` (1:1 with users) to keep concerns clean.
- **Lookups** (`skills`, `locations`, `departments`) are normalized so search/filtering is index-friendly; many-to-many via join tables.
- **One application per candidate per job** enforced by a unique constraint.
- Use `ENUM`-like check constraints or Postgres `ENUM` types for `role`, `job_status`, `application_stage`, `work_mode`.
- Flexible/rarely-queried extras can live in `JSONB` columns.

### 5.2 ER Diagram

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o| RECRUITER_PROFILES : has
    COMPANIES ||--o{ RECRUITER_PROFILES : employs
    COMPANIES ||--o{ JOBS : posts
    USERS ||--o{ JOBS : "posted_by"
    JOBS ||--o{ APPLICATIONS : receives
    USERS ||--o{ APPLICATIONS : "submitted_by (candidate)"
    APPLICATIONS ||--o{ APPLICATION_EVENTS : logs
    APPLICATIONS ||--o{ INTERVIEWS : schedules
    USERS ||--o{ SAVED_JOBS : saves
    JOBS ||--o{ SAVED_JOBS : "saved in"
    JOBS ||--o{ JOB_SKILLS : requires
    SKILLS ||--o{ JOB_SKILLS : "tagged"
    CANDIDATE_PROFILES ||--o{ CANDIDATE_SKILLS : has
    SKILLS ||--o{ CANDIDATE_SKILLS : "tagged"
    JOBS ||--o{ JOB_LOCATIONS : "in"
    LOCATIONS ||--o{ JOB_LOCATIONS : "covers"
    USERS ||--o{ NOTIFICATIONS : receives

    USERS {
        bigint id PK
        citext email UK
        varchar password_hash
        varchar role "CANDIDATE|RECRUITER|ADMIN"
        varchar status "ACTIVE|SUSPENDED|DELETED"
        boolean email_verified
        timestamptz created_at
        timestamptz updated_at
    }
    CANDIDATE_PROFILES {
        bigint user_id PK_FK
        varchar full_name
        varchar headline
        varchar phone
        varchar location
        numeric experience_years
        text summary
        varchar education
        numeric expected_salary_lpa
        int notice_period_days
        int profile_completion
        varchar avatar_url
        varchar resume_url
        jsonb extras
    }
    RECRUITER_PROFILES {
        bigint user_id PK_FK
        bigint company_id FK
        varchar full_name
        varchar designation
        varchar phone
        varchar plan "STARTER|PROFESSIONAL|ENTERPRISE"
        int resume_credits
    }
    COMPANIES {
        bigint id PK
        varchar name
        varchar slug UK
        varchar industry
        varchar website
        varchar headquarters
        int founded_year
        varchar size
        numeric rating
        int reviews_count
        text about
        boolean verified
        timestamptz created_at
    }
    JOBS {
        bigint id PK
        bigint company_id FK
        bigint posted_by FK
        varchar title
        varchar department
        text description
        varchar work_mode "OFFICE|HYBRID|REMOTE"
        numeric exp_min
        numeric exp_max
        numeric salary_min_lpa
        numeric salary_max_lpa
        int openings
        varchar status "DRAFT|ACTIVE|PAUSED|CLOSED|REMOVED"
        int views
        tsvector search_doc
        timestamptz created_at
        timestamptz expires_at
    }
    APPLICATIONS {
        bigint id PK
        bigint job_id FK
        bigint candidate_id FK
        varchar stage "NEW|SHORTLISTED|INTERVIEW|OFFER|HIRED|REJECTED"
        int rating
        int match_score
        text cover_note
        varchar resume_url
        timestamptz applied_at
        timestamptz updated_at
    }
    APPLICATION_EVENTS {
        bigint id PK
        bigint application_id FK
        varchar from_stage
        varchar to_stage
        bigint changed_by FK
        timestamptz created_at
    }
    INTERVIEWS {
        bigint id PK
        bigint application_id FK
        timestamptz scheduled_at
        varchar mode
        varchar location_or_link
        varchar status
    }
    SAVED_JOBS {
        bigint candidate_id PK_FK
        bigint job_id PK_FK
        timestamptz saved_at
    }
    SKILLS {
        bigint id PK
        citext name UK
    }
    JOB_SKILLS {
        bigint job_id PK_FK
        bigint skill_id PK_FK
    }
    CANDIDATE_SKILLS {
        bigint candidate_id PK_FK
        bigint skill_id PK_FK
    }
    LOCATIONS {
        bigint id PK
        varchar name UK
    }
    JOB_LOCATIONS {
        bigint job_id PK_FK
        bigint location_id PK_FK
    }
    NOTIFICATIONS {
        bigint id PK
        bigint user_id FK
        varchar type
        varchar title
        text body
        varchar link
        boolean is_read
        timestamptz created_at
    }
```

### 5.3 Key tables (fields, types, keys)

**users**
| Column | Type | Notes |
|---|---|---|
| id | `BIGINT GENERATED ALWAYS AS IDENTITY` | PK |
| email | `CITEXT` | UNIQUE, case-insensitive |
| password_hash | `VARCHAR(100)` | BCrypt |
| role | `VARCHAR(20)` | check in (CANDIDATE, RECRUITER, ADMIN) |
| status | `VARCHAR(20)` | default ACTIVE |
| email_verified | `BOOLEAN` | default false |
| created_at / updated_at | `TIMESTAMPTZ` | default now() |

**jobs**
| Column | Type | Notes |
|---|---|---|
| id | `BIGINT` IDENTITY | PK |
| company_id | `BIGINT` | FK → companies(id) |
| posted_by | `BIGINT` | FK → users(id) |
| title | `VARCHAR(150)` | required |
| department | `VARCHAR(80)` | |
| description | `TEXT` | |
| work_mode | `VARCHAR(10)` | OFFICE/HYBRID/REMOTE |
| exp_min / exp_max | `NUMERIC(4,1)` | years |
| salary_min_lpa / salary_max_lpa | `NUMERIC(6,2)` | LPA |
| openings | `INT` | default 1 |
| status | `VARCHAR(10)` | DRAFT/ACTIVE/PAUSED/CLOSED/REMOVED |
| views | `INT` | default 0 |
| search_doc | `TSVECTOR` | generated from title+description+skills |
| created_at | `TIMESTAMPTZ` | |
| expires_at | `TIMESTAMPTZ` | nullable |

**applications**
| Column | Type | Notes |
|---|---|---|
| id | `BIGINT` IDENTITY | PK |
| job_id | `BIGINT` | FK → jobs(id) |
| candidate_id | `BIGINT` | FK → users(id) |
| stage | `VARCHAR(12)` | NEW/SHORTLISTED/INTERVIEW/OFFER/HIRED/REJECTED |
| rating | `SMALLINT` | 0–5 |
| match_score | `SMALLINT` | 0–100 |
| applied_at / updated_at | `TIMESTAMPTZ` | |
| | | **UNIQUE(job_id, candidate_id)** |

### 5.4 Important indexes
```sql
-- Auth lookups
CREATE UNIQUE INDEX idx_users_email ON users (email);

-- Job browse/filter (most common): active jobs newest first
CREATE INDEX idx_jobs_status_created ON jobs (status, created_at DESC);
CREATE INDEX idx_jobs_company ON jobs (company_id);
CREATE INDEX idx_jobs_salary ON jobs (salary_max_lpa);
CREATE INDEX idx_jobs_exp ON jobs (exp_min, exp_max);

-- Full-text search on jobs (MVP search engine)
CREATE INDEX idx_jobs_search_doc ON jobs USING GIN (search_doc);
-- Fuzzy title/skill match
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_jobs_title_trgm ON jobs USING GIN (title gin_trgm_ops);

-- Many-to-many filter joins
CREATE INDEX idx_job_skills_skill ON job_skills (skill_id);
CREATE INDEX idx_job_locations_loc ON job_locations (location_id);
CREATE INDEX idx_candidate_skills_skill ON candidate_skills (skill_id);

-- Applications: per-job (recruiter view) and per-candidate (my apps)
CREATE INDEX idx_app_job ON applications (job_id);
CREATE INDEX idx_app_candidate ON applications (candidate_id);
CREATE INDEX idx_app_stage ON applications (job_id, stage);

-- Notifications: unread per user
CREATE INDEX idx_notif_user_unread ON notifications (user_id, is_read, created_at DESC);
```

> **Why these:** every index maps to a real query. `(status, created_at DESC)` powers the default job feed; GIN indexes power search; the unique `(job_id, candidate_id)` enforces "apply once" at the DB level (defense in depth, not just app logic).

---

## 6. Complete API Specification

> All paths are prefixed with `/api/v1`. Standard error envelope:
> ```json
> { "timestamp":"...", "status":409, "error":"Conflict", "message":"Already applied", "path":"/api/v1/jobs/5/apply" }
> ```
> Common codes: `400` validation, `401` no/invalid token, `403` wrong role/owner, `404` not found, `409` conflict, `422` business rule, `429` rate limited, `500` server.
> Pagination params: `?page=0&size=20&sort=field,dir`. List responses use `{ content:[], page, size, totalElements, totalPages }`.

### 6.1 Auth
| Method | Path | Auth | Request body | Success | Notes |
|---|---|---|---|---|---|
| POST | `/auth/register/candidate` | Public | `{firstName,lastName,email,phone,password}` | `201 {user, accessToken, refreshToken}` | role=CANDIDATE; `409` if email exists |
| POST | `/auth/register/recruiter` | Public | `{name,email,phone,company,role,password}` | `201 {user, tokens}` | role=RECRUITER; creates/links company |
| POST | `/auth/login` | Public | `{email,password}` | `200 {user, accessToken, refreshToken}` | `401` bad creds; rate-limited |
| POST | `/auth/refresh` | Public(+refresh) | `{refreshToken}` | `200 {accessToken}` | `401` if revoked/expired |
| POST | `/auth/logout` | Any | `{refreshToken}` | `204` | revokes token in Redis |
| GET | `/auth/me` | Any | — | `200 {id,email,role,profile}` | current principal |
| POST | `/auth/forgot-password` | Public | `{email}` | `202` | sends reset link (always 202) |
| POST | `/auth/reset-password` | Public | `{token,newPassword}` | `200` | `400` bad/expired token |
| POST | `/auth/verify-email` | Public | `{token}` | `200` | sets email_verified |

### 6.2 Profiles (Candidate & Recruiter)
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/profiles/me` | CANDIDATE | — | `200 {profile}` | own candidate profile |
| PUT | `/profiles/me` | CANDIDATE | `{fullName,headline,phone,location,experienceYears,summary,education,expectedSalaryLpa,noticePeriodDays}` | `200 {profile}` | partial allowed |
| POST | `/profiles/me/skills` | CANDIDATE | `{skill}` | `200 {skills[]}` | adds skill |
| DELETE | `/profiles/me/skills/{skill}` | CANDIDATE | — | `200 {skills[]}` | removes skill |
| POST | `/profiles/me/resume` | CANDIDATE | `multipart file` | `201 {resumeUrl}` | uploads to object storage |
| GET | `/candidates/{id}` | RECRUITER, ADMIN | — | `200 {candidate}` | resume DB detail |
| GET | `/recruiters/me` | RECRUITER | — | `200 {recruiter, company}` | recruiter+company |
| PUT | `/recruiters/me` | RECRUITER | `{fullName,designation,phone,company:{...}}` | `200 {recruiter}` | edits company profile |

### 6.3 Companies
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/companies` | Public | `?q=&page=&size=` | `200 {content[],...}` | list/search companies |
| GET | `/companies/{idOrSlug}` | Public | — | `200 {company}` | detail |
| GET | `/companies/{id}/jobs` | Public | `?page=&size=` | `200 {content[]}` | active jobs of company |
| POST | `/companies` | RECRUITER, ADMIN | `{name,industry,website,...}` | `201 {company}` | create (one per recruiter unless ADMIN) |
| PUT | `/companies/{id}` | RECRUITER(owner), ADMIN | `{...}` | `200 {company}` | update |

### 6.4 Jobs
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/jobs` | Public | `?q=&location=&workMode=&salaryMin=&salaryMax=&expMin=&expMax=&department=&sort=&page=&size=` | `200 {content[],...}` | search/filter/sort/paginate |
| GET | `/jobs/{id}` | Public | — | `200 {job}` | increments view counter (Redis) |
| GET | `/jobs/{id}/similar` | Public | — | `200 {jobs[]}` | by shared skills/dept |
| POST | `/jobs` | RECRUITER, ADMIN | `{title,department,locations[],workMode,expMin,expMax,salaryMin,salaryMax,openings,tags[],description,status}` | `201 {job}` | DRAFT or ACTIVE |
| PUT | `/jobs/{id}` | RECRUITER(owner), ADMIN | `{...same...}` | `200 {job}` | full edit |
| PATCH | `/jobs/{id}/status` | RECRUITER(owner), ADMIN | `{status}` | `200 {job}` | pause/resume/close/publish |
| DELETE | `/jobs/{id}` | RECRUITER(owner), ADMIN | — | `204` | soft delete; removes applicants link |
| GET | `/recruiter/jobs` | RECRUITER | `?status=&page=&size=` | `200 {content[]}` | my posted jobs |

### 6.5 Applications & Saved Jobs
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| POST | `/jobs/{id}/apply` | CANDIDATE | `{coverNote?}` | `201 {application}` | `409` if applied, `422` if closed |
| GET | `/applications` | CANDIDATE | `?status=&page=&size=` | `200 {content[]}` | my applications + job summary |
| GET | `/applications/{id}` | CANDIDATE(owner), RECRUITER(owner job), ADMIN | — | `200 {application}` | detail |
| GET | `/jobs/{id}/applications` | RECRUITER(owner), ADMIN | `?stage=&page=&size=` | `200 {content[]}` | applicants for a job |
| GET | `/recruiter/applications` | RECRUITER | `?jobId=&stage=&q=&page=&size=` | `200 {content[]}` | all applicants across my jobs (pipeline) |
| PATCH | `/applications/{id}/stage` | RECRUITER(owner), ADMIN | `{stage}` | `200 {application}` | logs event + notifies candidate |
| POST | `/applications/{id}/interviews` | RECRUITER(owner) | `{scheduledAt,mode,locationOrLink}` | `201 {interview}` | schedule interview |
| GET | `/me/saved-jobs` | CANDIDATE | — | `200 {jobs[]}` | saved list |
| POST | `/me/saved-jobs/{jobId}` | CANDIDATE | — | `201` | save |
| DELETE | `/me/saved-jobs/{jobId}` | CANDIDATE | — | `204` | unsave |

### 6.6 Search
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/search/jobs` | Public | `?q=&filters...` | `200 {content[]}` | full-text + filters (alias of `/jobs`) |
| GET | `/search/candidates` | RECRUITER, ADMIN | `?q=&location=&skill=&expMin=&expMax=&page=&size=` | `200 {content[]}` | resume DB search |
| GET | `/search/companies` | Public | `?q=` | `200 {content[]}` | company search |

### 6.7 Notifications
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/notifications` | Any | `?unread=&page=&size=` | `200 {content[], unreadCount}` | list |
| PATCH | `/notifications/{id}/read` | Any(owner) | — | `200` | mark one read |
| PATCH | `/notifications/read-all` | Any | — | `200` | mark all read |
| GET | `/notifications/stream` | Any | — | `200 text/event-stream` | SSE live push (optional) |

### 6.8 Recruiter Dashboard
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/recruiter/stats` | RECRUITER | — | `200 {activeJobs,totalApplicants,interviews,offers,hires,byStage,totalViews}` | dashboard + funnel (cacheable) |

### 6.9 Admin
| Method | Path | Auth | Request | Success | Notes |
|---|---|---|---|---|---|
| GET | `/admin/stats` | ADMIN | — | `200 {users,jobs,applications,...}` | platform metrics |
| GET | `/admin/users` | ADMIN | `?role=&status=&q=&page=` | `200 {content[]}` | user list |
| PATCH | `/admin/users/{id}/status` | ADMIN | `{status}` | `200` | suspend/activate |
| GET | `/admin/jobs` | ADMIN | `?status=&page=` | `200 {content[]}` | all jobs |
| PATCH | `/admin/jobs/{id}/moderate` | ADMIN | `{action}` | `200` | REMOVE/RESTORE |
| PATCH | `/admin/companies/{id}/verify` | ADMIN | `{verified}` | `200` | verify badge |

---

## 7. Backend Structure (Spring Boot)

### 7.1 Recommended package layout
```
com.naukrivault
├─ NaukriVaultApplication.java         # @SpringBootApplication entrypoint
├─ config/                             # cross-cutting configuration
│   ├─ SecurityConfig.java             # Spring Security filter chain, password encoder, CORS
│   ├─ JwtAuthFilter.java              # reads Bearer token, sets Authentication
│   ├─ RedisConfig.java                # RedisTemplate / cache manager
│   ├─ OpenApiConfig.java              # Swagger metadata
│   └─ WebConfig.java                  # CORS, interceptors
├─ common/                             # shared building blocks
│   ├─ exception/                      # GlobalExceptionHandler (@RestControllerAdvice), custom exceptions
│   ├─ dto/                            # ApiError, PageResponse<T>
│   └─ util/                           # helpers (slug, mappers)
├─ auth/
│   ├─ AuthController.java
│   ├─ AuthService.java
│   ├─ JwtService.java                 # create/validate tokens
│   └─ dto/                            # LoginRequest, RegisterRequest, TokenResponse
├─ user/
│   ├─ User.java (entity)              # @Entity
│   ├─ UserRepository.java             # extends JpaRepository<User, Long>
│   ├─ profile/                        # CandidateProfile, RecruiterProfile + repos + service + controller
├─ company/                            # Company entity, repo, service, controller
├─ job/                                # Job entity + JobSkill/JobLocation, repo, service, controller, JobSearchSpecification
├─ application/                        # Application entity, repo, service, controller, pipeline logic
├─ notification/                       # Notification entity, repo, service, controller, publisher/listener
├─ search/                            # search service (delegates to JPA/full-text now, OpenSearch later)
└─ admin/                             # AdminController, AdminService (moderation)
```
> **Tip:** organize **by feature** (package-per-domain as above) rather than one giant `controllers/` folder. It scales better and keeps related code together.

### 7.2 The layers and what each one does (Spring crash-course)
```mermaid
flowchart LR
    Req[HTTP Request] --> Filter[Security/JWT Filter]
    Filter --> C[Controller]
    C -->|DTO in| S[Service]
    S -->|domain ops| R[Repository]
    R -->|SQL via JPA/Hibernate| PG[(PostgreSQL)]
    S <-->|cache| Redis[(Redis)]
    S -->|DTO out| C --> Resp[HTTP Response JSON]
```

| Layer | Responsibility | Spring building blocks | Rule of thumb |
|---|---|---|---|
| **Controller** (`@RestController`) | HTTP boundary: parse request, validate (`@Valid`), call service, return DTO + status. **No business logic.** | `@GetMapping`, `@PostMapping`, `@RequestBody`, `@PathVariable`, `ResponseEntity` | Thin. Maps HTTP ↔ method calls. |
| **Service** (`@Service`) | Business logic, orchestration, transactions, caching, events. The "brain." | `@Transactional`, `@Cacheable`, `ApplicationEventPublisher` | Where rules live (e.g., "can't apply twice"). |
| **Repository** (`@Repository`) | Data access. You declare interfaces; Spring Data implements them. | `extends JpaRepository<T, ID>`, derived queries (`findByEmail`), `@Query`, `Specification` for dynamic filters | No business logic; just persistence. |
| **Entity/Model** (`@Entity`) | Java class mapped to a DB table by Hibernate. | `@Id`, `@GeneratedValue`, `@Column`, `@ManyToOne`, `@OneToMany`, `@Enumerated` | Mirrors the schema in section 5. |
| **DTO** | Shapes the JSON in/out, decoupled from entities. | plain records/classes + a mapper (MapStruct optional) | **Never expose entities directly** (prevents over-posting & leaking fields). |
| **Config** | Security, CORS, Redis, JWT, OpenAPI wiring. | `@Configuration`, `@Bean` | Set-and-forget infra. |

### 7.3 How an entity maps to PostgreSQL (worked example)
```java
@Entity
@Table(name = "jobs")
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // maps to BIGINT IDENTITY PK
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)                    // jobs.company_id FK
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(nullable = false, length = 150)
    private String title;

    @Enumerated(EnumType.STRING)                          // stored as text: ACTIVE/PAUSED/...
    @Column(length = 10)
    private JobStatus status;

    @Column(name = "salary_min_lpa", precision = 6, scale = 2)
    private BigDecimal salaryMinLpa;

    @ManyToMany
    @JoinTable(name = "job_skills",
        joinColumns = @JoinColumn(name = "job_id"),
        inverseJoinColumns = @JoinColumn(name = "skill_id"))
    private Set<Skill> skills = new HashSet<>();

    @Column(name = "created_at")
    private OffsetDateTime createdAt;
    // getters/setters
}
```
```java
public interface JobRepository extends JpaRepository<Job, Long>,
                                       JpaSpecificationExecutor<Job> {
    List<Job> findByStatusOrderByCreatedAtDesc(JobStatus status, Pageable pageable);
}
```
- `JpaRepository` gives you `save/findById/findAll/delete/...` for free.
- `JpaSpecificationExecutor` lets you build **dynamic filters** (the job search) by composing `Specification` predicates — perfect for "optional filters."
- **Flyway** owns the actual DDL (don't let Hibernate auto-create in prod: set `spring.jpa.hibernate.ddl-auto=validate`).

### 7.4 Security in one paragraph
`SecurityConfig` defines a `SecurityFilterChain`: permit `/auth/**` and public GETs, require auth elsewhere, and register `JwtAuthFilter` before the username/password filter. The filter validates the Bearer token (signature + expiry), loads the user's role, and sets the `Authentication` in the `SecurityContext`. Then `@PreAuthorize("hasRole('RECRUITER')")` (or ownership checks in the service) enforces RBAC per endpoint. Passwords use `BCryptPasswordEncoder`. CORS is configured to allow the SPA origin.

---

## 8. Frontend Explanation

### 8.1 Stack & where it lives
The frontend already exists in this repo: **React 19 + Vite + Tailwind CSS + React Router 7 + lucide-react** (`src/`). It is a single-page app (SPA) with two experiences sharing one design system:
- **Candidate site:** Home, Job Search, Job Detail, Company pages, Profile (applications, saved jobs), Login/Register.
- **Recruiter site (`/recruiter/*`):** Landing, Login/Register, Dashboard, Post Job, Manage Jobs, Applicants (ATS Kanban), Find Candidates, Settings.

### 8.2 Structure
```
src/
├─ main.jsx                      # app bootstrap + ThemeProvider
├─ App.jsx                       # routes; skips public navbar/footer on /recruiter/*
├─ index.css                     # Tailwind + design tokens (dark/light)
├─ context/
│   ├─ AuthContext.jsx           # candidate session (user, login, register, logout)
│   ├─ RecruiterContext.jsx      # recruiter session (separate storage/guard)
│   └─ ThemeContext.jsx          # light/dark/system
├─ services/
│   └─ api.js                    # ⭐ the single API client layer (today: mock + localStorage)
├─ data/                         # mock seed data (to be deleted once backend is live)
├─ components/                   # Navbar, Footer, LoadingSpinner, recruiter/ (Layout, modals)
└─ pages/                        # candidate pages + pages/recruiter/* dashboard pages
```

### 8.3 How the frontend talks to your backend (the key integration point)
Every network call already funnels through **one file: `src/services/api.js`**. Components never call `fetch` directly — they call functions like `fetchJobs()`, `applyToJob()`, `fetchApplicants()`, `updateApplicantStage()`. Right now those return mock data from `localStorage`. **To connect your backend, you only edit this one file** — the React pages stay unchanged.

Replace each mock function with a real HTTP call:
```js
// src/services/api.js  (after backend is ready)
const BASE = import.meta.env.VITE_API_URL + '/api/v1';   // .env: VITE_API_URL=http://localhost:8080

function authHeaders() {
  const t = localStorage.getItem('access_token');
  return t ? { Authorization: `Bearer ${t}` } : {};
}

async function http(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...authHeaders(), ...(opts.headers||{}) },
    ...opts,
  });
  if (res.status === 401) { /* try refresh, else redirect to login */ }
  if (!res.ok) throw new Error((await res.json()).message || res.statusText);
  return res.status === 204 ? null : res.json();
}

export const fetchJobs   = (f) => http(`/jobs?${new URLSearchParams(toQuery(f))}`);
export const fetchJobById= (id)=> http(`/jobs/${id}`);
export const applyToJob  = (id)=> http(`/jobs/${id}/apply`, { method:'POST', body: JSON.stringify({}) });
export const loginUser   = (email,password)=> http(`/auth/login`, { method:'POST', body: JSON.stringify({email,password}) });
// ...one wrapper per endpoint in section 6
```
Mapping of existing frontend functions → backend endpoints:

| Frontend function (`api.js`) | Backend endpoint |
|---|---|
| `loginUser`, `registerUser`, `logoutUser` | `/auth/login`, `/auth/register/candidate`, `/auth/logout` |
| `fetchUserProfile`, `updateUserProfile` | `GET/PUT /profiles/me` |
| `fetchJobs`, `fetchJobById` | `GET /jobs`, `GET /jobs/{id}` |
| `fetchCompanies`, `fetchCompanyById` | `GET /companies`, `GET /companies/{id}` |
| `applyToJob`, `fetchApplications` | `POST /jobs/{id}/apply`, `GET /applications` |
| `toggleSaveJob` | `POST/DELETE /me/saved-jobs/{jobId}` |
| `loginRecruiter`, `registerRecruiter` | `/auth/login`, `/auth/register/recruiter` |
| `fetchRecruiterJobs`, `createRecruiterJob`, `updateRecruiterJob`, `setRecruiterJobStatus`, `deleteRecruiterJob` | `/recruiter/jobs`, `POST/PUT /jobs`, `PATCH /jobs/{id}/status`, `DELETE /jobs/{id}` |
| `fetchApplicants`, `updateApplicantStage` | `/recruiter/applications`, `PATCH /applications/{id}/stage` |
| `fetchCandidates` | `GET /search/candidates` |
| `fetchRecruiterStats` | `GET /recruiter/stats` |

### 8.4 Things your backend must provide for the SPA to work
- **CORS:** allow the SPA origin (`http://localhost:5173` in dev) with `Authorization` header and the methods used.
- **Consistent JSON shapes:** match the fields the pages render (the tables above mirror them).
- **Pagination envelope:** `{content, page, size, totalElements, totalPages}` — the search page expects totals.
- **401 handling contract:** return `401` with a clear body so the client can refresh or redirect to login.
- **Token strategy:** return `accessToken` (short) + `refreshToken` (long). Client stores access token in memory/localStorage and refresh token (ideally httpOnly cookie in prod).

---

## 9. Scrum Master Section — Sprint Planning

**Assumptions:** 2-week sprints, small team (you on backend; Claude generates/adjusts frontend; ~1 reviewer). **Estimated velocity ≈ 20–24 story points/sprint.** Points use Fibonacci (1,2,3,5,8,13). Frontend largely exists, so much frontend work is "wire to real API" rather than build-from-scratch.

### 9.1 Definition of Ready (DoR)
A story is ready when: it has clear acceptance criteria, API contract is referenced (section 6), dependencies identified, and it's estimable.

### 9.2 Global Definition of Done (DoD)
- Code reviewed & merged to `main` via PR.
- Unit + slice tests for services/controllers; integration test for the happy path (Testcontainers Postgres).
- Flyway migration written & runs clean on a fresh DB.
- Endpoint documented in OpenAPI/Swagger and matches section 6.
- Input validation + error handling (`@RestControllerAdvice`).
- Frontend wired to the real endpoint (mock removed) and manually verified.
- No secrets committed; config via env.

### 9.3 Product Backlog (Epics → representative stories)
| Epic | Key stories | Priority |
|---|---|---|
| **E1 Foundation/DevOps** | Project skeleton, Docker Compose (PG+Redis), Flyway baseline, Actuator, Swagger, CI | Must |
| **E2 Auth & Users** | Register/login (both roles), JWT + refresh, Spring Security, RBAC, `/auth/me` | Must |
| **E3 Profiles** | Candidate profile CRUD, skills, resume upload; recruiter/company profile | Must |
| **E4 Jobs** | Job CRUD, status lifecycle, company linkage, view counter | Must |
| **E5 Search** | Job search/filter/sort/paginate (full-text + specifications); company search | Must |
| **E6 Applications** | Apply (apply-once), saved jobs, candidate tracking | Must |
| **E7 Recruiter ATS** | Applicants per job/all, pipeline stage moves, events, recruiter stats | Must |
| **E8 Candidate Search** | Resume DB search for recruiters | Should |
| **E9 Notifications** | In-app notifications (events → notif), read/unread, SSE | Should |
| **E10 Admin** | Moderation, company verify, platform stats | Should |
| **E11 Hardening** | Rate limiting, caching, perf indexes, load test, security review | Must |
| **E12 Async/Email (v2)** | Broker + workers, email/SMS templates | Could |
| **E13 Advanced Search (v2)** | OpenSearch, relevance ranking, match score | Could |

### 9.4 Sprint Plan (8 sprints ≈ 16 weeks to a hardened MVP)

**Sprint 0 — Foundation & Auth setup (Weeks 1–2)**
- **Goal:** Running skeleton + secure auth foundation.
- Stories: project skeleton + Docker Compose (PG+Redis) `[3]`; Flyway baseline migration `[2]`; Spring Security + BCrypt + JWT service `[8]`; `/auth/register/*` + `/auth/login` + `/auth/me` `[5]`; Swagger + Actuator + global exception handler `[3]`.
- **Points: 21.** DoD: can register/login both roles and call a protected endpoint; Swagger live.

**Sprint 1 — Profiles & Companies (Weeks 3–4)**
- **Goal:** Users have real profiles; companies exist.
- Stories: candidate profile GET/PUT + skills add/remove `[5]`; resume upload to object storage `[5]`; company entity + create/get + company jobs list `[5]`; recruiter profile/company edit `[3]`; refresh-token rotation + logout via Redis `[3]`.
- **Points: 21.** DoD: profile pages wired to backend; resume stored in S3/MinIO.

**Sprint 2 — Jobs core (Weeks 5–6)**
- **Goal:** Recruiters can manage jobs end-to-end.
- Stories: Job entity + skills/locations join tables + migrations `[5]`; create/edit job + validation `[5]`; status lifecycle (draft/active/paused/closed) `[3]`; delete (soft) `[2]`; `/recruiter/jobs` (my jobs) `[3]`; view counter via Redis `[3]`.
- **Points: 21.** DoD: Manage Jobs + Post Job pages run on real API.

**Sprint 3 — Search & Job detail (Weeks 7–8)**
- **Goal:** Candidates find jobs fast.
- Stories: `GET /jobs` with dynamic filters via Specifications + pagination/sort `[8]`; full-text `tsvector` + GIN + `pg_trgm` `[5]`; job detail + similar jobs `[3]`; company search `[2]`; cache job lists in Redis (cache-aside + invalidation) `[5]`.
- **Points: 23.** DoD: Job Search/Detail pages on real API; p95 search < 800 ms.

**Sprint 4 — Applications & saved jobs (Weeks 9–10)**
- **Goal:** Candidates apply and track.
- Stories: apply (unique constraint + `409`/`422`) `[5]`; `GET /applications` (my apps) `[3]`; saved jobs save/unsave/list `[3]`; application detail with authorization `[3]`; emit "new applicant" event `[3]`; tests for apply-once race `[3]`.
- **Points: 20.** DoD: Profile (applications/saved) + apply flow live.

**Sprint 5 — Recruiter ATS & stats (Weeks 11–12)**
- **Goal:** Recruiters run the hiring pipeline.
- Stories: applicants per job + all (`/recruiter/applications`) with filters `[5]`; stage move + `application_events` log + authorization `[5]`; recruiter stats + funnel (cacheable) `[5]`; interview scheduling endpoint `[3]`; notify candidate on stage change `[2]`.
- **Points: 20.** DoD: Applicants Kanban + Dashboard on real API.

**Sprint 6 — Candidate search, Notifications, Admin (Weeks 13–14)**
- **Goal:** Sourcing + alerts + moderation.
- Stories: `/search/candidates` with filters `[5]`; notifications list + read/read-all `[3]`; SSE stream (optional) `[5]`; admin users/jobs/companies moderation + admin stats `[5]`; RBAC ownership checks audit `[2]`.
- **Points: 20.** DoD: Find Candidates + notifications + admin endpoints live.

**Sprint 7 — Hardening & launch readiness (Weeks 15–16)**
- **Goal:** Secure, fast, observable, deployable.
- Stories: rate limiting (Redis) on auth/apply/search `[5]`; caching pass + index tuning from real query plans `[5]`; security review (OWASP, CORS, headers) `[5]`; load test + connection pool/PgBouncer tuning `[5]`; CI/CD + container deploy + read replica routing config `[5]`; runbook + backup/PITR check `[3]`.
- **Points: 28 (buffer sprint).** DoD: MVP meets NFRs in section 2.3; production deploy.

### 9.5 Suggested timeline
```mermaid
gantt
    title NaukriVault MVP — 16 weeks
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d
    section Backend
    S0 Foundation & Auth      :s0, 2026-06-22, 14d
    S1 Profiles & Companies   :s1, after s0, 14d
    S2 Jobs core              :s2, after s1, 14d
    S3 Search & Detail        :s3, after s2, 14d
    S4 Applications           :s4, after s3, 14d
    S5 Recruiter ATS & Stats  :s5, after s4, 14d
    S6 Cand. Search/Notif/Admin :s6, after s5, 14d
    S7 Hardening & Launch     :s7, after s6, 14d
```

### 9.6 Ceremonies (cadence)
| Ceremony | When | Purpose |
|---|---|---|
| Sprint Planning | Day 1 | Pick stories to fit velocity; confirm DoR. |
| Daily Standup | Daily 15 min | Yesterday/today/blockers. |
| Backlog Refinement | Mid-sprint | Estimate & clarify upcoming stories. |
| Sprint Review | Last day | Demo working software to stakeholders. |
| Retrospective | Last day | Improve the process. |

---

### Appendix A — First-week setup checklist (backend)
1. `spring init` (Web, Security, Data JPA, Validation, PostgreSQL Driver, Redis, Actuator, Flyway, Lombok).
2. `docker-compose.yml` with `postgres:16` and `redis:7`.
3. `application.yml`: datasource, JPA `ddl-auto=validate`, Flyway, Redis, JWT secret via env.
4. First Flyway migration `V1__init.sql` (tables from section 5).
5. `SecurityConfig` + `JwtAuthFilter` + `JwtService`.
6. `AuthController` happy path → verify with Swagger.
7. Point the React app's `VITE_API_URL` at `http://localhost:8080` and replace the first mock function (`loginUser`) to prove the loop end-to-end.

### Appendix B — Glossary
- **DTO:** Data Transfer Object — the JSON shape your API exposes, decoupled from DB entities.
- **Specification:** Spring Data API to build dynamic, composable query filters.
- **Cache-aside:** read cache first, fall back to DB on miss, then populate cache.
- **PgBouncer:** lightweight connection pooler in front of Postgres.
- **PITR:** Point-In-Time Recovery (restore DB to any moment from backups + WAL).

---

*End of document.*
