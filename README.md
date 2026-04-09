<div align="center">

<br/>

```
 ███╗   ███╗███████╗███╗   ██╗██╗   ██╗██╗     ███████╗███╗   ██╗███████╗
 ████╗ ████║██╔════╝████╗  ██║██║   ██║██║     ██╔════╝████╗  ██║██╔════╝
 ██╔████╔██║█████╗  ██╔██╗ ██║██║   ██║██║     █████╗  ██╔██╗ ██║███████╗
 ██║╚██╔╝██║██╔══╝  ██║╚██╗██║██║   ██║██║     ██╔══╝  ██║╚██╗██║╚════██║
 ██║ ╚═╝ ██║███████╗██║ ╚████║╚██████╔╝███████╗███████╗██║ ╚████║███████║
 ╚═╝     ╚═╝╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚══════╝╚══════╝╚═╝  ╚═══╝╚══════╝
```

### 🍽️ Photograph any menu. Understand every dish.

*AI-powered menu translator — no account, no setup, just upload and go.*

<br/>

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Claude](https://img.shields.io/badge/Powered%20by-Claude%20AI-D4A843?style=flat-square)](https://anthropic.com)
[![Unsplash](https://img.shields.io/badge/Photos-Unsplash-000000?style=flat-square&logo=unsplash&logoColor=white)](https://unsplash.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](https://github.com/yourusername/menulens/pulls)

<br/>

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│   📷  Upload menu photo                                 │
│              │                                          │
│              ▼                                          │
│   🤖  Claude reads every dish & translates              │
│              │                                          │
│              ▼                                          │
│   🖼️  Real food photos fetched automatically            │
│              │                                          │
│              ▼                                          │
│   ✨  Beautiful translated menu cards                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

[**✦ Live Demo**](#) · [**Quick Start ↓**](#-quick-start) · [**Deploy Free ↓**](#-deploy-for-free)

<br/>

</div>

---

## ✦ What is MenuLens?

Ever sat in a foreign restaurant, staring at a menu you can't read? **MenuLens solves that.**

Take a photo of any menu — in any language, any cuisine — and MenuLens will:

- 📖 **Read every dish** using Claude's vision AI
- 🌍 **Translate** names and descriptions into your language
- 🖼️ **Show a real photo** of what the dish actually looks like
- 💰 **Display prices** exactly as printed

**14 languages supported** · Works on any menu, worldwide · Zero friction for end users

---

## ✦ Why MenuLens?

| Feature | MenuLens | Google Translate photo | Other tools |
|---------|----------|----------------------|-------------|
| Translates dish descriptions | ✅ Rich 2-sentence descriptions | ❌ Name only | ❌ Name only |
| Shows dish photos | ✅ Auto-fetched | ❌ | ❌ |
| Groups by category | ✅ | ❌ | ❌ |
| Shows price | ✅ | ✅ | ✅ |
| No app install needed | ✅ Web-based | ✅ | varies |
| Users need zero API keys | ✅ Server-side | ✅ | ❌ |

---

## ✦ Supported Languages

| | | | |
|--|--|--|--|
| 🇬🇧 English | 🇨🇳 Chinese | 🇯🇵 Japanese | 🇰🇷 Korean |
| 🇪🇸 Spanish | 🇫🇷 French | 🇩🇪 German | 🇮🇹 Italian |
| 🇧🇷 Portuguese | 🇸🇦 Arabic | 🇮🇳 Hindi | 🇷🇺 Russian |
| 🇹🇭 Thai | 🇻🇳 Vietnamese | | |

---

## ✦ How to Use

Using MenuLens takes **under 30 seconds**:

### Step 1 — Upload your menu photo

> Snap a photo of the menu with your phone, take a screenshot, or use any existing image. Works with photos taken at any angle or lighting. Supports JPG, PNG, and WEBP.

```
📱 Restaurant menu photo
         ↓  drag & drop or click to upload
    [ MenuLens upload zone ]
```

### Step 2 — Choose your language

> Pick the language you want the menu translated into. Select from 14 languages including Chinese, Japanese, French, Arabic, Hindi, and more.

### Step 3 — Click "Translate Menu"

> That's it. In a few seconds you'll see every dish on the menu as a beautiful card showing:
> - **Translated name** in your chosen language
> - **Original name** (so you can order correctly)
> - **Description** — what it tastes like, key ingredients
> - **Real photo** of the dish
> - **Price** as printed on the menu
> - **Category tags** (Spicy · Vegetarian · Signature · etc.)

### Tips for best results

- 📸 **Good lighting** — natural light or bright indoor light works best
- 📐 **Keep it flat** — photograph the menu straight-on, not at a steep angle  
- 🔍 **Capture the full page** — include all text visible on one page
- 📄 **One page at a time** — for long menus, upload one page, then another

---

## ✦ Quick Start

### Prerequisites

- [Node.js 18+](https://nodejs.org) installed
- An [Anthropic API key](https://console.anthropic.com) (~$5 credit = ~500 translations)
- An [Unsplash Access Key](https://unsplash.com/developers) (free, optional — for dish photos)

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/menulens.git
cd menulens
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

Open `.env` and add your keys:

```env
# Required — get from console.anthropic.com
ANTHROPIC_API_KEY=sk-ant-api03-...

# Optional — get from unsplash.com/developers (free)
# Without this, dish photos are disabled but translation still works
UNSPLASH_ACCESS_KEY=...

# Server config
PORT=3000
RATE_LIMIT_WINDOW_MINUTES=60
RATE_LIMIT_MAX_REQUESTS=10
```

### 4. Run

```bash
npm start
```

Open **http://localhost:3000** — done. 🎉

---

## ✦ Get Your API Keys

### Anthropic API Key (required)

1. Go to **[console.anthropic.com](https://console.anthropic.com)**
2. Sign up or log in
3. Click **"API Keys"** in the sidebar → **"Create Key"**
4. Copy the key (shown only once — save it immediately!)
5. Go to **"Billing"** → add $5 credit to activate (~500 menu translations)

### Unsplash Access Key (optional, free)

1. Go to **[unsplash.com/developers](https://unsplash.com/developers)**
2. Click **"Your apps"** → **"New Application"**
3. Accept the API guidelines
4. Give your app a name (e.g. `menulens`) and description
5. Scroll down → copy your **Access Key**

> The free tier gives 50 requests/hour — plenty for personal use.

---

## ✦ Deploy for Free

Share MenuLens with the world in minutes. **No credit card required.**

### 🚂 Railway (recommended — always-on, fast)

1. **Push to GitHub** — create a repo and push your code
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/yourusername/menulens.git
   git push -u origin main
   ```
   > ⚠️ Make sure `.env` is NOT pushed — it's in `.gitignore` by default

2. **Deploy on Railway**
   - Go to [railway.app](https://railway.app) → sign in with GitHub
   - Click **"New Project"** → **"Deploy from GitHub repo"**
   - Select your `menulens` repository

3. **Add environment variables**
   - In Railway dashboard → click your project → **"Variables"** tab
   - Add:
     ```
     ANTHROPIC_API_KEY   = sk-ant-api03-...
     UNSPLASH_ACCESS_KEY = your_key_here
     ```
   - Railway sets `PORT` automatically — don't add it

4. **Get your public URL**
   - Click **"Settings"** → **"Domains"** → **"Generate Domain"**
   - You'll get a URL like `menulens-production.up.railway.app` ✨

5. **Share it!** Anyone can now use it — no setup required on their end.

---

### 🎨 Render (alternative free option)

1. Push to GitHub (same as above)
2. Go to [render.com](https://render.com) → **"New"** → **"Web Service"**
3. Connect your GitHub repo
4. Configure:
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Environment:** Node
5. Add environment variables (same as Railway)
6. Click **"Create Web Service"**

> **Note:** Render's free tier sleeps after 15 minutes of inactivity (first load is slow). Railway stays always-on.

---

## ✦ Project Structure

```
menulens/
│
├── server.js              # Express server — API proxy & rate limiting
├── package.json           # Dependencies
├── .env.example           # Environment variable template
├── .gitignore             # Keeps .env out of git
│
└── public/                # Frontend — served as static files
    ├── index.html         # App markup & layout
    ├── style.css          # Dark luxury theme, animations
    └── app.js             # Frontend logic (no framework, vanilla JS)
```

### Architecture

```
Browser (user)
    │
    │  POST /api/translate  { imageBase64, language }
    ├──────────────────────────────────────────────▶  server.js
    │                                                      │
    │                                              Anthropic Claude API
    │                                              (reads menu, translates)
    │  ◀────────────────────────────────────────────────────┤
    │  { restaurant_type, detected_language, items[] }      │
    │                                                       │
    │  POST /api/photo  { dishName, category }              │
    ├──────────────────────────────────────────────▶  server.js
    │                                                      │
    │                                              Unsplash API
    │                                              (finds food photo)
    │  ◀────────────────────────────────────────────────────┘
    │  { url, credit, creditLink }
    │
  Results rendered as dish cards
```

---

## ✦ Configuration

All configuration lives in `.env`:

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `ANTHROPIC_API_KEY` | ✅ Yes | — | Your Anthropic key |
| `UNSPLASH_ACCESS_KEY` | ⚠️ Optional | — | Dish photos (free). Without this, photos are disabled but translation works |
| `PORT` | No | `3000` | Server port (set automatically on Railway/Render) |
| `RATE_LIMIT_WINDOW_MINUTES` | No | `60` | Rate limit window in minutes |
| `RATE_LIMIT_MAX_REQUESTS` | No | `10` | Max requests per IP per window |

### Tuning the rate limit

```env
# Personal use — just you
RATE_LIMIT_MAX_REQUESTS=100

# Small public site
RATE_LIMIT_MAX_REQUESTS=10

# High-traffic public site — reduce to protect costs
RATE_LIMIT_MAX_REQUESTS=5
```

---

## ✦ Cost Estimate

Running MenuLens is extremely affordable:

| Daily usage | Anthropic cost | Unsplash cost | Total/month |
|-------------|---------------|---------------|-------------|
| 10 menus/day | ~$0.10/day | Free | ~$3/month |
| 50 menus/day | ~$0.50/day | Free | ~$15/month |
| 200 menus/day | ~$2.00/day | Free | ~$60/month |

> Costs are approximate and depend on menu size (number of dishes). A typical 15-dish menu costs ~$0.01–0.02 to translate.

---

## ✦ Troubleshooting

<details>
<summary><b>npm error: cannot find package.json</b></summary>

You're in the wrong folder, or missing `package.json`. Make sure you downloaded the full `menulens-v3` folder and are running commands from inside it.

```bash
ls  # you should see: server.js  package.json  .env.example  public/
```
</details>

<details>
<summary><b>Error: ENOENT: no such file or directory, stat '.../public/index.html'</b></summary>

Your `public/` folder is missing. Your HTML/CSS/JS files need to be inside a `public/` subfolder:

```bash
mkdir public
mv index.html style.css app.js public/
npm start
```
</details>

<details>
<summary><b>❌ Missing ANTHROPIC_API_KEY</b></summary>

Your `.env` file is missing or the key isn't set. Check:

```bash
cat .env  # should show your key
```

If the file doesn't exist: `cp .env.example .env` then add your key.
</details>

<details>
<summary><b>No menu items found</b></summary>

- Make sure the photo is well-lit and in focus
- Try photographing the menu straight-on (not at a steep angle)
- Make sure the menu text is clearly visible and not blurry
- Try a closer crop — just the menu, not the whole table
</details>

<details>
<summary><b>Dish photos not showing</b></summary>

This is normal if `UNSPLASH_ACCESS_KEY` is not set. Translation still works. To enable photos, get a free Unsplash key at [unsplash.com/developers](https://unsplash.com/developers).
</details>

<details>
<summary><b>Port 3000 already in use</b></summary>

Change the port in `.env`:

```env
PORT=3001
```
</details>

---

## ✦ Contributing

Contributions are welcome! Here are some ideas:

- 🌐 Add more languages
- 🎨 New UI themes
- 📱 PWA / mobile app wrapper
- 🔊 Text-to-speech for dish names
- 💾 Save / export translated menus as PDF
- 🔑 User accounts with translation history

To contribute:

```bash
git clone https://github.com/yourusername/menulens.git
cd menulens
npm install
cp .env.example .env  # add your keys
npm run dev           # runs with --watch (auto-restart)
```

Open a pull request — all skill levels welcome!

---

## ✦ License

MIT — free to use, modify, and distribute. See [LICENSE](LICENSE) for details.

---

<div align="center">

<br/>

**Built with** [Claude](https://anthropic.com) · [Unsplash](https://unsplash.com) · [Node.js](https://nodejs.org) · [Express](https://expressjs.com)

*If MenuLens helped you order something delicious, give it a ⭐ on GitHub!*

<br/>

</div>