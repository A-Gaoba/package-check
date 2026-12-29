# package-check · فاحص المكتبات

[English below](#english)

<div dir="rtl">

الذكاء الاصطناعي يخترع أحيانًا أسماء مكتبات مش موجودة. لو أحد سجّل الاسم قبلك، كوده يدخل جهازك أول ما تنزّلها.

هذه الأداة تفحص كل مكتبات مشروعك في npm وPyPI: موجودة أصلًا؟ متى انضافت؟ ومين صاحبها؟

### شغّلها

افتح الـ Terminal في مجلد مشروعك:

</div>

```bash
npx github:A-Gaoba/package-check
```

<div dir="rtl">

تحتاج Node.js 18 أو أحدث، وGit. أول مرة يسألك npx لو تبغى تكمّل: اضغط `y`.

**انتبه:** اكتب `github:A-Gaoba/` كاملة. الأداة مش منشورة في npm، فالأمر `npx package-check` لحاله مش أداتنا.

ما عندك Git؟ نزّل ملف [`check-packages.mjs`](check-packages.mjs) وحطه في مجلد مشروعك، وشغّل `node check-packages.mjs`.

### افحص مكتبة وحدة قبل ما تنزّلها

</div>

```bash
npx github:A-Gaoba/package-check --npm zod
npx github:A-Gaoba/package-check --pip requests
```

<div dir="rtl">

### معنى النتيجة

| النتيجة | السبب |
|---|---|
| ✕ وقّف | مش موجودة، أو عمرها أقل من 30 يوم، أو npm وقّفها لأسباب أمنية |
| ! شيّكها | عمرها أقل من 6 شهور، أو تحميلها أقل من 500 في الأسبوع (npm)، أو ما لها رابط كود مصدري |
| ? ما انفحصت | مشكلة في الشبكة. ما نقول عنها «مش موجودة» |
| ✓ | ما عليها علامات خطر |

### إيش اللي ما تسويه

- ما تقرأ كود المكتبة. علامة ✓ مش معناها «آمنة مية بالمية».
- تفحص المكتبات المكتوبة في `package.json` و`requirements.txt` بس، مش المكتبات اللي داخلها.
- ما تنزّل مكتبات مشروعك، وما تغيّر فيه شي. ترسل أسماء المكتبات بس، لمواقع npm وPyPI الرسمية.

### خلّي الـ Agent يفحص قبل ما ينزّل

انسخ [`agent-rule.md`](agent-rule.md) في `CLAUDE.md` أو `AGENTS.md`.

الشرح كامل: [صفحة الأداة](https://gaoba.vercel.app/ar/resources/package-check) · [@a_gaoba](https://www.instagram.com/a_gaoba/)

</div>

---

## English

AI models sometimes invent package names. If someone registered that name before you, their code enters your machine when you install it. This tool checks every package your project asks for on npm and PyPI: does it exist, how old is it, and who owns it?

```bash
npx github:A-Gaoba/package-check                  # package.json and requirements.txt in this folder
npx github:A-Gaoba/package-check path/to/project
npx github:A-Gaoba/package-check --npm zod        # one npm package
npx github:A-Gaoba/package-check --pip requests   # one Python package
npx github:A-Gaoba/package-check --json           # JSON output
```

Needs Node.js 18+ and Git. The messages are in Arabic; use `--json` for `level` (`red`, `yellow`, `unknown`, `ok`) and the raw facts.

**Type the full `github:A-Gaoba/` part.** The tool is not published on npm, so plain `npx package-check` is not this tool.

No Git? Download [`check-packages.mjs`](check-packages.mjs) and run `node check-packages.mjs`. It is one file with no dependencies.

| Level | Why |
|---|---|
| red | missing, under 30 days old, or blocked by npm for security |
| yellow | under 180 days old, under 500 weekly downloads (npm only), no source link, or a scoped `@name` missing from public npm |
| unknown | the network failed; never reported as missing |
| ok | none of these signs |

Exit code: `0` nothing red, `1` something red, `2` could not run or could not check everything.

**Limits:** it does not read a package's code, so `ok` does not mean safe. It checks only the packages listed in your file, not the ones they depend on. It does not install your project's packages or change your project, and it sends package names only, to the official registries.

Tests: `npm test` (a local mock registry, no network).

## Sources · المصادر

- [Lasso Security: AI package hallucinations](https://www.lasso.security/blog/ai-package-hallucinations)
- [The Register, March 2024: 15,000+ downloads of an empty package](https://www.theregister.com/2024/03/28/ai_bots_hallucinate_software_packages/)
- [USENIX Security 2025: package hallucinations in code models](https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen)

MIT © [Abdulrahman Gaoba](https://github.com/A-Gaoba)
