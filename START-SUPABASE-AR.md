# تفعيل الساحة العالمية في Functivo

## 1) تطبيق قاعدة البيانات

1. افتح مشروع Supabase الخاص بـ Functivo.
2. من القائمة الجانبية افتح **SQL Editor**.
3. اختر **New query**.
4. افتح الملف `supabase/migrations/202612040001_arcade_online.sql` من هذه الحزمة.
5. انسخ محتوى الملف بالكامل والصقه في SQL Editor.
6. اضغط **Run** وانتظر نجاح التنفيذ.

هذا الترحيل ينشئ ملفات اللاعبين، نتائج الألعاب، التحديات، ودوال الترتيب والتقدم. كما يفعّل RLS ويقيّد صلاحيات الوصول. لا تشغّل أوامر إضافية لفتح جداول النتائج للعامة.

## 2) إعداد الاتصال محليًا

أنشئ ملفًا باسم `.env.local` بجوار `package.json` وأضف:

```dotenv
SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL=
```

استبدل القيمتين الأوليين بعنوان المشروع ومفتاح **Publishable** من إعدادات Supabase. لا تستخدم `service_role` ولا كلمة مرور قاعدة البيانات. ملف `.env.local` مستثنى من Git ومن الحزمة الموزعة.

## 3) إضافة متغيرات Supabase إلى Cloudflare Workers

هذه الحزمة مضبوطة للنشر على Cloudflare Worker اسمه `functivo-calculators`:

1. افتح Cloudflare Dashboard ثم **Workers & Pages → functivo-calculators → Settings → Variables and Secrets**.
2. ضمن متغيرات بيئة الإنتاج، أضف `SUPABASE_URL` وضع فيه Project URL من Supabase، مثل `https://YOUR_PROJECT_REF.supabase.co`.
3. أضف `SUPABASE_PUBLISHABLE_KEY` وضع فيه مفتاح **Publishable** من Supabase. لا تستخدم `service_role` أو مفتاحًا سريًا بصلاحيات إدارية.
4. احفظ التغييرات ثم أعد نشر Worker. يمكن تخزين المفتاح كـ Secret من لوحة Cloudflare؛ لا تضع القيم الفعلية في Git أو `wrangler.jsonc` أو ملف ZIP.
5. عند استخدام Workers Builds بدل ملف النشر المحلي، أضف المتغيرات المطلوبة أيضًا إلى **Build variables and secrets**، مع التأكد من وجودها ضمن Runtime Variables.

ملف `DEPLOY-CLOUDFLARE-WORKERS.bat` يستخدم `--keep-vars` حتى لا يحذف النشر المتغيرات التي أضفتها من لوحة Cloudflare.

## 4) إعداد تسجيل الدخول بالبريد

من Supabase افتح **Authentication → URL Configuration**:
- أثناء التطوير المحلي، أضف `http://localhost:3000` إلى Site URL / Redirect URLs عند الحاجة.
- بعد نشر الموقع، حدّث Site URL إلى عنوان الموقع الحقيقي وأضف نطاقه إلى Redirect URLs.
- تأكد من تفعيل Email provider. إذا كان تأكيد البريد مفعّلًا، سيطلب الموقع من اللاعب تأكيد بريده قبل تسجيل الدخول.

## 5) التشغيل والتحقق

```bash
npm install
npm test
npm run dev
```

افتح صفحة أي لعبة ضمن `/ar/games/...` ثم قسم **الساحة العالمية**. أنشئ حسابًا تجريبيًا ببريد يمكنك الوصول إليه، ثم جرّب تسجيل الدخول ولوحة الترتيب وإنشاء تحدٍ.

## ما الذي يفعله النظام؟

- يحفظ تقدم الحساب ونقاط الخبرة والإنجازات بين الأجهزة.
- يعرض لوحة ترتيب عامة لكل لعبة.
- يتيح إنشاء تحدٍ بدعوة لاعب آخر وإرسال نتيجة كل لاعب.
- يحفظ جلسات المصادقة في Cookies من نوع HttpOnly عبر مسارات الخادم.
- تبقى الألعاب الفردية متاحة حتى دون إعداد Supabase.

**ملاحظة مهمة:** التحديات في هذه النسخة هي مواجهات نتائج غير متزامنة؛ ليست مزامنة مباشرة لحركات الشطرنج أو اللعب اللحظي داخل نفس اللوحة. كما أن النتائج يرسلها العميل مع حدود تحقق ومعدل إرسال، وليست مقاومة للغش بشكل تشفيري؛ لا تستخدمها لمسابقات بجوائز مالية.
