# Tandlianwala.pk — تحصیل تاندلیانوالہ کا ڈیجیٹل اردو پورٹل

`Tandlianwala.pk` ایک تیز رفتار، محفوظ، SEO فرینڈلی، اور PWA (موبائل ایپ ریڈی) اردو ویب سائٹ ہے جو تحصیل تاندلیانوالہ (ضلع فیصل آباد، پنجاب، پاکستان) کی مکمل معلومات فراہم کرتی ہے۔

## رنگ سکیم (Color Palette)
- Primary Emerald: `#047857`
- Soft Mint Background: `#ECFDF5`
- Pure White Surface: `#FFFFFF`
- Deep Forest Green: `#064E3B`

## شامل فیچرز
- **RTL اردو ڈیزائن** اور Noto Nastaliq Urdu + Noto Sans Arabic ٹائپوگرافی
- **بریکنگ نیوز ٹکر** (pause/play اور article popup کے ساتھ)
- **گلوبل فوری سرچ** (دیہات، بزنس، تعلیم، صحت، خبریں اور کالمز)
- **9 کارڈز مرکزی پورٹل ہب**
- **28 یونین کونسلز و دیہات ڈائریکٹری** (سیریز فلٹر اور سرچ)
- **بزنس ڈائریکٹری** (علاقہ، کیٹیگری اور سرچ فلٹرز)
- **تعلیمی ادارے، صحت و ہسپتال، کھیل اور ثقافت**
- **انٹرایکٹو نقشہ (Leaflet + OpenStreetMap)**
- **ہنگامی نمبرز** (ایک کلک پر کال `tel:`)
- **اپنا کاروبار شامل کروائیں فارم** (ویلیڈیشن، `localStorage` پری ویو اور واٹس ایپ ڈرافٹ)
- **محفوظ شدہ فہرست (Bookmarks)**
- **SEO**: JSON-LD Schema (`Place`, `Organization`, `WebSite`, `FAQPage`), `sitemap.xml`, `robots.txt`, Open Graph, Twitter Card
- **Security**: CSP، `X-Content-Type-Options`، تمام ڈائنامک ٹیکسٹ کے لیے HTML escaping (`esc()`)
- **PWA Ready**: `manifest.json` اور `sw.js` (Android & iOS ایپ انسٹال سپورٹ + آف لائن کیشنگ)

## 1. GitHub Pages پر لائیو کرنے کا طریقہ
1. GitHub پر نیا repository بنائیں، مثلاً `tandlianwala-pk`
2. اس فولڈر کی تمام فائلیں (`index.html`, `css/`, `js/`, `assets/`, `manifest.json`, `sw.js`, `robots.txt`, `sitemap.xml`) اپ لوڈ یا push کریں:
   ```bash
   git init
   git add .
   git commit -m "Initial Tandlianwala.pk Urdu Portal"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/tandlianwala-pk.git
   git push -u origin main
   ```
3. Repository → **Settings** → **Pages** → Source: `Deploy from a branch` → Branch: `main` / `/ (root)` → **Save**
4. چند منٹ میں ویب سائٹ لائیو ہو جائے گی!

## 2. Custom Domain (`tandlianwala.pk`) لگانا
1. GitHub Pages settings میں **Custom domain** میں `tandlianwala.pk` لکھ کر Save کریں۔
2. اپنے `.pk` ڈومین DNS پینل میں GitHub Pages کے `A` records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`) اور `www` کے لیے `CNAME` (`YOUR_USERNAME.github.io`) شامل کریں۔
3. SSL فعال ہونے کے بعد **Enforce HTTPS** آن کر دیں۔

## 3. Google Search Console پر سبمٹ کرنا
1. [Google Search Console](https://search.google.com/search-console) میں `https://tandlianwala.pk` add اور verify کریں۔
2. **Sitemaps** سیکشن میں `sitemap.xml` سبمٹ کریں۔

## 4. Android اور iOS ایپ لانچ کرنا
یہ ویب سائٹ مکمل **PWA** سپورٹ کے ساتھ بنی ہے:
- **فوری انسٹال**: صارفین Chrome (Android) اور Safari (iOS) سے براہِ راست ہوم اسکرین پر ایپ انسٹال کر سکتے ہیں۔
- **Google Play Store (Android APK/AAB)**: [PWABuilder.com](https://www.pwabuilder.com/) پر `https://tandlianwala.pk` ڈالیں اور Signed TWA package ڈاؤنلوڈ کر کے Play Console پر اپ لوڈ کریں۔
- **Apple App Store (iOS)** یا دونوں کے لیے ایک ہی کوڈ بیس: Capacitor استعمال کر کے iOS/Android پروجیکٹ جنریٹ کریں۔

## نوٹ
- `js/data.js` میں `whatsapp` اور `phone` نمبرز (`0300-0000000`) اور نمونہ بزنس انٹریز کو اپنی اصل معلومات سے تبدیل کر لیں۔
