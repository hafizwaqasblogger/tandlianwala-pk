/**
 * Tandlianwala.pk — Interactive Frontend Application
 * Clean, secure vanilla JavaScript (GitHub Pages & PWA ready)
 */
(function () {
  'use strict';

  const DATA = window.TLW_DATA;
  if (!DATA) return;

  const STORAGE_BOOKMARKS = 'tlw_bookmarks_v1';
  const STORAGE_CUSTOM_BIZ = 'tlw_custom_businesses_v1';
  const STORAGE_WEATHER = 'tlw_weather_cache_v2';

  // Auto Date (Pakistan Standard Time) & Live Tandlianwala Weather Engine
  const URDU_DAYS = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
  const URDU_GREG_MONTHS = [
    'جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون',
    'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'
  ];
  const URDU_HIJRI_MONTHS = [
    'محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی',
    'رجب', 'شعبان', 'رمضان', 'شوال', 'ذوالقعدہ', 'ذوالحجہ'
  ];

  // Nanakshahi / Punjabi Desi Calendar (matches 18 Poh 558 on 31 Dec 2026)
  function getDesiDateUrdu(year, month1to12, day) {
    const starts = [
      { m: 1, d: 13, name: 'ماگھ' },
      { m: 2, d: 12, name: 'پھاگن' },
      { m: 3, d: 14, name: 'چیت' },
      { m: 4, d: 14, name: 'بیساکھ' },
      { m: 5, d: 15, name: 'جیٹھ' },
      { m: 6, d: 15, name: 'ہاڑھ' },
      { m: 7, d: 16, name: 'ساون' },
      { m: 8, d: 16, name: 'بھادوں' },
      { m: 9, d: 15, name: 'اسو' },
      { m: 10, d: 15, name: 'کاتک' },
      { m: 11, d: 14, name: 'مگھر' },
      { m: 12, d: 14, name: 'پوہ' }
    ];

    const todayUTC = Date.UTC(year, month1to12 - 1, day);
    let chosen = { startUTC: Date.UTC(year - 1, 11, 14), name: 'پوہ' };
    for (const s of starts) {
      const sUTC = Date.UTC(year, s.m - 1, s.d);
      if (sUTC <= todayUTC) {
        chosen = { startUTC: sUTC, name: s.name };
      }
    }
    const desiDay = Math.floor((todayUTC - chosen.startUTC) / 86400000) + 1;
    const isBeforeChet = month1to12 < 3 || (month1to12 === 3 && day < 14);
    const desiYear = isBeforeChet ? year - 1469 : year - 1468;
    return `${desiDay} ${chosen.name} ${desiYear}`;
  }

  function getKarachiParts(date) {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      weekday: 'short',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric'
    });
    const parts = {};
    fmt.formatToParts(date).forEach((p) => { parts[p.type] = p.value; });
    const wkMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return {
      weekdayIdx: wkMap[parts.weekday] ?? date.getDay(),
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day)
    };
  }

  function getHijriUrdu(date) {
    try {
      // Align Umm al-Qura with Pakistan (Ruet-e-Hilal) which is typically -1 day
      const pkAdjusted = new Date(date.getTime() - 86400000);
      const fmt = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
        timeZone: 'Asia/Karachi',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
      });
      const parts = {};
      fmt.formatToParts(pkAdjusted).forEach((p) => { parts[p.type] = p.value; });
      const hDay = Number(parts.day);
      const hMonth = Number(parts.month);
      const hYear = Number(parts.year);
      if (hDay && hMonth >= 1 && hMonth <= 12 && hYear) {
        return `${hDay} ${URDU_HIJRI_MONTHS[hMonth - 1]} ${hYear}`;
      }
    } catch {
      // Fallback below
    }
    return '';
  }

  function renderAutoDates() {
    const now = new Date();
    const pkt = getKarachiParts(now);

    const dayEl = document.getElementById('metaDayName');
    const gregEl = document.getElementById('metaGregorian');
    const hijriEl = document.getElementById('metaHijri');
    const desiEl = document.getElementById('metaDesi');

    if (dayEl) dayEl.textContent = URDU_DAYS[pkt.weekdayIdx];
    if (gregEl) gregEl.textContent = `${pkt.day} ${URDU_GREG_MONTHS[pkt.month - 1]} ${pkt.year}`;

    const hijri = getHijriUrdu(now);
    if (hijriEl && hijri) hijriEl.textContent = hijri;

    if (desiEl) desiEl.textContent = getDesiDateUrdu(pkt.year, pkt.month, pkt.day);
  }

  function mapWeatherCodeUrdu(code, isDay) {
    const day = isDay !== 0;
    if (code === 0) return { icon: day ? '☀️' : '🌙', text: day ? 'دھوپ' : 'صاف رات' };
    if (code === 1) return { icon: day ? '🌤️' : '🌙', text: day ? 'زیادہ تر دھوپ' : 'صاف آسمان' };
    if (code === 2) return { icon: '⛅', text: 'جزوی ابر آلود' };
    if (code === 3) return { icon: '☁️', text: 'ابر آلود' };
    if (code === 45 || code === 48) return { icon: '🌫️', text: 'دھند' };
    if (code >= 51 && code <= 57) return { icon: '🌦️', text: 'بوندا باندی' };
    if ((code >= 61 && code <= 65) || (code >= 80 && code <= 82)) return { icon: '🌧️', text: 'بارش' };
    if (code === 66 || code === 67) return { icon: '🌧️', text: 'سرد بارش' };
    if (code >= 71 && code <= 77) return { icon: '❄️', text: 'برفباری' };
    if (code >= 95) return { icon: '⛈️', text: 'گرج چمک' };
    return { icon: day ? '☀️' : '🌙', text: day ? 'موسم صاف' : 'رات صاف' };
  }

  let latestWeatherData = null;

  function applyWeatherUI(data) {
    const iconEl = document.getElementById('weatherIcon');
    const tempEl = document.getElementById('weatherTemp');
    const descEl = document.getElementById('weatherDesc');
    const btnEl = document.getElementById('metaWeather');
    if (!tempEl || !data) return;

    latestWeatherData = data;
    const info = mapWeatherCodeUrdu(data.code, data.isDay);
    if (iconEl) iconEl.textContent = info.icon;
    tempEl.textContent = `${Math.round(data.temp)}°C`;
    if (descEl) descEl.textContent = info.text;
    if (btnEl) {
      const hum = data.humidity != null ? ` • نمی: ${Math.round(data.humidity)}%` : '';
      const wind = data.wind != null ? ` • ہوا: ${Math.round(data.wind)} km/h` : '';
      btnEl.title = `تاندلیانوالہ کا لائیو موسم: ${Math.round(data.temp)}°C ${info.text}${hum}${wind} (تفصیل و 7 دن کی پیشگوئی کے لیے کلک کریں)`;
    }
  }

  function openWeatherModal() {
    if (!latestWeatherData) {
      fetchLiveWeather(true);
      return;
    }
    const d = latestWeatherData;
    const info = mapWeatherCodeUrdu(d.code, d.isDay);
    const updatedStr = d.fetchedAt
      ? new Intl.DateTimeFormat('en-PK', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(d.fetchedAt))
      : '';

    const forecastHtml = (d.daily || []).map((day) => {
      const fInfo = mapWeatherCodeUrdu(day.code, 1);
      const dt = new Date(day.date + 'T12:00:00+05:00');
      const dayLabel = URDU_DAYS[getKarachiParts(dt).weekdayIdx];
      return `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 12px;background:var(--mint);border:1px solid var(--border);border-radius:10px;margin-bottom:6px;">
          <strong style="min-width:72px;color:var(--emerald-deep);">${esc(dayLabel)}</strong>
          <span>${esc(fInfo.icon)} ${esc(fInfo.text)}</span>
          <span dir="ltr" style="font-weight:700;color:var(--emerald-deep);">${Math.round(day.max)}° / <span style="color:var(--ink-subtle);">${Math.round(day.min)}°</span></span>
        </div>`;
    }).join('');

    document.getElementById('modalBadge').textContent = 'لائیو موسم • Tandlianwala';
    document.getElementById('modalTitle').textContent = `${info.icon} ${Math.round(d.temp)}°C — ${info.text}`;
    document.getElementById('modalBody').innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <span class="pill">نمی: ${d.humidity != null ? Math.round(d.humidity) + '%' : '--'}</span>
        <span class="pill">ہوا: ${d.wind != null ? Math.round(d.wind) + ' km/h' : '--'}</span>
        ${d.feelsLike != null ? `<span class="pill">محسوس: ${Math.round(d.feelsLike)}°C</span>` : ''}
        ${updatedStr ? `<span class="pill pill--dark">اپ ڈیٹ: ${esc(updatedStr)}</span>` : ''}
      </div>
      ${forecastHtml ? '<h3 style="margin:10px 0 8px;">آنے والے 7 دنوں کا موسم</h3>' + forecastHtml : ''}
      <p style="font-size:0.8rem;color:var(--ink-subtle);margin:10px 0 0;">موسم کا ڈیٹا Open-Meteo (GFS + Global Best Match ماڈلز) کے اوسط سے خودکار ہر 5 منٹ بعد اپ ڈیٹ ہوتا ہے۔</p>
    `;
    document.getElementById('modalActions').innerHTML = `
      <button type="button" class="btn btn--primary btn--sm" id="btnRefreshWeatherNow">🔄 ابھی ریفریش کریں</button>
      <a class="btn btn--outline btn--sm" href="https://www.google.com/search?q=tandlianwala+weather" target="_blank" rel="noopener noreferrer">گوگل پر دیکھیں ↗</a>
    `;
    document.getElementById('btnRefreshWeatherNow')?.addEventListener('click', () => {
      fetchLiveWeather(true, true);
    });
    openModal('detailModal');
  }

  function avgValid(arr) {
    const nums = arr.filter((v) => typeof v === 'number' && !Number.isNaN(v));
    if (!nums.length) return null;
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  }

  async function fetchLiveWeather(force, reopenModal) {
    const CACHE_MAX_MS = 5 * 60 * 1000; // 5 minutes live refresh
    const cached = loadJSON(STORAGE_WEATHER, null);
    if (cached) applyWeatherUI(cached);
    if (!force && cached && Date.now() - cached.fetchedAt < CACHE_MAX_MS) {
      return;
    }

    const [lat, lon] = DATA.meta.coordinates;
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FKarachi&forecast_days=7`;

    try {
      const [rBest, rGfs] = await Promise.allSettled([
        fetch(`${base}&models=best_match`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
        fetch(`${base}&models=gfs_seamless`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null))
      ]);
      const jBest = rBest.status === 'fulfilled' ? rBest.value : null;
      const jGfs = rGfs.status === 'fulfilled' ? rGfs.value : null;
      const cBest = jBest && jBest.current;
      const cGfs = jGfs && jGfs.current;
      if (!cBest && !cGfs) throw new Error('invalid weather payload');

      // Live blend of Global Best Match + NOAA GFS (closely matches Google Weather)
      const temp = avgValid([cBest?.temperature_2m, cGfs?.temperature_2m]);
      if (temp == null) throw new Error('no temp');

      const humidity = avgValid([cBest?.relative_humidity_2m, cGfs?.relative_humidity_2m]);
      const wind = avgValid([cBest?.wind_speed_10m, cGfs?.wind_speed_10m]);
      const feelsLike = avgValid([cBest?.apparent_temperature, cGfs?.apparent_temperature]);
      const code = cBest?.weather_code ?? cGfs?.weather_code ?? 0;
      const isDay = cBest?.is_day ?? cGfs?.is_day ?? 1;

      const dBest = jBest?.daily;
      const dGfs = jGfs?.daily;
      const times = dBest?.time || dGfs?.time || [];
      const daily = [];
      for (let i = 0; i < Math.min(7, times.length); i++) {
        const maxT = avgValid([dBest?.temperature_2m_max?.[i], dGfs?.temperature_2m_max?.[i]]);
        const minT = avgValid([dBest?.temperature_2m_min?.[i], dGfs?.temperature_2m_min?.[i]]);
        const dCode = dBest?.weather_code?.[i] ?? dGfs?.weather_code?.[i] ?? 0;
        if (maxT != null && minT != null) {
          daily.push({ date: times[i], max: maxT, min: minT, code: dCode });
        }
      }

      const weatherData = {
        temp,
        humidity,
        feelsLike,
        isDay,
        code,
        wind,
        daily,
        fetchedAt: Date.now()
      };
      saveJSON(STORAGE_WEATHER, weatherData);
      applyWeatherUI(weatherData);
      if (force) showToast('تاندلیانوالہ کا لائیو موسم اپ ڈیٹ ہو گیا!');
      if (reopenModal) openWeatherModal();
    } catch {
      if (!cached) {
        const descEl = document.getElementById('weatherDesc');
        if (descEl) descEl.textContent = 'تاندلیانوالہ';
      }
    }
  }

  function initTopMetaBar() {
    renderAutoDates();
    // Auto-update day/date at midnight Pakistan time (checked every 60s)
    setInterval(renderAutoDates, 60 * 1000);

    // Live Tandlianwala weather (auto-refreshes every 5 minutes)
    fetchLiveWeather(false);
    setInterval(() => fetchLiveWeather(false), 5 * 60 * 1000);

    document.getElementById('metaWeather')?.addEventListener('click', openWeatherModal);
  }

  // State
  let bookmarks = loadJSON(STORAGE_BOOKMARKS, []);
  let customBusinesses = loadJSON(STORAGE_CUSTOM_BIZ, []);
  let activeVillageSeries = 'تمام';
  let activeEduSector = 'all';
  let deferredInstallPrompt = null;
  let leafletMap = null;
  let mapMarkers = [];

  // Security helper: escape all dynamic text before HTML injection
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable or full
    }
  }

  function allBusinesses() {
    return [...customBusinesses, ...DATA.businesses];
  }

  // Toast Notification
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2800);
  }

  // Modal helpers
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeAllModals() {
    document.querySelectorAll('.modal.is-open').forEach((m) => m.classList.remove('is-open'));
    document.body.style.overflow = '';
  }

  // Bookmarks
  function isBookmarked(itemId) {
    return bookmarks.some((b) => b.id === itemId);
  }

  function toggleBookmark(item) {
    const idx = bookmarks.findIndex((b) => b.id === item.id);
    if (idx >= 0) {
      bookmarks.splice(idx, 1);
      showToast('محفوظ شدہ فہرست سے ہٹا دیا گیا');
    } else {
      bookmarks.unshift({
        id: item.id,
        title: item.title,
        type: item.type,
        summary: item.summary || ''
      });
      showToast('محفوظ شدہ فہرست میں شامل کر لیا گیا');
    }
    saveJSON(STORAGE_BOOKMARKS, bookmarks);
    updateSavedBadge();
    refreshSaveButtons();
  }

  function updateSavedBadge() {
    const badge = document.getElementById('savedCount');
    if (badge) badge.textContent = String(bookmarks.length);
  }

  function refreshSaveButtons() {
    document.querySelectorAll('[data-save-id]').forEach((btn) => {
      const saved = isBookmarked(btn.dataset.saveId);
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', String(saved));
      btn.title = saved ? 'محفوظ شدہ سے ہٹائیں' : 'محفوظ کریں';
    });
  }

  // Detail Reader Modal
  function openDetail({ id, badge, title, paragraphs, metaRows, shareText }) {
    document.getElementById('modalBadge').textContent = badge || 'معلومات';
    document.getElementById('modalTitle').textContent = title;

    const body = document.getElementById('modalBody');
    let html = '';
    if (metaRows && metaRows.length) {
      html += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">';
      metaRows.forEach((m) => {
        html += `<span class="pill">${esc(m)}</span>`;
      });
      html += '</div>';
    }
    (paragraphs || []).forEach((p) => {
      html += `<p>${esc(p)}</p>`;
    });
    body.innerHTML = html;

    const actions = document.getElementById('modalActions');
    const saved = id ? isBookmarked(id) : false;
    const shareMsg = encodeURIComponent(`${shareText || title} — ${window.location.href}`);
    actions.innerHTML = `
      ${id ? `<button type="button" class="btn btn--soft btn--sm" id="modalSaveBtn">${saved ? '✅ محفوظ شدہ' : '🔖 محفوظ کریں'}</button>` : ''}
      <a class="btn btn--primary btn--sm" href="https://wa.me/?text=${shareMsg}" target="_blank" rel="noopener noreferrer">واٹس ایپ شیئر ↗</a>
      <button type="button" class="btn btn--outline btn--sm" id="modalCopyBtn">لنک کاپی کریں</button>
    `;

    const saveBtn = document.getElementById('modalSaveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        toggleBookmark({ id, title, type: badge || 'معلومات', summary: (paragraphs && paragraphs[0]) || '' });
        saveBtn.textContent = isBookmarked(id) ? '✅ محفوظ شدہ' : '🔖 محفوظ کریں';
      });
    }

    const copyBtn = document.getElementById('modalCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const text = `${title}\n${window.location.href}`;
        navigator.clipboard?.writeText(text).then(
          () => showToast('لنک کاپی ہو گیا!'),
          () => showToast('کاپی ممکن نہ ہوا')
        );
      });
    }

    openModal('detailModal');
  }

  // Render Ticker
  function renderTicker() {
    const track = document.getElementById('tickerTrack');
    if (!track) return;
    const groupHtml = DATA.ticker
      .map(
        (item) =>
          `<button type="button" class="header-news__item" data-ticker-id="${esc(item.id)}">${esc(item.text)}</button>`
      )
      .join('');
    // Duplicate group for seamless continuous scroll
    track.innerHTML = `<div class="header-news__group">${groupHtml}</div><div class="header-news__group" aria-hidden="true">${groupHtml}</div>`;

    track.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ticker-id]');
      if (!btn) return;
      const targetId = btn.dataset.tickerId;
      const newsItem = DATA.news.find((n) => n.id === targetId);
      if (newsItem) {
        openNewsDetail(newsItem);
        return;
      }
      const colItem = DATA.columns.find((c) => c.id === targetId);
      if (colItem) openColumnDetail(colItem);
    });

    const toggleBtn = document.getElementById('btnToggleTicker');
    const headerNews = document.getElementById('headerNews');
    if (toggleBtn && headerNews) {
      toggleBtn.addEventListener('click', () => {
        const paused = headerNews.classList.toggle('is-paused');
        toggleBtn.textContent = paused ? '▶' : '⏸';
      });
    }
  }

  // Render Hero Stats
  function renderStats() {
    const grid = document.getElementById('heroStatsGrid');
    if (!grid) return;
    grid.innerHTML = DATA.stats
      .map(
        (s) => `
        <div class="stat-box">
          <span class="stat-value">${esc(s.value)}</span>
          <div class="stat-label">${esc(s.label)}</div>
          <div class="stat-sub">${esc(s.sub)}</div>
        </div>`
      )
      .join('');
  }

  // Render 9-Card Hub
  function renderHub() {
    const grid = document.getElementById('hubGrid');
    if (!grid) return;
    grid.innerHTML = DATA.categoriesHub
      .map(
        (c) => `
        <a href="${esc(c.target)}" class="hub-card">
          <div class="hub-icon" aria-hidden="true">${esc(c.icon)}</div>
          <div>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.desc)}</p>
          </div>
        </a>`
      )
      .join('');
  }

  // News
  function openNewsDetail(item) {
    openDetail({
      id: item.id,
      badge: item.category,
      title: item.title,
      metaRows: [item.dateLabel, 'Tandlianwala.pk'],
      paragraphs: item.content,
      shareText: item.title
    });
  }

  function renderNews() {
    const container = document.getElementById('newsContainer');
    if (!container) return;
    const featured = DATA.news[0];
    const others = DATA.news.slice(1);

    container.innerHTML = `
      <article class="news-featured">
        <div>
          <div class="news-meta">
            <span class="pill pill--light">${esc(featured.icon)} ${esc(featured.category)}</span>
            <span style="color:var(--mint);">${esc(featured.dateLabel)}</span>
          </div>
          <h3>${esc(featured.title)}</h3>
          <p>${esc(featured.excerpt)}</p>
        </div>
        <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn--soft btn--sm" data-open-news="${esc(featured.id)}">مکمل خبر پڑھیں ←</button>
          <button type="button" class="icon-btn" data-save-id="${esc(featured.id)}" data-save-type="news" aria-label="خبر محفوظ کریں">🔖</button>
        </div>
      </article>
      <div class="news-list">
        ${others
          .map(
            (n) => `
            <article class="news-item-card" data-open-news="${esc(n.id)}" tabindex="0" role="button">
              <div class="news-meta" style="margin-bottom:4px;">
                <span class="pill">${esc(n.icon)} ${esc(n.category)}</span>
                <span style="color:var(--ink-subtle);font-size:0.78rem;">${esc(n.dateLabel)}</span>
              </div>
              <h3>${esc(n.title)}</h3>
              <p>${esc(n.excerpt)}</p>
            </article>`
          )
          .join('')}
      </div>
    `;

    container.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-id]');
      if (saveBtn) {
        e.stopPropagation();
        const item = DATA.news.find((n) => n.id === saveBtn.dataset.saveId);
        if (item) toggleBookmark({ id: item.id, title: item.title, type: item.category, summary: item.excerpt });
        return;
      }
      const card = e.target.closest('[data-open-news]');
      if (!card) return;
      const item = DATA.news.find((n) => n.id === card.dataset.openNews);
      if (item) openNewsDetail(item);
    });
  }

  // Columns
  function openColumnDetail(col) {
    openDetail({
      id: col.id,
      badge: col.tag,
      title: col.title,
      metaRows: [col.author, col.readTime],
      paragraphs: col.content,
      shareText: col.title
    });
  }

  function renderColumns() {
    const grid = document.getElementById('columnsGrid');
    if (!grid) return;
    grid.innerHTML = DATA.columns
      .map(
        (c) => `
        <article class="card">
          <div class="card-top">
            <span class="pill">${esc(c.icon)} ${esc(c.tag)}</span>
            <span style="font-size:0.8rem;color:var(--ink-subtle);">${esc(c.readTime)}</span>
          </div>
          <h3>${esc(c.title)}</h3>
          <p>${esc(c.excerpt)}</p>
          <div class="card-footer">
            <button type="button" class="btn btn--primary btn--sm" data-open-col="${esc(c.id)}">مضمون پڑھیں</button>
            <button type="button" class="icon-btn" data-save-col="${esc(c.id)}" data-save-id="${esc(c.id)}" aria-label="کالم محفوظ کریں">🔖</button>
          </div>
        </article>`
      )
      .join('');

    grid.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-col]');
      if (saveBtn) {
        const col = DATA.columns.find((c) => c.id === saveBtn.dataset.saveCol);
        if (col) toggleBookmark({ id: col.id, title: col.title, type: col.tag, summary: col.excerpt });
        return;
      }
      const btn = e.target.closest('[data-open-col]');
      if (!btn) return;
      const col = DATA.columns.find((c) => c.id === btn.dataset.openCol);
      if (col) openColumnDetail(col);
    });
  }

  // Villages & Union Councils
  function renderVillageChips() {
    const row = document.getElementById('villageSeriesChips');
    if (!row) return;
    const seriesList = ['تمام', ...new Set(DATA.villages.map((v) => v.series))];
    row.innerHTML = seriesList
      .map(
        (s) =>
          `<button type="button" class="chip ${s === activeVillageSeries ? 'active' : ''}" data-series="${esc(s)}">${esc(s)}</button>`
      )
      .join('');

    row.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-series]');
      if (!btn) return;
      activeVillageSeries = btn.dataset.series;
      row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderVillages();
    });
  }

  function renderVillages() {
    const grid = document.getElementById('villagesGrid');
    const q = (document.getElementById('villageSearch')?.value || '').trim().toLowerCase();
    if (!grid) return;

    const filtered = DATA.villages.filter((v) => {
      const matchSeries = activeVillageSeries === 'تمام' || v.series === activeVillageSeries;
      const matchQ =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.desc.toLowerCase().includes(q) ||
        v.series.toLowerCase().includes(q) ||
        v.code.includes(q);
      return matchSeries && matchQ;
    });

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">کوئی چک نمبر یا گاؤں نہیں ملا۔ براہِ کرم دوسرا نام یا نمبر آزمائیں۔</div>';
      return;
    }

    grid.innerHTML = filtered
      .map(
        (v) => `
        <article class="card">
          <div class="card-top">
            <span class="pill">${esc(v.type)}</span>
            <span class="pill pill--dark" dir="ltr">${esc(v.code)}</span>
          </div>
          <h3>${esc(v.name)}</h3>
          <p>${esc(v.desc)}</p>
          <div class="card-footer">
            <button type="button" class="btn btn--soft btn--sm" data-open-village="${esc(v.id)}">تفصیل دیکھیں</button>
            <button type="button" class="icon-btn" data-save-village="${esc(v.id)}" data-save-id="${esc(v.id)}" aria-label="محفوظ کریں">🔖</button>
          </div>
        </article>`
      )
      .join('');
    refreshSaveButtons();
  }

  function bindVillagesEvents() {
    document.getElementById('villageSearch')?.addEventListener('input', renderVillages);
    document.getElementById('villagesGrid')?.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-village]');
      if (saveBtn) {
        const v = DATA.villages.find((x) => x.id === saveBtn.dataset.saveVillage);
        if (v) toggleBookmark({ id: v.id, title: v.name, type: v.type, summary: v.desc });
        return;
      }
      const btn = e.target.closest('[data-open-village]');
      if (!btn) return;
      const v = DATA.villages.find((x) => x.id === btn.dataset.openVillage);
      if (v) {
        openDetail({
          id: v.id,
          badge: v.series,
          title: v.name,
          metaRows: [`قسم: ${v.type}`, `پوسٹل کوڈ: ${v.code}`, 'تحصیل تاندلیانوالہ'],
          paragraphs: [
            v.desc,
            'نوٹ: اگر آپ اس چک نمبر یا یونین کونسل کی مزید تفصیل، آبادی، سکول یا ہسپتال کی معلومات شامل کروانا چاہتے ہیں تو نیچے دیے گئے فارم سے رابطہ کریں۔'
          ],
          shareText: v.name
        });
      }
    });
  }

  // Business Directory
  function populateBusinessFilters() {
    const areaSel = document.getElementById('businessAreaFilter');
    const catSel = document.getElementById('businessCategoryFilter');
    const formArea = document.getElementById('bizArea');
    const formCat = document.getElementById('bizCategory');

    if (areaSel) {
      areaSel.innerHTML = DATA.businessAreas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    }
    if (catSel) {
      catSel.innerHTML = DATA.businessCategories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    }
    if (formArea) {
      formArea.innerHTML = DATA.businessAreas
        .filter((a) => a !== 'تمام علاقے')
        .map((a) => `<option value="${esc(a)}">${esc(a)}</option>`)
        .join('');
    }
    if (formCat) {
      formCat.innerHTML = DATA.businessCategories
        .filter((c) => c !== 'تمام کیٹیگریز')
        .map((c) => `<option value="${esc(c)}">${esc(c)}</option>`)
        .join('');
    }
  }

  function renderBusinesses() {
    const grid = document.getElementById('businessGrid');
    if (!grid) return;

    const q = (document.getElementById('businessSearch')?.value || '').trim().toLowerCase();
    const area = document.getElementById('businessAreaFilter')?.value || 'تمام علاقے';
    const cat = document.getElementById('businessCategoryFilter')?.value || 'تمام کیٹیگریز';

    const list = allBusinesses().filter((b) => {
      const mArea = area === 'تمام علاقے' || b.area === area;
      const mCat = cat === 'تمام کیٹیگریز' || b.category === cat;
      const mQ =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.desc.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q);
      return mArea && mCat && mQ;
    });

    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">اس فلٹر کے تحت کوئی کاروبار نہیں ملا۔ آپ اپنا کاروبار نیچے سے شامل کر سکتے ہیں۔</div>';
      return;
    }

    grid.innerHTML = list
      .map(
        (b) => `
        <article class="card">
          <div class="card-top">
            <span class="pill">${esc(b.category)}</span>
            <span class="pill ${b.isCustom ? 'pill--dark' : ''}">${b.isCustom ? 'نیا اندراج' : esc(b.area)}</span>
          </div>
          <h3>${esc(b.name)}</h3>
          <p>${esc(b.desc)}</p>
          <div class="card-meta">
            <span>📍 ${esc(b.area)}</span>
            <span>🕒 ${esc(b.hours)}</span>
          </div>
          <div class="card-footer">
            <button type="button" class="btn btn--soft btn--sm" data-open-biz="${esc(b.id)}">رابطہ و تفصیل</button>
            <button type="button" class="icon-btn" data-save-biz="${esc(b.id)}" data-save-id="${esc(b.id)}" aria-label="محفوظ کریں">🔖</button>
          </div>
        </article>`
      )
      .join('');
    refreshSaveButtons();
  }

  function bindBusinessEvents() {
    ['businessSearch', 'businessAreaFilter', 'businessCategoryFilter'].forEach((id) => {
      document.getElementById(id)?.addEventListener(id === 'businessSearch' ? 'input' : 'change', renderBusinesses);
    });

    document.getElementById('businessGrid')?.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-save-biz]');
      if (saveBtn) {
        const b = allBusinesses().find((x) => x.id === saveBtn.dataset.saveBiz);
        if (b) toggleBookmark({ id: b.id, title: b.name, type: b.category, summary: b.desc });
        return;
      }
      const btn = e.target.closest('[data-open-biz]');
      if (!btn) return;
      const b = allBusinesses().find((x) => x.id === btn.dataset.openBiz);
      if (b) {
        openDetail({
          id: b.id,
          badge: b.category,
          title: b.name,
          metaRows: [`علاقہ: ${b.area}`, `اوقات: ${b.hours}`, `رابطہ: ${b.phone}`],
          paragraphs: [b.desc],
          shareText: `${b.name} (${b.area}, Tandlianwala)`
        });
      }
    });
  }

  // Education
  function renderEducation() {
    const grid = document.getElementById('educationGrid');
    if (!grid) return;
    const list = DATA.education.filter((e) => activeEduSector === 'all' || e.sector === activeEduSector);
    grid.innerHTML = list
      .map(
        (ed) => `
        <article class="card">
          <div class="card-top">
            <span class="pill">${esc(ed.level)}</span>
            <span class="pill ${ed.sector === 'سرکاری' ? 'pill--dark' : ''}">${esc(ed.sector)}</span>
          </div>
          <h3>${esc(ed.name)}</h3>
          <p>${esc(ed.desc)}</p>
          <div class="card-meta"><span>📍 ${esc(ed.area)}</span></div>
        </article>`
      )
      .join('');
  }

  function bindEducationChips() {
    const row = document.getElementById('eduChips');
    if (!row) return;
    row.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-edu]');
      if (!btn) return;
      activeEduSector = btn.dataset.edu;
      row.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === btn));
      renderEducation();
    });
  }

  // Health
  function renderHealth() {
    const grid = document.getElementById('healthGrid');
    if (!grid) return;
    grid.innerHTML = DATA.health
      .map(
        (h) => `
        <article class="card">
          <div class="card-top">
            <span class="pill">${esc(h.type)}</span>
            <span style="font-size:0.78rem;color:var(--emerald);font-weight:700;">${esc(h.hours)}</span>
          </div>
          <h3>${esc(h.name)}</h3>
          <p>${esc(h.desc)}</p>
          ${h.specialists ? `<div style="font-size:0.82rem;background:var(--mint);border:1px solid var(--mint-border);padding:6px 10px;border-radius:10px;color:var(--emerald-deep);"><strong>شعبے:</strong> ${esc(h.specialists)}</div>` : ''}
          <div class="card-meta">
            <span>📍 ${esc(h.area)}</span>
            <span dir="ltr">📞 ${esc(h.phone)}</span>
          </div>
          <div class="card-footer">
            ${h.mapUrl ? `<a href="${esc(h.mapUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">📍 لائیو لوکیشن ↗</a>` : ''}
            ${/^[0-9-]+$/.test(h.phone) ? `<a href="tel:${esc(h.phone.replace(/-/g, ''))}" class="btn btn--outline btn--sm">📞 کال</a>` : ''}
          </div>
        </article>`
      )
      .join('');
  }

  // Sports & Culture
  function renderSportsAndCulture() {
    const sp = document.getElementById('sportsGrid');
    if (sp) {
      sp.innerHTML = DATA.sports
        .map(
          (item) => `
          <article class="card">
            <div class="hub-icon" aria-hidden="true">${esc(item.icon)}</div>
            <h3>${esc(item.name)}</h3>
            <p>${esc(item.desc)}</p>
            <div class="card-meta"><span>📍 ${esc(item.area)}</span></div>
          </article>`
        )
        .join('');
    }

    const cu = document.getElementById('cultureGrid');
    if (cu) {
      cu.innerHTML = DATA.culture
        .map(
          (item) => `
          <article class="card">
            <div class="hub-icon" aria-hidden="true">${esc(item.icon)}</div>
            <h3>${esc(item.name)}</h3>
            <p>${esc(item.desc)}</p>
          </article>`
        )
        .join('');
    }
  }

  // Emergency
  function renderEmergency() {
    const grid = document.getElementById('emergencyGrid');
    if (!grid) return;
    grid.innerHTML = DATA.emergency
      .map((em) => {
        const isCallable = em.number.length <= 5;
        const tag = isCallable ? `a href="tel:${esc(em.number)}"` : 'div';
        const closeTag = isCallable ? 'a' : 'div';
        return `
          <${tag} class="emergency-card">
            <div style="font-size:1.7rem;">${esc(em.icon)}</div>
            <strong style="display:block;font-size:0.94rem;">${esc(em.title)}</strong>
            <span class="emergency-number">${esc(em.number)}</span>
            <span style="font-size:0.78rem;color:var(--mint-strong);">${esc(em.note)}</span>
          </${closeTag}>`;
      })
      .join('');
  }

  // FAQ
  function renderFaqs() {
    const list = document.getElementById('faqList');
    if (!list) return;
    list.innerHTML = DATA.faqs
      .map(
        (f, i) => `
        <details class="faq-item" ${i === 0 ? 'open' : ''}>
          <summary>${esc(f.q)}</summary>
          <p>${esc(f.a)}</p>
        </details>`
      )
      .join('');
  }

  // Interactive Leaflet Map
  function initMap() {
    const mapEl = document.getElementById('tlwMap');
    const listEl = document.getElementById('landmarkList');
    if (!mapEl || !listEl) return;

    listEl.innerHTML = DATA.landmarks
      .map(
        (lm, idx) => `
        <button type="button" class="landmark-btn ${idx === 0 ? 'active' : ''}" data-lm-idx="${idx}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="color:var(--emerald-deep);">${esc(lm.name)}</strong>
            <span class="pill" style="font-size:0.72rem;">${esc(lm.cat)}</span>
          </div>
          <div style="font-size:0.82rem;color:var(--ink-muted);margin-top:3px;">${esc(lm.desc)}</div>
        </button>`
      )
      .join('');

    if (typeof window.L === 'undefined') {
      mapEl.innerHTML = `
        <div style="padding:36px;text-align:center;color:var(--emerald-deep);">
          <h3>🗺️ نقشہ لوڈ نہیں ہو سکا</h3>
          <p>انٹرنیٹ کنکشن چیک کریں یا نیچے دیے گئے بٹن سے گوگل میپس پر دیکھیں۔</p>
          <a class="btn btn--primary" href="https://www.google.com/maps/search/?api=1&query=Tandlianwala,Punjab,Pakistan" target="_blank" rel="noopener noreferrer">گوگل میپس کھولیں ↗</a>
        </div>`;
      return;
    }

    leafletMap = window.L.map(mapEl, { scrollWheelZoom: false }).setView(DATA.meta.coordinates, 13);
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(leafletMap);

    mapMarkers = DATA.landmarks.map((lm) => {
      const marker = window.L.marker([lm.lat, lm.lng])
        .addTo(leafletMap)
        .bindPopup(`<div dir="rtl" style="font-family:'Noto Sans Arabic',sans-serif;text-align:right;"><strong>${esc(lm.name)}</strong><br><span style="font-size:12px;">${esc(lm.desc)}</span></div>`);
      return marker;
    });

    if (mapMarkers[0]) mapMarkers[0].openPopup();

    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lm-idx]');
      if (!btn || !leafletMap) return;
      const idx = Number(btn.dataset.lmIdx);
      const lm = DATA.landmarks[idx];
      if (!lm) return;
      listEl.querySelectorAll('.landmark-btn').forEach((b) => b.classList.toggle('active', b === btn));
      leafletMap.flyTo([lm.lat, lm.lng], 14, { duration: 0.7 });
      if (mapMarkers[idx]) mapMarkers[idx].openPopup();
    });
  }

  // Global Instant Search
  function runGlobalSearch(rawQuery) {
    const panel = document.getElementById('globalSearchResults');
    if (!panel) return;
    const q = rawQuery.trim().toLowerCase();
    if (!q) {
      panel.classList.remove('is-open');
      panel.innerHTML = '';
      return;
    }

    const hits = [];

    DATA.villages.forEach((v) => {
      if (v.name.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q) || v.code.includes(q)) {
        hits.push({ kind: 'دیہات', title: v.name, desc: v.desc, target: '#villages', open: () => openDetail({ id: v.id, badge: v.series, title: v.name, metaRows: [v.type, `پوسٹل کوڈ: ${v.code}`], paragraphs: [v.desc] }) });
      }
    });

    allBusinesses().forEach((b) => {
      if (b.name.toLowerCase().includes(q) || b.desc.toLowerCase().includes(q) || b.category.toLowerCase().includes(q) || b.area.toLowerCase().includes(q)) {
        hits.push({ kind: 'کاروبار', title: b.name, desc: `${b.area} — ${b.category}`, target: '#business', open: () => openDetail({ id: b.id, badge: b.category, title: b.name, metaRows: [b.area, b.hours, b.phone], paragraphs: [b.desc] }) });
      }
    });

    DATA.education.forEach((ed) => {
      if (ed.name.toLowerCase().includes(q) || ed.desc.toLowerCase().includes(q) || ed.area.toLowerCase().includes(q)) {
        hits.push({ kind: 'تعلیم', title: ed.name, desc: ed.desc, target: '#education' });
      }
    });

    DATA.health.forEach((h) => {
      if (h.name.toLowerCase().includes(q) || h.desc.toLowerCase().includes(q) || h.type.toLowerCase().includes(q)) {
        hits.push({ kind: 'صحت', title: h.name, desc: h.desc, target: '#health' });
      }
    });

    DATA.news.forEach((n) => {
      if (n.title.toLowerCase().includes(q) || n.excerpt.toLowerCase().includes(q)) {
        hits.push({ kind: 'خبر', title: n.title, desc: n.dateLabel, target: '#news', open: () => openNewsDetail(n) });
      }
    });

    DATA.columns.forEach((c) => {
      if (c.title.toLowerCase().includes(q) || c.excerpt.toLowerCase().includes(q)) {
        hits.push({ kind: 'کالم', title: c.title, desc: c.author, target: '#columns', open: () => openColumnDetail(c) });
      }
    });

    panel.classList.add('is-open');
    if (!hits.length) {
      panel.innerHTML = `<div class="search-results-head"><span>تلاش کے نتائج</span><button type="button" class="icon-btn" id="closeSearchPanel">✕</button></div><p style="margin:0;color:var(--ink-muted);">"${esc(rawQuery)}" کے لیے کوئی رزلٹ نہیں ملا۔</p>`;
    } else {
      panel.innerHTML = `
        <div class="search-results-head">
          <span>${hits.length} نتائج ملے</span>
          <button type="button" class="icon-btn" id="closeSearchPanel" aria-label="نتائج بند کریں">✕</button>
        </div>
        ${hits
          .slice(0, 12)
          .map(
            (h, i) => `
            <button type="button" class="search-result-item" data-hit-idx="${i}">
              <div>
                <strong style="display:block;color:var(--emerald-deep);">${esc(h.title)}</strong>
                <span style="font-size:0.82rem;color:var(--ink-muted);">${esc(h.desc)}</span>
              </div>
              <span class="pill">${esc(h.kind)}</span>
            </button>`
          )
          .join('')}
      `;
    }

    document.getElementById('closeSearchPanel')?.addEventListener('click', () => {
      panel.classList.remove('is-open');
    });

    panel.querySelectorAll('[data-hit-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hit = hits[Number(btn.dataset.hitIdx)];
        if (!hit) return;
        if (hit.open) {
          hit.open();
        } else if (hit.target) {
          document.querySelector(hit.target)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function bindSearch() {
    const form = document.getElementById('globalSearchForm');
    const input = document.getElementById('globalSearchInput');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      runGlobalSearch(input.value);
    });
    input?.addEventListener('input', () => {
      if (!input.value.trim()) {
        document.getElementById('globalSearchResults')?.classList.remove('is-open');
      }
    });
    document.querySelectorAll('.quick-tag').forEach((tag) => {
      tag.addEventListener('click', () => {
        const q = tag.dataset.search || '';
        input.value = q;
        runGlobalSearch(q);
      });
    });
  }

  // Submit Business Form
  function bindSubmitForm() {
    const form = document.getElementById('submitBusinessForm');
    const feedback = document.getElementById('submitFeedback');
    if (!form || !feedback) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bizName').value.trim();
      const category = document.getElementById('bizCategory').value;
      const area = document.getElementById('bizArea').value;
      const phone = document.getElementById('bizPhone').value.trim();
      const hours = document.getElementById('bizHours').value.trim() || 'معلوم کریں';
      const desc = document.getElementById('bizDesc').value.trim();

      if (!name || !phone || !desc) {
        feedback.classList.add('is-visible');
        feedback.innerHTML = '<strong>براہِ کرم تمام لازمی (*) خانے پُر کریں۔</strong>';
        return;
      }

      const newEntry = {
        id: 'custom-' + Date.now(),
        name,
        category,
        area,
        phone,
        hours,
        desc,
        isCustom: true,
        verified: false
      };

      customBusinesses.unshift(newEntry);
      saveJSON(STORAGE_CUSTOM_BIZ, customBusinesses);
      renderBusinesses();

      const waText = encodeURIComponent(
        `نیا کاروبار برائے Tandlianwala.pk:\nنام: ${name}\nکیٹیگری: ${category}\nعلاقہ: ${area}\nفون: ${phone}\nاوقات: ${hours}\nتفصیل: ${desc}`
      );

      feedback.classList.add('is-visible');
      feedback.innerHTML = `
        <strong>✅ شکریہ! "${esc(name)}" مقامی ڈائریکٹری میں شامل ہو گیا ہے۔</strong>
        <p style="margin:6px 0 10px;font-size:0.88rem;">مستقل اشاعت اور تصدیق کے لیے نیچے دیے گئے بٹن سے واٹس ایپ پر تفصیل ارسال کریں:</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="https://wa.me/${DATA.meta.whatsapp}?text=${waText}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--sm">واٹس ایپ پر ارسال کریں ↗</a>
          <a href="#business" class="btn btn--outline btn--sm">ڈائریکٹری میں دیکھیں</a>
        </div>
      `;

      form.reset();
      showToast('کاروبار کامیابی سے شامل کر لیا گیا!');
    });
  }

  // Saved Modal
  function openSavedModal() {
    const body = document.getElementById('savedListBody');
    if (!body) return;
    if (!bookmarks.length) {
      body.innerHTML = '<p style="text-align:center;color:var(--ink-muted);">ابھی تک کوئی خبر، دیہات یا کاروبار محفوظ نہیں کیا گیا۔ کسی بھی کارڈ کے 🔖 بٹن پر کلک کریں۔</p>';
    } else {
      body.innerHTML = bookmarks
        .map(
          (b) => `
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:12px;background:var(--mint);border-radius:12px;margin-bottom:10px;border:1px solid var(--border);">
            <div>
              <span class="pill" style="margin-bottom:4px;">${esc(b.type)}</span>
              <strong style="display:block;color:var(--emerald-deep);">${esc(b.title)}</strong>
              <span style="font-size:0.83rem;color:var(--ink-muted);">${esc(b.summary)}</span>
            </div>
            <button type="button" class="icon-btn" data-remove-bm="${esc(b.id)}" aria-label="ہٹائیں">🗑</button>
          </div>`
        )
        .join('');
    }
    openModal('savedModal');
  }

  // Mobile Drawer
  function bindDrawer() {
    const drawer = document.getElementById('mobileDrawer');
    const openBtn = document.getElementById('btnMenuOpen');
    const closeBtn = document.getElementById('btnMenuClose');
    const backdrop = document.getElementById('drawerBackdrop');

    const close = () => {
      drawer?.classList.remove('is-open');
      openBtn?.setAttribute('aria-expanded', 'false');
    };

    openBtn?.addEventListener('click', () => {
      drawer?.classList.add('is-open');
      openBtn.setAttribute('aria-expanded', 'true');
    });
    closeBtn?.addEventListener('click', close);
    backdrop?.addEventListener('click', close);
    drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));

    // Top-bar 3-Column Quick Directory Mega Menu
    const qBtn = document.getElementById('btnQuickDir');
    const qIcon = document.getElementById('quickDirIcon');
    const qPanel = document.getElementById('quickDirPanel');
    const qClose = document.getElementById('btnQuickDirClose');

    const setQuickDirOpen = (isOpen) => {
      if (!qPanel || !qBtn) return;
      qPanel.hidden = !isOpen;
      qBtn.setAttribute('aria-expanded', String(isOpen));
      qBtn.classList.toggle('is-active', isOpen);
      if (qIcon) qIcon.textContent = isOpen ? '✕' : '☰';
    };

    qBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      setQuickDirOpen(qPanel.hidden);
    });
    qClose?.addEventListener('click', () => setQuickDirOpen(false));
    qPanel?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setQuickDirOpen(false)));
    document.addEventListener('click', (e) => {
      if (qPanel && !qPanel.hidden && !qPanel.contains(e.target) && !qBtn?.contains(e.target)) {
        setQuickDirOpen(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qPanel && !qPanel.hidden) setQuickDirOpen(false);
    });
  }

  // PWA Service Worker & Install Flow
  function initPWA() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    const installBtn = document.getElementById('btnInstallApp');
    const nativeBtn = document.getElementById('btnNativeInstall');

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (nativeBtn) nativeBtn.style.display = 'inline-flex';
    });

    installBtn?.addEventListener('click', () => {
      openModal('installModal');
    });

    nativeBtn?.addEventListener('click', async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const result = await deferredInstallPrompt.userChoice;
      if (result.outcome === 'accepted') {
        showToast('Tandlianwala.pk ایپ انسٹال ہو رہی ہے!');
        closeAllModals();
      }
      deferredInstallPrompt = null;
      nativeBtn.style.display = 'none';
    });

    // Offline indicator
    const offlineBanner = document.getElementById('offlineBanner');
    const syncOnline = () => offlineBanner?.classList.toggle('is-visible', !navigator.onLine);
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    syncOnline();
  }

  // Global Modal Close & Privacy Policy
  function bindModals() {
    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', closeAllModals);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllModals();
    });
    document.getElementById('btnSaved')?.addEventListener('click', openSavedModal);
    document.getElementById('btnViewDesignerImg')?.addEventListener('click', () => {
      openModal('imageViewerModal');
    });
    document.getElementById('savedListBody')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-remove-bm]');
      if (!btn) return;
      bookmarks = bookmarks.filter((b) => b.id !== btn.dataset.removeBm);
      saveJSON(STORAGE_BOOKMARKS, bookmarks);
      updateSavedBadge();
      refreshSaveButtons();
      openSavedModal();
    });
    document.getElementById('btnPrivacy')?.addEventListener('click', (e) => {
      e.preventDefault();
      openDetail({
        badge: 'پرائیویسی پالیسی',
        title: 'Tandlianwala.pk پرائیویسی پالیسی',
        metaRows: ['آخری اپڈیٹ: دسمبر 2026', 'مکمل محفوظ'],
        paragraphs: [
          'Tandlianwala.pk صارفین کی پرائیویسی کا مکمل احترام کرتی ہے۔ یہ ویب سائٹ کسی بھی صارف کا ذاتی ڈیٹا غیر قانونی طور پر جمع یا فروخت نہیں کرتی۔',
          'آپ کی "محفوظ شدہ فہرست" (Bookmarks) اور فارم کے ذریعے شامل کردہ نمونہ کاروبار صرف آپ کے براؤزر کے localStorage میں محفوظ رہتے ہیں۔',
          'اگر آپ کوئی اندراج حذف کروانا یا تبدیل کروانا چاہتے ہیں تو Ijaztwl@gmail.com یا 03438767216 پر رابطہ کریں۔'
        ]
      });
    });
  }

  // =========================================================================
  // TLW Account / Profile Sign-Up + OTP Verification (60s Live Countdown)
  // =========================================================================
  const STORAGE_USER_PROFILE = 'tlw_user_profile_v1';
  let userProfile = loadJSON(STORAGE_USER_PROFILE, null);
  let pendingSignup = null;
  let pendingOtpCode = '';
  let uploadedShopImage = '';
  let otpInterval = null;
  let otpSecondsLeft = 0;

  function stopOtpTimer() {
    if (otpInterval) {
      clearInterval(otpInterval);
      otpInterval = null;
    }
  }

  function startOtpCountdown(seconds) {
    stopOtpTimer();
    otpSecondsLeft = seconds;
    const banner = document.getElementById('otpTimerBanner');
    const resendBtn = document.getElementById('btnResendOtp');

    const renderTick = () => {
      if (!banner) return;
      if (otpSecondsLeft > 0) {
        banner.innerHTML = `<span>Please Wait 1 Minutes</span><span class="otp-countdown-badge" id="otpCountdown">${otpSecondsLeft}</span>`;
        if (resendBtn) resendBtn.disabled = true;
      } else {
        banner.innerHTML = `<span>اب آپ دوبارہ OTP بھیج سکتے ہیں</span>`;
        if (resendBtn) resendBtn.disabled = false;
        stopOtpTimer();
      }
    };

    renderTick();
    otpInterval = setInterval(() => {
      otpSecondsLeft -= 1;
      renderTick();
    }, 1000);
  }

  function updateHeaderProfileUI() {
    const avatarEl = document.getElementById('headerProfileAvatar');
    const labelEl = document.getElementById('headerProfileLabel');
    if (!avatarEl || !labelEl) return;

    if (userProfile) {
      if (userProfile.shopImage) {
        avatarEl.innerHTML = `<img src="${esc(userProfile.shopImage)}" alt="${esc(userProfile.shopName)}">`;
      } else {
        avatarEl.textContent = '✅';
      }
      labelEl.textContent = userProfile.fullName.split(/\s+/)[0] || 'پروفائل';
    } else {
      avatarEl.textContent = '👤';
      labelEl.textContent = 'اکاؤنٹ';
    }
  }

  function showProfileStep(step) {
    const s1 = document.getElementById('profileSignupForm');
    const s2 = document.getElementById('profileOtpStep');
    const s3 = document.getElementById('profileViewStep');
    const title = document.getElementById('profileModalTitle');
    if (!s1 || !s2 || !s3) return;

    s1.style.display = step === 'signup' ? 'block' : 'none';
    s2.style.display = step === 'otp' ? 'block' : 'none';
    s3.style.display = step === 'view' ? 'block' : 'none';

    if (title) {
      if (step === 'signup') title.textContent = 'TLW اکاؤنٹ بنائیں';
      else if (step === 'otp') title.textContent = 'OTP تصدیق';
      else title.textContent = 'میری TLW پروفائل';
    }
  }

  function renderProfileDashboard() {
    const content = document.getElementById('profileViewContent');
    if (!content || !userProfile) return;
    const viaLabel = userProfile.verifyVia === 'gmail' ? 'جی میل (OTP Verified)' : 'موبائل نمبر (OTP Verified)';
    content.innerHTML = `
      <div class="profile-card-view">
        <div class="profile-shop-hero">
          ${userProfile.shopImage ? `<img src="${esc(userProfile.shopImage)}" alt="${esc(userProfile.shopName)}">` : '<span>🏪</span>'}
        </div>
        <h3 style="margin:0;">${esc(userProfile.shopName)}</h3>
        <span class="pill" style="margin-top:4px;">✅ تصدیق شدہ — ${esc(viaLabel)}</span>
        <div class="profile-detail-list">
          <div class="profile-detail-row"><strong>اصل نام</strong><span>${esc(userProfile.fullName)}</span></div>
          <div class="profile-detail-row"><strong>دکان کا نام</strong><span>${esc(userProfile.shopName)}</span></div>
          <div class="profile-detail-row"><strong>جی میل</strong><span dir="ltr">${esc(userProfile.gmail)}</span></div>
          <div class="profile-detail-row"><strong>فون نمبر</strong><span dir="ltr">${esc(userProfile.phone)}</span></div>
          <div class="profile-detail-row"><strong>پتہ</strong><span>${esc(userProfile.address)}</span></div>
        </div>
      </div>
    `;
  }

  function showErr(elId, msg) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!msg) {
      el.textContent = '';
      el.classList.remove('is-show');
    } else {
      el.textContent = msg;
      el.classList.add('is-show');
    }
  }

  function generateAndShowOtp(data) {
    pendingOtpCode = String(Math.floor(100000 + Math.random() * 900000));
    const dest = data.verifyVia === 'gmail' ? data.gmail : data.phone;
    const sentEl = document.getElementById('otpSentToText');
    const demoEl = document.getElementById('otpDemoNotice');
    if (sentEl) {
      sentEl.textContent = data.verifyVia === 'gmail'
        ? `آپ کی جی میل (${dest}) پر 6 ہندسوں کا OTP بھیجا گیا ہے:`
        : `آپ کے موبائل نمبر (${dest}) پر 6 ہندسوں کا OTP بھیجا گیا ہے:`;
    }
    if (demoEl) {
      demoEl.innerHTML = `ڈیمو تصدیقی کوڈ (فوری ٹیسٹنگ): <strong dir="ltr" style="font-family:'Segoe UI',sans-serif;font-size:1.05rem;letter-spacing:2px;">${esc(pendingOtpCode)}</strong>`;
    }
    const otpInput = document.getElementById('pfOtpInput');
    if (otpInput) otpInput.value = '';
    showErr('otpError', '');
    showProfileStep('otp');
    startOtpCountdown(60);
  }

  function openProfileModal() {
    if (userProfile) {
      renderProfileDashboard();
      showProfileStep('view');
    } else {
      showErr('signupError', '');
      showProfileStep('signup');
    }
    openModal('profileModal');
  }

  function initProfileFeature() {
    updateHeaderProfileUI();

    document.getElementById('btnProfile')?.addEventListener('click', openProfileModal);
    document.getElementById('drawerProfileLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('mobileDrawer')?.classList.remove('is-open');
      openProfileModal();
    });

    // Shop image upload preview (resized nicely so it fits localStorage)
    document.getElementById('pfShopImage')?.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (file.size > 4 * 1024 * 1024) {
        showErr('signupError', 'براہِ کرم 4MB سے چھوٹی تصویر منتخب کریں۔');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 320;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          uploadedShopImage = canvas.toDataURL('image/jpeg', 0.78);
          const preview = document.getElementById('shopImgPreview');
          const placeholder = document.getElementById('shopImgPlaceholder');
          if (preview) {
            preview.src = uploadedShopImage;
            preview.style.display = 'block';
          }
          if (placeholder) placeholder.style.display = 'none';
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    // Step 1: Submit Sign-Up Form -> Send OTP + Start 60s countdown
    document.getElementById('profileSignupForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = document.getElementById('pfFullName').value.trim();
      const shopName = document.getElementById('pfShopName').value.trim();
      const gmail = document.getElementById('pfGmail').value.trim();
      const phone = document.getElementById('pfPhone').value.trim();
      const address = document.getElementById('pfAddress').value.trim();
      const verifyVia = document.querySelector('input[name="verifyVia"]:checked')?.value || 'phone';

      if (!fullName || !shopName || !gmail || !phone || !address) {
        showErr('signupError', 'براہِ کرم تمام لازمی (*) خانے پُر کریں۔');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail)) {
        showErr('signupError', 'براہِ کرم درست Gmail ایڈریس درج کریں۔');
        return;
      }
      if (phone.replace(/\D/g, '').length < 10) {
        showErr('signupError', 'براہِ کرم درست موبائل نمبر درج کریں۔');
        return;
      }

      showErr('signupError', '');
      pendingSignup = {
        fullName,
        shopName,
        gmail,
        phone,
        address,
        verifyVia,
        shopImage: uploadedShopImage || (userProfile ? userProfile.shopImage : ''),
        createdAt: Date.now()
      };
      generateAndShowOtp(pendingSignup);
      showToast('OTP بھیجا گیا — Please Wait 1 Minutes');
    });

    // Step 2: Verify OTP
    document.getElementById('btnVerifyOtp')?.addEventListener('click', () => {
      const entered = (document.getElementById('pfOtpInput')?.value || '').trim();
      if (!/^\d{6}$/.test(entered)) {
        showErr('otpError', 'براہِ کرم 6 ہندسوں کا درست OTP درج کریں۔');
        return;
      }
      if (entered !== pendingOtpCode) {
        showErr('otpError', 'OTP کوڈ درست نہیں ہے۔ براہِ کرم دوبارہ چیک کریں۔');
        return;
      }

      stopOtpTimer();
      userProfile = { ...pendingSignup, verified: true };
      saveJSON(STORAGE_USER_PROFILE, userProfile);
      pendingSignup = null;
      pendingOtpCode = '';
      updateHeaderProfileUI();
      renderProfileDashboard();
      showProfileStep('view');
      showToast('✅ مبارک ہو! آپ کا TLW اکاؤنٹ تصدیق ہو گیا');
    });

    document.getElementById('btnResendOtp')?.addEventListener('click', () => {
      if (pendingSignup) {
        generateAndShowOtp(pendingSignup);
        showToast('نیا OTP بھیجا گیا — Please Wait 1 Minutes');
      }
    });

    document.getElementById('btnBackToSignup')?.addEventListener('click', () => {
      stopOtpTimer();
      showProfileStep('signup');
    });

    // Step 3: Profile Actions
    document.getElementById('btnAddMyShopToDir')?.addEventListener('click', () => {
      if (!userProfile) return;
      const newEntry = {
        id: 'profile-' + Date.now(),
        name: userProfile.shopName,
        category: 'جنرل سٹور',
        area: 'مین بازار',
        phone: userProfile.phone,
        hours: 'معلوم کریں',
        desc: `مالک: ${userProfile.fullName} — پتہ: ${userProfile.address}`,
        isCustom: true,
        verified: true
      };
      customBusinesses.unshift(newEntry);
      saveJSON(STORAGE_CUSTOM_BIZ, customBusinesses);
      renderBusinesses();
      closeAllModals();
      document.querySelector('#business')?.scrollIntoView({ behavior: 'smooth' });
      showToast('آپ کی دکان TLW ڈائریکٹری میں شامل ہو گئی!');
    });

    document.getElementById('btnEditProfile')?.addEventListener('click', () => {
      if (!userProfile) return;
      document.getElementById('pfFullName').value = userProfile.fullName || '';
      document.getElementById('pfShopName').value = userProfile.shopName || '';
      document.getElementById('pfGmail').value = userProfile.gmail || '';
      document.getElementById('pfPhone').value = userProfile.phone || '';
      document.getElementById('pfAddress').value = userProfile.address || '';
      uploadedShopImage = userProfile.shopImage || '';
      const preview = document.getElementById('shopImgPreview');
      const placeholder = document.getElementById('shopImgPlaceholder');
      if (preview && uploadedShopImage) {
        preview.src = uploadedShopImage;
        preview.style.display = 'block';
        if (placeholder) placeholder.style.display = 'none';
      }
      showProfileStep('signup');
    });

    document.getElementById('btnLogoutProfile')?.addEventListener('click', () => {
      userProfile = null;
      uploadedShopImage = '';
      localStorage.removeItem(STORAGE_USER_PROFILE);
      updateHeaderProfileUI();
      showProfileStep('signup');
      document.getElementById('profileSignupForm')?.reset();
      showToast('آپ لاگ آؤٹ ہو گئے ہیں۔');
    });
  }

  // =========================================================================
  // Theme (Light/Dark), Multi-Language (Urdu/English/Punjabi) & Prayer Times
  // =========================================================================
  const STORAGE_THEME = 'tlw_theme_v1';
  const STORAGE_LANG = 'tlw_lang_v1';

  const I18N = {
    ur: {
      dir: 'rtl',
      lang: 'ur',
      brandSub: 'تحصیل تاندلیانوالہ، ضلع فیصل آباد',
      navCity: 'شہر',
      navVillages: 'دیہات',
      navBusiness: 'کاروبار',
      navEducation: 'تعلیم',
      navHealth: 'صحت',
      navNews: 'خبریں',
      navColumns: 'کالمز',
      navSports: 'کھیل',
      navCulture: 'ثقافت',
      navMap: 'لائیو نقشہ',
      btnAccount: 'اکاؤنٹ',
      btnMenu: 'مینیو',
      qdPanelTitle: 'تحصیل تاندلیانوالہ — تمام زمرہ جات اور روابط',
      btnInstall: 'ایپ انسٹال',
      tickerLabel: 'تازہ اپڈیٹس',
      heroBadge: '📍 ضلع فیصل آباد، پنجاب، پاکستان • پوسٹل کوڈ 37150',
      heroTitle: 'تحصیل تاندلیانوالہ کی مکمل ڈائریکٹری — دیہات، کاروبار، تعلیم، صحت اور خبریں',
      heroDesc: 'Tandlianwala.pk تاندلیانوالہ شہر اور 28 یونین کونسلز کا مستند اردو ڈیجیٹل پورٹل ہے۔ اپنے چک نمبر، مقامی دکانوں، گورنمنٹ کالجز، ہسپتالوں، نقشہ اور تازہ خبروں کو سیکنڈوں میں تلاش کریں۔',
      searchPlaceholder: 'مثال: غلہ منڈی، ماموں کانجن، چک 543، شوگر مل، THQ ہسپتال...',
      searchBtn: '🔍 تلاش کریں',
      statsTitle: 'تحصیل تاندلیانوالہ ایک نظر میں',
      qlBusiness: '🏪 بزنس ڈائریکٹری',
      qlVillages: '🌾 دیہات و یو سی',
      qlMap: '🗺️ شہر کا نقشہ',
      qlSubmit: '➕ کاروبار درج کریں',
      prayerKicker: 'لائیو اوقات',
      prayerTitle: '🕌 نماز کے اوقات — تاندلیانوالہ',
      prFajrLbl: 'فجر',
      prSunriseLbl: 'طلوع آفتاب',
      prDhuhrLbl: 'ظہر',
      prAsrLbl: 'عصر',
      prMaghribLbl: 'مغرب',
      prIshaLbl: 'عشاء',
      govtTitle: '🏛️ سرکاری دفاتر ڈائریکٹری — تاندلیانوالہ',
      bnHome: 'ہوم',
      bnVillages: 'دیہات',
      bnBusiness: 'کاروبار',
      bnUpdates: 'اپڈیٹس',
      bnMap: 'نقشہ',
      bnEmergency: 'ایمرجنسی'
    },
    en: {
      dir: 'ltr',
      lang: 'en',
      brandSub: 'Tehsil Tandlianwala, District Faisalabad',
      navCity: 'City',
      navVillages: 'Villages',
      navBusiness: 'Business',
      navEducation: 'Education',
      navHealth: 'Health',
      navNews: 'News',
      navColumns: 'Columns',
      navSports: 'Sports',
      navCulture: 'Culture',
      navMap: 'Live Map',
      btnAccount: 'Account',
      btnMenu: 'Menu',
      qdPanelTitle: 'Tehsil Tandlianwala — All Categories & Quick Links',
      btnInstall: 'Install App',
      tickerLabel: 'Updates',
      heroBadge: '📍 District Faisalabad, Punjab, Pakistan • Postal Code 37150',
      heroTitle: 'Discover Tandlianwala — City Portal, Villages, Businesses & Public Services',
      heroDesc: 'Tandlianwala.pk is the modern digital city portal for Tehsil Tandlianwala and its 28 Union Councils. Browse Chak directories, local businesses, hospitals, colleges, live maps, and community updates in one place.',
      searchPlaceholder: 'Search Ghalla Mandi, Mamu Kanjan, Chak 543, Sugar Mill, THQ Hospital...',
      searchBtn: '🔍 Search',
      statsTitle: 'Tandlianwala at a Glance',
      qlBusiness: '🏪 Business Directory',
      qlVillages: '🌾 Villages & UCs',
      qlMap: '🗺️ Live City Map',
      qlSubmit: '➕ Add Listing',
      prayerKicker: 'Live Timings',
      prayerTitle: '🕌 Prayer Times — Tandlianwala',
      prFajrLbl: 'Fajr',
      prSunriseLbl: 'Sunrise',
      prDhuhrLbl: 'Dhuhr',
      prAsrLbl: 'Asr',
      prMaghribLbl: 'Maghrib',
      prIshaLbl: 'Isha',
      govtTitle: '🏛️ Government Offices Directory — Tandlianwala',
      bnHome: 'Home',
      bnVillages: 'Villages',
      bnBusiness: 'Business',
      bnUpdates: 'Updates',
      bnMap: 'Map',
      bnEmergency: 'Emergency'
    },
    pa: {
      dir: 'rtl',
      lang: 'pa',
      brandSub: 'تحصیل تاندلیانوالہ، ضلع فیصل آباد',
      navCity: 'شہر',
      navVillages: 'پنڈ',
      navBusiness: 'کاروبار',
      navEducation: 'پڑھائی',
      navHealth: 'صحت',
      navNews: 'خبراں',
      navColumns: 'مضمون',
      navSports: 'کھیڈاں',
      navCulture: 'ثقافت',
      navMap: 'لائیو نقشہ',
      btnAccount: 'کھاتہ',
      btnMenu: 'مینیو',
      qdPanelTitle: 'تحصیل تاندلیانوالہ — سارے زمرے تے لنک',
      btnInstall: 'ایپ انسٹال',
      tickerLabel: 'نویاں اپڈیٹس',
      heroBadge: '📍 ضلع فیصل آباد، پنجاب، پاکستان • ڈاک کوڈ 37150',
      heroTitle: 'تحصیل تاندلیانوالہ دی پوری ڈائریکٹری — پنڈ، کاروبار، پڑھائی، صحت تے خبراں',
      heroDesc: 'Tandlianwala.pk تاندلیانوالہ شہر تے 28 یونین کونسلاں دا اپنا ڈیجیٹل پورٹل اے۔ اپنے چک نمبر، دکاناں، کالجاں، ہسپتالاں، نقشے تے نویاں خبراں نوں پلک جھپکدیاں لبھو۔',
      searchPlaceholder: 'لبھو: غلہ منڈی، ماموں کانجن، چک 543، شوگر مل، ہسپتال...',
      searchBtn: '🔍 لبھو',
      statsTitle: 'تاندلیانوالہ اک نظر وچ',
      qlBusiness: '🏪 بزنس ڈائریکٹری',
      qlVillages: '🌾 پنڈ تے یو سی',
      qlMap: '🗺️ شہر دا نقشہ',
      qlSubmit: '➕ کاروبار درج کرو',
      prayerKicker: 'لائیو ویلہ',
      prayerTitle: '🕌 نماز دے اوقات — تاندلیانوالہ',
      prFajrLbl: 'فجر',
      prSunriseLbl: 'سورج چڑھنا',
      prDhuhrLbl: 'ظہر',
      prAsrLbl: 'عصر',
      prMaghribLbl: 'مغرب',
      prIshaLbl: 'عشاء',
      govtTitle: '🏛️ سرکاری دفتراں دی فہرست — تاندلیانوالہ',
      bnHome: 'ہوم',
      bnVillages: 'پنڈ',
      bnBusiness: 'کاروبار',
      bnUpdates: 'اپڈیٹس',
      bnMap: 'نقشہ',
      bnEmergency: 'ایمرجنسی'
    }
  };

  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    const btn = document.getElementById('btnThemeToggle');
    if (btn) btn.textContent = mode === 'dark' ? '☀️' : '🌙';
    saveJSON(STORAGE_THEME, mode);
  }

  function renderPortalIndexBar(langCode) {
    const bar = document.getElementById('portalIndexBar');
    if (!bar) return;
    const isEn = langCode === 'en';
    const isPa = langCode === 'pa';
    const items = [
      { count: '167', label: isEn ? 'Villages & Mauzas' : (isPa ? 'پنڈ تے موضع جات' : 'دیہات و موضع جات'), href: './villages.html' },
      { count: '28', label: isEn ? 'Union Councils' : (isPa ? 'یونین کونسلاں' : 'یونین کونسلز (3 شہری، 25 دیہی)'), href: './villages.html' },
      { count: '200+', label: isEn ? 'Schools & Colleges' : (isPa ? 'سکول تے کالجز' : 'سکولز و کالجز'), href: './education.html' },
      { count: '30+', label: isEn ? 'Hospitals, RHCs & BHUs' : (isPa ? 'ہسپتال تے مراکز' : 'ہسپتال، RHC و BHU'), href: './health.html' },
      { count: '100+', label: isEn ? 'Markets & Businesses' : (isPa ? 'منڈیاں تے کاروبار' : 'بازار و کاروبار'), href: './business.html' },
      { count: String(DATA.emergency.length), label: isEn ? 'Emergency Helplines' : (isPa ? 'ہنگامی نمبر' : 'ہنگامی نمبرز'), href: './emergency.html' }
    ];
    bar.innerHTML = items
      .map((it) => `<a href="${it.href}" class="portal-index-item"><strong>${esc(it.count)}</strong><span>${esc(it.label)}</span></a>`)
      .join('');
  }

  function applyLang(code) {
    const safeCode = I18N[code] ? code : 'ur';
    const dict = I18N[safeCode];
    document.documentElement.setAttribute('dir', dict.dir);
    document.documentElement.setAttribute('lang', dict.lang);

    const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
    setTxt('i18nHeroBadge', dict.heroBadge);
    setTxt('i18nHeroTitle', dict.heroTitle);
    setTxt('i18nHeroDesc', dict.heroDesc);
    setTxt('i18nPrayerKicker', dict.prayerKicker);
    setTxt('i18nPrayerTitle', dict.prayerTitle);
    setTxt('i18nGovtTitle', dict.govtTitle);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key]) el.textContent = dict[key];
    });

    const sInput = document.getElementById('globalSearchInput');
    if (sInput) sInput.placeholder = dict.searchPlaceholder;
    const sBtn = document.querySelector('#globalSearchForm .hero-search-btn');
    if (sBtn) sBtn.textContent = dict.searchBtn;

    renderPortalIndexBar(safeCode);

    const sel = document.getElementById('langSelect');
    if (sel) sel.value = safeCode;
    saveJSON(STORAGE_LANG, safeCode);
  }

  function initThemeAndLang() {
    const savedTheme = loadJSON(STORAGE_THEME, 'light');
    applyTheme(savedTheme);
    document.getElementById('btnThemeToggle')?.addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(cur);
    });

    const savedLang = loadJSON(STORAGE_LANG, 'ur');
    applyLang(savedLang);
    document.getElementById('langSelect')?.addEventListener('change', (e) => {
      applyLang(e.target.value);
    });
  }

  function format12h(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return '--:--';
    const clean = hhmm.split(' ')[0];
    let [h, m] = clean.split(':').map(Number);
    const suf = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${suf}`;
  }

  async function loadPrayerTimes() {
    const [lat, lon] = DATA.meta.coordinates;
    try {
      const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=1&school=1`);
      if (!res.ok) return;
      const json = await res.json();
      const t = json?.data?.timings;
      if (!t) return;
      const map = {
        prFajr: t.Fajr, prSunrise: t.Sunrise, prDhuhr: t.Dhuhr,
        prAsr: t.Asr, prMaghrib: t.Maghrib, prIsha: t.Isha
      };
      Object.entries(map).forEach(([id, val]) => {
        const el = document.getElementById(id);
        if (el) el.textContent = format12h(val);
      });
      const lbl = document.getElementById('prayerDateLabel');
      if (lbl && json.data?.date?.readable) {
        lbl.textContent = `حنفی اوقات • ${json.data.date.readable}`;
      }
    } catch {
      // Offline fallback silently skipped
    }
  }

  // Boot
  function init() {
    const yr = document.getElementById('yearSpan');
    if (yr) yr.textContent = '2027';
    initThemeAndLang();
    initTopMetaBar();
    loadPrayerTimes();
    initProfileFeature();
    renderTicker();
    renderStats();
    renderHub();
    renderNews();
    renderColumns();
    renderVillageChips();
    renderVillages();
    populateBusinessFilters();
    renderBusinesses();
    renderEducation();
    renderHealth();
    renderSportsAndCulture();
    renderEmergency();
    renderFaqs();
    bindVillagesEvents();
    bindBusinessEvents();
    bindEducationChips();
    bindSearch();
    bindSubmitForm();
    bindDrawer();
    bindModals();
    updateSavedBadge();
    refreshSaveButtons();
    initMap();
    initPWA();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
