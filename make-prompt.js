// make-prompt.js - builds a complete continuation prompt for the Functivo site from its REAL files.
// Run it from inside the project folder (the one that contains package.json):
//   node make-prompt.js                              (auto-detects the newest functivo-phaseNN.zip, asks for 2 calculators)
//   node make-prompt.js functivo-phase28.zip 3       (last ZIP name, number of new calculators)
// On Windows you can simply double-click MAKE-PROMPT-WINDOWS.bat instead.
const fs = require("fs");
const path = require("path");

// ---------- 1) find the project folder (must contain package.json) ----------
let root = process.cwd();
if (!fs.existsSync(path.join(root, "package.json"))) {
  if (fs.existsSync(path.join(__dirname, "package.json"))) root = __dirname; // the script itself lives in the project
  else {
    console.error("ERROR: package.json was not found in this folder:\n  " + process.cwd());
    console.error("Open the cmd INSIDE the project folder (the folder that has package.json and START-WINDOWS.bat),");
    console.error("or double-click MAKE-PROMPT-WINDOWS.bat. / افتح cmd من داخل مجلد المشروع نفسه.");
    process.exit(1);
  }
}
const OUT = "Functivo-Master-Prompt.md";
const SKIP = new Set(["node_modules", ".next", ".git", "out", "dist", "coverage", ".vercel"]);
const NOISE = /(package-lock\.json|yarn\.lock|pnpm-lock\.yaml|\.zip$|\.png$|\.jpe?g$|\.webp$|\.ico$|\.woff2?$|\.tsbuildinfo$)/i;
const rd = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null);
const kb = (s) => Math.round(s.length / 1024);
const fence = (rel, c, note = "") => `\n### ${rel}${note}\n\`\`\`${path.extname(rel).slice(1) || "txt"}\n${c}\n\`\`\`\n`;

// ---------- 2) arguments: last ZIP name + how many calculators ----------
function newestZip() {
  const found = [];
  for (const d of [root, path.dirname(root)]) {
    try { for (const n of fs.readdirSync(d)) { const m = n.match(/^functivo-phase(\d+)\.zip$/i); if (m) found.push([parseInt(m[1], 10), n]); } } catch {}
  }
  found.sort((a, b) => b[0] - a[0]); return found.length ? found[0][1] : null;
}
let lastFile = process.argv[2];
if (!lastFile || lastFile.toLowerCase() === "auto") lastFile = newestZip() || "(unknown: write the name of your last ZIP here)";
const COUNT = Math.max(1, parseInt(process.argv[3] || "2", 10) || 2);
const m = lastFile.match(/phase(\d+)/i);
const nextFile = m ? lastFile.replace(/phase\d+/i, "phase" + (parseInt(m[1], 10) + 1)) : "functivo-phaseNEXT.zip";

// ---------- 3) walk the project ----------
const all = [];
(function walk(d) {
  for (const n of fs.readdirSync(d)) {
    if (SKIP.has(n) || n === OUT) continue;
    const p = path.join(d, n), st = fs.statSync(p);
    if (st.isDirectory()) walk(p); else all.push({ p, rel: path.relative(root, p).replace(/\\/g, "/"), size: st.size });
  }
})(root);
const tree = all.filter((f) => !NOISE.test(f.rel)).slice(0, 2500).map((f) => `${f.rel} (${f.size}B)`).join("\n");

// ---------- 4) calculators from the registry (slug + category + status) ----------
const reg = rd(path.join(root, "src/calculators/registry.ts")) || "";
const entries = [...reg.matchAll(/\{\s*slug:\s*["'`]([^"'`]+)["'`]\s*,\s*category:\s*["'`](\w+)["'`][^}]*?status:\s*["'`](\w+)["'`]/g)].map((x) => ({ slug: x[1], cat: x[2], status: x[3] }));
const published = entries.filter((e) => e.status === "published"), drafts = entries.filter((e) => e.status !== "published");
const cats = [...new Set(entries.map((e) => e.cat))];
const byCat = cats.map((c) => `- **${c}** (${published.filter((e) => e.cat === c).length}): ${published.filter((e) => e.cat === c).map((e) => e.slug).join(", ")}`).join("\n");
const games = published.filter((e) => e.cat === "games").length;

// ---------- 5) languages and key prefixes ----------
const locDir = path.join(root, "src/i18n/locales");
let locSection = "", langs = [];
if (fs.existsSync(locDir)) {
  const locs = fs.readdirSync(locDir).filter((n) => /\.json$/.test(n)); langs = locs.map((n) => n.replace(/\.json$/, ""));
  const enRaw = rd(path.join(locDir, "en.json")) || "{}"; let en = {}; try { en = JSON.parse(enRaw); } catch {}
  const prefixes = [...new Set(Object.keys(en).map((k) => k.split(/[._]/)[0]))].sort();
  locSection = `\n## اللغات ومفاتيح الترجمة\nاللغات (${langs.length}): ${langs.join(", ")} — ملفات \`src/i18n/locales/<code>.json\`، عدد مفاتيح الإنجليزية: ${Object.keys(en).length}.\n\nالبادئات (prefixes) المستخدمة فعلًا في المفاتيح — **ممنوع إعادة استخدام أي منها** لحقول الحاسبة الجديدة (اختر بادئة غير موجودة هنا، ويجب أن تكون الجملة \`prefix.\` غير مستعملة):\n${prefixes.join(", ")}\n`;
  locSection += fence("src/i18n/locales/en.json", enRaw.slice(0, 5 * 1024), enRaw.length > 5 * 1024 ? " (أول 5KB كنموذج للصيغة: مفتاح في كل سطر وإزاحة مسافة واحدة)" : "");
  // one complete calculator as a translation example: every English key of that calculator
  const sample = ["savings-goal", "break-even"].find((s) => Object.keys(en).some((k) => k.startsWith(`calc.${s}.`)));
  if (sample) {
    const keys = Object.keys(en).filter((k) => k.startsWith(`calc.${sample}.`));
    locSection += `\n(مثال لمفاتيح حاسبة واحدة: كل مفاتيح \`calc.${sample}.*\` في en.json، ثم مفاتيح الحقول ببادئة الحاسبة نفسها.)\n`;
    locSection += "```json\n" + keys.map((k) => `${JSON.stringify(k)}: ${JSON.stringify(en[k])}`).join(",\n") + "\n```\n";
  }
}

// ---------- 6) code to embed ----------
const FULL = [["package.json", 20], ["tsconfig.json", 10], ["tailwind.config.ts", 30], ["next.config.mjs", 10], ["next.config.js", 10], ["src/app/globals.css", 40], ["src/app/layout.tsx", 30],
  ["src/calculators/registry.ts", 40], ["src/calculators/ui/index.ts", 30], ["src/calculators/ui/shared.tsx", 30]];
const warnings = []; let body = "";
for (const [rel, cap] of FULL) { const c = rd(path.join(root, rel)); if (c === null) continue;
  if (c.length > cap * 1024) { body += fence(rel, c.slice(0, cap * 1024), " (مقتطع لضخامته)"); warnings.push(rel + " truncated"); } else body += fence(rel, c); }
// Icon.tsx: the way to add an icon + the list of existing names (the full file is mostly SVG paths)
const icon = rd(path.join(root, "src/components/Icon.tsx"));
if (icon !== null) { const names = [...icon.matchAll(/^\s*"?([a-z0-9-]+)"?:\s*</gm)].map((x) => x[1]);
  body += `\n### src/components/Icon.tsx (أسماء الأيقونات الموجودة + أول 2.5KB كنموذج + دالة IconTile)\n\`\`\`ts\n// الأسماء الموجودة (${names.length}): ${names.join(", ")}\n// لإضافة أيقونة: أضف سطرًا بنفس النمط داخل PATHS قبل \`"piggy-bank":\` أو في أي موضع، واسم الأيقونة هو ما يوضع في registry.ts\n${icon.slice(0, 2500)}\n...\n${icon.slice(icon.indexOf("export function Icon"))}\n\`\`\`\n`; }
// engine.ts: export list + the most recent block (the style to follow). New code is APPENDED at the end.
const eng = rd(path.join(root, "src/lib/engine.ts"));
if (eng !== null) { const sigs = eng.split("\n").filter((l) => /^export\s/.test(l)).map((l) => l.replace(/\{.*$/, "").slice(0, 150)).join("\n");
  body += `\n### src/lib/engine.ts (${kb(eng)}KB: قائمة كل الـ exports + آخر 9KB كنموذج الأسلوب — الكود الجديد يُضاف في نهاية الملف فقط)\n\`\`\`ts\n// ---- كل الـ exports ----\n${sigs}\n\n// ---- آخر 9KB ----\n${eng.slice(-9 * 1024)}\n\`\`\`\n`; }
// tests: every test file, its test names, and the style of the newest one
const tdir = path.join(root, "tests"); let testFiles = [];
if (fs.existsSync(tdir)) testFiles = fs.readdirSync(tdir).filter((n) => /\.test\.mts$/.test(n));
if (testFiles.length) { let sec = ""; let total = 0;
  for (const f of testFiles) { const c = rd(path.join(tdir, f)); const names = [...c.matchAll(/\btest\(\s*["'`]([^"'`]+)["'`]/g)].map((x) => x[1]); total += names.length; sec += `// ${f} (${names.length}): ${names.join(" | ")}\n`; }
  const newest = rd(path.join(tdir, "newcalcs.test.mts")) || "";
  body += `\n### tests/ (كل ملفات الاختبار وأسماء اختباراتها، مجموع ${total} اختبارًا؛ \`npm test\` يشغّلها كلها من package.json)\n\`\`\`ts\n${sec}\`\`\`\n`;
  if (newest) body += fence("tests/newcalcs.test.mts", newest.slice(0, 1800) + "\n// ...\n" + newest.slice(-3500), " (بداية الملف ونهايته كنموذج للأسلوب: قيم مرجعية محسوبة بشكل مستقل، ثم تكرار الحالات الخاطئة والحدود)"); }
// one calculator UI as the pattern: prefer a tabbed one with results
const uiFiles = all.filter((f) => /^src\/calculators\/ui\/[^/]+\.tsx$/.test(f.rel) && !/(shared|fx|gameShared)\.tsx$/.test(f.rel));
const pick = ["SavingsGoal.tsx", "Cagr.tsx", "SimpleInterest.tsx"].map((n) => uiFiles.find((f) => f.rel.endsWith("/" + n))).find(Boolean) || uiFiles.sort((a, b) => a.size - b.size)[0];
if (pick) body += fence(pick.rel, rd(pick.p), " (مثال لنمط واجهة الحاسبة)");
// the project history: only the sections that still matter (routing rules + the latest phases)
const docs = rd(path.join(root, "docs/CONTINUE_PROMPT.md")); let hist = "";
if (docs) { const parts = docs.split(/^(?=## )/m); const keep = parts.filter((s) => /^## (Locale routing|Phase (2[2-9]|[3-9]\d))/.test(s));
  const take = keep.slice(0, 1).concat(keep.slice(-4)).filter((v, i, a) => a.indexOf(v) === i);
  hist = take.join("\n").trim(); }

// ---------- 7) the prompt ----------
const out = `# Functivo - Master Continuation Prompt

أنت تكمل مشروع **Functivo** ("Smart Calculations. Made Simple.")، موقع حاسبات عالمي مبني بـ Next.js 14 (App Router) + TypeScript + Tailwind CSS. المشروع **يعمل بالفعل**: لا تعد بناءه ولا تخترع أسماء ملفات؛ وسّع الموجود فقط.

## 0. اقرأ هذا أولًا
- إن أرفقتُ ملف ZIP للمشروع مع هذا الملف: فُكّه واقرأ الملفات الحقيقية أولًا (\`package.json\`, \`src/calculators/registry.ts\`, \`src/lib/engine.ts\`, \`src/calculators/ui/*\`, \`src/i18n/*\`, \`src/components/*\`) قبل كتابة أي شيء. **عند أي اختلاف بين هذا النص والملفات الحقيقية: الملفات الحقيقية هي الصحيحة، وأخبرني بالاختلاف.**
- إن لم أرفق الـ ZIP: هذا الملف هو الحالة الكاملة المتاحة لك (هيكل الملفات + الأكواد المهمة + قواعد المشروع أدناه). في هذه الحالة لا تدّعِ أنك اختبرت الموقع كاملًا، وسلّمني **الملفات الجديدة والمعدّلة كاملة بمساراتها** مع سكربت قصير يضيف مفاتيح الترجمة، ثم خطوات النسخ.
- الرد بالعربية. أنا مبتدئ على Windows (VS Code + cmd): اشرح خطوات التشغيل ببساطة، خطوة واحدة في كل مرة، بأوامر دقيقة.

## 1. آخر حالة للمشروع
- **آخر ملف ZIP:** ${lastFile} — سمِّ الإصدار القادم **${nextFile}**.
- المنشور حاليًا: **${published.length}** عنصر (${published.length - games} حاسبة + ${games} من قسم الألعاب)، الأقسام: ${cats.join(", ")}. المسودات (draft): ${drafts.length ? drafts.map((d) => d.slug).join(", ") : "لا يوجد"}.
${byCat}
- اللغات (${langs.length}): ${langs.join(", ")}.
- الأوامر: \`npm test\` (اختبارات المحرك والمساعدات، لا تحتاج node_modules لكن تحتاج Node 22+)، \`npm run check:i18n\` (فحص الترجمات)، \`npm run dev\` (تشغيل الموقع)، \`npm run build\` و\`npm run typecheck\` (يحتاجان \`npm install\`).

## 2. المطلوب الآن
اختر بنفسك **${COUNT} من أهم الحاسبات في العالم والأكثر بحثًا واستخدامًا**، بشرط ألا تكون مكررة أو متداخلة مع أي حاسبة موجودة (راجع القائمة بالأعلى؛ تحقق مثلًا أن حاسبة النسبة المئوية تغطي الخصم البسيط، وأن حاسبة القاسم المشترك تعطي التحليل لعوامل أولية)، وضع كل واحدة في القسم المناسب، وأضفها **بالكامل** حسب الترتيب التالي:
1. **المحرك أولًا:** دوال نقية في نهاية \`src/lib/engine.ts\` (بدون imports، وترجع \`null\` عند الإدخال الخاطئ) + اختبارات بقيم مرجعية **محسوبة بشكل مستقل (مثل Python)** في ملف اختبارات (\`tests/newcalcs.test.mts\` أو ملف جديد يُضاف إلى سكربت \`test\` في package.json). شغّل \`npm test\` **قبل** كتابة الواجهة. اختبر الحالات الخاطئة والحدود، وانتبه إلى -0 والتقريب.
2. **الواجهة:** \`src/calculators/ui/<Name>.tsx\` تعمل بـ \`useApp().t\` و\`useFmt\` و\`parse\`، ونتائج حية، و\`<Invalid />\` عند الإدخال الخاطئ؛ سجّلها في \`ui/index.ts\`. استخدم المكونات المشتركة فقط (\`Field\`, \`Select\`, \`Tabs\`, \`Row\`, \`Invalid\`, \`TextField\`...)، وكل حقل داخل \`<label>\` عبر \`Field/Select\` لأن أدوات الحاسبة (نسخ / واتساب / مشاركة / طباعة / حفظ / txt / csv) تقرأ الحقول والنتائج من الصفحة.
3. **التسجيل:** سطر جديد في **نهاية** مصفوفة \`registry.ts\` (\`order\` = الأخير + 1، \`addedAt\` تاريخ اليوم، \`status: "published"\` فقط بعد اكتمال كل شيء).
4. **الأيقونة:** SVG داخل \`PATHS\` في \`src/components/Icon.tsx\` (ممنوع الإيموجي)، والحقل \`icon\` في السجل هو اسم الأيقونة.
5. **الترجمة في كل ملفات اللغات:** \`calc.<slug>.name\` و\`.desc\` و\`.formula\` ومفاتيح التعلّم \`.g.intro\`, \`.g.s1\`, \`.g.s2\`, \`.g.s3\`, \`.g.ex\` (مثال بأرقام تحققت منها دوال المحرك), \`.g.tip\`, \`.g.more\`, \`.g.mistake\`, \`.g.faq.q\`, \`.g.faq.a\` + مفاتيح الحقول ببادئة قصيرة فريدة. **قبل اختيار البادئة ابحث في ملفات اللغات** (القائمة أدناه): تكرار مفتاح يستبدل نصًا قديمًا بصمت. أضف المفاتيح بسكربت يقرأ كل JSON ويتأكد أن المفتاح غير موجود ويكتب بـ \`indent=1, ensure_ascii=False\`. اللغات التي فيها نصوص التعلّم الكاملة هي en وar وes وru وzh؛ أما fr/de/pt/tr فتأخذ واجهة + اسم + وصف فقط (والباقي يرجع للإنجليزية). شغّل \`npm run check:i18n\` وتحقق أن كل \`t("...")\` في الواجهة الجديدة موجود في كل اللغات.
6. **التقرير:** **تم / تم اختباره / لم يتم اختباره** بصدق (المحرك عبر \`npm test\` والترجمة عبر \`check:i18n\`؛ لا تدّعِ اختبار الواجهة في المتصفح أو الموبايل أو \`npm run build\` إن لم تُجرِّبها).

## 3. قواعد صارمة
- **ممنوع تعديل أو حذف أو إعادة كتابة أي ملف أو ميزة قائمة بدون موافقتي.** الاستثناء الوحيد: الإضافات اللازمة للتسجيل (\`registry.ts\`, \`ui/index.ts\`, \`Icon.tsx\`, نهاية \`engine.ts\`, ملفات اللغات, ملفات الاختبارات, \`docs/CONTINUE_PROMPT.md\`) وتكون **إضافة فقط**. إن وجدت خطأ في كود قائم فأخبرني واقترح الإصلاح ولا تنفذه قبل موافقتي.
- **التصميم ثابت:** ألوان \`tailwind.config.ts\` (royal #2754E0 و navy #0B1B3F و fgreen و forange و fyellow)، كلاس \`.card\`، تخطيط Header/Home/CalculatorShell، الوضع الفاتح والداكن، RTL/LTR. لا ألوان ولا خطوط ولا تخطيطات جديدة.
- أيقونات SVG Components فقط. **لا دومين مكتوب** في الكود (الرابط من \`NEXT_PUBLIC_SITE_URL\` فقط). **الإعلانات مغلقة** (\`src/config/ads.ts\`). **لا بيانات وهمية** (لا مشاهدات ولا أرقام مخترعة). **لا خدمات مدفوعة ولا حساب مستخدم**؛ كل شيء يُحسب في المتصفح. العملات: تنسيق بـ Intl فقط، ولا تحويل إلا مع إظهار المصدر والتاريخ.
- **لا صفحات فارغة:** الحاسبة \`published\` فقط بعد اكتمال المحرك + الواجهة + الترجمة + الاختبارات.
- **TypeScript:** هدف المشروع es2017، لذلك **ممنوع حرفيات BigInt مثل \`1n\`**؛ اكتب \`BigInt(1)\`.
- كل الصفحات تحت \`src/app/[locale]/...\` وكل رابط داخلي بـ \`LocLink\` (لا \`<a href="/...">\` ولا \`router.push("/...")\`).
- ملفات اللغات: مفتاح في كل سطر، إزاحة مسافة واحدة، نفس الصيغة الحالية (ليبقى الـ diff صغيرًا).
- اتبع نمط الأكواد الموجودة بالأسفل بالحرف.

## 4. التسليم (مهم)
- **إن أرفقتُ الـ ZIP:** سلّمني **ملف ZIP كاملًا باسم ${nextFile}** يحتوي التعديلات، **بدون** \`node_modules\` و\`.next\` و\`tsconfig.tsbuildinfo\`، بنفس بنية المجلد الأصلية (مجلد \`functivo\` في الجذر)، مع تحديث \`docs/CONTINUE_PROMPT.md\` بقسم جديد للمرحلة (ما أُضيف، والمفاتيح/البادئات، وما اختُبر وما لم يُختبر). أنا لا أنسخ ملفات بيدي: أفك الضغط وأشغّل مباشرة.
- **إن لم أرفقه:** الملفات الجديدة والمعدّلة كاملة بمساراتها + سكربت الترجمة + خطوات النسخ.

## 5. كيف أشغّل الموقع وأجرّبه (للتذكير، على Windows)
1. أفك الضغط عن الـ ZIP الجديد في **مجلد جديد** (Extract All) وأدخل مجلد \`functivo\` حتى أرى \`package.json\`.
2. أضغط مرتين على \`START-WINDOWS.bat\` (يثبّت الحزم أول مرة ثم يشغّل الموقع)، وعندما تظهر كلمة Ready أفتح العنوان الذي بعد \`Local:\` (غالبًا http://localhost:3000).
3. \`TEST-WINDOWS.bat\` يشغّل الاختبارات وفحص الترجمات. \`MAKE-PROMPT-WINDOWS.bat\` يولّد هذا الملف من جديد (يجب أن يكون داخل مجلد المشروع).
4. أي خطأ أراه سأنسخ نصه كما هو أو أرسل لقطة شاشة.
${locSection}
## 6. سجل المراحل الأخيرة (من docs/CONTINUE_PROMPT.md، للاطلاع)
${hist ? hist : "(غير متوفر)"}

## 7. هيكل المشروع الكامل
\`\`\`
${tree}
\`\`\`

## 8. الأكواد الفعلية الحالية
${body}`;
fs.writeFileSync(path.join(root, OUT), out, "utf8");
console.log(`Created ${OUT} - ${kb(out)}KB - ${all.length} files scanned`);
console.log(`Published items found: ${published.length} (calculators + games) | languages: ${langs.length} | last ZIP: ${lastFile} -> next: ${nextFile}`);
console.log(`Saved in: ${root}`);
if (warnings.length) console.log("Notes: " + warnings.join(" | "));
