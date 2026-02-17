# 🚀 Deployment Guide

Complete guide for GitHub setup and Vercel deployment.

---

## PART 1 — GitHub Setup

### Step 1: Create GitHub Account
1. Go to https://github.com
2. Sign up with your email
3. Verify email

### Step 2: Create New Repository
1. Click **+** (top right) → **New repository**
2. Fill in:
   - **Name**: `pdf-commander`
   - **Description**: `Professional PDF tools - Remove passwords, merge, split and more`
   - **Visibility**: Public (required for free Vercel)
   - ❌ Do NOT check "Add README" (we already have one)
3. Click **Create repository**

### Step 3: Initialize Git Locally
Open terminal in your project folder:
```bash
cd D:\WorkSpace\Claude\pdf-commander-vite

# Initialize git
git init

# Add all files
git add .

# First commit
git commit -m "feat: initial release - password removal with privacy toggle"

# Set branch name to main
git branch -M main

# Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/pdf-commander.git

# Push to GitHub
git push -u origin main
```

### Step 4: Verify on GitHub
- Go to `https://github.com/YOUR_USERNAME/pdf-commander`
- You should see all your files
- README.md should display automatically

---

## PART 2 — Branch Strategy

### Branch Structure
```
main          ← Production (what Vercel deploys)
│
├── develop   ← Development (merge features here first)
│   │
│   ├── feature/merge-pdfs
│   ├── feature/split-pdf
│   └── feature/compress-pdf
│
└── hotfix/   ← Emergency fixes to production
```

### Create develop branch
```bash
git checkout -b develop
git push -u origin develop
```

### Working on a new feature
```bash
# Always branch from develop
git checkout develop
git checkout -b feature/merge-pdfs

# Work on your feature...
# Then commit
git add .
git commit -m "feat: add merge PDFs feature"

# Push feature branch
git push -u origin feature/merge-pdfs

# Merge back to develop when ready
git checkout develop
git merge feature/merge-pdfs
git push origin develop

# When develop is stable, merge to main
git checkout main
git merge develop
git push origin main
# Vercel auto-deploys when main is updated!
```

### Commit Message Format
```
feat:      New feature         → feat: add split PDF feature
fix:       Bug fix             → fix: incorrect password error
docs:      Documentation       → docs: update README
style:     Formatting          → style: fix button alignment
refactor:  Code restructure    → refactor: simplify unlock logic
chore:     Maintenance         → chore: update dependencies
```

---

## PART 3 — Vercel Account Setup

### Step 1: Create Vercel Account
1. Go to https://vercel.com
2. Click **Sign Up**
3. Choose **Continue with GitHub** (important - links your repos)
4. Authorize Vercel to access GitHub

### Step 2: Vercel Dashboard
After login you'll see your dashboard. No projects yet.

### Step 3: Import Project
1. Click **Add New** → **Project**
2. Find `pdf-commander` in your GitHub repos
3. Click **Import**

### Step 4: Configure Project Settings

**Framework Preset**: Vite (auto-detected)

**Root Directory**: `./` (default, leave as is)

**Build Settings**:
```
Build Command:    npm run build
Output Directory: dist
Install Command:  npm install
```

**Environment Variables**: None needed (config.js handles it)

5. Click **Deploy**

---

## PART 4 — Vercel Configuration Explained

Your `vercel.json` is already configured:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    },
    {
      "src": "server/server.py",
      "use": "@vercel/python"
    }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "server/server.py" },
    { "src": "/(.*)", "dest": "/$1" }
  ]
}
```

**What this does**:
- `@vercel/static-build` → Builds React app, serves from `dist/`
- `@vercel/python` → Deploys Python server as serverless function
- Routes `/api/*` → Python function
- Routes everything else → React app

---

## PART 5 — Code Changes for Production

### ✅ Already Done: API URL (src/config.js)

```javascript
const isDev = import.meta.env.DEV;
export const API_BASE = isDev ? 'http://localhost:5000' : '';
```

This means:
- **Local**: `http://localhost:5000/api/unlock`
- **Vercel**: `/api/unlock` (same domain, no CORS issues)

### ✅ Already Done: App.jsx uses config
```javascript
import { API } from './config.js';
// Uses API.health and API.unlock everywhere
```

### ✅ Already Done: vercel.json routes
Python server handles `/api/*` on same domain.

**No extra changes needed!**

---

## PART 6 — Deploy Workflow

### First Deploy (via Dashboard)
Done in Part 3 above.

### Future Deploys (automatic)
Every push to `main` triggers automatic redeploy:
```bash
git add .
git commit -m "feat: add merge PDFs"
git push origin main
# Vercel auto-deploys in ~1-2 minutes!
```

### Manual Deploy (CLI)
```bash
# Install CLI
npm install -g vercel

# Login
vercel login

# Deploy to production
vercel --prod

# Deploy preview (not production)
vercel
```

### Check Deploy Status
- Go to https://vercel.com/dashboard
- Click your project
- See deployment history and logs

---

## PART 7 — After Deployment Checklist

### Test these on your live URL:

**Frontend:**
- [ ] Homepage loads correctly
- [ ] Settings modal opens
- [ ] Privacy toggle works
- [ ] Feature tiles display properly

**Password Removal (Privacy ON):**
- [ ] Upload PDF
- [ ] Enter password
- [ ] Unlock works (browser method)
- [ ] Download works directly

**Password Removal (Privacy OFF):**
- [ ] Server status shows (green/yellow)
- [ ] Server processing works
- [ ] Text is preserved in downloaded PDF

**Batch Mode:**
- [ ] Multiple files upload
- [ ] Individual passwords work
- [ ] ZIP download works

---

## PART 8 — Common Issues & Fixes

### Issue: Python server not working on Vercel
**Symptom**: Server status always shows offline

**Fix**: Check Vercel function logs
1. Go to Vercel dashboard → Your project
2. Click **Functions** tab
3. Look for errors in `server/server.py`

### Issue: CORS error in production
**Symptom**: Browser console shows CORS error

**Fix**: Update Flask CORS in `server/server.py`:
```python
from flask_cors import CORS
CORS(app)  # Already there - should work
```

### Issue: pikepdf installation fails on Vercel
**Symptom**: Build fails with pikepdf error

**Fix**: pikepdf needs system libraries. Update `requirements.txt`:
```
flask==3.0.0
flask-cors==4.0.0
pypdf==4.0.1
cryptography>=3.1
# Remove pikepdf if causing issues on Vercel
```

And update `server.py` to only use pypdf (pikepdf may not work on Vercel serverless).

### Issue: Build fails
**Symptom**: Vercel build error

**Check**:
```bash
# Test build locally first
npm run build

# Should create dist/ folder with no errors
```

### Issue: 404 on page refresh
**Symptom**: Refreshing a page shows 404

**Fix**: Already handled by vercel.json routes `"/(.*)" → "/$1"`

---

## PART 9 — Domain Setup (Optional)

### Add Custom Domain
1. Vercel Dashboard → Your Project → Settings → Domains
2. Add your domain (e.g., `pdfcommander.com`)
3. Update your domain's DNS records as shown
4. Vercel auto-generates SSL certificate

### Free Vercel Domain
You automatically get:
`pdf-commander.vercel.app`

---

## PART 10 — Version Control Best Practices

### Protecting main branch (GitHub)
1. Go to GitHub → Your repo → Settings → Branches
2. Add branch protection rule for `main`
3. Check: **Require pull request before merging**
4. This prevents accidental direct pushes to main

### Tags for releases
```bash
# Tag a release
git tag -a v1.0.0 -m "Release v1.0.0 - Password removal feature"
git push origin v1.0.0
```

### Semantic Versioning
```
v1.0.0 = Major.Minor.Patch

v1.0.0  Initial release
v1.0.1  Bug fix
v1.1.0  New feature (minor)
v2.0.0  Breaking change (major)
```

---

## Quick Reference

```bash
# Daily workflow
git status                          # See what changed
git add .                           # Stage all changes
git commit -m "feat: your message"  # Commit
git push origin main                # Push (triggers Vercel deploy)

# Feature workflow
git checkout -b feature/new-thing   # New branch
# ... code ...
git add . && git commit -m "feat: new thing"
git push origin feature/new-thing   # Push branch
# Create Pull Request on GitHub
# Merge to develop → then main

# Check deployment
vercel --prod                       # Manual deploy
```

---

## 🎉 You're Live!

After following this guide you'll have:
- ✅ Code on GitHub with proper branching
- ✅ Auto-deploy on every push to main
- ✅ React + Python both deployed on Vercel
- ✅ Free HTTPS domain
- ✅ Production-ready setup
