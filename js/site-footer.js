/**
 * Tandlianwala.pk — Shared Homepage 4-Column Footer + In-Page Designer Lightbox for All Sub-Pages
 */
(function () {
  'use strict';

  const existingFooter = document.querySelector('footer.pg-footer, footer.site-footer');
  if (!existingFooter) return;

  const footerHTML = `
    <footer class="site-footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
              <img src="./assets/icon.svg" alt="Tandlianwala.pk" width="40" height="40" style="border-radius:10px;">
              <strong style="color:#FFFFFF;font-size:1.15rem;" dir="ltr">Tandlianwala.pk</strong>
            </div>
            <p style="font-size:0.9rem;color:#D1FAE5;margin:0;">
              تحصیل تاندلیانوالہ (ضلع فیصل آباد، پنجاب) کا جامع، محفوظ اور تیز رفتار اردو پورٹل۔ دیہات، بزنس ڈائریکٹری، تعلیم، صحت، ثقافت اور مقامی خبریں ایک ہی پلیٹ فارم پر۔
            </p>
          </div>
          <div>
            <h3>مرکزی سیکشنز</h3>
            <ul class="footer-links">
              <li><a href="./villages.html">تمام دیہات اور یو سی</a></li>
              <li><a href="./business.html">بزنس ڈائریکٹری</a></li>
              <li><a href="./education.html">اسکولز اور کالجز</a></li>
              <li><a href="./health.html">ڈاکٹرز اور ہسپتال</a></li>
              <li><a href="./jobs.html">نوکریاں اور کیریئر</a></li>
            </ul>
          </div>
          <div>
            <h3>شہر اور علاقہ</h3>
            <ul class="footer-links">
              <li><a href="./city.html">شہر تاندلیانوالہ</a></li>
              <li><a href="./government.html">سرکاری دفاتر</a></li>
              <li><a href="./property.html">پراپرٹی اور ریئل اسٹیٹ</a></li>
              <li><a href="./map.html">لائیو نقشہ (GPS &amp; Satellite)</a></li>
              <li><a href="./sports.html">کھیل اور کلبز</a></li>
            </ul>
          </div>
          <div>
            <h3>خبریں اور رابطہ</h3>
            <ul class="footer-links">
              <li><a href="./news.html">تازہ ترین خبریں</a></li>
              <li><a href="./columns.html">کالمز اور تجزیے</a></li>
              <li><a href="tel:03438767216" dir="ltr">📞 03438767216</a></li>
              <li><a href="mailto:Ijaztwl@gmail.com" dir="ltr">✉️ Ijaztwl@gmail.com</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2027 Tandlianwala.pk — تمام حقوق محفوظ ہیں۔</span>
          <div class="designer-credit" dir="ltr">
            <button type="button" id="sfBtnViewDesignerImg" class="designer-avatar-btn" aria-label="View Ijaz Ahmad Wattoo photo" title="تصویر بڑی دیکھنے کے لیے کلک کریں">
              <img src="./assets/ijaz-ahmad-wattoo.jpg" alt="Ijaz Ahmad Wattoo" class="designer-avatar" width="38" height="38" loading="lazy">
            </button>
            <span>Design by <a href="https://www.facebook.com/ijazahmadadsenseseller" target="_blank" rel="noopener noreferrer" class="designer-link">Ijaz Ahmad Wattoo</a></span>
          </div>
        </div>
      </div>
    </footer>
  `;

  existingFooter.outerHTML = footerHTML;

  // Inject In-Page Lightbox Modal (Animated White, Green & Red Border — never leaves page)
  if (!document.getElementById('sfImageViewerModal')) {
    const modal = document.createElement('div');
    modal.id = 'sfImageViewerModal';
    modal.className = 'sf-img-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Ijaz Ahmad Wattoo Image Viewer');
    modal.innerHTML = `
      <div class="sf-img-backdrop" data-sf-close></div>
      <div class="sf-img-shell">
        <button type="button" class="sf-img-close" data-sf-close aria-label="بند کریں">✕</button>
        <div class="sf-img-frame">
          <div class="sf-img-inner">
            <img src="./assets/ijaz-ahmad-wattoo.jpg" alt="Ijaz Ahmad Wattoo" class="sf-img-view">
          </div>
        </div>
        <div class="sf-img-caption" dir="ltr">
          <a href="https://www.facebook.com/ijazahmadadsenseseller" target="_blank" rel="noopener noreferrer" class="sf-img-pill">
            Ijaz Ahmad Wattoo ↗
          </a>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const open = () => {
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      modal.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    document.getElementById('sfBtnViewDesignerImg')?.addEventListener('click', (e) => {
      e.preventDefault();
      open();
    });
    modal.querySelectorAll('[data-sf-close]').forEach((el) => el.addEventListener('click', close));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) close();
    });
  }
})();
