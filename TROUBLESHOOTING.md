# Troubleshooting Guide — Lesson 03

## Quick Diagnostic Checklist (Before Asking for Hints)
1. **SSH fails in GitHub Runner?**
   - Check `VPS_KNOWN_HOSTS` matches `ssh-keyscan -H <VPS_HOST>`.
   - Check `VPS_SSH_KEY` has a trailing newline and `chmod 600`.
   - Confirm `deployer` owns `/opt/ticketflow` and is in the `docker` group (`groups deployer`).
2. **GHCR image pull returns `denied` on VPS?**
   - On Public GitHub repos, newly pushed GHCR packages may default to **Private**! Either set package visibility to **Public** (in GitHub Profile → Packages → Package Settings) OR pass `GHCR_TOKEN` (`read:packages`) cleanly during `deploy-vps.sh`.
3. **Environment Protection Rules disabled in GitHub UI?**
   - Verify the repository visibility is **Public** (GitHub Free unlocks Environment Protection Rules on Public repositories).
4. **Angular shows `LOCAL` instead of `STAGING` / `PRODUCTION`?**
   - Check `/opt/ticketflow/runtime-config/config.json` on the VPS and verify the volume mount in `docker-compose.deploy.yml`.
5. **Release published, but `cd-promote.yml` did not trigger?**
   - Remember: a Release published by `GITHUB_TOKEN` will NOT trigger another workflow. `ci-baseline.yml` creates a **Draft** release so clicking **Publish release** in the GitHub UI triggers `on: release: [published]`.
