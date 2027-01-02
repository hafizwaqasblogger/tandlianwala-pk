/**
 * Shared Live Map + Directory Page Renderer for Tandlianwala.pk sub-pages
 */
(function () {
  'use strict';
  const DATA = window.TLW_DATA;
  if (!DATA) return;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Extra landmarks specifically for the Live Map page
  const ALL_MAP_POINTS = [
    ...DATA.landmarks,
    { name: 'گورنمنٹ ڈگری کالج برائے طلبہ', cat: 'تعلیم', lat: 31.0382, lng: 73.1295, desc: 'انٹرمیڈیٹ اور ڈگری کلاسز کا مرکزی سرکاری کالج۔' },
    { name: 'گورنمنٹ ڈگری کالج برائے طالبات', cat: 'تعلیم', lat: 31.0355, lng: 73.1255, desc: 'طالبات کے لیے مرکزی سرکاری کالج۔' },
    { name: 'قائداعظم روڈ مین بازار', cat: 'بازار', lat: 31.0328, lng: 73.1322, desc: 'تاندلیانوالہ کا سب سے مصروف تجارتی بازار۔' },
    { name: 'تاندلیانوالہ پوسٹ آفس (37150)', cat: 'عوامی', lat: 31.0340, lng: 73.1342, desc: 'جنرل پوسٹ آفس، پوسٹل کوڈ 37150۔' },
    { name: 'ستیانہ بنگلہ', cat: 'قصبہ', lat: 31.1986, lng: 73.1539, desc: 'فیصل آباد۔تاندلیانوالہ شاہراہ پر واقع اہم قصبہ۔' }
  ];

  // Auto-init Live Map on map.html
  function initLiveMapPage() {
    const el = document.getElementById('liveMapCanvas');
    if (!el || typeof window.L === 'undefined') return;

    const statusEl = document.getElementById('liveGpsStatus');
    const listEl = document.getElementById('liveLandmarkList');

    const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    });
    const satLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: 'Tiles &copy; Esri'
    });

    const map = L.map(el, { center: DATA.meta.coordinates, zoom: 13, layers: [streetLayer] });
    const markers = ALL_MAP_POINTS.map((p) =>
      L.marker([p.lat, p.lng]).addTo(map).bindPopup(
        `<div dir="rtl" style="text-align:right;font-family:sans-serif;">
          <strong>${esc(p.name)}</strong><br>
          <span style="font-size:12px;">${esc(p.desc)}</span><br>
          <a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" rel="noopener noreferrer" style="color:#047857;font-weight:bold;">راستہ دیکھیں (Google Maps) ↗</a>
        </div>`
      )
    );
    if (markers[0]) markers[0].openPopup();

    // Populate list
    if (listEl) {
      listEl.innerHTML = ALL_MAP_POINTS.map((p, idx) => `
        <button type="button" class="map-lm-btn ${idx === 0 ? 'active' : ''}" data-pt="${idx}">
          <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
            <strong style="color:#064E3B;">${esc(p.name)}</strong>
            <span class="pg-pill">${esc(p.cat)}</span>
          </div>
          <div style="font-size:0.84rem;color:#3A5A50;">${esc(p.desc)}</div>
        </button>`).join('');

      listEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pt]');
        if (!btn) return;
        const idx = Number(btn.dataset.pt);
        const pt = ALL_MAP_POINTS[idx];
        listEl.querySelectorAll('.map-lm-btn').forEach((b) => b.classList.toggle('active', b === btn));
        map.flyTo([pt.lat, pt.lng], 15, { duration: 0.7 });
        if (markers[idx]) markers[idx].openPopup();
      });
    }

    // Layer switcher buttons
    document.getElementById('btnStreetLayer')?.addEventListener('click', () => {
      if (map.hasLayer(satLayer)) map.removeLayer(satLayer);
      streetLayer.addTo(map);
    });
    document.getElementById('btnSatLayer')?.addEventListener('click', () => {
      if (map.hasLayer(streetLayer)) map.removeLayer(streetLayer);
      satLayer.addTo(map);
    });
    document.getElementById('btnCenterTlw')?.addEventListener('click', () => {
      map.flyTo(DATA.meta.coordinates, 13, { duration: 0.6 });
    });

    // Live GPS Tracking
    let userMarker = null, userCircle = null;
    document.getElementById('btnMyLocation')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        if (statusEl) statusEl.textContent = 'آپ کا براؤزر GPS سپورٹ نہیں کرتا۔';
        return;
      }
      if (statusEl) statusEl.textContent = 'لائیو لوکیشن حاصل کی جا رہی ہے...';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude, accuracy } = pos.coords;
          if (userMarker) map.removeLayer(userMarker);
          if (userCircle) map.removeLayer(userCircle);
          userMarker = L.marker([latitude, longitude]).addTo(map)
            .bindPopup(`<div dir="rtl"><strong>📍 آپ کی لائیو لوکیشن</strong><br>${latitude.toFixed(5)}, ${longitude.toFixed(5)}</div>`).openPopup();
          userCircle = L.circle([latitude, longitude], { radius: accuracy, color: '#047857', fillColor: '#A7F3D0', fillOpacity: 0.3 }).addTo(map);
          map.flyTo([latitude, longitude], 15, { duration: 0.8 });
          if (statusEl) statusEl.textContent = `لائیو لوکیشن مل گئی: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        },
        () => {
          if (statusEl) statusEl.textContent = 'لوکیشن کی اجازت دیں یا GPS آن کریں۔';
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }

  // Page-specific renderers
  function renderVillagesPage() {
    const grid = document.getElementById('pgVillagesGrid');
    if (!grid) return;
    const search = document.getElementById('pgVillageSearch');
    const select = document.getElementById('pgVillageSeries');
    const seriesList = ['تمام سیریز', ...new Set(DATA.villages.map((v) => v.series))];
    if (select) select.innerHTML = seriesList.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');

    const draw = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const sr = select?.value || 'تمام سیریز';
      const list = DATA.villages.filter((v) => (sr === 'تمام سیریز' || v.series === sr) && (!q || v.name.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q) || v.code.includes(q)));
      grid.innerHTML = list.map((v) => `
        <article class="pg-card">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;">
            <span class="pg-pill">${esc(v.type)}</span>
            <span class="pg-pill pg-pill--dark" dir="ltr">${esc(v.code)}</span>
          </div>
          <h3>${esc(v.name)}</h3>
          <p>${esc(v.desc)}</p>
          <div style="font-size:0.84rem;color:#047857;margin-top:auto;">سیریز: ${esc(v.series)} • ${esc(v.uc)}</div>
        </article>`).join('') || '<p>کوئی رزلٹ نہیں ملا۔</p>';
    };
    search?.addEventListener('input', draw);
    select?.addEventListener('change', draw);
    draw();
  }

  function renderBusinessPage() {
    const grid = document.getElementById('pgBizGrid');
    if (!grid) return;
    const search = document.getElementById('pgBizSearch');
    const areaSel = document.getElementById('pgBizArea');
    const catSel = document.getElementById('pgBizCat');
    if (areaSel) areaSel.innerHTML = DATA.businessAreas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
    if (catSel) catSel.innerHTML = DATA.businessCategories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('');

    const draw = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const ar = areaSel?.value || 'تمام علاقے';
      const ct = catSel?.value || 'تمام کیٹیگریز';
      const list = DATA.businesses.filter((b) =>
        (ar === 'تمام علاقے' || b.area === ar) &&
        (ct === 'تمام کیٹیگریز' || b.category === ct) &&
        (!q || b.name.toLowerCase().includes(q) || b.desc.toLowerCase().includes(q) || b.area.toLowerCase().includes(q))
      );
      grid.innerHTML = list.map((b) => `
        <article class="pg-card">
          <div style="display:flex;justify-content:space-between;gap:8px;">
            <span class="pg-pill">${esc(b.category)}</span>
            <span class="pg-pill pg-pill--dark">${esc(b.area)}</span>
          </div>
          <h3>${esc(b.name)}</h3>
          <p>${esc(b.desc)}</p>
          <div style="font-size:0.86rem;color:#047857;margin-top:auto;">📞 ${esc(b.phone)}<br>🕒 ${esc(b.hours)}</div>
        </article>`).join('') || '<p>کوئی کاروبار نہیں ملا۔</p>';
    };
    search?.addEventListener('input', draw);
    areaSel?.addEventListener('change', draw);
    catSel?.addEventListener('change', draw);
    draw();
  }

  function renderSimpleGrid(elId, items, mapper) {
    const el = document.getElementById(elId);
    if (el) el.innerHTML = items.map(mapper).join('');
  }

  initLiveMapPage();
  renderVillagesPage();
  renderBusinessPage();
  function renderEducationPage() {
    const grid = document.getElementById('pgEduGrid');
    if (!grid) return;
    const search = document.getElementById('pgEduSearch');
    const sectorSel = document.getElementById('pgEduSector');

    const draw = () => {
      const q = (search?.value || '').trim().toLowerCase();
      const sec = sectorSel?.value || 'تمام';
      const list = DATA.education.filter((e) =>
        (sec === 'تمام' || e.sector === sec) &&
        (!q || e.name.toLowerCase().includes(q) || e.level.toLowerCase().includes(q) || e.area.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q))
      );
      grid.innerHTML = list.map((e) => `
        <article class="pg-card">
          <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <span class="pg-pill">${esc(e.level)}</span>
            <span class="pg-pill pg-pill--dark">${esc(e.sector)}</span>
          </div>
          <h3>${esc(e.name)}</h3>
          <p>${esc(e.desc)}</p>
          <div style="color:#047857;font-size:0.86rem;">📍 ${esc(e.area)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px;">
            ${e.mapUrl ? `<a href="${esc(e.mapUrl)}" target="_blank" rel="noopener noreferrer" class="pg-btn" style="padding:5px 12px;font-size:0.84rem;">📍 لائیو لوکیشن ↗</a>` : ''}
          </div>
        </article>`).join('') || '<p>کوئی تعلیمی ادارہ نہیں ملا۔</p>';
    };
    search?.addEventListener('input', draw);
    sectorSel?.addEventListener('change', draw);
    draw();
  }

  renderEducationPage();
  renderSimpleGrid('pgHealthGrid', DATA.health, (h) => `
    <article class="pg-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
        <span class="pg-pill">${esc(h.type)}</span>
        <span style="color:#047857;font-size:0.84rem;font-weight:700;">🕒 ${esc(h.hours)}</span>
      </div>
      <h3>${esc(h.name)}</h3>
      <p>${esc(h.desc)}</p>
      ${h.specialists ? `<div style="font-size:0.88rem;color:#064E3B;background:#ECFDF5;padding:7px 10px;border-radius:10px;border:1px solid #A7F3D0;"><strong>شعبے / سپیشلسٹ:</strong> ${esc(h.specialists)}</div>` : ''}
      <div style="color:#064E3B;font-size:0.86rem;">📍 <strong>پتہ:</strong> ${esc(h.area)}<br>📞 <strong>رابطہ:</strong> <span dir="ltr">${esc(h.phone)}</span></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:8px;">
        ${h.mapUrl ? `<a href="${esc(h.mapUrl)}" target="_blank" rel="noopener noreferrer" class="pg-btn" style="padding:5px 12px;font-size:0.85rem;">📍 لائیو لوکیشن ↗</a>` : ''}
        ${/^[0-9-]+$/.test(h.phone) ? `<a href="tel:${esc(h.phone.replace(/-/g, ''))}" class="pg-btn pg-btn--outline" style="padding:5px 12px;font-size:0.85rem;">📞 کال کریں</a>` : ''}
      </div>
    </article>`);
  renderSimpleGrid('pgNewsGrid', DATA.news, (n) => `<article class="pg-card"><div style="display:flex;justify-content:space-between;"><span class="pg-pill">${esc(n.icon)} ${esc(n.category)}</span><span style="font-size:0.82rem;color:#3A5A50;">${esc(n.dateLabel)}</span></div><h2>${esc(n.title)}</h2>${n.content.map((p) => `<p>${esc(p)}</p>`).join('')}</article>`);
  renderSimpleGrid('pgColsGrid', DATA.columns, (c) => `<article class="pg-card"><div style="display:flex;justify-content:space-between;"><span class="pg-pill">${esc(c.icon)} ${esc(c.tag)}</span><span style="font-size:0.82rem;color:#3A5A50;">${esc(c.readTime)}</span></div><h2>${esc(c.title)}</h2><div style="font-size:0.84rem;color:#047857;">از: ${esc(c.author)}</div>${c.content.map((p) => `<p>${esc(p)}</p>`).join('')}</article>`);
  renderSimpleGrid('pgSportsGrid', DATA.sports, (s) => `<article class="pg-card"><div style="font-size:2rem;">${esc(s.icon)}</div><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p><div style="color:#047857;font-size:0.85rem;">📍 ${esc(s.area)}</div></article>`);
  renderSimpleGrid('pgCultureGrid', DATA.culture, (c) => `<article class="pg-card"><div style="font-size:2rem;">${esc(c.icon)}</div><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p></article>`);
})();
