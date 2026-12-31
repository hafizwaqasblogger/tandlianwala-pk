(function () {
  'use strict';
  const DATA = window.TLW_DATA;
  if (!DATA) return;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  function toast(msg) {
    const el = document.getElementById('appToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    setTimeout(() => el.classList.remove('is-show'), 2500);
  }

  // Tab Navigation
  function goScreen(name) {
    document.querySelectorAll('.app-screen').forEach((s) => s.classList.toggle('is-active', s.dataset.screen === name));
    document.querySelectorAll('.app-tab').forEach((t) => t.classList.toggle('is-active', t.dataset.go === name));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-go]');
    if (btn) goScreen(btn.dataset.go);
  });
  document.getElementById('appOpenEmergency')?.addEventListener('click', () => goScreen('emergency'));

  // Sheet Modal
  function openSheet(title, html) {
    document.getElementById('appSheetTitle').textContent = title;
    document.getElementById('appSheetBody').innerHTML = html;
    document.getElementById('appSheet').classList.add('is-open');
  }
  function closeSheet() {
    document.getElementById('appSheet').classList.remove('is-open');
  }
  document.getElementById('appSheetClose')?.addEventListener('click', closeSheet);
  document.getElementById('appSheetCloseBg')?.addEventListener('click', closeSheet);

  // Auto Date & Live Blended Weather
  const DAYS = ['اتوار', 'پیر', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ'];
  const MONTHS = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'];
  const HIJRI = ['محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذوالقعدہ', 'ذوالحجہ'];

  function updateDates() {
    const now = new Date();
    const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric' });
    const p = {}; fmt.formatToParts(now).forEach((x) => { p[x.type] = x.value; });
    const wk = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday] ?? 0;
    document.getElementById('appDayDate').textContent = `${DAYS[wk]} • ${p.day} ${MONTHS[Number(p.month) - 1]} ${p.year}`;
    try {
      const hFmt = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', { timeZone: 'Asia/Karachi', year: 'numeric', month: 'numeric', day: 'numeric' });
      const hp = {}; hFmt.formatToParts(new Date(now.getTime() - 86400000)).forEach((x) => { hp[x.type] = x.value; });
      document.getElementById('appHijriDate').textContent = `${hp.day} ${HIJRI[Number(hp.month) - 1]} ${hp.year}`;
    } catch {}
  }

  async function loadWeather() {
    const pill = document.getElementById('appWeatherPill');
    const [lat, lon] = DATA.meta.coordinates;
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day&timezone=Asia%2FKarachi`;
    try {
      const [a, b] = await Promise.allSettled([
        fetch(`${base}&models=best_match`).then((r) => r.json()),
        fetch(`${base}&models=gfs_seamless`).then((r) => r.json())
      ]);
      const vals = [a.value?.current?.temperature_2m, b.value?.current?.temperature_2m].filter((v) => typeof v === 'number');
      if (vals.length) {
        const avg = Math.round(vals.reduce((x, y) => x + y, 0) / vals.length);
        const icon = (a.value?.current?.is_day ?? 1) ? '☀️' : '🌙';
        pill.textContent = `${icon} ${avg}°C`;
      }
    } catch {}
  }

  // Render Lists
  function newsCardHtml(n) {
    return `<article class="app-card" data-news="${esc(n.id)}"><div class="app-card-meta"><span>${esc(n.icon)} ${esc(n.category)}</span><span>${esc(n.dateLabel)}</span></div><h3>${esc(n.title)}</h3><p>${esc(n.excerpt)}</p></article>`;
  }

  function renderHomeNews() {
    document.getElementById('appHomeNews').innerHTML = DATA.news.slice(0, 3).map(newsCardHtml).join('');
    document.getElementById('appUpdatesList').innerHTML = DATA.news.map(newsCardHtml).join('') +
      DATA.columns.map((c) => `<article class="app-card" data-col="${esc(c.id)}"><div class="app-card-meta"><span>${esc(c.icon)} ${esc(c.tag)}</span><span>${esc(c.readTime)}</span></div><h3>${esc(c.title)}</h3><p>${esc(c.excerpt)}</p></article>`).join('');
  }

  function renderVillages(q = '') {
    const s = q.trim().toLowerCase();
    const list = DATA.villages.filter((v) => !s || v.name.toLowerCase().includes(s) || v.desc.toLowerCase().includes(s) || v.code.includes(s));
    document.getElementById('appVillagesList').innerHTML = list.map((v) =>
      `<article class="app-card"><div class="app-card-meta"><span>${esc(v.type)}</span><span>${esc(v.code)}</span></div><h3>${esc(v.name)}</h3><p>${esc(v.desc)}</p></article>`
    ).join('') || '<p style="text-align:center;">کوئی چک نہیں ملا۔</p>';
  }

  function renderBusinesses(q = '') {
    const s = q.trim().toLowerCase();
    const list = DATA.businesses.filter((b) => !s || b.name.toLowerCase().includes(s) || b.area.toLowerCase().includes(s) || b.category.toLowerCase().includes(s));
    document.getElementById('appBusinessList').innerHTML = list.map((b) =>
      `<article class="app-card"><div class="app-card-meta"><span>${esc(b.category)}</span><span>${esc(b.area)}</span></div><h3>${esc(b.name)}</h3><p>${esc(b.desc)}</p><p style="margin-top:4px;font-size:0.82rem;color:#047857;">📞 ${esc(b.phone)} • 🕒 ${esc(b.hours)}</p></article>`
    ).join('') || '<p style="text-align:center;">کوئی کاروبار نہیں ملا۔</p>';
  }

  function renderEmergency() {
    document.getElementById('appEmergencyList').innerHTML = DATA.emergency.map((e) =>
      `<a class="app-em-card" href="${e.number.length <= 5 ? 'tel:' + esc(e.number) : '#'}"><div style="font-size:1.5rem;">${esc(e.icon)}</div><span>${esc(e.title)}</span><strong>${esc(e.number)}</strong><div style="font-size:0.74rem;color:#D1FAE5;">${esc(e.note)}</div></a>`
    ).join('');
  }

  document.addEventListener('click', (e) => {
    const nEl = e.target.closest('[data-news]');
    if (nEl) {
      const n = DATA.news.find((x) => x.id === nEl.dataset.news);
      if (n) openSheet(n.title, n.content.map((p) => `<p>${esc(p)}</p>`).join(''));
    }
    const cEl = e.target.closest('[data-col]');
    if (cEl) {
      const c = DATA.columns.find((x) => x.id === cEl.dataset.col);
      if (c) openSheet(c.title, c.content.map((p) => `<p>${esc(p)}</p>`).join(''));
    }
  });

  document.getElementById('appVillageFilter')?.addEventListener('input', (e) => renderVillages(e.target.value));
  document.getElementById('appBizFilter')?.addEventListener('input', (e) => renderBusinesses(e.target.value));
  document.getElementById('appSearchInput')?.addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    const box = document.getElementById('appSearchResults');
    if (!q) { box.style.display = 'none'; box.innerHTML = ''; return; }
    const hits = [
      ...DATA.villages.filter((v) => v.name.toLowerCase().includes(q) || v.code.includes(q)).map((v) => ({ t: v.name, d: v.type })),
      ...DATA.businesses.filter((b) => b.name.toLowerCase().includes(q) || b.area.toLowerCase().includes(q)).map((b) => ({ t: b.name, d: b.area })),
      ...DATA.news.filter((n) => n.title.toLowerCase().includes(q)).map((n) => ({ t: n.title, d: 'خبر' }))
    ];
    box.style.display = 'flex';
    box.innerHTML = hits.slice(0, 6).map((h) => `<div class="app-card" style="padding:10px;"><strong>${esc(h.t)}</strong> <span style="color:#047857;font-size:0.8rem;">(${esc(h.d)})</span></div>`).join('') || '<p>کوئی نتیجہ نہیں ملا۔</p>';
  });

  // Profile + OTP 60s Countdown
  const PK = 'tlw_user_profile_v1';
  let profile = load(PK, null);
  let pending = null, otpCode = '', shopImg = '', timerId = null;

  function renderProfileState() {
    const f = document.getElementById('appSignupForm');
    const o = document.getElementById('appOtpCard');
    const v = document.getElementById('appProfileCard');
    if (profile) {
      f.style.display = 'none'; o.style.display = 'none'; v.style.display = 'block';
      v.innerHTML = `<div style="text-align:center;">
        <div class="app-shop-thumb" style="margin:0 auto 10px;width:88px;height:88px;">${profile.shopImage ? `<img src="${esc(profile.shopImage)}" alt="">` : '<span>🏪</span>'}</div>
        <h3>${esc(profile.shopName)}</h3>
        <p><strong>${esc(profile.fullName)}</strong></p>
        <p dir="ltr">${esc(profile.gmail)}</p>
        <p dir="ltr">${esc(profile.phone)}</p>
        <p>${esc(profile.address)}</p>
        <button type="button" id="appLogout" class="app-btn-soft" style="margin-top:10px;">لاگ آؤٹ</button>
      </div>`;
      document.getElementById('appLogout')?.addEventListener('click', () => {
        profile = null; localStorage.removeItem(PK); renderProfileState(); toast('لاگ آؤٹ ہو گئے');
      });
    } else {
      f.style.display = 'block'; o.style.display = 'none'; v.style.display = 'none';
    }
  }

  function startOtpTimer() {
    clearInterval(timerId);
    let sec = 60;
    const pill = document.getElementById('appOtpTimer');
    const resend = document.getElementById('appBtnResendOtp');
    const tick = () => {
      if (sec > 0) {
        pill.innerHTML = `Please Wait 1 Minutes <span>${sec}</span>`;
        resend.disabled = true;
      } else {
        pill.textContent = 'اب دوبارہ OTP بھیجیں';
        resend.disabled = false;
        clearInterval(timerId);
      }
    };
    tick();
    timerId = setInterval(() => { sec -= 1; tick(); }, 1000);
  }

  function sendOtp() {
    otpCode = String(Math.floor(100000 + Math.random() * 900000));
    const dest = pending.verifyVia === 'gmail' ? pending.gmail : pending.phone;
    document.getElementById('appOtpSentText').textContent = `OTP کوڈ ${dest} پر بھیجا گیا ہے`;
    document.getElementById('appOtpDemo').innerHTML = `Demo OTP: <strong dir="ltr">${otpCode}</strong>`;
    document.getElementById('appSignupForm').style.display = 'none';
    document.getElementById('appOtpCard').style.display = 'block';
    startOtpTimer();
  }

  document.getElementById('appShopImg')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      shopImg = r.result;
      document.getElementById('appShopThumb').innerHTML = `<img src="${esc(shopImg)}" alt="">`;
    };
    r.readAsDataURL(file);
  });

  document.getElementById('appSignupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('apFullName').value.trim();
    const shopName = document.getElementById('apShopName').value.trim();
    const gmail = document.getElementById('apGmail').value.trim();
    const phone = document.getElementById('apPhone').value.trim();
    const address = document.getElementById('apAddress').value.trim();
    const verifyVia = document.querySelector('input[name="apVerifyVia"]:checked')?.value || 'phone';
    const err = document.getElementById('appSignupErr');
    if (!fullName || !shopName || !gmail || !phone || !address) { err.textContent = 'تمام خانے پُر کریں۔'; return; }
    err.textContent = '';
    pending = { fullName, shopName, gmail, phone, address, verifyVia, shopImage: shopImg };
    sendOtp();
  });

  document.getElementById('appBtnVerifyOtp')?.addEventListener('click', () => {
    const code = document.getElementById('appOtpInput').value.trim();
    const err = document.getElementById('appOtpErr');
    if (code !== otpCode) { err.textContent = 'OTP کوڈ درست نہیں ہے۔'; return; }
    clearInterval(timerId);
    profile = { ...pending, verified: true };
    save(PK, profile);
    err.textContent = '';
    renderProfileState();
    toast('✅ اکاؤنٹ تصدیق ہو گیا!');
  });
  document.getElementById('appBtnResendOtp')?.addEventListener('click', sendOtp);

  updateDates();
  loadWeather();
  renderHomeNews();
  renderVillages();
  renderBusinesses();
  renderEmergency();
  renderProfileState();
})();
