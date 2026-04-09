# MenuLens 🍽

AI-powered menu translator. Users upload a photo → get every dish translated with real food photos. **No API keys needed by users.**

## How it works

```
User uploads menu photo
       ↓
   Your server          ← API keys live here, safe
   /api/translate  →  Anthropic Claude  (reads + translates)
   /api/photo      →  Unsplash          (fetches dish photos)
       ↓
  Results shown to user
```

## Project structure

```
menulens/
├── server.js          ← Express backend (holds your API keys)
├── package.json
├── .env.example       ← Copy to .env and fill in your keys
├── .gitignore
└── public/            ← Frontend served as static files
    ├── index.html
    ├── style.css
    └── app.js
```

---

## Quick start (local)

### 1. Get your API keys

**Anthropic** (for menu reading + translation)
- Go to https://console.anthropic.com/
- Click "Get API Keys" → create a key
- Costs: ~$0.01 per menu translation

**Unsplash** (for dish photos — completely free)
- Go to https://unsplash.com/developers
- Click "Your apps" → "New Application"
- Accept terms, give it a name (e.g. "MenuLens")
- Copy the **Access Key**

### 2. Install and configure

```bash
# Clone / download the project folder, then:
cd menulens

# Install dependencies
npm install

# Create your .env file
cp .env.example .env
```

Open `.env` and fill in your keys:
```
ANTHROPIC_API_KEY=sk-ant-api03-YOUR_KEY_HERE
UNSPLASH_ACCESS_KEY=YOUR_UNSPLASH_KEY_HERE
PORT=3000
RATE_LIMIT_WINDOW_MINUTES=60
RATE_LIMIT_MAX_REQUESTS=10
```

### 3. Run locally

```bash
npm start
```

Visit **http://localhost:3000** — the app works immediately. No API keys needed by users.

---

## Deploy to Railway (free, recommended)

Railway gives you a live public URL in under 2 minutes.

### Steps

1. Push your project to a **GitHub repository**
   - Make sure `.env` is in `.gitignore` (it already is)

2. Go to https://railway.app and sign in with GitHub

3. Click **"New Project"** → **"Deploy from GitHub repo"** → select your repo

4. Once deployed, click **"Variables"** tab and add:
   ```
   ANTHROPIC_API_KEY   = sk-ant-api03-...
   UNSPLASH_ACCESS_KEY = your_unsplash_key
   ```
   Railway sets `PORT` automatically — don't add it manually.

5. Click **"Deploy"** — Railway builds and starts your server.

6. Click **"Settings"** → **"Domains"** → **"Generate Domain"**
   → You get a free URL like `menulens-production.up.railway.app`

That's it! Share the URL with anyone — they just upload and translate.

---

## Deploy to Render (also free)

1. Push to GitHub
2. Go to https://render.com → "New" → "Web Service"
3. Connect your repo
4. Set:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
5. Add environment variables (same as Railway)
6. Deploy — you get a `*.onrender.com` URL

> Note: Render free tier spins down after inactivity. Railway stays always-on.

---

## Rate limiting

By default, each IP address can make **10 translation requests per hour**.
Change this in `.env`:

```
RATE_LIMIT_WINDOW_MINUTES=60   # time window
RATE_LIMIT_MAX_REQUESTS=10     # max requests per IP in that window
```

For a private tool (just you), you can set `RATE_LIMIT_MAX_REQUESTS=100`.
For a public site with many users, keep it at 5–10 to control costs.

---

## Cost estimate

| Usage | Anthropic cost | Unsplash cost |
|-------|---------------|---------------|
| 10 menus/day | ~$0.10/day | Free |
| 100 menus/day | ~$1.00/day | Free |
| 1000 menus/day | ~$10.00/day | Free |

Unsplash's free tier: **50 requests/hour** per app. Each dish = 1 request. A 10-dish menu = 10 requests. Plenty for personal/small use. For high traffic, apply for production access on Unsplash (free, just requires approval).

---

## Customisation

| What | Where | How |
|------|-------|-----|
| Rate limit | `.env` | `RATE_LIMIT_MAX_REQUESTS` |
| Claude model | `server.js` line ~80 | Change `claude-opus-4-5` |
| Max image size | `server.js` `express.json` limit | Change `'20mb'` |
| Supported languages | `public/app.js` `LANGUAGES` array | Add/remove entries |
