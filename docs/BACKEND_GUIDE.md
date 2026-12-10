# دليل الـ Backend لمتجر Nexa Store

هذا الدليل موجّه لمن يريد فهم **الخلفية (backend)** بدون خبرة تقنية عميقة.  
المصطلحات الإنجليزية تبقى بين أقواس، والأمثلة قصيرة وواضحة.

---

## 1) كيف يتكلم الواجهة مع الخلفية؟

### ما هو؟
المتجر مبني بـ **Nuxt 3**: صفحات الواجهة في `app/pages`، وواجهات البرمجة (API) في `server/api`. محرّك السيرفر اسمه **Nitro**.

### ليه نستخدمه؟
مثل مطعم: الزبون (المتصفح) يطلب من النادل (الصفحة)، والنادل يذهب للمطبخ (الـ API) ثم يرجع بالطبق (بيانات JSON).

### أين في الكود؟
- الصفحات: `app/pages/`
- الـ API: `server/api/`
- الخدمات/المنطق: `server/services/` و `server/handlers/`
- قاعدة البيانات: `server/database/`

### مثال صغير
الصفحة `app/pages/shop/index.vue` تستدعي `/api/products`، والملف `server/api/products/index.get.ts` يرد بقائمة المنتجات.

---

## 2) طبقات الـ Backend (من الأقرب للواجهة إلى الأعمق)

| الطبقة | ماذا تفعل؟ | أين؟ |
| --- | --- | --- |
| **API route** | باب الدخول (GET/POST…) | `server/api/**` |
| **Handler** | يستقبل الطلب وينظّمه | `server/handlers/**` |
| **Service** | قواعد العمل (منطق المتجر) | `server/services/**` |
| **Repository** | كلام قاعدة البيانات | `server/repositories/**` |
| **Schema** | شكل الجداول | `server/database/schema.ts` |

تشبيه: الباب → الموظف → المدير → أمين المخزن → دفتر المخزون.

---

## 3) كل روابط الـ API (Routes)

صيغة الاستجابة العامة غالباً:

```json
{ "data": { ... } }
```

أو قائمة مع ترقيم:

```json
{ "data": [ ... ], "meta": { "page": 1, "pageSize": 12, "total": 64 } }
```

### 3.1 صحة النظام (Health)

| Method | Path | ماذا يفعل؟ | من يستدعيه؟ |
| --- | --- | --- | --- |
| GET | `/api/health` | يفحص القاعدة وعدد المنتجات بعد الـ bootstrap | الجميع |

مثال رد:

```json
{ "data": { "ok": true, "products": 64 } }
```

### 3.2 المصادقة (Auth)

| Method | Path | ماذا يفعل؟ | من يستدعيه؟ |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | إنشاء حساب عميل | زائر |
| POST | `/api/auth/login` | تسجيل دخول + كوكي جلسة | زائر |
| POST | `/api/auth/logout` | إنهاء الجلسة | مسجّل |
| GET | `/api/auth/me` | من أنا الآن؟ | الجميع |

**مهم جداً:** الضيف (بدون تسجيل) يحصل على **200** بهذا الشكل:

```json
{ "data": { "user": null } }
```

وليس 401. السبب: المتصفح يعتبر 401 خطأ ويوسّخ الـ Console للزوّار العاديين.

مثال دخول:

```http
POST /api/auth/login
Content-Type: application/json

{ "email": "customer@nexa.local", "password": "Customer123!" }
```

### 3.3 الكتالوج (منتجات / تصنيفات / بحث)

| Method | Path | ماذا يفعل؟ | من؟ |
| --- | --- | --- | --- |
| GET | `/api/products` | قائمة منتجات مع فلاتر | الجميع |
| GET | `/api/products/:slug` | تفاصيل منتج | الجميع |
| GET | `/api/products/related/:slug` | منتجات مشابهة | الجميع |
| GET | `/api/products/brands` | قائمة الماركات | الجميع |
| GET | `/api/products/:id/review-stats` | إحصاءات التقييم | الجميع |
| GET | `/api/categories` | كل التصنيفات | الجميع |
| GET | `/api/categories/:slug` | تصنيف واحد | الجميع |
| GET | `/api/search/suggest?q=...` | اقتراحات بحث | الجميع |
| GET | `/api/testimonials` | شهادات للصفحة الرئيسية | الجميع |

مثال:

```http
GET /api/products?pageSize=4&featured=true&sort=newest
```

### 3.4 السلة والدفع (Cart / Checkout)

| Method | Path | ماذا يفعل؟ | من؟ |
| --- | --- | --- | --- |
| GET | `/api/cart` | قراءة السلة | مسجّل |
| POST | `/api/cart/items` | إضافة منتج | مسجّل |
| PUT | `/api/cart/items/:id` | تحديث الكمية | مسجّل |
| DELETE | `/api/cart/items/:id` | حذف سطر | مسجّل |
| POST | `/api/coupons/validate` | فحص كوبون | مسجّل |
| POST | `/api/orders` | إتمام الطلب (checkout) | مسجّل |
| GET | `/api/orders` | طلباتي | مسجّل |
| GET | `/api/orders/:id` | تفاصيل طلب | مسجّل (صاحبه) |

مثال إضافة للسلة:

```json
{ "productId": "...", "variantId": "...", "quantity": 1 }
```

### 3.5 الحساب (عناوين / مفضلة / تقييمات)

| Method | Path | ماذا يفعل؟ | من؟ |
| --- | --- | --- | --- |
| GET/POST | `/api/addresses` | قراءة / إضافة عنوان | مسجّل |
| PUT/DELETE | `/api/addresses/:id` | تعديل / حذف عنوان | مسجّل |
| GET/POST | `/api/wishlist` | قائمة المفضلة / إضافة | مسجّل |
| DELETE | `/api/wishlist/:id` | حذف من المفضلة | مسجّل |
| POST | `/api/wishlist/:id/move-to-cart` | نقل للمفضلة→السلة | مسجّل |
| GET/POST | `/api/reviews` | قراءة / كتابة تقييم | قراءة: الجميع / كتابة: مسجّل اشترى |
| PUT/DELETE | `/api/reviews/:id` | تعديل / حذف تقييمي | صاحب التقييم |
| POST | `/api/reviews/:id/comments` | تعليق على تقييم | مسجّل |
| POST | `/api/reviews/:id/report` | بلاغ على تقييم | مسجّل |

### 3.6 تواصل ونشرة

| Method | Path | ماذا يفعل؟ | من؟ |
| --- | --- | --- | --- |
| POST | `/api/contact` | رسالة تواصل (تُحفظ في القاعدة) | الجميع |
| POST | `/api/newsletter` | اشتراك نشرة بريدية | الجميع |

مثال تواصل:

```json
{
  "name": "Ahmed",
  "email": "a@example.com",
  "subject": "سؤال عن الشحن",
  "message": "متى يصل الطلب؟",
  "locale": "ar"
}
```

### 3.7 لوحة الإدارة (Admin) — تحتاج صلاحية Admin / Super Admin

| Method | Path | ماذا يفعل؟ |
| --- | --- | --- |
| GET | `/api/admin/stats/overview` | ملخص المبيعات والطلبات |
| GET/POST | `/api/admin/products` | قائمة / إنشاء منتج |
| PUT/DELETE | `/api/admin/products/:id` | تعديل / حذف منتج |
| GET/POST | `/api/admin/categories` | قائمة / إنشاء تصنيف |
| PUT/DELETE | `/api/admin/categories/:id` | تعديل / حذف تصنيف |
| GET | `/api/admin/inventory` | المخزون |
| PUT | `/api/admin/inventory/:id/adjust` | تعديل كمية المخزون |
| GET | `/api/admin/orders` | كل الطلبات |
| PUT | `/api/admin/orders/:id/status` | تغيير حالة الطلب |
| GET | `/api/admin/customers` | العملاء |
| GET | `/api/admin/reviews` (عبر مسارات المراجعة الإدارية) | إدارة التقييمات |
| PUT | `/api/admin/reviews/:id/moderate` | قبول/رفض تقييم |
| GET | `/api/admin/comments` | تعليقات |
| PUT | `/api/admin/comments/:id/moderate` | اعتدال تعليق |
| GET/POST | `/api/admin/coupons` | كوبونات |
| PUT/DELETE | `/api/admin/coupons/:id` | تعديل / حذف كوبون |
| GET | `/api/admin/review-reports` | بلاغات التقييم |
| PUT | `/api/admin/review-reports/:id` | حل بلاغ |

غير المسجّل على مسارات الأدمن → غالباً **401**.  
عميل عادي → **403** (ممنوع).

---

## 4) قاعدة البيانات

### ما هي؟
نخزّن المنتجات والمستخدمين والطلبات في قاعدة **SQLite** عبر مكتبة **@libsql/client**، ونعرّف الجداول بـ **Drizzle ORM**.

### ليه؟
مثل دفتر حسابات منظّم: بدل ملفات عشوائية، جداول واضحة يمكن الاستعلام عنها بسرعة.

### أين؟
- شكل الجداول: `server/database/schema.ts`
- الاتصال: `server/database/connection.ts` و `client.ts`
- البذرة (بيانات تجريبية): `server/database/seedCatalog.ts`
- الإقلاع التلقائي على السيرفر: `server/database/bootstrap.ts`

### الجداول الأساسية (باختصار)

| جدول | دوره |
| --- | --- |
| `users` / `roles` / `permissions` | الحسابات والصلاحيات |
| `categories` / `products` / `product_images` / `product_variants` | الكتالوج |
| `inventory` / `inventory_movements` | المخزون |
| `carts` / `cart_items` | السلة |
| `orders` / `order_items` / `payments` | الطلبات والدفع المحاكى |
| `reviews` / `review_comments` / `review_reports` | التقييمات |
| `wishlists` / `addresses` | المفضلة والعناوين |
| `coupons` / `shipping_methods` | كوبونات والشحن |
| `newsletter_subscribers` / `contact_messages` | النشرة ورسائل التواصل |

### SQLite محلي vs Turso على Vercel

- **محلياً:** `DATABASE_URL=file:./data/nexa.db` (ملف على جهازك).
- **على Vercel:** الملف لا يعيش (كل تشغيل سيرفر جديد قد يفقد الملف). لذلك نستخدم **Turso** (قاعدة libSQL على الإنترنت) عبر:
  - `DATABASE_URL=libsql://...`
  - `TURSO_AUTH_TOKEN=...`

تشبيه: الملف المحلي مثل مفكرة على مكتبك؛ Vercel مثل مكتب مشترك يُعاد ترتيبه كل يوم — تحتاج مفكرة سحابية (Turso).

### البذرة (Seeding)

تملأ القاعدة بـ ~64 منتجاً وحسابات تجريبية.

```bash
# محلي
npm run db:seed

# ضد Turso (من جهازك مع .env فيه DATABASE_URL + TURSO_AUTH_TOKEN)
npm run db:push:remote
npm run db:seed:remote
```

### الإقلاع التلقائي (Auto bootstrap)

على Vercel/Turso: السيرفر **ينشئ الجداول بسرعة** عند الإقلاع، ويزرع البيانات في **الخلفية** فقط إذا لم توجد منتجات. طلبات الموقع **لا تنتظر** انتهاء الزرع (حتى لا تتجمّد الصفحة). كتالوج فيه منتجات لا يُمسّ.

تحقق: افتح `/api/health`. إن كان `products: 0` نفّذ مرة واحدة من جهازك:

```bash
npm run db:push:remote
npm run db:seed:remote
```

أو: `POST /api/setup/seed` مع هيدر `x-setup-secret`.

دوال Vercel مضبوطة على منطقة **fra1** (قريبة من Turso في أوروبا).

---

## 5) المصادقة والجلسات (Auth & Sessions)

### ما هي؟
بعد تسجيل الدخول نخزّن هوية المستخدم في **كوكي HttpOnly** اسمها عادة `nuxt-session` عبر حزمة **nuxt-auth-utils**.

### ليه؟
حتى لا يحفظ المتصفح كلمة المرور؛ الكوكي مثل بطاقة دخول مختومة لا يقرأها JavaScript العادي بسهولة.

### أين؟
- المسارات: `server/api/auth/*`
- المنطق: `server/handlers/auth/authHandlers.ts`
- مساعدات الصلاحيات: `server/utils/auth.ts`
- تعبئة الواجهة: `app/plugins/auth-hydrate.ts`

### الأدوار (Roles)

| الدور | المعنى |
| --- | --- |
| `customer` | يتسوّق فقط |
| `admin` | يدير المتجر |
| `super_admin` | صلاحيات كاملة |

كلمة السر للجلسة: **`NUXT_SESSION_PASSWORD`** (سلسلة طويلة عشوائية ≥ 32 حرفاً). بدونها الجلسات غير آمنة/قد تفشل.

### ليه `/api/auth/me` للضيف لازم يكون ناجح (200)؟

لأن الصفحة الرئيسية تستدعيه لتعرف: هل في مستخدم؟  
إذا رجع **401** يظهر خطأ أحمر في Console لكل زائر.  
الحل الصحيح: `{ "data": { "user": null } }` بهدوء.

---

## 6) التحقق بـ Zod (Validation)

### ما هو؟
**Zod** مكتبة تتأكد أن بيانات الطلب صحيحة قبل حفظها (إيميل صالح، رسالة طويلة بما يكفي…).

### ليه؟
مثل حارس أمن على الباب: يمنع بيانات ناقصة أو خبيثة من دخول المطبخ.

### أين؟
`server/validation/` مثل `auth.ts`, `product.ts`, `contact.ts`, `newsletter.ts`.

### مثال

```ts
z.object({
  email: z.string().email(),
  password: z.string().min(8)
})
```

لو الإيميل غلط → رد خطأ واضح بدل حفظ بيانات فاسدة.

---

## 7) متغيرات البيئة (Environment Variables)

تُضبط محلياً في ملف `.env` (لا يُرفع على GitHub)، وعلى Vercel من Settings → Environment Variables.

| المتغير | ماذا يفعل؟ | تطوير | إنتاج (Vercel) |
| --- | --- | --- | --- |
| `DATABASE_URL` | عنوان القاعدة | `file:./data/nexa.db` | `libsql://...` |
| `TURSO_AUTH_TOKEN` | مفتاح Turso | اختياري محلياً | **مطلوب** مع Turso |
| `DATABASE_AUTH_TOKEN` | اسم بديل لنفس مفتاح Turso | اختياري | اختياري |
| `NUXT_SESSION_PASSWORD` | توقيع كوكي الجلسة | نعم (≥32) | نعم (سري قوي) |
| `NUXT_SESSION_COOKIE_SECURE` | كوكي فقط على HTTPS | `false` على HTTP محلي | `true` |
| `NUXT_PUBLIC_SITE_URL` | رابط الموقع الرسمي (SEO/روابط) | `http://localhost:3000` | `https://your-app.vercel.app` |
| `NUXT_PUBLIC_APP_NAME` | اسم التطبيق | اختياري | اختياري |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | حساب الأدمن في البذرة | للتطوير فقط | غيّره قبل إطلاق عام |
| `SEED_CUSTOMER_EMAIL` / `SEED_CUSTOMER_PASSWORD` | حساب عميل تجريبي | للتطوير فقط | غيّره |
| `NEXA_AUTO_SEED` | `1` إجبار bootstrap / `0` إيقافه | نادراً | عادة تلقائي على Vercel |

---

## 8) مسار النشر على Vercel (خطوة بخطوة)

1. أنشئ قاعدة على **Turso** وخذ `libsql://...` + التوكن.
2. اربط مستودع GitHub: `Ahmedtaher820/Ecommerce-Nexa-Store-Nuxt` بمشروع Vercel.
3. أضف المتغيرات أعلاه في Vercel (Production).
4. انشر (Deploy). Nuxt/Nitro يكتشف Vercel تلقائياً.
5. أول طلب بارد قد يجهّز الجداول ويزرع البيانات إن كانت فارغة.
6. افحص:
   - الموقع يفتح
   - `/api/health` → منتجات > 0
   - `/api/products?pageSize=4` يرجع بيانات
   - `/api/auth/me` للضيف → `user: null` وليس خطأ 401

إن فشل الزرع التلقائي (مثلاً مهلة زمنية على خطة مجانية)، من جهازك:

```bash
# داخل مجلد المشروع مع .env فيه قيم Turso
npm run db:push:remote
npm run db:seed:remote
```

ثم أعد تحميل الموقع.

---

## 9) استكشاف الأخطاء (Troubleshooting)

### الصفحة الرئيسية فارغة / لا منتجات
1. افتح `/api/products?pageSize=2` — إن كان 500 أو قائمة فارغة فالمشكلة في القاعدة.
2. افتح `/api/health`.
3. تأكد أن Vercel فيه `DATABASE_URL` من نوع `libsql://` + `TURSO_AUTH_TOKEN` (وليس `file:`).
4. إن لزم: `npm run db:push:remote` ثم `npm run db:seed:remote`.

### 401 في Console على `/api/auth/me`
يجب أن يكون الضيف 200 مع `user: null`. إن رأيت 401 فالنسخة القديمة ما زالت منشورة — انتظر إعادة Deploy بعد التحديث.

### أخطاء قاعدة البيانات على Vercel
- غالباً توكن ناقص أو URL غلط.
- رسالة واضحة إن استخدمت `file:` على Vercel: يجب Turso.

### صور المنتجات لا تظهر
المسارات في البذرة مثل `/images/products/product-01.svg` (من مجلد `public/`). إن رجعت 404 فالمشكلة في نشر ملفات `public` وليس في القاعدة.

### السلة/الدفع تطلب تسجيل دخول
هذا متعمّد في النسخة الحالية: عمليات السلة للمستخدم المسجّل.

---

## 10) قاموس سريع (Glossary)

| المصطلح | شرح بسيط |
| --- | --- |
| **Frontend** | ما يراه المستخدم في المتصفح |
| **Backend** | المنطق والبيانات خلف الشاشة |
| **API** | باب طلبات واضح (GET/POST…) |
| **JSON** | شكل بيانات نصي يتبادله الطرفان |
| **Nuxt** | إطار العمل الذي يبني الواجهة والسيرفر معاً |
| **Nitro** | محرّك السيرفر داخل Nuxt |
| **ORM (Drizzle)** | طبقة تكتب جداول واستعلامات بأمان أكبر من SQL الخام |
| **SQLite** | قاعدة بيانات في ملف |
| **Turso / libSQL** | SQLite على السحابة مناسب لـ Vercel |
| **Schema** | مخطط الجداول والأعمدة |
| **Seed** | بيانات تجريبية أولية |
| **Session / Cookie** | تذكرة دخول محفوظة في المتصفح |
| **RBAC** | صلاحيات حسب الدور (عميل/أدمن) |
| **Zod** | فحص صحة المدخلات |
| **Env var** | إعداد سري أو إعداد بيئة بدون كتابته مباشرة داخل ملفات الكود |
| **SSR** | الصفحة تُرسم على السيرفر أولاً ثم تُرسل للمتصفح |
| **401** | غير مسجّل |
| **403** | مسجّل لكن ممنوع |
| **500** | خطأ داخل السيرفر |

---

## 11) أين تقرأ أكثر؟

| ملف | المحتوى |
| --- | --- |
| `README.md` | بداية سريعة وحسابات العرض |
| `docs/DEPLOYMENT.md` | نشر وتشغيل |
| `docs/AUTH_AND_PERMISSIONS.md` | تفاصيل الأدوار |
| `API_DOCUMENTATION.md` | كتالوج تقني إضافي للمسارات |
| `.env.example` | قائمة المتغيرات بدون أسرار |

إذا تغيّر مسار API أو جدول، حدّث هذا الدليل معه حتى يبقى مفهوماً لغير المتخصصين.
