# Vercel Deployment Guide

## 🚀 Deploy React + Python to Vercel (FREE)

Vercel supports both React and Python in one project!

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy
```bash
# From project root
vercel
```

Follow the prompts:
- Setup and deploy? **Y**
- Which scope? Choose your account
- Link to existing project? **N**
- Project name? **pdf-commander** (or any name)
- In which directory? **./** (current directory)
- Override settings? **N**

### Step 3: Done! 🎉

Vercel will:
- ✅ Build your React app
- ✅ Deploy your Python server
- ✅ Give you a URL like: `pdf-commander.vercel.app`

---

## 🔧 Update API URL

After deployment, update the API URL in `src/App.jsx`:

```javascript
// Change from:
const response = await fetch('http://localhost:5000/api/health');

// To:
const response = await fetch('/api/health');
```

This works both locally and on Vercel!

---

## 📝 How It Works

The `vercel.json` file tells Vercel:
1. Build React app → serve from `dist/`
2. Deploy Python server → handle `/api/*` routes
3. Everything else → serve React app

---

## 🔄 Redeploy

To update your deployment:
```bash
vercel --prod
```

---

## 💰 Cost

- **FREE** for personal projects
- Unlimited deployments
- Automatic HTTPS
- Global CDN

---

## 🆘 Troubleshooting

### Python imports fail
Make sure `server/requirements.txt` is present.

### Build fails
Check build logs in Vercel dashboard.

### API not working
- Check `/api/health` endpoint
- Verify `vercel.json` routes
- Check function logs in dashboard

---

That's it! Both React and Python deployed together for free! 🎉
