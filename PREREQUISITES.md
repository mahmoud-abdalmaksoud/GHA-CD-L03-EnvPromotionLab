# Prerequisites — Lesson 03 (`GHA-CD-L03-EnvPromotionLab`)

## 1. Local Workstation
- `.NET 10 SDK`
- `Node.js` (20/22/24 LTS) & `npm`
- `Git` + GitHub CLI (`gh`)
- `Docker Desktop` (optional for local Compose test)

## 2. GitHub Repository Setup
- Create a **Public** disposable repository (e.g. `GHA-CD-L03-EnvPromotionLab`).
- **Why Public?** On GitHub Free, Environment Protection Rules (**Required Reviewers**, **Wait Timers**, **Deployment Branches & Tags**) are unlocked on Public repositories.
- **CRITICAL SECURITY RULE:** Never commit VPS private keys, passwords, or private `.env` files to the repository.

## 3. Dual VPS Setup (Staging VPS & Production VPS)
On **BOTH** Ubuntu VPS servers:
1. Docker Engine + Docker Compose v2 + `nginx` + `jq` installed:
   ```bash
   sudo apt-get update && sudo apt-get install -y nginx jq
   ```
2. Dedicated non-root deploy user `deployer` in the `docker` group and owning `/opt/ticketflow`:
   ```bash
   sudo adduser --disabled-password --gecos "" deployer
   sudo usermod -aG docker deployer
   sudo mkdir -p /opt/ticketflow/logs /opt/ticketflow/config /opt/ticketflow/runtime-config
   sudo chown -R deployer:deployer /opt/ticketflow
   ```
3. **TWO SEPARATE Ed25519 SSH key pairs** (never reuse the same private key between Staging and Production!):
   ```powershell
   ssh-keygen -t ed25519 -f "$HOME\.ssh\deploy_staging_ed25519" -C "gha-staging-deploy"
   ssh-keygen -t ed25519 -f "$HOME\.ssh\deploy_prod_ed25519" -C "gha-prod-deploy"
   ```
   Add each `.pub` key to `/home/deployer/.ssh/authorized_keys` on its corresponding VPS.
4. Install `deploy/nginx/ticketflow-vps.conf` on both servers (`/etc/nginx/sites-available/ticketflow` → symlink to `/etc/nginx/sites-enabled/ticketflow`, remove `default`, then `sudo nginx -t && sudo systemctl reload nginx`).
5. Ensure `ufw` allows only `22/tcp` and `80/tcp` (and `443/tcp` if using TLS). Container port `8080` is bound strictly to `127.0.0.1:8080`.

## 4. GitHub Environments Configuration (Done in Milestone 1)
Create two Environments in **Settings → Environments**:
- **`staging`** (no manual approval required; auto-deploys on release)
- **`production`** (enable **Required reviewers** + **Deployment branches and tags → Selected branches and tags → Tag pattern `v*.*.*`**)

Configure the **exact same Secret and Variable names** inside each Environment (with each VPS's own values):

| Scope | Kind | Name | Staging Example | Production Example |
|---|---|---|---|---|
| Environment | Secret | `VPS_SSH_KEY` | Contents of `deploy_staging_ed25519` | Contents of `deploy_prod_ed25519` |
| Environment | Variable | `VPS_HOST` | `<STAGING_IP_OR_DOMAIN>` | `<PROD_IP_OR_DOMAIN>` |
| Environment | Variable | `VPS_USER` | `deployer` | `deployer` |
| Environment | Variable | `VPS_KNOWN_HOSTS` | Output of `ssh-keyscan -H <STAGING_IP>` | Output of `ssh-keyscan -H <PROD_IP>` |
| Environment | Variable | `APP_PUBLIC_URL` | `http://<STAGING_IP>` | `http://<PROD_IP>` |
| Environment | Variable | `EXPECTED_ENV_LABEL` | `STAGING` | `PRODUCTION` |
| Environment | Variable | `LOG_LEVEL` | `Debug` | `Warning` |
| Environment | Variable | `MAX_TICKETS_PER_ORDER` | `10` | `5` |
| Environment | Variable | `FEATURE_BANNER_TEXT` | `Staging Verification Build` | `Production Live Release` |
| Repository (Optional, for EXP-L03-01) | Variable | `LOG_LEVEL` | `Information` (overridden by both environments!) | — |
