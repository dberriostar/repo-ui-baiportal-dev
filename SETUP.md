# BAI Portal — DevOps Setup Guide

## Prerequisites

- Node.js 18+ and npm 9+
- Azure subscription with permissions to create App Registrations
- Azure Static Web Apps CLI (`npm install -g @azure/static-web-apps-cli`)
- GitHub or Azure DevOps repo connected to Azure Static Web Apps

---

## 1. Local Development

### Install dependencies
```bash
npm install
```

### Configure environment
```bash
cp .env.local.example .env.local
```

For local dev without Azure AD wired up, set `VITE_AUTH_BYPASS=true` in `.env.local`. This bypasses MSAL and uses a mock "Dev User" identity. **Never enable in production.**

### Start dev server
```bash
npm run dev
```

The app runs at `http://localhost:5173`.

---

## 2. Azure AD App Registration

### Step 1 — Create the App Registration
1. Go to **Azure Portal → Azure Active Directory → App registrations → New registration**
2. Set:
   - **Name**: `BAI Portal`
   - **Supported account types**: `Accounts in this organizational directory only (Brightstar.AI only — Single tenant)`
   - **Redirect URI**: `Single-page application (SPA)` → `https://<your-static-web-app-domain>`
3. Click **Register** and note the **Application (client) ID** and **Directory (tenant) ID**

### Step 2 — Configure Authentication
1. Under **Authentication**, add additional redirect URIs:
   - `http://localhost:5173` (for local development)
   - `https://<staging-domain>` (if you have a staging slot)
2. Under **Implicit grant and hybrid flows**, ensure **both** are unchecked (MSAL uses auth code + PKCE, not implicit flow)
3. Set **Logout URL** to `https://<your-static-web-app-domain>`

### Step 3 — API Permissions
The portal uses basic profile scopes only in v1.0:
- `openid` (default)
- `profile` (default)
- `email` (default)
- `User.Read` (delegated)

No admin consent required for these scopes.

### Step 4 — Update environment variables
Set these in Azure Static Web Apps → Configuration → Application settings:
```
VITE_AZURE_CLIENT_ID=<Application (client) ID from step 1>
VITE_AZURE_TENANT_ID=<Directory (tenant) ID from step 1>
VITE_AUTH_BYPASS=false
```

For local `.env.local`:
```
VITE_AZURE_CLIENT_ID=<your-client-id>
VITE_AZURE_TENANT_ID=<your-tenant-id>
VITE_AUTH_BYPASS=false
```

---

## 3. Azure Static Web Apps Deployment

### Option A — GitHub Actions (recommended)

1. Create an **Azure Static Web App** in the Azure Portal:
   - **Region**: UK South (recommended for Arden/AAAG portco data proximity)
   - **Source**: GitHub → select your repo and branch
   - **Build details**:
     - **App location**: `/bai-portal`
     - **Output location**: `dist`

2. Azure auto-generates a GitHub Actions workflow at `.github/workflows/azure-static-web-apps-*.yml`. Commit and push — the pipeline builds and deploys automatically.

3. Add environment variables in **Azure Static Web Apps → Configuration**:
   ```
   VITE_AZURE_CLIENT_ID=...
   VITE_AZURE_TENANT_ID=...
   VITE_AUTH_BYPASS=false
   ```

### Option B — Azure SWA CLI

```bash
# Build the app
npm run build

# Deploy (first time — links to your Azure Static Web App)
swa deploy ./dist --deployment-token <your-deployment-token>
```

### staticwebapp.config.json (important for SPA routing)
Create `public/staticwebapp.config.json`:
```json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": ["/assets/*", "/favicon.svg"]
  },
  "globalHeaders": {
    "X-Frame-Options": "SAMEORIGIN",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
  }
}
```
This ensures React Router deep links work on page refresh and adds security headers.

---

## 4. Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `VITE_AZURE_CLIENT_ID` | Yes (prod) | Azure AD App Registration client ID |
| `VITE_AZURE_TENANT_ID` | Yes (prod) | Azure AD tenant ID (Brightstar.AI directory) |
| `VITE_AUTH_BYPASS` | Dev only | Set `true` to skip MSAL in local dev. **Must be `false` or unset in production.** |

---

## 5. Security Checklist Before Go-Live

- [ ] `VITE_AUTH_BYPASS` is `false` or unset in all non-local environments
- [ ] Azure AD app registration redirect URIs include only known production/staging domains
- [ ] `staticwebapp.config.json` security headers are deployed
- [ ] No portco data is present in any static asset, localStorage, or cookie
- [ ] Audit log write target (Azure Monitor / Log Analytics) is configured — see `src/lib/auditLogger.ts` TODO
- [ ] App Registration has least-privilege permissions (no admin consent scopes in v1.0)
- [ ] HTTPS enforced (Azure Static Web Apps does this by default)
- [ ] Access review: all Brightstar.AI employees should be able to authenticate; no guest/external accounts

---

## 6. v2.0 Wiring Points

These are stubbed in the codebase with `// TODO` comments. Wire up when dependencies are ready:

| Feature | File | Dependency |
|---|---|---|
| Audit log → Azure | `src/lib/auditLogger.ts` | Azure Monitor / Log Analytics endpoint |
| Monday.com Latest Signals | `src/data/signals.ts` | Monday.com read-only API token |
| Live news feed | `src/data/news.ts` | NewsAPI key or RSS pipeline |
| Cowork deep-link launch | `src/components/AgentCard.tsx` | Cowork API format (blocked) |
| Financial KPI tiles | `src/pages/AIOps.tsx` | SharePoint → portal data pipeline |

---

## 7. Build Commands

```bash
npm run dev        # Local dev server (http://localhost:5173)
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
npm run lint       # TypeScript + ESLint checks
```
