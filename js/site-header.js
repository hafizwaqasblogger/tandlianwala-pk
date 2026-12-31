/**
 * Tandlianwala.pk — Shared Homepage Header for All Sub-Pages
 * Keeps the exact same 3-row header (Date/Weather/Lang/Theme + Brand/Nav/Actions + Ticker)
 * on every page across the entire site.
 */
(function () {
  'use strict';

  const CURRENT_FILE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const STORAGE_THEME = 'tlw_theme_v1';
  const STORAGE_LANG = 'tlw_lang_v1';
  const STORAGE_WEATHER = 'tlw_weather_cache_v2';

  const loadJSON = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  const NAV = [
    { href: './city.html',      key: 'navCity',      ur: 'شہر',        en: 'City',      pa: 'شہر' },
    { href: './villages.html',  key: 'navVillages',  ur: 'دیہات',      en: 'Villages',  pa: 'پنڈ' },
    { href: './business.html',  key: 'navBusiness',  ur: 'کاروبار',    en: 'Business',  pa: 'کاروبار' },
    { href: './education.html', key: 'navEducation', ur: 'تعلیم',      en: 'Education', pa: 'پڑھائی' },
    { href: './health.html',    key: 'navHealth',    ur: 'صحت',        en: 'Health',    pa: 'صحت' },
    { href: './news.html',      key: 'navNews',      ur: 'خبریں',      en: 'News',      pa: 'خبراں' },
    { href: './columns.html',   key: 'navColumns',   ur: 'کالمز',      en: 'Columns',   pa: 'مضمون' },
    { href: './sports.html',    key: 'navSports',    ur: 'کھیل',       en: 'Sports',    pa: 'کھیڈاں' },
    { href: './culture.html',   key: 'navCulture',   ur: 'ثقافت',      en: 'Culture',   pa: 'ثقافت' },
    { href: './map.html',       key: 'navMap',       ur: 'لائیو نقشہ', en: 'Live Map',  pa: 'لائیو نقشہ' }
  ];

  const UI_TEXT = {
    ur: { dir: 'rtl', brandSub: 'تحصیل تاندلیانوالہ، ضلع فیصل آباد', account: 'اکاؤنٹ', install: 'ایپ انسٹال', ticker: 'تازہ اپڈیٹس' },
    en: { dir: 'ltr', brandSub: 'Tehsil Tandlianwala, District Faisalabad', account: 'Account', install: 'Install App', ticker: 'Updates' },
    pa: { dir: 'rtl', brandSub: 'تحصیل تاندلیانوالہ، ضلع فیصل آباد', account: 'کھاتہ', install: 'ایپ انسٹال', ticker: 'نویاں اپڈیٹس' }
  };

  const TICKER_ITEMS = [
    'تحصیل تاندلیانوالہ کی 28 یونین کونسلز اور دیہات کی مکمل ڈیجیٹل ڈائریکٹری لائیو',
    'تاندلیانوالہ شوگر ملز میں گنے کی کرشنگ اور کاشتکاروں کے لیے زرعی رہنمائی',
    'ٹی ایچ کیو ہسپتال تاندلیانوالہ (041-3442198) اور 14 ہسپتالوں/مراکز کی مکمل معلومات',
    'ریلوے سٹیشن تاندلیانوالہ (TLW) اور لائیو GPS و سیٹلائٹ نقشہ',
    'ماموں کانجن، گڑھ فتح شاہ، کنجوانی اور پنڈی شیخ موسیٰ کے تمام چکوک کی تفصیل'
  ];

  const existingHeader = document.querySelector('header.pg-header, header.site-header');
  if (!existingHeader) return;

  const navHtml = (lang) =>
    NAV.map((n) => {
      const file = n.href.replace('./', '').toLowerCase();
      const active = file === CURRENT_FILE ? ' active' : '';
      return `<a class="nav-link${active}" href="${n.href}" data-sh-nav="${n.key}">${n[lang] || n.ur}</a>`;
    }).join('');

  const tickerGroup = TICKER_ITEMS.map(
    (t) => `<a href="./news.html" class="header-news__item">${t}</a>`
  ).join('');

  const initialLang = loadJSON(STORAGE_LANG, 'ur');
  const langKey = UI_TEXT[initialLang] ? initialLang : 'ur';
  const ut = UI_TEXT[langKey];

  const headerHTML = `
    <header class="site-header">
      <div class="meta-topbar" role="region" aria-label="تاریخ اور تاندلیانوالہ کا لائیو موسم">
        <div class="container meta-topbar-inner">
          <div class="meta-dates" id="metaDates">
            <span class="meta-day" id="metaDayName">جمعرات</span>
            <span class="meta-sep" aria-hidden="true">◆</span>
            <span class="meta-item" id="metaGregorian">31 دسمبر 2026</span>
            <span class="meta-sep" aria-hidden="true">◆</span>
            <span class="meta-item" id="metaHijri">21 رجب 1448</span>
            <span class="meta-sep" aria-hidden="true">◆</span>
            <span class="meta-item" id="metaDesi">18 پوہ 558</span>
          </div>
          <a href="./index.html#top" class="meta-weather" id="metaWeather" title="تاندلیانوالہ کا لائیو موسم">
            <span id="weatherIcon" aria-hidden="true">☀️</span>
            <span id="weatherTemp" dir="ltr">--°C</span>
            <span id="weatherDesc">لوڈ ہو رہا ہے</span>
          </a>
          <div class="meta-controls">
            <select id="shLangSelect" class="meta-lang-select" aria-label="Language">
              <option value="ur">اردو</option>
              <option value="en">English</option>
              <option value="pa">پنجابی</option>
            </select>
            <button type="button" id="shThemeToggle" class="meta-theme-btn" aria-label="Light / Dark Mode">🌙</button>
          </div>
        </div>
      </div>

      <div class="topbar">
        <div class="container topbar-inner">
          <a href="./index.html" class="brand" aria-label="Tandlianwala.pk Home">
            <img src="./assets/icon.svg" alt="TLW" class="brand-logo" width="34" height="34">
            <span class="brand-text">
              <span class="brand-title">Tandlianwala.pk</span>
              <span class="brand-sub" id="shBrandSub">${ut.brandSub}</span>
            </span>
          </a>

          <nav class="desktop-nav" aria-label="Main Navigation">
            ${navHtml(langKey)}
          </nav>

          <div class="header-actions">
            <a href="./app.html" class="btn-header" id="shAccountBtn"><span>👤</span><span id="shAccountLbl">${ut.account}</span></a>
            <a href="./app.html" class="btn-header btn-header--primary" id="shInstallBtn"><span>📲</span><span id="shInstallLbl">${ut.install}</span></a>
            <button type="button" id="shMenuBtn" class="btn-menu-toggle" aria-label="Menu">☰</button>
          </div>
        </div>
      </div>

      <div class="ticker-bar">
        <div class="container">
          <div class="header-news" id="shHeaderNews">
            <a href="./news.html" class="header-news__label">
              <span class="pulse-dot" aria-hidden="true"></span>
              <span id="shTickerLbl">${ut.ticker}</span>
            </a>
            <div class="header-news__track-wrap">
              <div class="header-news__track">
                <div class="header-news__group">${tickerGroup}</div>
                <div class="header-news__group" aria-hidden="true">${tickerGroup}</div>
              </div>
            </div>
            <button type="button" id="shTickerToggle" class="btn-header" style="padding:2px 8px;font-size:0.76rem;">⏸</button>
          </div>
        </div>
      </div>

      <div class="sh-mobile-drawer" id="shMobileDrawer">
        <a href="./index.html">🏠 ہوم</a>
        ${navHtml(langKey)}
      </div>
    </header>
  `;

  existingHeader.outerHTML = headerHTML;

  // Apply Theme
  function applyTheme(mode) {
    const m = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', m);
    const btn = document.getElementById('shThemeToggle');
    if (btn) btn.textContent = m === 'dark' ? '☀️' : '🌙';
    saveJSON(STORAGE_THEME, m);
  }
  applyTheme(loadJSON(STORAGE_THEME, 'light'));
  document.getElementById('shThemeToggle')?.addEventListener('click', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  // Apply Language
  function applyLang(code) {
    const safe = UI_TEXT[code] ? code : 'ur';
    const d = UI_TEXT[safe];
    document.documentElement.setAttribute('dir', d.dir);
    document.documentElement.setAttribute('lang', safe);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('shBrandSub', d.brandSub);
    set('shAccountLbl', d.account);
    set('shInstallLbl', d.install);
    set('shTickerLbl', d.ticker);
    document.querySelectorAll('[data-sh-nav]').forEach((a) => {
      const item = NAV.find((n) => n.key === a.dataset.shNav);
      if (item) a.textContent = item[safe] || item.ur;
    });
    const sel = document.getElementById('shLangSelect');
    if (sel) sel.value = safe;
    saveJSON(STORAGE_LANG, safe);
  }
  applyLang(langKey);
  document.getElementById('shLangSelect')?.addEventListener('change', (e) => applyLang(e.target.value));

  // Mobile Menu Drawer Toggle
  document.getElementById('shMenuBtn')?.addEventListener('click', () => {
    document.getElementById('shMobileDrawer')?.classList.toggle('is-open');
  });

  // Ticker Pause/Play
  document.getElementById('shTickerToggle')?.addEventListener('click', (e) => {
    const box = document.getElementById('shHeaderNews');
    const paused = box?.classList.toggle('is-paused');
    e.currentTarget.textContent = paused ? '▶' : '⏸';
  });

  // Auto Date (PKT Gregorian + Pakistan Hijri + Nanakshahi)
  const DAYS = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
  const MONTHS = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  const HIJRI = ['محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذوالقعدہ', 'ذوالحجہ'];

  function renderDates() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric' });
    const p = {}; fmt.formatToParts(now).forEach((x) => { p[x.type] = x.value; });
    const wk = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday] ?? 0;
    const y = Number(p.year), m = Number(p.month), d = Number(p.day);

    document.getElementById('metaDayName').textContent = DAYS[wk];
    document.getElementById('metaGregorian').textContent = `${d} ${MONTHS[m - 1]} ${y}`;

    try {
      const hFmt = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { timeZone: 'Asia/Karachi', year: 'numeric', month: 'numeric', day: 'numeric' });
      const hp = {}; hFmt.formatToParts(new Date(now.getTime() - 86400000)).forEach((x) => { hp[x.type] = x.value; });
      document.getElementById('metaHijri').textContent = `${hp.day} ${HIJRI[Number(hp.month) - 1]} ${hp.year}`;
    } catch {}

    const starts = [
      { m: 1, d: 13, n: 'ماگھ' }, { m: 2, d: 12, n: 'پھاگن' }, { m: 3, d: 14, n: 'چیت' },
      { m: 4, d: 14, n: 'بیساکھ' }, { m: 5, d: 15, n: 'جیٹھ' }, { m: 6, d: 15, n: 'ہاڑھ' },
      { m: 7, d: 16, n: 'ساون' }, { m: 8, d: 16, n: 'بھادوں' }, { m: 9, d: 15, n: 'اسو' },
      { m: 10, d: 15, n: 'کاتک' }, { m: 11, d: 14, n: 'مگھر' }, { m: 12, d: 14, n: 'پوہ' }
    ];
    const todayUTC = Date.UTC(y, m - 1, d);
    let ch = { s: Date.UTC(y - 1, 11, 14), n: 'پوہ' };
    starts.forEach((s) => { const su = Date.UTC(y, s.m - 1, s.d); if (su <= todayUTC) ch = { s: su, n: s.n }; });
    const dd = Math.floor((todayUTC - ch.s) / 86400000) + 1;
    const dy = (m < 3 || (m === 3 && d < 14)) ? y - 1469 : y - 1468;
    document.getElementById('metaDesi').textContent = `${dd} ${ch.n} ${dy}`;
  }
  renderDates();
  setInterval(renderDates, 60000);

  // Live Blended Tandlianwala Weather
  function showWeather(w) {
    if (!w || typeof w.temp !== 'number') return;
    document.getElementById('weatherTemp').textContent = `${Math.round(w.temp)}°C`;
    document.getElementById('weatherIcon').textContent = w.isDay === 0 ? '🌙' : '☀️';
    document.getElementById('weatherDesc').textContent = w.isDay === 0 ? 'صاف رات' : 'دھوپ';
  }
  const cachedW = loadJSON(STORAGE_WEATHER, null);
  if (cachedW) showWeather(cachedW);
  if (!cachedW || Date.now() - cachedW.fetchedAt > 300000) {
    const base = 'https://api.open-meteo.com/v1/forecast?latitude=31.0333&longitude=73.1333&current=temperature_2m,is_day,weather_code&timezone=Asia%2FKarachi';
    Promise.allSettled([
      fetch(`${base}&models=best_match`).then((r) => r.json()),
      fetch(`${base}&models=gfs_seamless`).then((r) => r.json())
    ]).then(([a, b]) => {
      const vals = [a.value?.current?.temperature_2m, b.value?.current?.temperature_2m].filter((v) => typeof v === 'number');
      if (!vals.length) return;
      const obj = {
        temp: vals.reduce((x, y) => x + y, 0) / vals.length,
        isDay: a.value?.current?.is_day ?? 1,
        code: a.value?.current?.weather_code ?? 0,
        fetchedAt: Date.now()
      };
      saveJSON(STORAGE_WEATHER, obj);
      showWeather(obj);
    }).catch(() => {});
  }
})();
