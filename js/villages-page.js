/**
 * Tandlianwala.pk — Comprehensive Tehsil Tandlianwala Villages & City Cluster Explorer
 * Features:
 *   - Punjab overview stats
 *   - Instant Search by Chak Number or Village Name
 *   - City Filter (Tandlianwala, Mamu Kanjan, Garh Fateh Shah, Kanjwani, Pindi Sheikh Mosa, Satiana)
 *     opening structured sections: Health/Hospitals, Education, and Attached Villages
 *   - Series-wise organization (390 GB, 400 GB, 450 GB, 490-516 GB, 540-558 GB, 592-623 GB, Moza Jat)
 *   - Direct Live Google Maps location button for every village
 */
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const CITY_INFO = {
    'تمام': {
      title: 'پوری تحصیل تاندلیانوالہ',
      hospitals: ['ٹی ایچ کیو (THQ) ہسپتال تاندلیانوالہ — 041-3442198', 'رشیدہ ستار میموریل ہسپتال، ڈاکٹرز کمپلیکس (0311-1222398)', 'RHC ماموں کانجن، RHC کنجوانی، RHC پنڈی شیخ موسیٰ اور BHU نیٹ ورک'],
      education: ['گورنمنٹ ڈگری کالج برائے طلبہ و طالبات تاندلیانوالہ', 'گورنمنٹ ہائیر سیکنڈری سکولز (شہری و قصبہ جات)', 'چک 391 تا 623 گ ب کے سرکاری و نجی سکولز']
    },
    'تاندلیانوالہ شہر': {
      title: 'تاندلیانوالہ شہر (میونسپل کمیٹی)',
      hospitals: ['ٹی ایچ کیو ہسپتال تاندلیانوالہ (مین کینال روڈ — 041-3442198)', 'رشیدہ ستار میموریل ہسپتال (اقبال کالونی)', 'ڈاکٹرز کمپلیکس (لو روڈ — 0311-1222398)', 'اسلم میموریل زکریا ہسپتال (قائداعظم روڈ)', 'بے بی کیئر کلینک (کینال روڈ) و چغتائی/DDC لیب'],
      education: ['گورنمنٹ ڈگری کالج برائے طلبہ تاندلیانوالہ', 'گورنمنٹ ڈگری کالج برائے طالبات تاندلیانوالہ', 'گورنمنٹ ہائیر سیکنڈری سکول (بوائز) و گرلز ہائی سکول', 'پنجاب / اسپائر اور دیگر نجی کالج کیمپسز']
    },
    'ماموں کانجن': {
      title: 'ماموں کانجن (ٹاؤن کمیٹی)',
      hospitals: ['دیہی مرکز صحت (RHC) ماموں کانجن — 24 گھنٹے بنیادی ایمرجنسی', 'نزدیکی BHU اور نجی میڈیکل کلینکس، ہیلپ لائن 1033'],
      education: ['گورنمنٹ ہائی سکولز (بوائز و گرلز) ماموں کانجن', 'ماموں کانجن کے نجی انگلش میڈیم سکولز اور اکیڈمیز']
    },
    'گڑھ فتح شاہ': {
      title: 'گڑھ فتح شاہ',
      hospitals: ['گڑھ فتح شاہ بنیادی مرکز صحت (BHU) و مقامی کلینکس', 'ہنگامی ریفرل: THQ تاندلیانوالہ / ریسکیو 1122'],
      education: ['گورنمنٹ بوائز و گرلز ہائی سکولز گڑھ فتح شاہ', 'ملحقہ چکوک کے پرائمری و مڈل سکولز']
    },
    'کنجوانی': {
      title: 'کنجوانی',
      hospitals: ['دیہی مرکز صحت (RHC) کنجوانی — 1033', 'مقامی ایمرجنسی و زچگی کی بنیادی سہولیات'],
      education: ['گورنمنٹ سکولز کنجوانی و قریبی چکوک کا تعلیمی نیٹ ورک']
    },
    'پنڈی شیخ موسیٰ': {
      title: 'پنڈی شیخ موسیٰ',
      hospitals: ['دیہی مرکز صحت (RHC) پنڈی شیخ موسیٰ — 1033', 'نزدیکی BHU یونٹس و ریسکیو 1122'],
      education: ['گورنمنٹ ہائی / مڈل سکولز پنڈی شیخ موسیٰ و موضع جات']
    },
    'ستیانہ': {
      title: 'ستیانہ بنگلہ (ملحقہ پٹی)',
      hospitals: ['ستیانہ مرکز صحت و فیصل آباد روڈ کلینکس', 'ایمرجنسی: ریسکیو 1122'],
      education: ['گورنمنٹ ہائی و نجی سکولز ستیانہ بنگلہ']
    }
  };

  // Master Series-Organized List of Villages in Tehsil Tandlianwala (GB Blocks 391–623 + Moza Jat)
  const VILLAGES = [
    // 390 GB Series
    { num: '391', name: 'چک نمبر 391 گ ب', series: '390 سیریز', city: 'ستیانہ', spec: 'زرعی گندم/مکئی، نہری آبپاشی' },
    { num: '392', name: 'چک نمبر 392 گ ب', series: '390 سیریز', city: 'ستیانہ', spec: 'گندم، گنا اور سبزیات' },
    { num: '393', name: 'چک نمبر 393 گ ب', series: '390 سیریز', city: 'ستیانہ', spec: 'زرعی رقبہ اور مویشی پالن' },
    { num: '395', name: 'چک نمبر 395 گ ب', series: '390 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گورنمنٹ سکول اور زرعی پیداوار' },
    { num: '396', name: 'چک نمبر 396 گ ب', series: '390 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گوجرہ برانچ کا آباد دیہات' },
    { num: '397', name: 'چک نمبر 397 گ ب', series: '390 سیریز', city: 'تاندلیانوالہ شہر', spec: 'کھیتی باڑی اور ڈیری فارمنگ' },
    { num: '398', name: 'چک نمبر 398 گ ب', series: '390 سیریز', city: 'تاندلیانوالہ شہر', spec: 'آباد چک اور مرکزی سڑک لنک' },
    { num: '399', name: 'چک نمبر 399 گ ب', series: '390 سیریز', city: 'تاندلیانوالہ شہر', spec: 'پُرامن دیہی ماحول و زراعت' },

    // 400 GB Series
    { num: '400', name: 'چک نمبر 400 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'زرخیز زرعی زمینیں' },
    { num: '402', name: 'چک نمبر 402 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'بڑا چک، زرعی تجارت و لائیو اسٹاک' },
    { num: '403', name: 'چک نمبر 403 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گندم و گنے کی کاشت' },
    { num: '404', name: 'چک نمبر 404 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گورنمنٹ سکول و زرعی کمیونٹی' },
    { num: '406', name: 'چک نمبر 406 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'آباد دیہات و دیہی بازار' },
    { num: '407', name: 'چک نمبر 407 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'زرعی فارمز اور باغبانی' },
    { num: '408', name: 'چک نمبر 408 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'کرکٹ و کبڈی کے لیے معروف چک' },
    { num: '409', name: 'چک نمبر 409 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گنے و چارہ کی پیداوار' },
    { num: '410', name: 'چک نمبر 410 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'دیہی آبادی اور سکول کی سہولت' },
    { num: '411', name: 'چک نمبر 411 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'نہری پانی سے سیراب رقبہ' },
    { num: '412', name: 'چک نمبر 412 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'مویشی پالن اور دودھ کی پیداوار' },
    { num: '415', name: 'چک نمبر 415 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'اعلیٰ تعلیمی رجحان و زراعت' },
    { num: '418', name: 'چک نمبر 418 گ ب', series: '400 سیریز', city: 'کنجوانی', spec: 'کنجوانی بیلٹ کا معروف چک' },
    { num: '419', name: 'چک نمبر 419 گ ب', series: '400 سیریز', city: 'کنجوانی', spec: 'گندم و گنے کی پیداوار' },
    { num: '420', name: 'چک نمبر 420 گ ب', series: '400 سیریز', city: 'کنجوانی', spec: 'بڑا زرعی دیہات' },
    { num: '421', name: 'چک نمبر 421 گ ب', series: '400 سیریز', city: 'کنجوانی', spec: 'نہری کھال اور زرخیز زمین' },
    { num: '422', name: 'چک نمبر 422 گ ب', series: '400 سیریز', city: 'کنجوانی', spec: 'کنجوانی کے نزدیک آباد چک' },
    { num: '425', name: 'چک نمبر 425 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'زرعی و تجارتی رابطہ' },
    { num: '429', name: 'چک نمبر 429 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'شوگر ملز قریب زرعی علاقہ' },
    { num: '431', name: 'چک نمبر 431 گ ب', series: '400 سیریز', city: 'تاندلیانوالہ شہر', spec: 'گندم، مکئی و چارہ' },

    // 450 GB Series
    { num: '449', name: 'چک نمبر 449 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'گڑھ فتح شاہ بیلٹ کا چک' },
    { num: '450', name: 'چک نمبر 450 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'بڑا دیہی مرکز و بازار' },
    { num: '451', name: 'چک نمبر 451 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'زرعی اجناس و کھیتی باڑی' },
    { num: '452', name: 'چک نمبر 452 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'نہری آبادکاری کا مثالی چک' },
    { num: '453', name: 'چک نمبر 453 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'BHU صحت مرکز موجود' },
    { num: '454', name: 'چک نمبر 454 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'گندم و گنا کاشت' },
    { num: '455', name: 'چک نمبر 455 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'دیہی ثقافت و بھائی چارہ' },
    { num: '456', name: 'چک نمبر 456 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'شوگر کین اور ڈیری فارمنگ' },
    { num: '457', name: 'چک نمبر 457 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: 'آباد زرعی چک' },
    { num: '458', name: 'چک نمبر 458 گ ب', series: '450 سیریز', city: 'گڑھ فتح شاہ', spec: '450 سیریز کا نمایاں چک' },

    // 490 - 516 GB Series
    { num: '489', name: 'چک نمبر 489 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'ماموں کانجن لنک چک' },
    { num: '490', name: 'چک نمبر 490 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'BHU بنیادی مرکز صحت موجود' },
    { num: '492', name: 'چک نمبر 492 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'وسطی دیہی بیلٹ کا معروف چک' },
    { num: '494', name: 'چک نمبر 494 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'گندم، مکئی و سبزیاں' },
    { num: '499', name: 'چک نمبر 499 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'ماموں کانجن کے قریبی چک' },
    { num: '500', name: 'چک نمبر 500 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'معروف چک، سکول و بنیادی سہولیات' },
    { num: '502', name: 'چک نمبر 502 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'زرعی فارمز اور باغبانی' },
    { num: '505', name: 'چک نمبر 505 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'گنے و گندم کی کاشت' },
    { num: '508', name: 'چک نمبر 508 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'پُرامن دیہات و کھیلوں کے میدان' },
    { num: '511', name: 'چک نمبر 511 گ ب', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'ماموں کانجن کے قریب بڑا چک' },
    { num: '514', name: 'چک نمبر 514 گ ب (کاٹھیاں والا)', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'مقامی طور پر کاٹھیاں والا معروف' },
    { num: '516', name: 'چک نمبر 516 گ ب (ڈورہٹہ)', series: '490-516 سیریز', city: 'ماموں کانجن', spec: 'ڈورہٹہ کے نام سے معروف تاریخی چک' },

    // 540 - 558 GB Series
    { num: '540', name: 'چک نمبر 540 گ ب', series: '540-558 سیریز', city: 'ماموں کانجن', spec: '540 سیریز کا اہم زرعی گاؤں' },
    { num: '541', name: 'چک نمبر 541 گ ب', series: '540-558 سیریز', city: 'ماموں کانجن', spec: 'مکئی و گندم کی پیداوار' },
    { num: '542', name: 'چک نمبر 542 گ ب', series: '540-558 سیریز', city: 'ماموں کانجن', spec: 'زرخیز زرعی پٹی' },
    { num: '543', name: 'چک نمبر 543 گ ب (ٹھٹھہ نہال)', series: '540-558 سیریز', city: 'ماموں کانجن', spec: 'ٹھٹھہ نہال، شوٹنگ والی بال مشہور' },
    { num: '545', name: 'چک نمبر 545 گ ب', series: '540-558 سیریز', city: 'ماموں کانجن', spec: 'آباد دیہات و سکول' },
    { num: '547', name: 'چک نمبر 547 گ ب', series: '540-558 سیریز', city: 'ماموں کانجن', spec: 'زراعت اور مویشی پالن' },
    { num: '550', name: 'چک نمبر 550 گ ب', series: '540-558 سیریز', city: 'گڑھ فتح شاہ', spec: 'گندم و گنے کی پیداوار' },
    { num: '552', name: 'چک نمبر 552 گ ب', series: '540-558 سیریز', city: 'گڑھ فتح شاہ', spec: 'زرعی رقبہ اور نہری کھال' },
    { num: '555', name: 'چک نمبر 555 گ ب', series: '540-558 سیریز', city: 'گڑھ فتح شاہ', spec: '550 سیریز کا بڑا چک' },
    { num: '558', name: 'چک نمبر 558 گ ب', series: '540-558 سیریز', city: 'گڑھ فتح شاہ', spec: 'دیہی تجارت اور زراعت' },

    // 592 - 623 GB Series
    { num: '592', name: 'چک نمبر 592 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: '590-600 سیریز کا زرعی چک' },
    { num: '595', name: 'چک نمبر 595 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'زرخیز زمینیں و مویشی' },
    { num: '598', name: 'چک نمبر 598 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'گندم و چارے کی کاشت' },
    { num: '600', name: 'چک نمبر 600 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: '600 سیریز کا مرکزی چک' },
    { num: '602', name: 'چک نمبر 602 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'زرعی پیداوار و دیہی زندگی' },
    { num: '605', name: 'چک نمبر 605 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'کھیتی باڑی اور ڈیری فارمنگ' },
    { num: '608', name: 'چک نمبر 608 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'پُرامن دیہی ماحول' },
    { num: '610', name: 'چک نمبر 610 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'سڑکوں کے ذریعے منسلک چک' },
    { num: '612', name: 'چک نمبر 612 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: '600 بلاک کا آباد چک' },
    { num: '615', name: 'چک نمبر 615 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'زرعی و تعلیمی سرگرمیاں' },
    { num: '618', name: 'چک نمبر 618 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'کھیل، کبڈی اور کھیتی باڑی' },
    { num: '620', name: 'چک نمبر 620 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: '620 بیلٹ کا معروف دیہات' },
    { num: '623', name: 'چک نمبر 623 گ ب', series: '600 سیریز', city: 'پنڈی شیخ موسیٰ', spec: 'تحصیل کی آخری 600 سیریز کا چک' },

    // Moza Jat / Towns
    { num: 'موَضع', name: 'موضع جھامرہ', series: 'موضع جات', city: 'پنڈی شیخ موسیٰ', spec: 'راوی کے قریب تاریخی موضع' },
    { num: 'موَضع', name: 'پنڈی شیخ موسیٰ (مرکز)', series: 'موضع جات', city: 'پنڈی شیخ موسیٰ', spec: 'اہم قصبہ و RHC مرکز' },
    { num: 'موَضع', name: 'کنجوانی (مرکز)', series: 'موضع جات', city: 'کنجوانی', spec: 'تجارتی قصبہ و RHC مرکز' },
    { num: 'موَضع', name: 'ماموں کانجن (ٹاؤن کمیٹی)', series: 'موضع جات', city: 'ماموں کانجن', spec: 'اہم قصبہ، منڈی و RHC مرکز' },
    { num: 'موَضع', name: 'گڑھ فتح شاہ (قصبہ)', series: 'موضع جات', city: 'گڑھ فتح شاہ', spec: 'تاریخی قصبہ و تجارتی مرکز' },
    { num: 'موَضع', name: 'حسّوکے و کوٹ ستی', series: 'موضع جات', city: 'پنڈی شیخ موسیٰ', spec: 'تاریخی دیہی موضع جات' },
    { num: 'موَضع', name: 'عالم شاہ کھگہ و موضع شادی', series: 'موضع جات', city: 'گڑھ فتح شاہ', spec: 'روایتی دیہی و زرعی بستی' }
  ];

  const searchEl = document.getElementById('vlSearchInput');
  const citySel = document.getElementById('vlCityFilter');
  const seriesSel = document.getElementById('vlSeriesFilter');
  const countEl = document.getElementById('vlCountBadge');
  const cityPanel = document.getElementById('vlCitySections');
  const container = document.getElementById('vlSeriesContainer');
  if (!container) return;

  function renderCitySections(cityKey) {
    if (!cityPanel) return;
    if (cityKey === 'تمام') {
      cityPanel.style.display = 'none';
      return;
    }
    const info = CITY_INFO[cityKey];
    const attachedCount = VILLAGES.filter((v) => v.city === cityKey).length;
    cityPanel.style.display = 'block';
    cityPanel.innerHTML = `
      <div class="pg-card" style="border:2px solid #047857;margin-bottom:18px;background:#FFFFFF;">
        <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center;border-bottom:1px solid #D6E8E1;padding-bottom:8px;">
          <h2 style="margin:0;color:#064E3B;">🏙️ ${esc(info.title)} — مکمل سیکشنز</h2>
          <span class="pg-pill pg-pill--dark">متعلقہ دیہات: ${attachedCount}</span>
        </div>
        <div class="pg-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:10px;">
          <div style="background:#ECFDF5;padding:12px;border-radius:12px;border:1px solid #A7F3D0;">
            <h3 style="margin:0 0 6px;color:#064E3B;">🏥 ہسپتال و صحت سیکشن</h3>
            <ul style="margin:0;padding-right:18px;font-size:0.9rem;color:#0F2A22;">${info.hospitals.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            <a href="health.html" class="pg-btn" style="margin-top:8px;padding:4px 12px;font-size:0.82rem;">تمام ہسپتال دیکھیں ←</a>
          </div>
          <div style="background:#ECFDF5;padding:12px;border-radius:12px;border:1px solid #A7F3D0;">
            <h3 style="margin:0 0 6px;color:#064E3B;">🎓 تعلیم سیکشن</h3>
            <ul style="margin:0;padding-right:18px;font-size:0.9rem;color:#0F2A22;">${info.education.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            <a href="education.html" class="pg-btn pg-btn--outline" style="margin-top:8px;padding:4px 12px;font-size:0.82rem;">تمام سکول و کالجز ←</a>
          </div>
          <div style="background:#ECFDF5;padding:12px;border-radius:12px;border:1px solid #A7F3D0;">
            <h3 style="margin:0 0 6px;color:#064E3B;">🌾 متعلقہ دیہات سیکشن</h3>
            <p style="margin:0;font-size:0.92rem;color:#0F2A22;"><strong>${esc(cityKey)}</strong> کو لگنے والے نیچے دکھائے گئے <strong>${attachedCount}</strong> چک نمبرز اور موضع جات سیریز کے حساب سے ترتیب دیے گئے ہیں۔</p>
            <a href="map.html" class="pg-btn pg-btn--outline" style="margin-top:8px;padding:4px 12px;font-size:0.82rem;">🗺️ لائیو نقشے پر دیکھیں</a>
          </div>
        </div>
      </div>`;
  }

  function render() {
    const q = (searchEl?.value || '').trim().toLowerCase();
    const city = citySel?.value || 'تمام';
    const sr = seriesSel?.value || 'تمام';

    renderCitySections(city);

    const filtered = VILLAGES.filter((v) => {
      const mCity = city === 'تمام' || v.city === city;
      const mSr = sr === 'تمام' || v.series === sr;
      const mQ = !q || v.name.toLowerCase().includes(q) || v.num.toLowerCase().includes(q) || v.spec.toLowerCase().includes(q) || v.city.toLowerCase().includes(q);
      return mCity && mSr && mQ;
    });

    if (countEl) countEl.textContent = `${filtered.length} دیہات ملے`;

    if (!filtered.length) {
      container.innerHTML = '<div class="pg-card" style="text-align:center;"><h3>کوئی گاؤں یا چک نمبر نہیں ملا</h3><p>براہِ کرم دوسرا نمبر یا نام آزمائیں۔</p></div>';
      return;
    }

    // Group by Series
    const groups = {};
    filtered.forEach((v) => {
      if (!groups[v.series]) groups[v.series] = [];
      groups[v.series].push(v);
    });

    container.innerHTML = Object.entries(groups).map(([seriesName, items]) => `
      <section style="margin-bottom:24px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;border-bottom:2px solid #047857;padding-bottom:4px;">
          <h2 style="margin:0;color:#064E3B;font-size:1.35rem;">📂 ${esc(seriesName)}</h2>
          <span class="pg-pill">${items.length} دیہات</span>
        </div>
        <div class="pg-grid">
          ${items.map((v) => {
            const mapQuery = encodeURIComponent(`${v.name.replace(/چک نمبر\s*/i, 'Chak ')} Tandlianwala Faisalabad`);
            return `
              <article class="pg-card">
                <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="pg-pill pg-pill--dark" dir="ltr">${esc(v.num === 'موَضع' ? 'Moza' : v.num + ' GB')}</span>
                  <span class="pg-pill">🏙️ ${esc(v.city)}</span>
                </div>
                <h3>${esc(v.name)}</h3>
                <p><strong>خصوصیت:</strong> ${esc(v.spec)}</p>
                <div style="margin-top:auto;padding-top:8px;">
                  <a href="https://www.google.com/maps/search/?api=1&query=${mapQuery}" target="_blank" rel="noopener noreferrer" class="pg-btn" style="padding:5px 12px;font-size:0.84rem;">📍 لائیو لوکیشن ↗</a>
                </div>
              </article>`;
          }).join('')}
        </div>
      </section>`).join('');
  }

  searchEl?.addEventListener('input', render);
  citySel?.addEventListener('change', render);
  seriesSel?.addEventListener('change', render);
  render();
})();
