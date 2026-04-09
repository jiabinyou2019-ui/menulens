/* ============================================================
   MenuLens — server.js
   Express backend proxy — keeps API keys server-side.

   Routes:
     POST /api/translate   — receives menu image, calls Anthropic,
                             returns structured menu JSON
     POST /api/photo       — receives a dish name, searches Unsplash,
                             returns photo URL + credit info

   Rate limiting: 10 requests per IP per hour (configurable in .env)
============================================================ */

require('dotenv').config();

const express    = require('express');
const multer     = require('multer');
const fetch      = require('node-fetch');
const rateLimit  = require('express-rate-limit');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ── Validate required env vars at startup ── */
const ANTHROPIC_KEY  = process.env.ANTHROPIC_API_KEY;
const UNSPLASH_KEY   = process.env.UNSPLASH_ACCESS_KEY;

if (!ANTHROPIC_KEY)  { console.error('❌  Missing ANTHROPIC_API_KEY in .env'); process.exit(1); }
if (!UNSPLASH_KEY)   { console.error('❌  Missing UNSPLASH_ACCESS_KEY in .env'); process.exit(1); }

/* ── Middleware ── */
app.use(cors());
app.use(express.json({ limit: '20mb' }));

// Serve the frontend (public/ folder) as static files
app.use(express.static(path.join(__dirname, 'public')));

/* ── multer: accept base64 JSON body, not multipart ─
   We receive the image as base64 in JSON to keep things simple.
   multer is kept here in case you want to switch to multipart later. */

/* ── Rate limiter ── */
const windowMs  = (parseInt(process.env.RATE_LIMIT_WINDOW_MINUTES) || 60) * 60 * 1000;
const maxReqs   = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 10;

const limiter = rateLimit({
  windowMs,
  max: maxReqs,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      error: `Too many requests. You can translate up to ${maxReqs} menus per hour. Please try again later.`,
    });
  },
});

// Apply rate limiter only to API routes
app.use('/api/', limiter);

/* ══════════════════════════════════════════════════════
   POST /api/translate
   Body: { imageBase64: string, imageMime: string, targetLanguage: string }
   Returns: { restaurant_type, detected_language, items: [...] }
══════════════════════════════════════════════════════ */
app.post('/api/translate', async (req, res) => {
  const { imageBase64, imageMime, targetLanguage } = req.body;

  /* ── Input validation ── */
  if (!imageBase64 || typeof imageBase64 !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid imageBase64.' });
  }
  if (!targetLanguage || typeof targetLanguage !== 'string') {
    return res.status(400).json({ error: 'Missing targetLanguage.' });
  }

  const mime = imageMime || 'image/jpeg';
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedMimes.includes(mime)) {
    return res.status(400).json({ error: 'Unsupported image type. Use JPG, PNG, or WEBP.' });
  }

  /* ── Call Anthropic ── */
  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':      'application/json',
        'x-api-key':         ANTHROPIC_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model:      'claude-opus-4-5',
        max_tokens: 4096,
        system:     buildSystemPrompt(targetLanguage),
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mime, data: imageBase64 },
            },
            {
              type: 'text',
              text: 'Extract and translate all menu items. Return only JSON.',
            },
          ],
        }],
      }),
    });

    if (!anthropicRes.ok) {
      const errBody = await anthropicRes.json().catch(() => ({}));
      console.error('Anthropic error:', errBody);
      return res.status(502).json({
        error: `AI service error: ${errBody?.error?.message || anthropicRes.statusText}`,
      });
    }

    const data    = await anthropicRes.json();
    const rawText = (data.content || []).map(b => b.text || '').join('');

    /* ── Parse Claude's JSON response ── */
    let menu;
    try {
      const cleaned = rawText
        .replace(/^```json\s*/i, '')
        .replace(/```\s*$/, '')
        .trim();
      menu = JSON.parse(cleaned);
    } catch {
      console.error('JSON parse error. Raw Claude output:', rawText.slice(0, 300));
      return res.status(422).json({
        error: 'Could not parse menu data. Please try a clearer photo of the menu.',
      });
    }

    if (!Array.isArray(menu.items) || menu.items.length === 0) {
      return res.status(422).json({
        error: 'No menu items found. Please upload a clear, well-lit photo of a restaurant menu.',
      });
    }

    return res.json(menu);

  } catch (err) {
    console.error('Translate route error:', err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
});

/* ══════════════════════════════════════════════════════
   POST /api/photo
   Body: { dishName: string, category: string }
   Returns: { url: string, credit: string, creditLink: string }
            or { url: null } if nothing found
══════════════════════════════════════════════════════ */
app.post('/api/photo', async (req, res) => {
  const { dishName, category } = req.body;

  if (!dishName || typeof dishName !== 'string') {
    return res.status(400).json({ error: 'Missing dishName.' });
  }

  /* ── Build search query ── */
  const clean = dishName.replace(/\(.*?\)/g, '').trim();
  const query = `${clean} food dish`;

  try {
    const photo = await searchUnsplash(query);

    if (photo) {
      return res.json({
        url:        photo.urls?.regular || photo.urls?.small,
        credit:     photo.user?.name || 'Unsplash',
        creditLink: photo.user?.links?.html || 'https://unsplash.com',
      });
    }

    /* ── Fallback: search by category ── */
    const fallbackPhoto = await searchUnsplash(`${category || 'food'} dish restaurant`);
    if (fallbackPhoto) {
      return res.json({
        url:        fallbackPhoto.urls?.regular || fallbackPhoto.urls?.small,
        credit:     fallbackPhoto.user?.name || 'Unsplash',
        creditLink: fallbackPhoto.user?.links?.html || 'https://unsplash.com',
      });
    }

    return res.json({ url: null });

  } catch (err) {
    console.error('Photo route error:', err);
    return res.json({ url: null }); // graceful degradation — no photo is OK
  }
});

/* ── Unsplash helper ── */
async function searchUnsplash(query) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape&content_filter=high`;
  const res  = await fetch(url, {
    headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` },
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.results?.[0] || null;
}

/* ── System prompt builder ── */
function buildSystemPrompt(targetLanguage) {
  return `You are an expert menu analyst and culinary translator. Extract every dish visible in the menu image.

Return ONLY a valid JSON object — no markdown, no code fences, no commentary.

Schema:
{
  "restaurant_type": "detected cuisine, e.g. Italian, Japanese, French Bistro",
  "detected_language": "language of the original menu",
  "items": [
    {
      "original_name": "exact dish name as printed",
      "translated_name": "dish name in ${targetLanguage}",
      "description": "2 vivid appetising sentences in ${targetLanguage} — ingredients, flavours, textures",
      "price": "price as printed, or null",
      "category": "Appetizer | Soup | Salad | Main | Side | Dessert | Drink | Other",
      "tags": ["up to 3 short tags: e.g. Spicy, Vegetarian, Signature, Grilled, Seafood"]
    }
  ]
}

Rules: extract EVERY dish. Keep original_name exact. Return only the JSON object.`;
}

/* ── Catch-all: serve frontend for any unmatched route ── */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ── Start ── */
app.listen(PORT, () => {
  console.log(`✅  MenuLens running at http://localhost:${PORT}`);
  console.log(`   Rate limit: ${maxReqs} requests / ${windowMs / 60000} min per IP`);
});
