# LESSON-CONTEXT — Lesson 03

- **Lesson ID:** `L03`
- **Title:** GitHub Environments, Promotion Pipelines, Approvals, Config & Secrets Governance
- **Authoritative Sources:**
  - *GitHub Actions in Action* (2024): §9.2 (pp. 174–178, Listings 9.5, Figs. 9.2–9.4) + p. 182 (deployment branch/tag rules)
  - *Continuous Delivery* (2010): Ch. 10 (pp. 254–259 Fig. 10.1, pp. 272–273 Production Lockdown)
- **What Works in Starter:** `.NET 10 API`, `Angular SPA` (runtime `config.json`), `xUnit` tests, `Playwright E2E`, `ci-baseline.yml`, `deploy-vps.sh`, `wait-for-ready.sh`, `docker-compose.deploy.yml`.
- **What You Must Implement:** GitHub Environments (`staging` + `production`), `_reusable-deploy-vps.yml`, and `cd-promote.yml`.
- **Mastery Criteria:** Successful immutable digest promotion (`v1.1.0`) from Staging VPS → Approval → Production VPS, all 3 experiments & 3 failure scenarios completed with real evidence, and Final Assessment ≥ 85% with zero critical security mistakes.
