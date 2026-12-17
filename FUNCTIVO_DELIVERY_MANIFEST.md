# Functivo — حزمة التسليم

تحتوي هذه النسخة على مشروع Phase 85 الأصلي بعد التدقيق والتعديلات المحددة في تقارير المراجعة.

## ملفات التقارير

- `FUNCTIVO_MASTER_AUDIT.md` — نتيجة جرد المشروع والمشكلات المثبتة.
- `FUNCTIVO_PHASE_TRACKER.md` — حالة المراحل 0 و89–96، دون إغلاق غير مثبت.
- `FUNCTIVO_SEO_REPORT.md` — حالة الفهرسة والـmetadata والمهام المتبقية.
- `FUNCTIVO_CALCULATOR_TESTS.md` — جرد الحاسبات ونتائج الاختبارات وحدود تغطيتها.
- `FUNCTIVO_LOCALIZATION_REPORT.md` — تدقيق اللغات والمفاتيح.
- `FUNCTIVO_COMPANY_DATA_SOURCES.md` — حدود البيانات ومصادر الأسواق ومتطلبات دليل الشركات.
- `FUNCTIVO_SECURITY_REPORT.md` — الضوابط الأمنية وحدود الاختبار.
- `FUNCTIVO_RELEASE_NOTES.md` — تغييرات هذه المراجعة وفحوصها.
- `FUNCTIVO_TEST_EXECUTION_REPORT.md` — سجل الأوامر والنتائج المثبتة وأسباب تعذر الاختبارات غير المنفذة.
- `FUNCTIVO_NEXT16_MIGRATION.md` — التقييم التقني ومسار ترقية Next.js 16.
- `src/lib/jsonld.ts` و`tests/jsonld.test.mts` — تسلسل آمن لبيانات Schema.org واختباراته.
- `src/lib/public-origin.ts` و`tests/public-origin.test.mts` — تحديد أصل موثوق دون الاعتماد على رؤوس الطلب.
- `docs/DEPLOYMENT-ENVIRONMENT.md` و`.env.example` — إعداد البيئة قبل النشر.
- `docs/PHASE-86-LOCAL-BROWSER-STARTUP-REPAIR-AR.md` — إصلاح تشغيل المعاينة المحلية وفتح المتصفح.

## نتيجة الاختبار

- `npm test`: 442 passed, 0 failed (Phase 86, Node.js 22.16.0).
- `npm run check:i18n`: passed، 3,312 مفتاحًا في كل لغة من 12 لغة.
- فحص البيئة: اجتاز نطاق HTTPS صالحًا للاختبار ورفض غياب النطاق أو نطاقات الأمثلة وlocalhost والنطاقات المحلية وعناوين IP؛ 12 اختبارًا لفاحص إعدادات الإنتاج واتساق manifest/lockfile وسكربت النشر، واختباران لـJSON-LD الآمن، وخمسة اختبارات لأصل الموقع الآمن.
- `npm ci`: تعذّر بسبب `EAI_AGAIN` عند الوصول إلى npm registry.
- `npm run typecheck`: فشل برمز 2 بسبب غياب ملفات تعريف Node/React/Three.
- `npm run build`: فشل برمز 127 برسالة `next: not found`.
- `npm ping`: فشل بـ`EAI_AGAIN` عند الوصول إلى npm registry.

## مهم قبل النشر

ثبّت Node.js `26.15.0` واضبط النطاق الحقيقي في `NEXT_PUBLIC_SITE_URL`، ثم أكمل ترحيل Next.js 16 كما هو موثق، وبعدها نفّذ `npm ci` و`npm run verify` على جهاز متصل بالإنترنت. لا تعتبر المراحل 89–96 مكتملة؛ راجع سجل المراحل والمشكلات المتبقية.
