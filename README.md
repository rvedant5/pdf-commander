# PDF Commander 🚀

> Professional-grade PDF tools — fast, flexible, and private.

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)
![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python)
![License](https://img.shields.io/badge/license-MIT-green)

---

## ✨ Features

| Feature | Status | Mode |
|---------|--------|------|
| Remove Password | ✅ Live | Browser + Server |
| Merge PDFs | 🔜 Coming Soon | — |
| Split PDF | 🔜 Coming Soon | — |
| Compress PDF | 🔜 Coming Soon | — |
| PDF to Image | 🔜 Coming Soon | — |
| Add Watermark | 🔜 Coming Soon | — |

---

## 🔒 Privacy Toggle

PDF Commander has two processing modes:

| Mode | How it works | Privacy | Quality |
|------|-------------|---------|---------|
| **Privacy ON** (default) | 100% in browser | ✅ Files never uploaded | ⚠️ Images only |
| **Privacy OFF** | Server processing | ⚠️ Temporarily uploaded | ✅ Text preserved |

Users can switch modes anytime via ⚙️ Settings.

---

## 🏗️ Tech Stack

### Frontend
- React 18
- Vite 5
- Tailwind CSS
- Lucide Icons
- JSZip

### Backend (Python Server)
- Flask
- pikepdf
- pypdf
- cryptography

---

## 🗂️ Project Structure

```
pdf-commander/
├── src/                    # React frontend
│   ├── App.jsx            # Main app + all components
│   ├── config.js          # API URL config (auto dev/prod)
│   ├── main.jsx
│   └── index.css
│
├── server/                 # Python backend
│   ├── server.py          # Main Flask server
│   └── requirements.txt   # Python dependencies
│
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── vercel.json            # Vercel deployment config
└── package.json
```

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- Python 3.9+

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/pdf-commander.git
cd pdf-commander
```

### 2. Install frontend dependencies
```bash
npm install
```

### 3. Install Python dependencies
```bash
cd server
pip install -r requirements.txt
cd ..
```

### 4. Start Python server (Terminal 1)
```bash
cd server
python server.py
```

### 5. Start React app (Terminal 2)
```bash
npm run dev
```

Open http://localhost:3000 🎉

---

## 🌐 Deployment (Vercel)

### One-time setup
```bash
npm install -g vercel
vercel login
```

### Deploy
```bash
vercel --prod
```

Vercel automatically:
- Builds the React app
- Deploys the Python server as serverless functions
- Routes `/api/*` to Python, everything else to React

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full guide.

---

## ⚙️ Environment

| Variable | Development | Production |
|----------|-------------|------------|
| API URL | `http://localhost:5000` | Same domain `/api` |

This is handled automatically in `src/config.js` — no `.env` files needed.

---

## 🤝 Contributing

1. Fork the repo
2. Create your feature branch: `git checkout -b feature/merge-pdfs`
3. Commit your changes: `git commit -m 'feat: add merge PDFs feature'`
4. Push to the branch: `git push origin feature/merge-pdfs`
5. Open a Pull Request

### Commit Convention
```
feat:     New feature
fix:      Bug fix
docs:     Documentation
style:    Formatting
refactor: Code restructure
test:     Tests
chore:    Maintenance
```

---

## 📝 License

MIT © PDF Commander
