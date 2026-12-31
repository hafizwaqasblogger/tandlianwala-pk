/**
 * Tandlianwala.pk — Shared Homepage 4-Column Footer for All Sub-Pages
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
            </ul>
          </div>
          <div>
            <h3>شہر اور علاقہ</h3>
            <ul class="footer-links">
              <li><a href="./city.html">شہر تاندلیانوالہ</a></li>
              <li><a href="./map.html">لائیو نقشہ (GPS &amp; Satellite)</a></li>
              <li><a href="./culture.html">ثقافت اور روایات</a></li>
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
            <a href="./assets/ijaz-ahmad-wattoo.jpg" target="_blank" rel="noopener noreferrer" class="designer-avatar-btn" title="تصویر بڑی دیکھنے کے لیے کلک کریں">
              <img src="./assets/ijaz-ahmad-wattoo.jpg" alt="Ijaz Ahmad Wattoo" class="designer-avatar" width="38" height="38" loading="lazy">
            </a>
            <span>Design by <a href="https://www.facebook.com/ijazahmadadsenseseller" target="_blank" rel="noopener noreferrer" class="designer-link">Ijaz Ahmad Wattoo</a></span>
          </div>
        </div>
      </div>
    </footer>
  `;

  existingFooter.outerHTML = footerHTML;
})();
