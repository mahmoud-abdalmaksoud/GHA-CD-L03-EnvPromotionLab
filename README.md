# GHA-CD-L03-EnvPromotionLab

**Lesson 03:** GitHub Environments, Promotion Pipelines, Approvals, Config & Secrets Governance.

## Purpose
Promote the **exact same immutable container images (`@sha256` digest)** of **TicketFlow** (.NET 10 Web API + Angular SPA) from **Staging VPS** to **Production VPS** using a single reusable GitHub Actions workflow (`_reusable-deploy-vps.yml`), governed by **GitHub Environments** (`staging` & `production`), **Required Reviewers (Manual Approvals)**, **Deployment Tag Policies (`v*.*.*`)**, **Concurrency Protection**, and isolated **Environment Secrets & Variables**.

## Quick Local Baseline Check
```powershell
# 1. Run .NET 10 unit tests
dotnet test tests/TicketFlow.Api.Tests/TicketFlow.Api.Tests.csproj

# 2. (Optional) Run full API + Angular locally via Docker Compose
docker compose -f deploy/docker-compose.local.yml up --build
# Open http://localhost:8080 and http://localhost:8080/api/version
```

See [PREREQUISITES.md](PREREQUISITES.md) and [LAB-GUIDE.md](LAB-GUIDE.md) to begin Milestone 1.
