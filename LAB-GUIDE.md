# LAB-GUIDE — Lesson 03: GitHub Environments & Multi-VPS Promotion

## Milestones Overview
1. **Milestone 1:** Configure both VPS servers with separate SSH keys, set up `staging` and `production` GitHub Environments (with Required Reviewers & `v*.*.*` Tag Policy), and publish your first CI Draft Release (`v1.1.0`).
2. **Milestone 2:** Complete `.github/workflows/_reusable-deploy-vps.yml` (dynamic `environment.url`, `concurrency` with `cancel-in-progress: false`, `gh release download`, verified SSH deploy, bounded readiness polling, Playwright E2E, and `if: always()` job summary).
3. **Milestone 3:** Complete `.github/workflows/cd-promote.yml` (`release: [published]` + `workflow_dispatch`), promote `v1.1.0` from Staging VPS → Manual Approval → Production VPS, and verify 100% identical `@sha256` image digests on both servers!

## Experiments (Executed After Milestone 3)
- **EXP-L03-01:** Repository Variable (`LOG_LEVEL=Information`) vs. Environment Variable override (`Debug` on Staging, `Warning` on Production).
- **EXP-L03-02:** Intentional Rejection at the Production Approval Gate + Audit Trail inspection.
- **EXP-L03-03:** Concurrency Queueing test (`cancel-in-progress: false`).

## Controlled Failure Scenarios (Guided by AI Tutor — Do Not Skip)
- **FAIL-L03-01:** Tag/Branch Protection Policy rejection.
- **FAIL-L03-02:** Typo in Environment name (GitHub auto-creation trap!).
- **FAIL-L03-03:** Manual Configuration Drift on Production VPS corrected by the pipeline.
