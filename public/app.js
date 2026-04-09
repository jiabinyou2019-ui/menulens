/* ============================================================
   MenuLens — public/app.js  (backend-proxy version)
   All API calls go to our own server (/api/translate, /api/photo).
   Users need zero keys — just upload and translate.
   No external dependencies — vanilla JS only.
============================================================ */

'use strict';

/* ── LANGUAGES ── */
const LANGUAGES = [
  { code: 'en', name: 'English',    flag: '🇬🇧' },
  { code: 'zh', name: 'Chinese',    flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese',   flag: '🇯🇵' },
  { code: 'ko', name: 'Korean',     flag: '🇰🇷' },
  { code: 'es', name: 'Spanish',    flag: '🇪🇸' },
  { code: 'fr', name: 'French',     flag: '🇫🇷' },
  { code: 'de', name: 'German',     flag: '🇩🇪' },
  { code: 'it', name: 'Italian',    flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', flag: '🇧🇷' },
  { code: 'ar', name: 'Arabic',     flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi',      flag: '🇮🇳' },
  { code: 'ru', name: 'Russian',    flag: '🇷🇺' },
  { code: 'th', name: 'Thai',       flag: '🇹🇭' },
  { code: 'vi', name: 'Vietnamese', flag: '🇻🇳' },
];

const CONCURRENT_PHOTOS = 4; // parallel photo fetches

/* ── STATE ── */
let state = {
  imageBase64:  null,
  imageMime:    null,
  selectedLang: null,
};

/* ── DOM ── */
const $   = id => document.getElementById(id);
const els = {
  fileInput:      $('fileInput'),
  uploadZone:     $('uploadZone'),
  uploadIdle:     $('uploadIdle'),
  uploadPreview:  $('uploadPreview'),
  previewImg:     $('previewImg'),
  clearBtn:       $('clearBtn'),
  langGrid:       $('langGrid'),
  translateBtn:   $('translateBtn'),
  translateLabel: $('translateLabel'),
  errorBanner:    $('errorBanner'),
  errorText:      $('errorText'),
  progressWrap:   $('progressWrap'),
  progressFill:   $('progressFill'),
  progressLabel:  $('progressLabel'),
  resultsSection: $('resultsSection'),
  resultsEyebrow: $('resultsEyebrow'),
  resultsTitle:   $('resultsTitle'),
  resultsMeta:    $('resultsMeta'),
  dishGrid:       $('dishGrid'),
  resetBtn:       $('resetBtn'),
};

/* ════════════════════════════════════════
   INIT
════════════════════════════════════════ */
function init() {
  buildLangGrid();
  bindEvents();
}

/* ── Language grid ── */
function buildLangGrid() {
  LANGUAGES.forEach(lang => {
    const btn = document.createElement('button');
    btn.className = 'lang-btn';
    btn.dataset.code = lang.code;
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = `<span class="lang-flag">${lang.flag}</span>${lang.name}`;
    btn.addEventListener('click', () => selectLang(lang.code));
    els.langGrid.appendChild(btn);
  });
}

function selectLang(code) {
  state.selectedLang = code;
  els.langGrid.querySelectorAll('.lang-btn').forEach(b => {
    const sel = b.dataset.code === code;
    b.classList.toggle('selected', sel);
    b.setAttribute('aria-pressed', sel ? 'true' : 'false');
  });
  checkReady();
}

/* ── Enable translate button when image + language are both set ── */
function checkReady() {
  els.translateBtn.disabled = !(state.imageBase64 && state.selectedLang);
}

/* ════════════════════════════════════════
   EVENTS
════════════════════════════════════════ */
function bindEvents() {
  /* File input change */
  els.fileInput.addEventListener('change', e => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  });

  /* Drag & drop */
  els.uploadZone.addEventListener('dragover', e => {
    e.preventDefault();
    els.uploadZone.classList.add('drag-over');
  });
  els.uploadZone.addEventListener('dragleave', () => {
    els.uploadZone.classList.remove('drag-over');
  });
  els.uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    els.uploadZone.classList.remove('drag-over');
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith('image/')) handleFile(f);
    else showError('Please drop an image file — JPG, PNG, or WEBP.');
  });

  /* Click idle zone to open file browser */
  els.uploadIdle.addEventListener('click', e => {
    if (e.target === els.uploadIdle) els.fileInput.click();
  });

  /* Remove image */
  els.clearBtn.addEventListener('click', e => { e.stopPropagation(); clearImage(); });

  /* Translate */
  els.translateBtn.addEventListener('click', runTranslation);

  /* Reset */
  els.resetBtn.addEventListener('click', resetAll);
}

/* ════════════════════════════════════════
   IMAGE UPLOAD HANDLING
════════════════════════════════════════ */
function handleFile(file) {
  const reader = new FileReader();
  reader.onload = ev => {
    const dataUrl = ev.target.result;
    state.imageBase64 = dataUrl.split(',')[1];
    state.imageMime   = file.type || 'image/jpeg';
    els.previewImg.src = dataUrl;
    els.uploadIdle.classList.add('hidden');
    els.uploadPreview.classList.remove('hidden');
    els.uploadZone.classList.add('has-image');
    checkReady();
  };
  reader.readAsDataURL(file);
}

function clearImage() {
  state.imageBase64 = null;
  state.imageMime   = null;
  els.fileInput.value = '';
  els.previewImg.src  = '';
  els.uploadIdle.classList.remove('hidden');
  els.uploadPreview.classList.add('hidden');
  els.uploadZone.classList.remove('has-image');
  checkReady();
}

/* ════════════════════════════════════════
   MAIN TRANSLATION FLOW
════════════════════════════════════════ */
async function runTranslation() {
  hideError();
  setBtnLoading(true);
  showProgress(5, 'Reading your menu…');
  els.resultsSection.classList.add('hidden');

  const langObj = LANGUAGES.find(l => l.code === state.selectedLang);

  try {
    /* ── Step 1: Send image to our server → Claude translates ── */
    const menuData = await callTranslate(langObj.name);

    showProgress(40, `Found ${menuData.items.length} dishes — fetching photos…`);

    /* ── Step 2: Render dish cards immediately (photos load async) ── */
    renderCards(menuData, langObj);

    /* ── Step 3: Fetch Unsplash photos via our server ── */
    await fetchAllPhotos(menuData.items);

    showProgress(100, 'All done!');
    setTimeout(hideProgress, 900);

  } catch (err) {
    hideProgress();
    showError(err.message || 'Something went wrong. Please try again.');
  } finally {
    setBtnLoading(false);
  }
}

/* ════════════════════════════════════════
   API CALLS — our own server endpoints
════════════════════════════════════════ */

/** POST /api/translate — sends image, gets back menu JSON */
async function callTranslate(targetLanguage) {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64:    state.imageBase64,
      imageMime:      state.imageMime,
      targetLanguage,
    }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Server error (${res.status})`);
  }

  return data; // { restaurant_type, detected_language, items }
}

/** POST /api/photo — sends dish name, gets back photo URL */
async function callPhoto(dishName, category) {
  const res = await fetch('/api/photo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dishName, category }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data.url ? data : null; // { url, credit, creditLink }
}

/* ════════════════════════════════════════
   RENDER DISH CARDS
════════════════════════════════════════ */
function renderCards(menu, langObj) {
  els.resultsEyebrow.textContent = 'Your translated menu';
  els.resultsTitle.textContent   = menu.restaurant_type
    ? `${menu.restaurant_type} Menu`
    : 'Menu Items';
  els.resultsMeta.textContent    =
    `${menu.items.length} item${menu.items.length !== 1 ? 's' : ''} · ` +
    `${menu.detected_language || 'Original'} → ${langObj.name} ${langObj.flag}`;

  els.dishGrid.innerHTML = '';
  menu.items.forEach((dish, i) => {
    els.dishGrid.appendChild(buildCard(dish, i));
  });

  els.resultsSection.classList.remove('hidden');
  els.resetBtn.classList.remove('hidden');
  els.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildCard(dish, i) {
  const card = document.createElement('article');
  card.className = 'dish-card';
  card.style.animationDelay = `${i * 55}ms`;
  card.dataset.index = i;

  const tags  = (dish.tags || []).map(t => `<span class="dish-tag">${esc(t)}</span>`).join('');
  const price = dish.price ? `<div class="dish-price">${esc(dish.price)}</div>` : '';

  card.innerHTML = `
    <div class="dish-img-wrap" id="dimg-${i}">
      <div class="dish-img-skeleton"><div class="spinner"></div></div>
    </div>
    <div class="dish-info">
      <div class="dish-category-label">${esc(dish.category || 'Dish')}</div>
      <h3 class="dish-name">${esc(dish.translated_name)}</h3>
      <p class="dish-name-orig">${esc(dish.original_name)}</p>
      <p class="dish-desc">${esc(dish.description || '')}</p>
      <div class="dish-footer">
        <div class="dish-tags">${tags}</div>
        ${price}
      </div>
    </div>
  `;
  return card;
}

/* ════════════════════════════════════════
   FETCH PHOTOS (via /api/photo proxy)
════════════════════════════════════════ */
async function fetchAllPhotos(items) {
  for (let i = 0; i < items.length; i += CONCURRENT_PHOTOS) {
    const batch = items.slice(i, i + CONCURRENT_PHOTOS);
    await Promise.allSettled(
      batch.map((dish, bi) => fetchAndSetPhoto(dish, i + bi))
    );
    const done = Math.min(i + CONCURRENT_PHOTOS, items.length);
    showProgress(
      Math.min(40 + Math.round((done / items.length) * 58), 98),
      `Fetching photos… (${done}/${items.length})`
    );
  }
}

async function fetchAndSetPhoto(dish, idx) {
  try {
    const result = await callPhoto(dish.original_name || dish.translated_name, dish.category);
    if (result?.url) {
      setCardImage(idx, result.url, dish.translated_name, result.credit, result.creditLink);
    } else {
      setCardError(idx);
    }
  } catch {
    setCardError(idx);
  }
}

function setCardImage(idx, url, alt, credit, creditLink) {
  const wrap = $(`dimg-${idx}`);
  if (!wrap) return;
  wrap.innerHTML = '';

  const img = document.createElement('img');
  img.src     = url;
  img.alt     = alt;
  img.loading = 'lazy';
  wrap.appendChild(img);

  /* Unsplash attribution — required by their API terms */
  if (credit) {
    const attr = document.createElement('a');
    attr.href      = `${creditLink || 'https://unsplash.com'}?utm_source=menulens&utm_medium=referral`;
    attr.target    = '_blank';
    attr.rel       = 'noopener noreferrer';
    attr.className = 'photo-credit';
    attr.textContent = `📷 ${credit} / Unsplash`;
    wrap.appendChild(attr);
  }
}

function setCardError(idx) {
  const wrap = $(`dimg-${idx}`);
  if (!wrap) return;
  wrap.innerHTML = `<div class="dish-img-error">🍽</div>`;
}

/* ════════════════════════════════════════
   UI HELPERS
════════════════════════════════════════ */
function setBtnLoading(on) {
  if (on) {
    els.translateBtn.disabled = true;
    els.translateLabel.innerHTML = `
      <div class="spinner spinner-sm" style="border-top-color:var(--gold);border-color:rgba(212,175,106,0.2);"></div>
      Translating…`;
  } else {
    els.translateLabel.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2.5 8h11M9.5 3.5L14 8l-4.5 4.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Translate Menu`;
    checkReady();
  }
}

function showProgress(pct, label) {
  els.progressWrap.classList.remove('hidden');
  els.progressFill.style.width   = `${pct}%`;
  els.progressLabel.textContent  = label;
}

function hideProgress() {
  els.progressWrap.classList.add('hidden');
  els.progressFill.style.width = '0%';
}

function showError(msg) {
  els.errorText.textContent = msg;
  els.errorBanner.classList.remove('hidden');
  els.errorBanner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideError() {
  els.errorBanner.classList.add('hidden');
}

function resetAll() {
  clearImage();
  state.selectedLang = null;
  els.langGrid.querySelectorAll('.lang-btn').forEach(b => {
    b.classList.remove('selected');
    b.setAttribute('aria-pressed', 'false');
  });
  els.resultsSection.classList.add('hidden');
  els.resetBtn.classList.add('hidden');
  hideProgress();
  hideError();
  els.dishGrid.innerHTML = '';
  setBtnLoading(false);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function esc(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ── Boot ── */
init();
