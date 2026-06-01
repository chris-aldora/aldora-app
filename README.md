# Aldora — Senior Living Finder

A Zillow-style senior living search platform with map interface, partner admin dashboard, and Medicare data integration.

---

## 🚀 Deploy to Render (Step-by-Step)

### Step 1 — Install Git (if you don't have it)
Download from https://git-scm.com/downloads and install.

### Step 2 — Create a GitHub account & repo
1. Go to https://github.com and sign in (or create a free account)
2. Click the **+** icon → **New repository**
3. Name it `aldora-app`
4. Leave it **Public** (required for Render free tier)
5. Click **Create repository**

### Step 3 — Upload this project to GitHub
Open a terminal/command prompt in this folder and run:

```bash
git init
git add .
git commit -m "Initial Aldora app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/aldora-app.git
git push -u origin main
```
Replace `YOUR_USERNAME` with your GitHub username.

### Step 4 — Connect to Render
1. Go to https://render.com and log in
2. Click **New +** → **Static Site**
3. Click **Connect a repository** → select `aldora-app`
4. Render will auto-detect settings from `render.yaml`:
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
5. Click **Create Static Site**
6. Wait ~2 minutes for the first deploy ✅

### Step 5 — Connect your custom domain
1. In Render dashboard → your site → **Settings** → **Custom Domains**
2. Click **Add Custom Domain**
3. Type your domain (e.g. `aldoraliving.com`)
4. Render shows you a CNAME value like:
   ```
   aldora-app.onrender.com
   ```
5. Go to your domain registrar (Namecheap):
   - Dashboard → **Domain List** → **Manage** → **Advanced DNS**
   - Add a **CNAME Record**:
     - Host: `www`
     - Value: `aldora-app.onrender.com`
   - Add an **A Record** (for root domain):
     - Host: `@`
     - Value: Render's IP (shown in their dashboard)
6. Wait 10–30 minutes for DNS to propagate
7. Render auto-generates your SSL certificate (https://) 🔒

---

## 💻 Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:5173

---

## 📁 Project Structure

```
aldora-app/
├── index.html          # HTML entry point
├── vite.config.js      # Vite build config
├── render.yaml         # Render deployment config
├── package.json        # Dependencies
└── src/
    ├── main.jsx        # React entry point
    └── App.jsx         # Full application
```

---

## 🔑 Test Accounts (Demo)

| Role | Email | Password |
|------|-------|----------|
| Partner/Admin | any email with "partner" or "premier" | anything |
| Customer | any other email | anything |

---

## 📦 Next Steps After Launch

- [ ] Connect live Medicare Care Compare API
- [ ] Add real Google Maps / Mapbox
- [ ] Set up PostgreSQL database on Render
- [ ] Add email notifications for inquiries
- [ ] Add AI-powered suggestions (Claude API — Phase 2)
