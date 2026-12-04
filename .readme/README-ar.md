<!--suppress HtmlDeprecatedAttribute, HttpUrlsUsage -->

<div align="center">
  <p>
    <img src="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/res/mipmap/ic_launcher.png?raw=true" alt="autojs6-plugin-nodejs-runtime-ic-launcher" border="0" width="128" />
  </p>

  <p>ملحق تشغيل Node.js 26.13.0 الاصلي ل AutoJs6</p>

  <p>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases"><img alt="GitHub release (latest by date)" src="https://img.shields.io/github/v/release/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?label=Release"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/issues"><img alt="GitHub closed issues" src="https://img.shields.io/github/issues/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=A24232&label=Issues"/></a>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/commit/c30d958730a23614c4e430a4bcfe64623a87d4ed"><img alt="Created" src="https://img.shields.io/date/1783047178?color=2e7d32&label=Created"/></a>
    <br>
    <a href="https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/LICENSE"><img alt="GitHub License" src="https://img.shields.io/github/license/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime?color=534BAE&label=License"/></a>
  </p>
</div>

******

### اللغات

******

يدعم README.md الحالي اللغات التالية:

- [简体中文 [zh-Hans]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hans.md)
- [繁體中文 (香港) [zh-Hant-HK]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-HK.md)
- [繁體中文 (台灣) [zh-Hant-TW]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-zh-Hant-TW.md)
- [English [en]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-en.md)
- [Français [fr]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-fr.md)
- [Español [es]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-es.md)
- [日本語 [ja]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ja.md)
- [한국어 [ko]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ko.md)
- [Русский [ru]](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/.readme/README-ru.md)
- العربية [ar] # الحالي

******

### مقدمة

******

يوفر ملحق AutoJs6 Node.js Runtime بيئة تشغيل Node.js 26.13.0 اصلية مدمجة ل AutoJs6 من اجل سكربتات Node.js ومهام تشغيل الملحقات. على Android 17 أو أحدث, اسمح بالأجهزة القريبة قبل تفعيل هذا الملحق في مركز ملحقات AutoJs6. يمكنك أيضا إدارة إذن الشبكة المحلية من صفحة إعدادات الملحق. دون الإذن يبقى الملحق معطلا ويتم تخطي التشغيل التلقائي بصمت. يخص الإذن هذا الملحق وهو مستقل عن إذن AutoJs6.

******

### الميزات

******

- يوفر خدمة الملحق `nodejs` مع معرف الملحق `nodejs` والمحرك `nodejs`.
- يعرض تنفيذ السكربتات المتزامن وتسخين بيئة التشغيل للمضيف عبر `org.autojs.plugin.nodejs.RUNTIME`.
- أُضيفت مهلة للبرامج النصية تشمل الانتظار والتنفيذ وتُرجع `ERR_AUTOJS6_SCRIPT_TIMEOUT` عند تجاوزها؛ وتستمر البرامج دون مهلة محددة في العمل بلا حد زمني
- يعيد جميع وحدات Node.js المضمنة كما يصدّرها Node مباشرة من قائمة `module.builtinModules` الخاصة به (`dgram` و `http2` و `trace_events` و `wasi` و `cluster` و `repl` وغيرها)؛ ولا تحتفظ ببوابة على مستوى الطلب سوى `worker_threads` و `child_process` و `inspector` ووحدات الشبكة الأصلية (منذ 1.6.0).
- تصحيح Inspector محلي في Debug وRelease بطلب صريح من المضيف باستخدام localhost وتحويل ADB
- يدعم مصدر CommonJS/ESM, مصادر الوحدات, دليل العمل, جذر sandbox, متغيرات البيئة, ونتائج stdout/stderr.
- يشغّل الوحدات عبر محمّلات CommonJS / ESM الأصلية في Node.js (‎`require` و `import()` و `import.meta` و `require(esm)` وexports / imports للحزم كلها أصلية)؛ ولا يسجّل وقت التشغيل سوى `module.registerHooks` لوحدات وقت التشغيل `autojs6:*` ومصادر الوحدات التي يقدّمها المضيف وبوابة الوحدات المضمنة على مستوى الطلب (منذ 1.6.0).
- يستخدم وحدة fs الأصلية في Node.js؛ وتحدد أذونات Android لتطبيق المكوّن الإضافي وحدها إمكانية الوصول إلى الملفات، دون رفض خاص بوقت التشغيل لـ `/proc` أو `/sys` أو `/dev` (منذ 1.6.0).
- يشغّل ناتج مترجم TypeScript الذي يقدمه المضيف ويدعم عبر provider v3 ترجمة ملفات `.ts`/`.mts`/`.cts` المنشأة أثناء التشغيل عند الطلب; ويفشل الإرسال الخام المباشر دائما بشكل مغلق بعد إزالة fallback لمحو الأنواع ومفتاح التوافق.
- يوفر وسيط قدرات المضيف و live bridge مع وحدات تشغيل مثل `autojs6:host-app-info`, `autojs6:device-info`, `autojs6:engine-info`, `autojs6:lifecycle-config`, و `autojs6:bridge-permissions`.
- يتضمن مشاريع `sample/nodejs` وقائمة قدرات واجهة برمجة تطبيقات المضيف `docs/HOST-API.md`.
- بيانات الملحق, تعليمات الاستخدام, README, و CHANGELOG مترجمة للاسبانية/الفرنسية/الروسية/العربية/اليابانية/الكورية/الانجليزية/الصينية المبسطة/الصينية التقليدية لهونغ كونغ/الصينية التقليدية لتايوان.
- يوفر مشغّل الطرفية متعدد الأوامر `libnodexe.so` وأرشيف npm / corepack المعلنين عبر meta-data في manifest باسم `NODE_CLI_*`, لتتمكن طرفية AutoJs6 (المضيف 6.8.0+) من تشغيل `node` و`npm` و`npx` و`corepack` و`yarn` و`pnpm` داخل shell بمعرّف المستخدم الخاص بها.
- تتيح إعدادات الإضافة 1-8 عمليات تشغيل متزامنة (الافتراضي 2) وحدا لقائمة الانتظار (بلا حد افتراضيا); تنتظر البرامج الزائدة بترتيب FIFO وتحافظ التغييرات على المهام المقبولة ويحرر idleExitMs العمليات الخاملة
- تسريع بدء البرامج النصية بتجنب تهيئة Web API غير الضرورية وتفعيل ذاكرة تجميع وحدات Node المحمولة افتراضيا لمساحات العمل وWorker; يعاد استخدامها بين النسخ ويبطل Node المصادر المعدلة
- واجهات database/sqlite للمضيف في Bun وWorkers من Node.js مع استعلامات بمعاملات ومعاملات ذرية وتخزين دائم.
- أخذ عينات المستشعرات والاشتراك بها في Bun وWorkers من Node.js مع الإلغاء والتحرير التلقائي للمستمعين.
- Shell المضيف مع تدفق الإدخال والإخراج وتفويض Shizuku وتنظيف العمليات في Bun وNode.js وWorkers.

******

### الاستخدام

******

```js
"nodejs";

console.log(process.version);
console.log("AutoJs6 Node.js runtime");
```

ثبت الملحق وفعله في مركز ملحقات AutoJs6, ثم ابدأ سكربتات Node.js بالتوجيه `"nodejs";`. تتوفر امثلة اضافية في `sample/nodejs`.

******

### البدء السريع

******

- **التثبيت** — نزّل ملف APK المطابق لبنية جهازك من [Releases](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases) (اختر `universal` عند الشك) وثبّته, أو ابنِ محليًا بالأمر `.\gradlew.bat :app:assembleDebug` ثم ثبّت من `app/build/outputs/apk/debug/`. بعد ذلك فعّل هذه الإضافة في مركز إضافات AutoJs6. على Android 11 فأحدث, امنح الملحق إذن الوصول إلى كل الملفات من إعدادات النظام عند الحاجة إلى التخزين المشترك; وظهور `EACCES` دون الإذن متوقع.
- **التشغيل** — أنشئ سكربتًا في محرر AutoJs6 سطره الأول `"nodejs";` واكتب الباقي كما في Node.js لسطح المكتب (يدعم CommonJS/ESM وحزم npm بجافاسكربت خالص ووحدات الشبكة المدمجة). عند التشغيل يظهر الإخراج مباشرة ويمكن إيقاف السكربت في أي وقت. يجب أن يترجم المضيف ملفات `.ts`/`.mts`/`.cts` الخام إلى JavaScript أولا; فالملحق لا يتضمن `tsc`.
- **أين تنظر عند الخطأ** — عند فشل السكربت تعرض وحدة التحكم مكدس JS مع رمز خطأ من سطر واحد (مثل `ERR_AUTOJS6_NODE_SCRIPT_CANCELLED`); لمزيد من التفاصيل راجع سجل عملية الإضافة عبر `adb logcat -s AutoJs6NodeBridge NodeJsRuntimePlugin`. تُوثَّق قدرات API المضيف في `docs/HOST-API.md`.

******

### ملف بيئة التشغيل

******

- فتحة بيئة التشغيل: `node26_13`.
- معرف الملحق: `nodejs`, المحرك: `nodejs`.
- اجراء خدمة بيئة التشغيل: `org.autojs.plugin.nodejs.RUNTIME`.
- مكتبات بيئة التشغيل الاصلية: `libnode.so`, `libautojs6-node.so` و `libnodexe.so`.
- Intl: ICU 78 مع بيانات اللغات المحلية الكاملة (`--with-intl=full-icu` منذ 1.6.0؛ من 1.5.1 إلى 1.5.7 كان small-icu بالإنجليزية فقط)؛ تتطابق `Intl` وتنسيقات اللغات المحلية وهروب خصائص Unicode في التعبيرات النمطية ومخرجات أخطاء Node على stderr مع Node المكتبي، دون الحاجة إلى `NODE_ICU_DATA`.
- Temporal: منذ 2.0.0 يتيح الكائن العام `Temporal` المدمج في Node.js 26 التعامل مع التواريخ والأوقات والمناطق الزمنية والتقويمات دون مكتبات إضافية.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`, و `universal`.
- نظام الملفات: وحدة fs الأصلية في Node.js؛ يمكن الوصول إلى أي مسار على الجهاز تسمح به أذونات Android ولا يحتفظ وقت التشغيل بأي رفض خاص به.
- TypeScript: يقبل مخرجات المضيف ويطابق اللقطات مسبقة التجميع ويمكنه طلب تجميع provider v3؛ وتُحمَّل وحدات TypeScript الخام على القرص عبر إزالة الأنواع الأصلية في Node، بينما يظل مدخل TypeScript الخام المرسل مباشرة يعيد `ERR_AUTOJS6_TYPESCRIPT_COMPILER_REQUIRED`.
- ESM: محمّل Node.js الأصلي مع `module.registerHooks`؛ الروابط الحية والاعتماديات الدائرية و `import.meta` وعناوين `data:` و `require(esm)` كما على سطح المكتب.
- القدرات: تنفيذ سكربت متزامن, bundle transport, بيئة تشغيل اصلية مدمجة, وسيط قدرات المضيف, host capability live bridge.
- أصبحت تدفقات الملفات وتدفقات gzip/deflate/Brotli وتنفيذ VM الأساسي ميزات مستقرة; كما أصبح Inspector (Debug/Release) المفعّل صراحة مستقرا ضمن localhost.
- لم يعد التنفيذ المدمج يطبع تنبيهات ExperimentalWarning; مع الاحتفاظ بأحداث warning والتحذيرات العادية وتحذيرات الإهمال والأخطاء. لم يتغير تصنيف استقرار واجهات Node أو الإعدادات الافتراضية للطرفية.
- تدعم خيوط Worker الأصلية التداخل وواجهات MessagePort و stdio و argv و execArgv وتوارث التحميل المسبق; أزيلت حدود الإضافة لعدد الخيوط ووقت بدء التشغيل, وأصبحت resourceLimits قيما افتراضية قابلة للتجاوز, ولا يفرض WorkerPool حدا افتراضيا للطابور أو مدة المهام; تتبع جلسات Inspector طلب التنفيذ ودعم البناء الحالي
- يمكن للسكربت الرئيسي و Worker تحميل إضافات Android الأصلية عبر Node; تستخدم process.dlopen وامتداد .node السلوك الأصلي دون قوائم توقيعات أو بصمات خاصة بالإضافة; يوفر native-addon ملفات Node-API لثلاث واجهات ABI بمحاذاة 16 KB وبناء NDK/CMake دون اتصال; تعيد الملفات التالفة أو ABI غير المتوافقة أخطاء Node مثل ERR_DLOPEN_FAILED, ولا يتم تضمين NDK أو Python على الجهاز
- يدعم Inspector إصدارات Debug وRelease بعد إذن صريح من المضيف; يحتفظ inspector وinspector/promises بوحدات Node الأصلية ويدعمان Session في النصوص الرئيسية وWorker, مع الاستماع على 127.0.0.1 فقط ودون انتظار حاجب; دون إذن تعيد url() القيمة undefined ويظل التفعيل وإنشاء Session معطلين
- تقبل install/update/remove في package_manager مواصفات حزم npm وتشغل npm المرفق في مساحة العمل; تستخدم npm.cli/exec/runScript/pack سطر الأوامر الفعلي وتتبع إعدادات registry والوكيل ودورة الحياة npm وملف .npmrc للمشروع, مع بث المخرجات والاحتفاظ برموز أخطاء npm; تجهز ملفات CLI عند أول استخدام وتحتفظ طلبات الكائنات بعقد التخزين المحلي للمضيف
- إصدارات Node.js 24: الشيفرة المصدرية للإضافة 1.x (Node.js 24.21.0) موجودة في الفرع `release/1.x`. توقفت صيانة المشروع, ولن يتم تحديث 1.x ولا 2.x بعد الآن.

******

### سجل الاصدارات

******

# v2.2.0

###### 2026/12/05

* `ميزة` تطابق وحدة camera في Node.js و Worker سكربتات AutoJs6 (يتطلب 3-Prism Camera 1.0.0 أو أحدث و AutoJs6 6.8.1 أو أحدث): سرد العدسات والتقاط الصور وفتح جلسة لتحليل الإطارات واحدا تلو الآخر والتحكم بالفلاش والتكبير والتعريض والتركيز, وتعاد النتائج على هيئة Promise; يعاد تدوير كل إطار تلقائيا عند انتهاء رد النداء, وعندما يتأخر النص البرمجي تحل الإطارات الجديدة محل القديمة وتعد ضمن الإطارات المسقطة; يكفي إعلان القدرة الجديدة camera, ولا تتطلب الإطارات والصور القدرة image (يعاد تدوير الصور عبر camera.recycle); يوضح مثال camera-frames تحليل الإطارات واحدا تلو الآخر والتقاط صورة
* `ميزة` عند إغلاق جلسة الكاميرا يذكر الحدث close السبب (script, host, pluginUi, cameraDisconnected, policy, error); وعندما يتولى المستخدم الكاميرا من واجهة 3-Prism Camera (pluginUi) ينتهي التنفيذ الحالي معها, كما في سكربتات AutoJs6
* `ميزة` تطابق وحدتا video / audio في Node.js و Worker سكربتات AutoJs6 (يتطلب AutoJs6 6.8.1 أو أحدث, وتتطلب المعالجة مثل القص والتحويل أيضا 3-Slate Studio): تسجيل الشاشة والصوت ومعلومات الوسائط والقص والدمج وتغيير السرعة وإعادة الترميز واستخراج الإطارات والتحويل إلى GIF والمزج والترجمات وسائر الطرق مع صيغها Async تعيد النتائج على هيئة Promise, ويستقبل onProgress في الخيارات التقدم ويعمل onStop بعد انتهاء التسجيل; تعلن القدرات كما في سكربتات AutoJs6: تتطلب المعالجة media, ويتطلب تسجيل الشاشة screen_capture (ومع الصوت أيضا media و media.recording), ويتطلب تسجيل الصوت media و media.recording
* `ميزة` تطابق الطرق speech.prepare / prepareAsync / release والوحدة speech.resident في Node.js و Worker سكربتات AutoJs6 (يتطلب AutoJs6 6.8.1 أو أحدث وإصدارا من 3-Macaw Speech يدعم التحميل المسبق وكلمة التنبيه الدائمة): تحمّل prepare محركات الكلام مسبقا, ومع keepLoaded تبقى محمّلة بعد انتهاء السكربت, وتعيد release المحركات المحتفظ بها; تقرأ speech.resident كلمات التنبيه الدائمة وإجراءاتها وتكتبها, وتشغّل التنبيه الدائم أو توقفه, وتستقبل مرات الاكتشاف عبر on('hit'); تُعاد كل النتائج على شكل Promise; وعندما لا تدعمها الإضافة أو AutoJs6 تُرفض الاستدعاءات بـ FEATURE_UNAVAILABLE وتكون قيمة speech.resident.enabled هي false
* `ميزة` تطابق وحدة pdf في Node.js و Worker سكربتات AutoJs6 (يتطلب 3-Paper PDF 1.0.0 أو أحدث و AutoJs6 6.8.1 أو أحدث): قراءة المعلومات والنص والفهرس والصور والبحث وتحويل الصفحات إلى صور ودمج الصفحات (يحدد displayNames في الخيارات عنوان كل ملف في الفهرس) وتقسيمها واستخراجها وحذفها وإعادة ترتيبها وتدويرها وإنشاء PDF من الصور أو النص أو HTML والتشفير وفك التشفير وفتح المستندات والعارض وسائر الطرق مع صيغها Async تعيد النتائج على هيئة Promise يمكن إلغاؤها عبر cancel() أو signal (AbortSignal) أو timeoutMs (بالمللي ثانية) في الخيارات (عند تحديد signal و timeoutMs معا يسري أيهما أسبق), ويستقبل onProgress في الخيارات التقدم; تعيد text القيمة {texts, pages, sources}, وتحمل مصفوفة الفهرس التي تعيدها outline أيضا الخاصية truncated, وتكون true عندما يكون الفهرس أكبر من اللازم فلا تعاد إلا بدايته, وتكتب render ملف PNG افتراضيا أو تعيد Base64 عندما تكون encoding هي 'base64', وتحمل نتائج كتابة الملفات بجانب warnings (تنبيهات بالإنجليزية) المصفوفة warningCodes, وفيها رمز ثابت لكل تنبيه لعرض نص خاص حسب الرمز (يتطلب 3-Paper PDF 1.1.0, وتكون null مع الإصدارات الأقدم); تعلن القدرات كما في سكربتات AutoJs6: تتطلب القراءة files, وتتطلب كتابة الملفات أيضا files.write, ويتطلب OCR أيضا ocr, ويتطلب العارض files و ui
* `ميزة` تضيف وحدة pdf طرق سكربتات AutoJs6 لقراءة النماذج وتعبئتها (forms, fillForm) والعلامة المائية (watermark) والرأس والتذييل وأرقام الصفحات (stamp) وإضافة طبقة نص (addTextLayer) والضغط (compress) وتعديل معلومات المستند (setInfo) والفهرس (setOutline) وإنشاء PDF قابل للبحث (makeSearchable) مع صيغها Async, وتتوفر أيضا في المستندات المفتوحة (يتطلب 3-Paper PDF 1.1.0 أو أحدث; مع 1.0.0 ترفض بالرمز UNSUPPORTED مع تلميح للترقية); باستثناء forms التي تتطلب files فقط, تتطلب أيضا files.write, وتتطلب makeSearchable أيضا ocr; الحقول المسماة signal أو timeoutMs في values الخاصة بالطريقة fillForm تعبأ كحقول في النموذج ولا تعد خيارات إلغاء
* `ميزة` تمرر وسائط وحدة pdf التي تتجاوز 32 KiB إلى AutoJs6 تلقائيا عبر ملف مؤقت خاص بالإضافة, فيمكن إعادة كتابة فهرس طويل أو إنشاء PDF من نص طويل; تصل الوسائط إلى نحو 16 MiB, وما يتجاوز ذلك يفشل بخطأ يذكر الحد (يتطلب AutoJs6 6.8.1 أو أحدث)
* `ميزة` تطابق وحدة xlsx في Node.js و Worker سكربتات AutoJs6 (يتطلب 3-Tally Sheet 1.0.0 أو أحدث و AutoJs6 6.8.1 أو أحدث): قراءة جداول xlsx و xls و csv و tsv وكتابتها وإلحاق الصفوف وتحويل الصيغ والدمج والتقسيم وإزالة التكرار والتشفير وفك التشفير وفتح المصنفات لتحرير الخلايا والأنماط ودمج الخلايا والتنسيق الشرطي والتحقق من صحة البيانات والكتابة المتدفقة للجداول الكبيرة وفتح عارض الجداول وسائر الطرق مع صيغها Async تعيد النتائج على هيئة Promise يمكن إلغاؤها عبر cancel(), ويستقبل onProgress في الخيارات التقدم; تستدعي sheet.eachRow دالة لكل دفعة من الصفوف أو تقرأ الدفعات عبر for await, وتقرأ التواريخ وتكتب بصيغة Date; تعلن القدرات كما في سكربتات AutoJs6: تتطلب القراءة files, وتتطلب كتابة الملفات أيضا files.write, ويتطلب العارض files و ui
* `ميزة` تملك أوراق xlsx الخصائص الحية index و rows و cols و dimension كما في سكربتات AutoJs6, وتعيد كل قراءة Promise بالقيمة الحالية; وتملك جلسات عارض الجداول أعضاء الأحداث نفسها كما في سكربتات AutoJs6 (emit و emitSticky و prependListener و listeners و setMaxListeners وغيرها); وفي الكتابة المتدفقة تنفذ الاستدعاءات غير المنتظرة بترتيب السكربت أيضا, وبعد فشل إرسال أو إلغائه عبر cancel() لا يعاد إرسال إلا الصفوف التي لم تقبلها الإضافة بعد, فلا يكتب أي صف مرتين
* `ميزة` تضيف وحدة xlsx طرق سكربتات AutoJs6 لتعبئة القوالب (fill) وتحويل الجداول إلى صور (renderImage, وتعمل أيضا على الأوراق المفتوحة) وإضافة مخططات الورقة وقراءتها وتعديلها وحذفها (addChart و charts و updateChart و removeChart) وإضافة المخططات أثناء الكتابة المتدفقة (writer.addChart) مع صيغها Async (يتطلب 3-Tally Sheet 1.1.0 أو أحدث; مع 1.0.x ترفض بالرمز UNSUPPORTED مع تلميح للترقية); عند عدم تحديد مسار الإخراج تعيد renderImage صورة مثل صور وحدة images, وتحرر باستخدام images.recycle; تتطلب fill و renderImage و writer.addChart أيضا files.write, بينما تكفي files لطرق المخططات في الورقة; مع 3-Tally Sheet 1.1.0 يمكن أيضا قراءة جداول ods وكتابتها (عدا الكتابة المتدفقة)
* `ميزة` يحمل XlsxError في وحدة xlsx الخصائص cause و sheet و ref عند معرفتها, كما في سكربتات AutoJs6; وعندما ترفض renderImage بالرمز LIMIT_EXCEEDED لتجاوز حدود الصورة الواحدة تعطي الخاصية maxScale أكبر قيمة scale تتسع لها الصورة
* `ميزة` الخيار format للطريقة xlsx.fill, لتحديد صيغة الإخراج (xlsx أو xlsm أو xls أو ods), وله الأولوية على امتداد مسار الإخراج
* `ميزة` يستطيع 3-Probe Debugger تشغيل سكربتات Node.js بوضع انتظار المصحح (يتطلب 3-Probe Debugger 1.0.0 أو أحدث و AutoJs6 6.8.1 أو أحدث): يستمع منفذ التصحيح على 127.0.0.1 فقط, ويختار المنفذ 0 منفذا متاحا تلقائيا, ويحصل كل سكربت على منفذه الخاص عند تصحيح سكربتين في الوقت نفسه; لا يبدأ السكربت قبل اتصال المصحح, ويمكن أن يتوقف عند أول سطر من الشيفرة (كما في --inspect-brk في Node), وتعمل نقاط التوقف المعينة قبل البدء; إذا لم يتصل مصحح في الوقت المحدد, ينتهي التنفيذ بخطأ أو يستمر كالمعتاد بحسب الاختيار
* `اصلاح` كان بإمكان السكربت عبر process.binding('inspector') الاستماع لاتصالات المصحح على عناوين شبكة غير 127.0.0.1, وكان waitForDebugger فيه قد يوقف السكربت إلى ما لا نهاية, وكان callAndPauseOnStart ينهي العملية بشكل مفاجئ عند تمرير وسائط خاطئة
* `تحسين` تمت مطابقة تعريفات TypeScript لـ video / audio مع خيارات 3-Slate Studio بندا بندا: لخيارات كل طريقة ونتائجها ولحقول المخطط الزمني في compose أنواع دقيقة يستطيع المحرر اقتراحها والتحقق منها; وحذفت من التعريفات الصيغ التي لا تقبلها الإضافة (صيغة webp في frames, و height في frame / thumbnail, وسلسلة dither في toGif), وأصبح flip يقبل both; وعند عدم تحديد الحجم يأخذ video.record حجما افتراضيا يناسب مرمزات H.264 في الجهاز
* `تحسين` يتضمن تعريف TypeScript لـ images.getScreenCaptureOptions الآن الخاصيتين shared و participants (يتطلب AutoJs6 6.8.1 أو أحدث), وهما تبينان ما إذا كان هذا التنفيذ يتشارك جلسة التقاط الشاشة مع سكربتات أو عمليات تنفيذ أو صفحات ويب أخرى وعدد المشاركين الحاليين في الجلسة
* `تحسين` تتضمن تعريفات TypeScript لـ speech الآن الخيارات والحقول الجديدة في ⁨3-Macaw Speech⁩ 1.7.0 (يتطلب AutoJs6 6.8.1 أو أحدث): الخيار timestamps للتعرف و listen و thenListen في wake مع الكلمات ذات التوقيت words في النتائج, و autoYield في wake (التخلي عن الميكروفون أثناء تسجيل تطبيق آخر), و autoYield في speech.resident.set والحقلين paused / autoYield اللذين تعيدهما get, ورمز الخطأ MICROPHONE_BUSY, وأسماء الميزات speechTimestamps و speechPause و speechAutoYield; إيقاف التنبيه مؤقتا واستئنافه متاحان في سكربتات AutoJs6 فقط, ولا توجد هذه الأعضاء في Node.js
* `تحسين` في التطبيقات المحزمة بواسطة AutoJs6 6.8.1 أو أحدث لا تتوفر الوحدات gallery و camera و terminal و installer و plugins.tools و yolo (فهي متاحة في AutoJs6 فقط), ويتصرف Node.js و Worker كما تتصرف سكربتات AutoJs6: تعيد isAvailable القيمة false, وتعيد terminal.state القيمة 'unavailable', وتعيد installer.status القيمة {available: false, reason}, وتعيد installer.authorizer.available و plugins.tools.list / providers مصفوفة فارغة, وتُرفض بقية الدوال بـ PACKAGED_APP_UNAVAILABLE, سواء كانت الإضافة المقابلة مثبتة على الجهاز أم لا
* `تحسين` في التطبيقات المحزمة بواسطة AutoJs6 6.8.1 أو أحدث يمكن للوحدتين video / audio التسجيل فقط, ولا يبقى من files.batchRename سوى دوال السجل (تحتاج المعالجة وإعادة التسمية إلى إضافات لا تُستخدم إلا في AutoJs6), ويتصرف Node.js و Worker كما تتصرف سكربتات AutoJs6: تعيد isAvailable في video / audio القيمة false, وتعيد cancelAll القيمة 0, وتعيد files.batchRename.isAvailable القيمة false, وتعيد history مصفوفة فارغة, وتعيد deleteHistory القيمة false, وتعيد clearHistory القيمة 0, وتُرفض undo بـ UNDO_UNAVAILABLE, وتُرفض بقية الدوال بـ PACKAGED_APP_UNAVAILABLE, سواء كانت الإضافة المقابلة مثبتة على الجهاز أم لا
* `تحسين` لم يعد بناء الإضافة من الشيفرة المصدرية يتطلب Git LFS, إذ يتم تنزيل مكتبة Node.js المسماة libnode.so من GitHub Release والتحقق منها أثناء البناء
* `تحسين` استبدال الروابط التي تشير إلى autojs6.com بعناوينها على GitHub (ينتهي النطاق في مارس 2027)

# v2.1.0

###### 2026/11/01

* `ميزة` تطابق وحدات Node.js و Worker ui, floaty, web, compose, terminal, toast والتحكم بنوافذ console و rawInput / input سكربتات AutoJs6, وتعرض الواجهات في AutoJs6 وتعيد النتائج على هيئة Promise; يتطلب استخدام terminal إعلان القدرة الجديدة terminal
* `ميزة` تطابق أعضاء Node.js و Worker automator, auto, keys, ocr, barcode, qrcode, yolo, threads, continuation, timers ودوال المحددات العامة ومستمعات المفاتيح واللمس في events سكربتات AutoJs6, وتعيد الإجراءات والاستعلامات Promise; يتطلب التحكم بخدمة تسهيل الاستخدام واعتراض المفاتيح ومراقبة اللمس و yolo إعلان القدرات الجديدة accessibility.service, events.key.intercept, events.touch و yolo على الترتيب
* `ميزة` أعضاء Node.js و Worker colors.theme, gallery (يتطلب 3-Maple Image), files.batchRename (يتطلب Batch Rename), speech.speaker, speech.diarize, speech.detectLanguage و speech.tag; تتطلب العناصر الثلاثة الأولى إعلان القدرات الجديدة theme, gallery و batch_rename على الترتيب وهي معطلة افتراضيا; لا يمكن للتطبيقات المحزمة بتوقيع مستقل استدعاء 3-Maple Image أو Batch Rename
* `ميزة` توفر كائنات Flow الدالتين await() و sync(timeout), وتعيد كلتاهما Promise دون حجب خيط السكربت وتستخدمان بصيغة await chain.sync(); يؤدي تجاوز timeout (بالمللي ثانية) إلى الرفض بخطأ TIMEOUT مع استمرار التدفق كما في سكربتات AutoJs6
* `اصلاح` قد يفوت waitFor في جلسة terminal الإخراج المرتد بسرعة وينتهي بمهلة عند استدعاء write بعده مباشرة
* `اصلاح` كان new Worker(__filename) يرمي SyntaxError عندما لا يحتوي المشروع على package.json
* `اصلاح` لم تكن المسارات النسبية في files.open, files.toFile و zip تحل نسبة إلى دليل السكربت, مما منع العثور على الملفات المجاورة له
* `اصلاح` اختلاف أنواع الأخطاء الصادرة من طرق كائنات Color عن وحدة colors
* `تحسين` عندما يرفض النظام قراءة التخزين المشترك أو الكتابة فيه عبر files (EACCES / EPERM), يعرض AutoJs6 تنبيها يتيح فتح إعدادات النظام لمنح Node.js Runtime الإذن ("الوصول إلى جميع الملفات" بدءا من Android 11, و "التخزين" قبله); تظهر الرسالة أيضا لأخطاء fs غير الملتقطة, مرة واحدة كحد أقصى لكل تنفيذ, دون تغيير الخطأ نفسه
* `تحسين` لم تعد استدعاءات setTimeout, setInterval و setImmediate المجدولة تعمل بعد process.exit(), بما يطابق Node.js الأصلي
* `تحسين` تعيد sysprops.getInt / getBoolean القيمة null للخصائص الغائبة, وتعيد timers.setIntervalExt معرف id رقميا, وتقبل خيارات دوال المهام null, بما يطابق سكربتات AutoJs6
* `تحسين` تتضمن نتائج ocr كائن extras للقراءة فقط, وتشمل تصريحات الخيارات إعدادات التعرف مثل useOpenCL و mergeLine
* `تحسين` تتضمن تصريحات speech.models.list الحقلين updateAvailable و latestVersionCode لمعرفة توفر إصدار أحدث للنموذج المثبت (يتطلب 3-Macaw Speech 1.4.0 أو أحدث)

# v2.0.0

###### 2026/10/30

* `تلميح` بدءا من الإضافة 2.0.0 تعمل السكربتات على Node.js 26 الذي أزال بعض الواجهات المهملة في Node.js 24 (مثل SlowBuffer وخيار recursive في fs.rmdir والثوابت مثل fs.F_OK و assert.CallTracker و node:_stream_wrap), لذا يجب تعديل السكربتات التي تستخدمها; للبقاء على Node.js 24 أزل تثبيت الإصدار 2.x ثم ثبت إصدارا من 1.x (توقفت صيانة المشروع, ولن يتم تحديث 1.x ولا 2.x بعد الآن)
* `تلميح` يجب إعادة بناء ملفات native addon (.node) المبنية مباشرة على واجهات V8 من أجل Node.js 26, ولا تتأثر الملفات المبنية على Node-API
* `ميزة` كائن Temporal العام المدمج في Node.js 26 للتعامل مع التواريخ والأوقات والمناطق الزمنية والتقويمات دون مكتبات إضافية
* `ميزة` وحدات app و shell و shizuku المطابقة لسكربتات AutoJs6 في Node.js و Worker, بما في ذلك تشغيل التطبيقات المزدوجة (المستنسخة) وإزالة تثبيتها وإيقافها; تنفذ الأوامر عبر Shizuku أو root أو shell العادي حسب أول طريقة متاحة وتعيد Promise
* `ميزة` وحدات معلومات النظام المطابقة لسكربتات AutoJs6 في Node.js و Worker: autojs و installer و memory و settings و sysprops و power_manager و autojs6:system (يغير setScreenMetrics أيضا مقياس نقرات وإيماءات إمكانية الوصول), إضافة إلى مفاتيح الإشعارات وقنواتها و dialogs.build و engines لعرض سكربتات المضيف وإيقافها و plugins.extend و plugins.tools
* `ميزة` وحدات device و sensors و media المطابقة لسكربتات AutoJs6 في Node.js و Worker: طراز الجهاز وفحوص الشاشة والشركة المصنعة وجميع خيارات الاهتزاز وإبقاء الشاشة مضاءة وأحداث المستشعرات وتشغيل الموسيقى وفحص الوسائط; تتطلب قراءة معرفات الجهاز التصريح بالقدرة الجديدة device.identifiers
* `ميزة` colors/Color و files و zip و mime ومسجل التوقيت المطابقة لسكربتات AutoJs6 في Node.js و Worker; تتوفر dayjs و pangu.js و cheerio و banana-i18n عبر autojs6:global, ويعالج الخيط الرئيسي طلبات axios الصادرة من Worker
* `اصلاح` كانت وكلاء Packages / java / android التي يثبتها rhino.install() تفشل عند قراءة الحقول الثابتة أو استدعاء describe() أو استدعاء الدوال الثابتة أو إنشاء الكائنات باستخدام new
* `اصلاح` كان shell.exec يفشل أحيانا بالخطأ ERR_STREAM_DESTROYED عندما ينتهي الأمر بسرعة
* `تحسين` لم يعد Node.js 26 يتضمن corepack, وتواصل الإضافة تضمين corepack 0.36.0 دون تغيير في استخدامه من الطرفية
* `تحسين` تغطي تصريحات TypeScript لوحدة worker_threads خيارات WorkerPool والإلغاء والمهلات والتشخيص, فتتوفر الأنواع دون @types/node
* `تحسين` تبنى مكتبة Node.js باستخدام NDK r29 مع الحفاظ على محاذاة صفحات 16 KB لمعمارية ABI الثلاث; يشغل سكربت قبول الإصدارات اختبار الانحدار الكامل على الجهاز ويكتب تقرير JSON ويقيس زمن التشغيل البارد
* `اعتماد` ترقية Node.js من 24.21.0 إلى 26.13.0 (V8 14.6 و OpenSSL 3.5.9 و ICU 78.3) باستخدام مكتبات Android المبنية من المصدر لمعمارية ABI الثلاث
* `اعتماد` ترقية npm من 11.19.0 إلى 11.20.0

##### لمزيد من سجل الاصدارات

* [CHANGELOG.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/app/src/main/assets/doc/CHANGELOG-ar.md)

******

### البناء

******

```powershell
.\gradlew.bat :app:assembleDebug
```

بناء Release:

```powershell
.\gradlew.bat :app:assembleRelease
```

تاتي معاملات البناء من `version.properties`, الحد الادنى الحالي ل SDK هو 24 والهدف SDK هو 37.

مكتبة تشغيل Node.js المسماة `libnode.so` (واحدة لكل ABI) غير محفوظة في Git, بل منشورة كملفات مضغوطة بصيغة gzip (`.so.gz`) في GitHub Release [libnode-26.13.0](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/releases/tag/libnode-26.13.0), وأسماء الملفات المضغوطة والملفات بعد فك الضغط وأحجامها وبصمات SHA-256 مسجلة في `app/libnode.lock.json`.

- التنزيل التلقائي: قبل بناء الشيفرة الأصلية تتحقق مهمة Gradle `:app:prepareNodeLibraries` من `app/src/main/jniLibs/<abi>/libnode.so`, وإذا كان الملف مفقودا أو لا تطابق بصمة SHA-256 الخاصة به تنزل الملف المضغوط من Release المذكور وتتحقق منه ثم تفك ضغطه وتتحقق من الناتج, ويفشل البناء إذا لم تتطابق أي بصمة. لا حاجة إلى الشبكة عندما تكون الملفات مطابقة.
- الوضع اليدوي: إذا لم يتمكن البناء من الوصول إلى الشبكة, نزل ملف `.so.gz` لكل ABI من Release المذكور وفك ضغطه وأعد تسميته إلى `libnode.so` وضعه في `app/src/main/jniLibs/<abi>/`, وسيتم التحقق منه أثناء البناء بالطريقة نفسها.
- مواقع تنزيل أخرى: حدد بخاصية Gradle `-Pautojs6.libnode.baseUrl=<url>` أو بمتغير البيئة `AUTOJS6_LIBNODE_BASE_URL` مجلدا يحتوي هذه الملفات المضغوطة بأسمائها في Release, وتدعم العناوين `https://` و `http://` و `file:///`.

******

### بنية الموارد

******

```text
.readme/lang_*.json
.changelog/lang_*.json
.python/generate_markdown.py
app/src/main/res/values-*/strings.xml
app/src/main/res/raw-*/plugin_instruction.md
app/src/main/assets/doc/CHANGELOG-*.md
```

يحتوي `strings.xml` على اوصاف الملحق المترجمة; يحتوي `plugin_instruction.md` على تعليمات الاستخدام التي يعرضها المضيف. يتم توليد README و CHANGELOG من مصادر JSON بواسطة `.python/generate_markdown.py`.

******

### روابط

******

- وثائق AutoJs6: https://supermonster003.github.io/AutoJs6-Documentation
- مشروع Node.js الرسمي: https://github.com/nodejs/node
- خطة بناء بيئة تشغيل Node.js: tools/nodejs/runtime-build/README.md
- 16 KB page alignment: [master/docs/16kb.md](https://github.com/SuperMonster003/AutoJs6-Plugin-NodeJs-Runtime/blob/master/docs/16kb.md)
