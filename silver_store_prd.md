# PRD — BMcoins: منصة بيع الفضة بأسعار لحظية

| البند | القيمة |
|---|---|
| اسم البراند | **BMcoins** |
| الإصدار | v1.3 |
| التاريخ | 18 ديسمبر 2026 |
| السوق المستهدف | الولايات المتحدة 🇺🇸 |
| لغة الموقع | English فقط (LTR) |
| العملة | USD فقط |
| التقنيات | **Next.js** (Storefront) + **Django** (Backend API + Dashboard عن طريق Django Admin) |
| الاستضافة | Frontend على **Vercel**، والـ Backend على **PythonAnywhere** |
| المرجع | sdbullion.com — بنفس الفكرة لكن بتصميم أكثر إبداعًا وحركة |

### سجل التعديلات (v1.2 → v1.3)
- **مصدر السعر:** موقع/مصدر مجاني بيتحدث كل دقيقة، ومن غير اشتراك. بنعمل fetch كل 60 ثانية.
- **الاستضافة:** اتضاف مقارنة بين اختيارات الاستضافة (القسم 8.1.2)، لأن خطة PythonAnywhere المجانية بتمنع الـ fetch من أي موقع خارجي.
- **الصور:** على PythonAnywhere دلوقتي، وبعدين ننقل لـ ImageKit.
- **المعادن:** فضة بس.
- **الشحن:** مفيش حساب شحن في الموقع، والفريق بيتفق عليه مع العميل.
- **الهوية البصرية:** اتضاف اقتراح هوية لـ BMcoins (القسم 7.0).

### سجل التعديلات (v1.1 → v1.2)
- الداشبورد بقت **Django Admin** متظبط بثيم حديث، بدل داشبورد Next.js، عشان الشغل يخلص أسرع.
- الاستضافة: Vercel للفرونت، و PythonAnywhere للباك.
- البنية اتعدلت عشان تناسب PythonAnywhere: مفيش WebSocket ولا Celery ولا Redis. السعر بيتجاب من **Always-on Task**، والمتصفح بيعمل **Polling** من خلال Cache على Vercel (القسم 3.2).

### سجل التعديلات (v1.0 → v1.1)
- السوق أمريكي: الموقع بالإنجليزي والأسعار بالدولار، واتشال أي حاجة ليها علاقة بالجنيه أو سعر الصرف أو العربي/RTL.
- التسعير: سعر الأونصة بيتجاب من API خارجي، وسعر كل منتج بيتحسب بالوزن (جرام أو أونصة) بنفس طريقة SD Bullion.
- الأقسام: الأدمن هو اللي بيعمل الأقسام اللي عايز يبيعها من الداشبورد، ومفيش أقسام ثابتة في الكود.
- واتساب: لينك wa.me عادي مربوط برقم موبايل، ومفيش WhatsApp Business API.
- الفرونت إند: Next.js بدل React SPA.

---

## 1. نظرة عامة (Overview)

موقع أمريكي لبيع منتجات الفضة **أسعاره بتتحدث لحظة بلحظة** حسب سعر الفضة العالمي (Silver Spot Price بالدولار للأونصة). أي زائر يقدر يتصفح المنتجات ويضيفها للسلة ويعمل طلب **من غير دفع أونلاين**. الطلب بيتحفظ في السيستم ويتبعت للفريق على **الإيميل**، وبعدها العميل يقدر يبعته على **واتساب** بلينك جاهز. الفريق بيتواصل مع العميل عشان يكمّل البيع.

فيه **لوحة تحكم (Dashboard)** يقدر الأدمن منها يحدد الأقسام اللي هيبيعها، ويدير المنتجات والتسعير والطلبات.

### 1.1 الأهداف
1. عرض سعر الفضة الحي بشكل جذاب وموثوق.
2. أسعار المنتجات تتحسب أوتوماتيك من سعر الأونصة الحي + هامش ربح (Premium) بيتحكم فيه الأدمن.
3. مرونة كاملة للأدمن في اختيار الأقسام والمنتجات اللي بيبيعها.
4. تجربة مستخدم مميزة بأنيميشن وتفاعل، وأكثر إبداعًا من SD Bullion.
5. تحويل الزائر لطلب (Lead) بأقل عدد خطوات ممكن.

### 1.2 خارج النطاق (v1)
- بوابات الدفع (Payment Gateway).
- حسابات العملاء وتسجيل الدخول (الطلب بيتعمل كـ Guest).
- حساب الشحن أوتوماتيك وتتبعه.
- WhatsApp Business API.
- تعدد اللغات والعملات.

---

## 2. المستخدمين (Personas)

| المستخدم | الوصف | احتياجه الأساسي |
|---|---|---|
| **الزائر / المشتري (US)** | مستثمر أو Stacker عايز يشتري فضة | يعرف السعر الحالي بدقة، يقارن الـ Premium، ويطلب بسرعة |
| **الأدمن (Owner)** | صاحب البيزنس | يحدد الأقسام والمنتجات والهوامش ويشوف كل الطلبات |
| **فريق المبيعات (Staff)** | بيتواصل مع العملاء | يستقبل الطلبات فورًا ويحدّث حالتها |

---

## 3. محرك التسعير اللحظي (Live Pricing Engine) ⭐ أهم جزء

### 3.1 مصدر السعر
- بنعمل **fetch لسعر أونصة الفضة (XAG/USD)** من **مصدر مجاني بيتحدث كل دقيقة**، ومن غير اشتراك مدفوع.
- **معدل الـ fetch:** مرة كل **60 ثانية**، لأن المصدر نفسه مش بيتحدث أسرع من كده.
- الكود بيتكتب بشكل **Provider Adapter**: كل مصدر ليه Class صغيرة بترجع السعر بنفس الشكل. كده لو المصدر اتغير أو وقف، أو قررنا بعدين نشترك في API مدفوع، بنغيّر الـ Adapter بس.
- **مصدر احتياطي (Fallback):** مصدر مجاني تاني بيشتغل لو الأساسي وقع. ولو الاتنين وقعوا، بيشتغل Price Freeze على آخر سعر.
- **Sanity Check:** أي سعر غريب بيترفض، زي صفر أو سعر بعيد عن آخر سعر بأكتر من X%.
- الأدمن يقدر يغيّر المصدر الأساسي والاحتياطي من الداشبورد.

> [!WARNING]
> لو المصدر موقع عادي (Scraping) مش API رسمي: شكل الصفحة ممكن يتغير فجأة والكود يبوظ، وممكن يكون ممنوع في شروط استخدام الموقع. الأفضل يكون endpoint بيرجّع JSON ومسموح باستخدامه، وفيه مصدر احتياطي جاهز دايمًا.

### 3.2 آلية التحديث (متوافقة مع PythonAnywhere + Vercel)

PythonAnywhere بيشغّل Django كـ WSGI عادي. الـ WebSocket (ASGI) عندهم لسه تجريبي، ومفيش Redis ولا Celery جاهزين. عشان كده البنية بقت أبسط:

```mermaid
flowchart LR
    A["Free Price Source (XAG/USD per oz)"] -->|"كل 60 ثانية"| B["Price Worker (manage.py price_worker)"]
    B --> D["MySQL (آخر سعر + السجل)"]
    D --> E["Django API: /api/spot/current"]
    E --> V["Vercel Edge Cache (s-maxage=15)"]
    V -->|"Polling كل 15-20 ثانية"| F["Next.js Client"]
    F -->|"تحديث الأسعار + أنيميشن"| G["المستخدم"]
```

- **Price Worker:** أمر Django بيفضل شغال كـ Always-on Task على PythonAnywhere، وبيجيب سعر الأونصة كل 60 ثانية ويحفظه في الداتابيز. PythonAnywhere بيعيد تشغيله أوتوماتيك لو وقع. (لو اخترنا الاستضافة المجانية، الـ fetch بيتنقل لـ Vercel. شوف القسم 8.1.2.)
- السيرفر بس هو اللي بيكلم مصدر السعر، مش المتصفح، فطلب واحد في الدقيقة بيخدم كل الزوار، والمصدر مش هيعمل Block للموقع.
- **Polling بدل WebSocket:** المتصفح بيطلب السعر كل 15–20 ثانية من Route على Next.js (`/api/spot`). الـ Route ده عليه Cache على Vercel، فالسيرفر بيستقبل طلبات قليلة جدًا مهما كان عدد الزوار.
- الإحساس بالـ Live بيتحقق بأنيميشن الأرقام وعداد "Updated 12s ago"، لأن السعر أصلًا بيتحدث من المصدر كل دقيقة.
- الطلبات الخفيفة (السعر الحالي) بتتقرا من الداتابيز، فمش محتاجين Redis.
- سجل الأسعار بيتحفظ عشان الشارت (24H / 1W / 1M / 1Y / 5Y). الـ Worker بينضّف السجل القديم (يسيب نقطة كل ساعة للبيانات اللي أقدم من أسبوع).
- **ترقية بعدين (اختياري):** لو احتجنا Push فوري حقيقي، الـ Worker يبعت السعر لخدمة Realtime خارجية زي **Pusher** أو **Ably**، ومن غير ما نغيّر الاستضافة.

### 3.3 معادلة سعر المنتج (بنفس فكرة SD Bullion)

سعر الأونصة اللي جاي من الـ API هو **Troy Ounce**، يعني الأونصة الواحدة = **31.1035 جرام**.

**أولًا: نحوّل وزن المنتج لأونصات**

$$
\text{Weight}_{oz} = \begin{cases} \text{Weight} & \text{لو الوحدة oz} \\ \dfrac{\text{Weight}_{g}}{31.1035} & \text{لو الوحدة g} \\ \text{Weight}_{kg} \times 32.1507 & \text{لو الوحدة kg} \end{cases}
$$

**ثانيًا: نحسب قيمة الفضة اللي في المنتج (Melt Value)**

$$
\text{Melt Value} = \text{Spot}_{oz} \times \text{Weight}_{oz} \times \text{Purity}
$$

**ثالثًا: نضيف الـ Premium**

$$
\text{Unit Price} = \text{Melt Value} + \text{Premium}_{fixed} + \left(\text{Melt Value} \times \text{Premium}_{\%}\right)
$$

**أمثلة (لو سعر الأونصة = \$32.00):**

| المنتج | الوزن | العيار | Melt Value | Premium | سعر البيع |
|---|---|---|---|---|---|
| 1 oz American Silver Eagle | 1 oz | .999 | \$31.97 | +\$6.00 | **\$37.97** |
| 10 oz Silver Bar | 10 oz | .999 | \$319.68 | +\$12.00 | **\$331.68** |
| 100 g Silver Bar | 100 g = 3.215 oz | .999 | \$102.78 | +4% | **\$106.89** |
| 1 kg Silver Bar | 32.15 oz | .999 | \$1,027.81 | +\$40.00 | **\$1,067.81** |

**قواعد إضافية:**
- **تسعير بالكمية (Volume / Tiered Pricing):** زي جدول SD Bullion، سعر القطعة بيقل كل ما الكمية تزيد. مثلًا:

  | الكمية | 1–19 | 20–99 | 100–499 | 500+ |
  |---|---|---|---|---|
  | الـ Premium | +\$6.00 | +\$5.50 | +\$5.20 | +\$4.90 |

- **"As low as \$X over spot":** الكارت بيعرض أقل Premium على المنتج، بنفس أسلوب المواقع الأمريكية.
- **هامش عام (Global Markup):** نسبة أو مبلغ بيتضاف على كل المنتجات، والأدمن يقدر يغيره بضغطة.
- **سعر يدوي (Manual Price):** أي منتج ممكن يتسعّر يدوي بعيد عن السعر الحي (مثلًا العملات النادرة أو Numismatic).
- **وضع الطوارئ (Price Freeze):** لو مصدر السعر وقف، أو السعر اتحرك بشكل مش طبيعي (أكتر من X% في دقيقة)، الأسعار بتتجمد ويظهر تنبيه للأدمن. وفيه كمان زرار تجميد يدوي.
- **تقريب السعر:** لأقرب سنت (2 decimal places).

### 3.4 تثبيت السعر (Price Lock)
- لما العميل يفتح صفحة الـ Checkout، السيرفر بيثبّت الأسعار لمدة بيحددها الأدمن (مثلًا 10 دقايق)، وبيظهر عداد تنازلي: `Price locked for 09:42`.
- لو العداد خلص قبل ما العميل يبعت الطلب، الأسعار بتتحدث ويتبعتله تنبيه.
- عند إرسال الطلب، **بيتحفظ Snapshot كامل للأسعار** جوه الطلب (سعر الأونصة + سعر كل منتج).
- رسالة واضحة للعميل: *"Final price will be confirmed by our team when they contact you."*

---

## 4. الأقسام الديناميكية (Dynamic Categories)

العميل (صاحب الموقع) **هو اللي بيحدد من الداشبورد هيبيع أنهي أقسام**، ومفيش أي قسم مكتوب ثابت في الكود.

- يقدر يعمل أقسام رئيسية وأقسام فرعية (Parent / Child). مثلًا:
  - `Silver Coins` ← American Eagles, Canadian Maples, Britannias
  - `Silver Bars` ← 1 oz, 10 oz, 100 oz, Kilo Bars
  - `Silver Rounds`
  - `Junk Silver`
- لكل قسم: الاسم، الـ Slug، الوصف، صورة/أيقونة، الترتيب، **تفعيل/إخفاء**، و SEO Title/Description.
- **إعدادات افتراضية للقسم (Default Pricing):** Premium افتراضي وجدول كميات افتراضي، وأي منتج جديد في القسم بياخدهم أوتوماتيك، مع إمكانية تعديلهم لكل منتج.
- القائمة الرئيسية (Mega Menu) والفلاتر والصفحة الرئيسية بيتبنوا **أوتوماتيك** من الأقسام المفعّلة.
- لو القسم اتخفى، كل منتجاته بتختفي من الموقع من غير ما تتمسح.

---

## 5. الموقع (Storefront) — المتطلبات الوظيفية

### 5.1 الصفحات

| الصفحة | المحتوى الأساسي |
|---|---|
| **Home** | Hero فيه عملة فضة 3D متحركة، Live Spot Ticker، شارت صغير، الأقسام المفعّلة، Best Sellers، Why Us، Reviews |
| **Silver Spot Price** | شارت تفاعلي، سعر الأونصة والجرام والكيلو، التغير اليومي (\$ و %)، High/Low اليوم، Silver Calculator |
| **Category** | Grid للمنتجات بأسعار حية، فلاتر (الوزن، النوع، الـ Mint/Brand، السعر، السنة)، ترتيب |
| **Product** | صور مع Zoom، السعر الحي، جدول أسعار الكميات، المواصفات (الوزن، العيار، الـ Mint، المقاس)، الكمية، Add to Cart، منتجات مشابهة |
| **Cart** | المنتجات بأسعار حية، والإجمالي بيتحدث لحظيًا |
| **Checkout (Request Order)** | فورم بيانات العميل + Price Lock |
| **Order Confirmation** | رقم الطلب، ملخص الطلب، زرار **"Send via WhatsApp"** |
| **About / Contact / FAQ / Policies** | محتوى ثابت بيتعدل من الداشبورد |

### 5.2 عناصر مشتركة
- **Live Spot Ticker** ثابت فوق الصفحة: `Silver $32.14 ▲ +0.42 (1.32%)`، باللون الأخضر لو السعر طالع والأحمر لو نازل.
- **Silver Calculator:** العميل يدخل الوزن والوحدة والعيار، والحاسبة تطلّعله قيمة الفضة دلوقتي.
- **زرار واتساب عائم** بيفتح محادثة مع رقم الشركة.
- **Price Alerts:** العميل يسيب إيميله ويتبلغ لما السعر يوصل لرقم معين (Phase 2).

### 5.3 رحلة الطلب (Order Flow)

```mermaid
sequenceDiagram
    participant U as Customer
    participant FE as Next.js
    participant BE as Django API
    participant M as Email Service
    participant T as Sales Team
    U->>FE: يختار المنتجات ويضيفها للسلة
    U->>FE: يفتح Checkout ويملأ بياناته
    FE->>BE: POST /api/orders (cart + customer + lock token)
    BE->>BE: يعيد حساب الأسعار على السيرفر + يحفظ Snapshot
    BE-->>FE: رقم الطلب + ملخص + WhatsApp link
    BE->>M: Always-on Worker يبعت الإيميلات المعلقة
    M->>T: إيميل بتفاصيل الطلب
    M->>U: إيميل تأكيد للعميل
    FE->>U: صفحة نجاح + زرار "Send via WhatsApp"
    U->>T: يفتح واتساب برسالة جاهزة ويبعتها
    T->>U: الفريق يتواصل لتأكيد السعر والدفع والشحن
```

**بيانات فورم الطلب:**
- First Name / Last Name (إجباري)
- Phone (إجباري، بفورمات أمريكي)
- Email (إجباري)
- State (قائمة الولايات) + City (اختياري). العنوان الكامل وطريقة الشحن وتكلفته بيتفق عليهم الفريق مع العميل لما يتواصل معاه.
- ملاحظة واضحة في الـ Checkout: *"Shipping options and costs will be arranged by our team when they contact you."*
- Preferred Contact Method: Phone Call / WhatsApp / Email
- Order Notes
- Checkbox للموافقة على الـ Terms

> [!IMPORTANT]
> الأسعار **لازم تتحسب تاني على السيرفر** لما الطلب يوصل، وماينفعش نعتمد أبدًا على السعر اللي جاي من الـ Frontend، عشان محدش يقدر يتلاعب بيه.

### 5.4 الإرسال على واتساب (wa.me Link) والإيميل

**واتساب (من غير Business API):**
- الأدمن بيدخل رقم الموبايل من الداشبورد (مثلًا `+1 555 123 4567`).
- بعد ما الطلب يتسجل، بيظهر زرار بيفتح:
  `https://wa.me/15551234567?text=<رسالة الطلب بعد الـ URL encoding>`
- الرسالة بتتبني أوتوماتيك. مثال:

```text
New Order #SB-10293
Name: John Smith
Phone: +1 (555) 987-6543
Items:
- 20 x 1 oz American Silver Eagle @ $37.47 = $749.40
- 1 x 10 oz Silver Bar @ $331.68 = $331.68
Spot at order: $32.00/oz
Estimated Total: $1,081.08
```

- نفس الزرار موجود في صفحة المنتج وفي الزرار العائم برسالة استفسار عامة.
- **مهم:** الطلب بيتحفظ في الداشبورد ويتبعت بالإيميل **قبل** ما واتساب يفتح، فحتى لو العميل مابعتش الرسالة، الطلب مش هيضيع.

**الإيميل:**
- إيميل للفريق فيه تفاصيل الطلب كاملة، ويقدر يتبعت لأكتر من عنوان حسب الإعدادات.
- إيميل تأكيد للعميل فيه رقم الطلب والملخص.
- الخدمة: **Resend** أو SendGrid عن طريق HTTPS API (أسهل من SMTP على PythonAnywhere).
- **من غير Celery:** الطلب بيتحفظ بحالة `email_pending`، والـ Always-on Task بيبعت الإيميلات المعلقة كل كام ثانية، وبيعيد المحاولة لو حصل فشل. كده الـ Request بتاع العميل يفضل سريع، والإيميل مايضيعش.

---

## 6. لوحة التحكم (Admin Dashboard)

الداشبورد هي **Django Admin** متظبطة بثيم حديث، ومتاحة على `api.yourdomain.com/admin`. ده بيوفر وقت كبير، لأن الـ CRUD والصلاحيات والبحث والفلاتر جاهزين.

**الأدوات المقترحة:**
| الغرض | الباكدج |
|---|---|
| ثيم حديث + Dashboard Widgets + Dark Mode | **django-unfold** (أو Jazzmin كبديل أبسط) |
| أقسام شجرية (Parent / Child) | django-mptt أو django-treebeard |
| ترتيب بالسحب | django-admin-sortable2 |
| استيراد/تصدير CSV و Excel | django-import-export |
| رفع وإدارة الصور | Inlines + django-cleanup |
| سجل التغييرات | django-simple-history |
| تأمين الدخول | django-axes (منع Brute-force) + 2FA اختياري (django-otp) |

**تخصيصات على Django Admin:**
- صفحة Overview مخصصة (Custom Admin Index) فيها الأرقام والسعر الحي.
- **معاينة السعر لحظيًا** في صفحة المنتج بـ JavaScript صغير بيكلم Endpoint داخلي.
- Admin Actions للتعديلات الجماعية (تغيير الـ Premium، إخفاء/إظهار، تغيير حالة الطلب).
- Inlines للصور وجدول أسعار الكميات جوه صفحة المنتج.
- أزرار Call / WhatsApp / Email جوه صفحة الطلب.

### 6.1 الأدوار والصلاحيات
| الدور | الصلاحيات |
|---|---|
| Super Admin | كل حاجة + إدارة المستخدمين والإعدادات |
| Manager | الأقسام + المنتجات + التسعير + الطلبات |
| Sales | يشوف الطلبات ويحدّث حالتها ويضيف ملاحظات |

> الأدوار دي بتتعمل بـ Django Groups & Permissions الجاهزة.

### 6.2 الموديولات

**أ. Overview**
- سعر الفضة الحي، وحالة مصدر السعر (Connected / Down / Last updated).
- عدد الطلبات (اليوم / الأسبوع / الشهر)، قيمتها التقديرية، وأكتر المنتجات طلبًا.
- آخر الطلبات الجديدة، مع Badge بعدد الطلبات الجديدة، وإشعار إيميل لكل طلب.

**ب. Categories** *(القسم 4)*
- إضافة وتعديل ومسح، أقسام فرعية، ترتيب بالسحب، تفعيل/إخفاء، Premium افتراضي.

**ج. Products**
- CRUD كامل: Name, Description, Images (أكتر من صورة), Category, Mint/Brand, Year, **Weight + Unit (g / oz / kg)**, **Purity**, Pricing Mode (Live / Manual), Premium (\$ ثابت / %), Volume Tiers, Stock, Status (In Stock / Out of Stock / Pre-order), Featured, SEO.
- **معاينة السعر لحظيًا** وأنت بتعدّل، فتشوف السعر النهائي حسب سعر الأونصة دلوقتي قبل ما تحفظ.
- تعديل الـ Premium لمجموعة منتجات مرة واحدة (Bulk Edit)، واستيراد وتصدير CSV.

**د. Pricing Settings**
- مزود السعر الأساسي والاحتياطي، والـ API Keys.
- كل قد إيه السعر يتحدث (بالثواني).
- الهامش العام (Global Markup).
- نسبة التذبذب اللي تشغّل Price Freeze أوتوماتيك، وزرار تجميد يدوي.
- مدة الـ Price Lock.
- سجل بكل تغيير في التسعير (Audit Log).

**هـ. Orders**
- جدول فيه فلاتر (الحالة، التاريخ، المبلغ، الولاية، الموظف).
- تفاصيل الطلب: بيانات العميل، المنتجات، و **Snapshot السعر وقت الطلب** جنب السعر الحالي.
- الحالات: `New → Contacted → Confirmed → Paid → Shipped → Delivered` / `Cancelled`.
- أزرار سريعة: Call، Open WhatsApp (wa.me لرقم العميل)، Send Email.
- تعيين الطلب لموظف، ملاحظات داخلية، وسجل بكل تغيير.
- تصدير Excel/CSV.

**و. Customers (Leads)**
- قائمة بتتعمل أوتوماتيك من الطلبات (الاسم، التليفون، الإيميل، الولاية، عدد الطلبات، الإجمالي).

**ز. Content & Settings**
- البانرات والـ Hero، الـ FAQ، صفحات السياسات.
- **رقم واتساب الطلبات**، والإيميلات اللي بتستقبل الطلبات.
- اللوجو، السوشيال ميديا، بيانات التواصل.

---

## 7. التصميم والتجربة الإبداعية (Creative UI/UX)

### 7.0 الهوية البصرية المقترحة — BMcoins

مفيش هوية جاهزة غير الاسم، فده اقتراح مبدئي يتعمل عليه لوجو و Style Guide في مرحلة التصميم:

| العنصر | الاقتراح |
|---|---|
| **الشخصية** | Premium · Trustworthy · Modern · Bold |
| **Tagline (اقتراحات)** | *"Silver, Live."* · *"Stack Smarter."* · *"Real Silver. Real-Time Prices."* |
| **اللوجو** | Wordmark لـ **BMcoins**، فيه حرفي **BM** جوه عملة (Monogram Coin) بإطار مسنن زي حافة العملات. الـ Monogram ده بيبقى Favicon وأيقونة التطبيق، وهو نفسه العملة الـ 3D اللي في الـ Hero |
| **الألوان** | Obsidian `#0B0D12` (الخلفية)، Graphite `#1A1D24` (الكروت)، Sterling Silver `#C0C6CF`، Bright Silver `#E9EDF2`، Accent: Electric Teal `#2DE1C2` (لمسة مميزة بعيد عن الدهبي التقليدي)، Up `#22C55E` و Down `#EF4444` للأسعار |
| **Gradient المعدن** | `linear-gradient(135deg, #8E949C, #E9EDF2 45%, #9AA1AA 60%, #F5F7FA)` للعناوين والأزرار والإطارات |
| **الخطوط** | Headlines: **Clash Display** أو **Space Grotesk** · Body: **Inter** · الأرقام والأسعار: **JetBrains Mono** أو Inter Tabular Numbers (عشان الأرقام ماتتهزش وهي بتتغير) |
| **الصور** | تصوير Macro للعملات والسبائك على خلفية غامقة بإضاءة جانبية |

**الاتجاه البصري:** فخم وعصري. خلفية غامقة مع لمسات **فضية معدنية** (Metallic Gradients) وإضاءة ناعمة وخطوط قوية. يحس العميل بالثقة زي SD Bullion، لكن الشكل أحدث وفيه حركة أكتر.

### 7.1 أفكار الأنيميشن والتفاعل
| العنصر | الفكرة |
|---|---|
| **Hero 3D** | عملة أو سبيكة فضة 3D بتلف وبتعكس الضوء، وبتتحرك مع الماوس (React Three Fiber) |
| **Live Ticker** | الأرقام بتتغير بحركة Rolling Digits، مع وميض أخضر أو أحمر مع كل تحديث |
| **تغيّر السعر على الكروت** | Flash خفيف + سهم اتجاه لما سعر أي منتج يتغير |
| **Scroll Storytelling** | قسم "From Mine to Vault" بأنيميشن ماشي مع السكرول (GSAP ScrollTrigger) |
| **كروت المنتجات** | Tilt 3D + لمعة معدنية عند الـ Hover |
| **Add to Cart** | المنتج "بيطير" للسلة وعدّاد السلة يتحرك |
| **الشارت** | الخط بيترسم تدريجيًا (Draw-in) مع Tooltip تفاعلي |
| **Page Transitions** | انتقال ناعم بين الصفحات |
| **Micro-interactions** | الأزرار والفورمات، و Loading Skeletons بلمعة فضية |
| **Smooth Scroll** | سكرول ناعم (Lenis) |

> [!WARNING]
> لازم نحترم إعداد `prefers-reduced-motion`، ونقلل الـ 3D على الموبايلات الضعيفة. الأنيميشن مايأثرش على سرعة الموقع (الهدف: Lighthouse Performance ≥ 85 على الموبايل).

### 7.2 الاستجابة (Responsive)
- Mobile-first، لأن أغلب الزوار جايين من إعلانات على الموبايل.
- السلة وزرار الطلب ظاهرين على طول على الموبايل (Sticky CTA).

---

## 8. البنية التقنية (Technical Architecture)

### 8.1 Stack
| الطبقة | التقنية |
|---|---|
| Frontend | **Next.js 15 (App Router) + TypeScript** |
| Rendering | SSR/ISR لصفحات المنتجات والأقسام (SEO)، والأسعار الحية بتتحدث على الـ Client |
| Styling | Tailwind CSS + shadcn/ui |
| Animation | Framer Motion, GSAP + ScrollTrigger, Lenis |
| 3D | React Three Fiber + Drei |
| Charts | TradingView Lightweight Charts |
| State / Data | TanStack Query + Zustand (السلة، ومتخزنة في localStorage) |
| Forms | React Hook Form + Zod |
| Dashboard | **Django Admin + django-unfold** |
| Backend | Django 5 + Django REST Framework (WSGI) |
| Live Prices | Always-on Task + Polling عن طريق Vercel Edge Cache |
| Background Jobs | نفس الـ Always-on Task (جلب الأسعار + الإيميلات المعلقة) + Scheduled Tasks (تنظيف السجل يوميًا) |
| Database | MySQL (جاية مع PythonAnywhere) أو PostgreSQL (إضافة مدفوعة) |
| Cache | Django DB Cache / LocMem (مش محتاجين Redis) + Vercel Edge Cache |
| Auth (Dashboard) | Django Session Auth الجاهز + Groups & Permissions |
| Media | **v1:** PythonAnywhere Static/Media Mapping + `next/image` لتحسين الصور · **بعدين:** **ImageKit** (Storage + CDN + Transformations)، والكود يكون جاهز للنقل عن طريق Django Storage Backend |
| Email | Resend / SendGrid (HTTPS API) |
| Hosting — Frontend | **Vercel** |
| Hosting — Backend | **PythonAnywhere** (أرخص خطة مدفوعة، شوف القسم 8.1.2) |
| Monitoring | Sentry + Uptime Monitoring (UptimeRobot) |

> [!IMPORTANT]
> **PythonAnywhere لازم يكون على خطة مدفوعة**، لأن الخطة المجانية:
> - بتمنع الاتصال بأي API خارجي مش موجود في الـ Whitelist (يعني ممكن ماتقدرش تجيب سعر الفضة).
> - مافيهاش Always-on Tasks.
> - مابتسمحش بدومين خاص (Custom Domain).

### 8.1.2 اختيارات الاستضافة ومشكلة الـ fetch

> [!IMPORTANT]
> **الاشتراك في API مدفوع للأسعار مش هيحل المشكلة.** المشكلة في خطة PythonAnywhere المجانية نفسها: بتمنع أي اتصال بموقع خارجي مش موجود في الـ Whitelist بتاعتهم، سواء الـ API مجاني أو مدفوع. ومفيهاش Always-on Tasks، ولا بتسمح بدومين خاص.

| | **A) PythonAnywhere مدفوع** ⭐ المقترح | **B) Vercel هو اللي يعمل الـ fetch** (مجاني) | **C) استضافة تانية** |
|---|---|---|---|
| **الفكرة** | أرخص خطة مدفوعة (حوالي \$5/شهر)، و Django يعمل الـ fetch بنفسه | الـ fetch بيحصل من Next.js على Vercel (مفيش قيود على الاتصال)، وبعدين بيبعت السعر لـ Django بـ POST محمي بـ Secret | Railway / Render / VPS (زي Hetzner أو DigitalOcean) |
| **مصدر السعر المجاني** | ✅ يشتغل | ✅ يشتغل | ✅ يشتغل |
| **التكلفة** | حوالي \$5/شهر | \$0 على PythonAnywhere | من \$5 لـ \$7/شهر تقريبًا |
| **الدومين الخاص (api.bmcoins.com)** | ✅ | ❌ (`bmcoins.pythonanywhere.com`) | ✅ |
| **التحديث كل دقيقة** | ✅ Always-on Task | محتاج Cron خارجي مجاني (زي cron-job.org) يكلم Route على Vercel كل دقيقة | ✅ |
| **الإيميلات** | من Django | لازم تتبعت من Vercel (لأن Django مش هيقدر يكلم Resend) | من Django |
| **التعقيد** | بسيط، والبنية الحالية زي ما هي | أعلى: أجزاء أكتر ممكن تبوظ | متوسط (إعداد سيرفر/Docker)، بس بيدعم كل حاجة بما فيها WebSocket |
| **قيود تانية** | — | الخطة المجانية: CPU محدود، ولازم تجديد الموقع يدويًا كل 3 شهور | — |

**التوصية:** **الاختيار A.** بحوالي \$5 في الشهر مشكلة الـ fetch بتتحل، والدومين يبقى خاص، والبنية تفضل بسيطة. والمصدر المجاني يفضل زي ما هو. (عدد الـ Always-on Tasks وتفاصيل كل خطة بيتأكد منها من صفحة الأسعار عند PythonAnywhere قبل الاشتراك.)

> [!WARNING]
> **Vercel Hobby (المجاني) شروطه بتقول إنه للاستخدام الشخصي غير التجاري.** المتجر استخدام تجاري، فالمفروض يبقى على **Vercel Pro (حوالي \$20/شهر)**. البديل المجاني اللي بيسمح بالاستخدام التجاري هو **Cloudflare Workers/Pages** (بيشغّل Next.js عن طريق OpenNext).

### 8.1.1 شكل الاستضافة
```mermaid
flowchart LR
    U["Visitor"] --> V["Vercel: yourdomain.com (Next.js)"]
    V -->|"REST API + Cache"| P["PythonAnywhere: api.yourdomain.com (Django)"]
    A["Admin / Sales"] --> P2["api.yourdomain.com/admin (Django Admin)"]
    P --- DB[("MySQL / PostgreSQL")]
    W["Always-on Task"] --> DB
    W --> M["Metals API"]
    W --> E["Resend (Emails)"]
    P -->|"On-demand Revalidate Webhook"| V
```

- **CORS و CSRF:** نسمح لدومين Vercel بس (`django-cors-headers`).
- **On-demand Revalidation:** لما الأدمن يحفظ منتج أو قسم، Django بيبعت Webhook لـ Next.js (`/api/revalidate` بـ Secret)، فالصفحة بتتحدث على Vercel في ساعتها.

### 8.2 أسلوب الـ Rendering في Next.js
- **صفحات المنتجات والأقسام:** ISR (Revalidate كل كام دقيقة + On-demand من Django) عشان الـ SEO والسرعة. السعر اللي في الـ HTML هو آخر سعر معروف، وأول ما الصفحة تفتح بيتحدث على طول من الـ Polling.
- **Next.js Route Handlers** (`/api/spot`، `/api/orders`) بتشتغل كـ Proxy للـ Django API: بتخبّي عنوان الباك، وبتعمل Cache، وبتقلل الضغط على PythonAnywhere.
- **السلة والـ Checkout:** Client-side بالكامل.
- **SEO:** Metadata API، `sitemap.xml`، و Schema.org `Product` + `Offer` بالسعر.

### 8.3 نموذج البيانات (مختصر)

```mermaid
erDiagram
    CATEGORY ||--o{ CATEGORY : "parent of"
    CATEGORY ||--o{ PRODUCT : contains
    BRAND ||--o{ PRODUCT : mints
    PRODUCT ||--o{ PRODUCT_IMAGE : has
    PRODUCT ||--o{ PRICE_TIER : has
    ORDER ||--|{ ORDER_ITEM : includes
    PRODUCT ||--o{ ORDER_ITEM : "ordered as"
    ORDER ||--o{ ORDER_STATUS_LOG : tracks
    USER ||--o{ ORDER : "assigned to"

    CATEGORY {
        string name
        string slug
        bool is_active
        int sort_order
        decimal default_premium_fixed
        decimal default_premium_percent
    }
    PRODUCT {
        string name
        string slug
        decimal weight
        string weight_unit
        decimal purity
        string pricing_mode
        decimal premium_fixed
        decimal premium_percent
        decimal manual_price
        int stock
        bool is_active
    }
    PRICE_TIER {
        int min_qty
        int max_qty
        decimal premium_fixed
    }
    ORDER {
        string order_number
        string first_name
        string last_name
        string phone
        string email
        string address
        string state
        string zip
        string status
        decimal spot_snapshot
        decimal total_snapshot
        datetime created_at
    }
    ORDER_ITEM {
        int quantity
        decimal unit_price_snapshot
    }
    SPOT_PRICE {
        string metal
        decimal price_usd_oz
        string provider
        datetime timestamp
    }
```

### 8.4 أهم الـ APIs

| Method | Endpoint | الوصف |
|---|---|---|
| GET | `/api/spot/current` | آخر سعر لأونصة الفضة + التغير اليومي |
| GET | `/api/spot/history?range=1d` | سجل الأسعار للشارت |
| GET | `/api/spot/current` (Polling) | السعر الحي بـ `Cache-Control: s-maxage=10`، والـ Client بيحسب أسعار المنتجات بنفس المعادلة للعرض بس |
| GET | `/api/categories` | الأقسام المفعّلة (شجرة) |
| GET | `/api/products?category=&weight=&sort=` | المنتجات بالسعر الحالي |
| GET | `/api/products/{slug}` | تفاصيل منتج + جدول الكميات |
| POST | `/api/cart/quote` | حساب أسعار السلة على السيرفر + Price Lock Token |
| POST | `/api/orders` | إنشاء طلب (مع Rate Limit + Turnstile) وبيرجّع WhatsApp link |
| — | `/admin/` | Django Admin (Session Auth + Permissions)، ومفيش API منفصل للداشبورد |

---

## 9. المتطلبات غير الوظيفية (NFRs)

| البند | المتطلب |
|---|---|
| **سرعة التحديث** | السعر الجديد يوصل للمتصفح في أقل من 20 ثانية من وقت جلبه (Polling + Cache) |
| **الأداء** | LCP < 2.5s، والـ 3D بيتحمّل بـ Lazy Load |
| **التحمل** | يستحمل 1,000+ زائر في نفس الوقت، لأن طلبات السعر بتتخدم من Vercel Cache ومش بتوصل لـ PythonAnywhere |
| **الاعتمادية** | Fallback Provider + Price Freeze + عرض "Updated Xs ago" بشفافية |
| **الأمان** | HTTPS، حماية الـ API Keys، Rate Limiting على الطلبات، Cloudflare Turnstile على الفورم، CORS، صلاحيات بالأدوار، Audit Log |
| **SEO** | SSR/ISR، Metadata، Sitemap، Schema.org |
| **Analytics** | GA4 + Meta Pixel + Google Ads Conversion (الأحداث: view_item, add_to_cart, generate_lead) |
| **Accessibility** | WCAG 2.1 AA (مهم في السوق الأمريكي، وبيقلل المخاطر القانونية من قضايا ADA) |
| **الخصوصية** | Privacy Policy + Cookie Consent (متوافق مع CCPA لعملاء كاليفورنيا) |

---

## 10. مراحل التنفيذ (Roadmap)

| المرحلة | المحتوى | المدة التقديرية |
|---|---|---|
| **0. Discovery & Design** | الهوية البصرية، Wireframes، تصميم الـ UI على Figma، اختيار مزود الأسعار | 2–3 أسابيع |
| **1. Backend Core** | Models، Pricing Engine، Always-on Worker، الـ APIs، الإعداد على PythonAnywhere | 2–3 أسابيع |
| **2. Dashboard (Django Admin)** | الثيم (Unfold)، الأقسام، المنتجات، التسعير، الطلبات، الصلاحيات، صفحة Overview | 1–1.5 أسبوع |
| **3. Storefront (Next.js)** | الصفحات، السلة، الـ Checkout، الأسعار الحية، الـ SEO | 3–4 أسابيع |
| **4. Creative Layer** | الـ 3D، الـ GSAP، الـ Micro-interactions، تحسين الأداء | 2 أسابيع |
| **5. Notifications & QA** | الإيميل، لينك واتساب، الاختبارات، الأمان، الإطلاق | 1–2 أسبوع |
| **Phase 2** | Price Alerts، حسابات العملاء، نقل الصور لـ ImageKit، دهب/بلاتين (الـ Model فيه حقل `metal` من دلوقتي عشان الإضافة تبقى سهلة)، بوابة دفع، "We Buy" | بعدين |

**إجمالي v1 التقديري:** حوالي 10–13 أسبوع (حسب حجم الفريق). استخدام Django Admin وفّر حوالي أسبوعين.

> [!TIP]
> Backend + Django Admin ممكن يخلصوا الأول، والعميل يبدأ يدخل الأقسام والمنتجات بنفسه، والفرونت لسه شغال. كده لما الموقع يجهز، الداتا تكون جاهزة.

---

## 11. مؤشرات النجاح (KPIs)
- معدل التحويل (زائر ← طلب) ≥ 2%.
- الفريق يتواصل مع ≥ 90% من الطلبات في أقل من 15 دقيقة.
- نسبة الطلبات اللي اتأكدت من إجمالي الطلبات.
- Uptime مصدر السعر ≥ 99.5%.
- متوسط مدة الجلسة، وعدد صفحات المنتجات اللي بتتشاف.

---

## 12. أسئلة مفتوحة

1. **الاستضافة:** A (PythonAnywhere بحوالي \$5/شهر) ولا B (مجاني بس أعقد) ولا C (استضافة تانية)؟ (القسم 8.1.2)
2. **Vercel:** Pro للاستخدام التجاري، ولا Cloudflare كبديل مجاني؟
3. **مصدر السعر:** إيه الموقع/الـ endpoint المجاني اللي هنعمل منه fetch؟ ونختار معاه مصدر احتياطي.
4. **Sales Tax:** هنكتب ملاحظة إن الضريبة بتتحدد حسب الولاية مع الفريق؟
5. **الهوية:** موافق على اتجاه الألوان والخطوط المقترح لـ BMcoins (القسم 7.0)، ولا عندك ذوق تاني (مثلًا فاتح بدل غامق)؟

### قرارات اتحسمت
- ✅ الأسعار من مصدر مجاني بيتحدث كل دقيقة، ومفيش اشتراك.
- ✅ الصور على PythonAnywhere دلوقتي، و ImageKit بعدين.
- ✅ فضة بس.
- ✅ الشحن بيتفق عليه الفريق مع العميل.
- ✅ اسم البراند: BMcoins.
