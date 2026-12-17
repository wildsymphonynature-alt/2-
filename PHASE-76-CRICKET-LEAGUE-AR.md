# المرحلة 76 — ترقية لعبة الكريكيت إلى Cricket League

## ما تغير

- استبدال واجهة اختيار عدد الركضات العشوائية بمباراة تفاعلية تعتمد على حركة الكرة، توقيت الضربة، اتجاهها وقوتها.
- إضافة وضع الضرب ووضع الرمي؛ لكل منهما أدوات تحكم وقرارات مختلفة.
- إضافة أنواع الرميات: Fast وInswing وOutswing وSpin وYorker وBouncer.
- إضافة الضربات: Defend وDrive وPull وSweep وLoft، مع توجيه Leg Side وStraight وOff Side.
- إضافة مباراة سريعة، طريق بطولة، تدريب، أطوال 2 و5 و10 Overs، وثلاث درجات صعوبة.
- إضافة 8 فرق، اختيار الفريق المنافس، 4 صور شخصيات، 5 أطقم، و3 أجواء للملاعب.
- إضافة نقاط خبرة وعملات ومستويات وإنجازات وحفظ محلي للتقدم.
- إضافة مؤثرات صوتية مولدة داخل المتصفح، إيقاف مؤقت، ملء الشاشة، دعم لوحة المفاتيح واللمس ومشاركة النتيجة.
- ربط النتيجة بنظام Functivo الحالي حتى تظهر في لوحة المتصدرين والتحديات الحالية.
- تحديث وصف اللعبة وطريقة لعبها في ملفات اللغات الـ12.

## البنية التقنية

- `src/components/arcade/CricketPowerplayGame.tsx`: واجهة الاختيار والملعب ومشهد Canvas والتحكم بالمباراة.
- `src/lib/cricket-game.ts`: دوال مستقلة لحساب جودة الضرب والرمي والنتائج والمستوى ومعدل التسجيل.
- `public/games/players/`: four transparent WebP character images sized to 4096 px on the long edge, plus thumbnails.
- `public/games/art/cricket-powerplay.webp` and `public/games/share/cricket-powerplay/`: updated league cover and social-sharing artwork.
- `tests/cricket-game.test.mts`: اختبارات منطق اللعب وتوصيل المكون وأصول الشخصيات.

## حدود الإصدار الحالي

- الملعب والشخصيات أثناء اللعب مرسومة بأسلوب Canvas ذي منظور وعمق وإضاءة ثلاثية الأبعاد بصريًا؛ هذا ليس نموذج WebGL/Three.js كاملًا ولا يستخدم هياكل عظمية GLB. صور الشخصيات الأربع أصول 2.5D عالية الدقة، وتم تكبيرها إلى 4096 بكسل على الضلع الطويل من الصورة المولدة الأصلية؛ لذلك لا ينبغي وصفها بأنها تفاصيل 4K أصلية مولدة من نموذج ثلاثي الأبعاد.
- تخصيص الزي يغير ألوان ونمط شخصية الملعب المرسومة، ولا يبدل خامة نموذج GLB لأن هذا الإصدار لا يحتوي على نماذج GLB.
- تحديات الأصدقاء ولوحة المتصدرين تستعملان بنية Supabase الموجودة: إرسال دعوة ثم لعب كل طرف وإرسال نتيجته. هذا تنافس غير متزامن، وليس مباراة شبكة مباشرة لحظية.
- اللعب الحالي مباراة من شوط واحد ضد الكمبيوتر؛ لم تُضف بعد إدارة تشكيلة 11 لاعبًا كاملة أو حكمًا وقرارات LBW أو مباراة Test متعددة الأشواط.
- يلزم ضبط متغيرات Supabase وتشغيل ترحيلات قاعدة البيانات الحالية لتفعيل الحسابات والتحديات ولوحة المتصدرين على الاستضافة.

## التحقق

- `npm test`: 395 automated tests passed during the last full run; the new cricket tests cover batting, bowling, match completion, progression, assets and all 12 locale dictionaries.
- `npm run check:i18n`: passed for all 12 locales (3,274 keys each).
- The cricket game component and its helper library passed a focused TypeScript check with React/Next ambient type shims.
- A full Next.js production build and the project-wide typecheck were not confirmed because the dependency install (`npm ci`) did not complete in this environment. Run `npm ci`, `npm run typecheck` and `npm run build` before deploying.
