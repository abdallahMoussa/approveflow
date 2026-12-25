import type { LineItem } from '@/domain/types'
import type { LocalizedText } from '@/i18n/locales'

export type Purchase = {
  title: LocalizedText
  reason: LocalizedText
  supplier: string
  items: LineItem[]
}

const text = (en: string, ar: string): LocalizedText => ({ en, ar })
const item = (en: string, ar: string, quantity: number, dollars: number): LineItem => ({
  name: { en, ar },
  quantity,
  unitPriceCents: Math.round(dollars * 100),
})

/** What each department buys. Suppliers and prices are invented. */
export const CATALOGUE: Record<string, readonly Purchase[]> = {
  design: [
    {
      title: text('Colour-accurate monitors', 'شاشات دقيقة الألوان'),
      reason: text(
        'The current screens show colours differently, so we approve work twice.',
        'الشاشات الحالية تعرض الألوان بشكل مختلف، فنراجع العمل مرتين.',
      ),
      supplier: 'Fjord Supply',
      items: [
        item('27-inch monitor', 'شاشة 27 بوصة', 2, 890),
        item('Monitor arm', 'ذراع شاشة', 2, 120),
      ],
    },
    {
      title: text('Usability testing sessions', 'جلسات اختبار سهولة الاستخدام'),
      reason: text(
        'We need feedback from ten people before the new booking flow is built.',
        'نحتاج آراء عشرة أشخاص قبل بناء مسار الحجز الجديد.',
      ),
      supplier: 'Clearview Research',
      items: [
        item('Participant session', 'جلسة مشارك', 10, 95),
        item('Recording and transcript', 'تسجيل ونص مكتوب', 10, 28.5),
      ],
    },
    {
      title: text('Font licences for the rebrand', 'تراخيص خطوط للهوية الجديدة'),
      reason: text(
        'The new brand uses a font family that we do not own yet.',
        'تستخدم الهوية الجديدة عائلة خطوط لا نملك ترخيصها بعد.',
      ),
      supplier: 'Letterhouse Type',
      items: [item('Font family, web and desktop', 'عائلة خطوط للويب والمكتب', 1, 1450)],
    },
    {
      title: text('Drawing tablets', 'ألواح رسم رقمية'),
      reason: text(
        'Two illustrators share one tablet and lose time every day.',
        'يتشارك رسامان لوحًا واحدًا ويضيع الوقت كل يوم.',
      ),
      supplier: 'Fjord Supply',
      items: [
        item('Drawing tablet', 'لوح رسم', 2, 379.9),
        item('Spare pen', 'قلم احتياطي', 2, 49.95),
      ],
    },
    {
      title: text('Studio workstation upgrade', 'ترقية أجهزة الاستوديو'),
      reason: text(
        'Rendering a product video now takes a full working day.',
        'أصبح إنتاج فيديو واحد للمنتج يستغرق يوم عمل كاملًا.',
      ),
      supplier: 'Bramble Computing',
      items: [
        item('Workstation', 'محطة عمل', 2, 3280),
        item('Memory upgrade', 'ترقية الذاكرة', 2, 310),
      ],
    },
    {
      title: text('Printed prototypes', 'نماذج أولية مطبوعة'),
      reason: text(
        'The packaging team wants to hold the boxes before ordering a full run.',
        'يريد فريق التغليف معاينة العلب قبل طلب الكمية الكاملة.',
      ),
      supplier: 'Papermill Print',
      items: [item('Box prototype', 'نموذج علبة', 12, 34)],
    },
  ],
  engineering: [
    {
      title: text('Test phones and tablets', 'هواتف وأجهزة لوحية للاختبار'),
      reason: text(
        'Three customer issues last month happened only on devices we do not have.',
        'ظهرت ثلاث مشكلات للعملاء الشهر الماضي على أجهزة لا نملكها.',
      ),
      supplier: 'Bramble Computing',
      items: [
        item('Mid-range phone', 'هاتف متوسط الفئة', 4, 349),
        item('Tablet', 'جهاز لوحي', 2, 459),
      ],
    },
    {
      title: text('Laptops for new engineers', 'حواسيب محمولة لمهندسين جدد'),
      reason: text(
        'Three engineers join next month and need a machine on their first day.',
        'ينضم ثلاثة مهندسين الشهر المقبل ويحتاجون أجهزة من اليوم الأول.',
      ),
      supplier: 'Bramble Computing',
      items: [
        item('Laptop', 'حاسوب محمول', 3, 2190),
        item('Docking station', 'محطة توصيل', 3, 189),
      ],
    },
    {
      title: text('Error monitoring plan', 'اشتراك مراقبة الأخطاء'),
      reason: text(
        'We passed the limit of the current plan and lose error reports.',
        'تجاوزنا حد الاشتراك الحالي ونفقد تقارير الأخطاء.',
      ),
      supplier: 'Signalpost Software',
      items: [item('Annual subscription', 'اشتراك سنوي', 1, 2388)],
    },
    {
      title: text('Accessibility audit', 'مراجعة سهولة الوصول'),
      reason: text(
        'An outside review is part of the contract with our largest customer.',
        'المراجعة الخارجية جزء من العقد مع أكبر عملائنا.',
      ),
      supplier: 'Clearview Research',
      items: [
        item('Audit of the main flows', 'مراجعة المسارات الرئيسية', 1, 4200),
        item('Follow-up review', 'مراجعة متابعة', 1, 800),
      ],
    },
    {
      title: text('Noise-cancelling headsets', 'سماعات عازلة للضوضاء'),
      reason: text(
        'The open office makes calls with customers hard to follow.',
        'المكتب المفتوح يصعّب متابعة مكالمات العملاء.',
      ),
      supplier: 'Fjord Supply',
      items: [item('Headset', 'سماعة رأس', 6, 159)],
    },
    {
      title: text('Backup storage', 'وحدات تخزين احتياطي'),
      reason: text(
        'The office backup is almost full and out of warranty.',
        'التخزين الاحتياطي في المكتب شبه ممتلئ وخارج الضمان.',
      ),
      supplier: 'Bramble Computing',
      items: [
        item('Storage unit', 'وحدة تخزين', 1, 1290),
        item('8 TB drive', 'قرص 8 تيرابايت', 4, 215),
      ],
    },
  ],
  marketing: [
    {
      title: text('Autumn trade fair stand', 'جناح في المعرض التجاري'),
      reason: text(
        'Last year the fair brought a third of our new customers.',
        'جلب المعرض العام الماضي ثلث عملائنا الجدد.',
      ),
      supplier: 'Harbour Events',
      items: [
        item('Stand, 12 square metres', 'جناح 12 مترًا مربعًا', 1, 5400),
        item('Furniture rental', 'استئجار أثاث', 1, 780),
      ],
    },
    {
      title: text('Customer story videos', 'فيديوهات قصص العملاء'),
      reason: text(
        'Sales asks for short videos to share after the first call.',
        'يطلب فريق المبيعات فيديوهات قصيرة لمشاركتها بعد المكالمة الأولى.',
      ),
      supplier: 'Lantern Films',
      items: [
        item('Filming day', 'يوم تصوير', 2, 1350),
        item('Editing', 'مونتاج', 3, 420),
      ],
    },
    {
      title: text('Printed brochures', 'كتيبات مطبوعة'),
      reason: text(
        'The current brochure still shows the old prices.',
        'الكتيب الحالي ما زال يعرض الأسعار القديمة.',
      ),
      supplier: 'Papermill Print',
      items: [item('Brochure, box of 100', 'كتيبات، علبة 100', 8, 64)],
    },
    {
      title: text('Newsletter tool', 'أداة النشرة البريدية'),
      reason: text(
        'We now have more subscribers than the free plan allows.',
        'تجاوز عدد المشتركين الحد المسموح في الباقة المجانية.',
      ),
      supplier: 'Signalpost Software',
      items: [item('Annual subscription', 'اشتراك سنوي', 1, 948)],
    },
    {
      title: text('Product photography', 'تصوير المنتجات'),
      reason: text(
        'The new collection needs photos before the website update.',
        'تحتاج المجموعة الجديدة إلى صور قبل تحديث الموقع.',
      ),
      supplier: 'Lantern Films',
      items: [
        item('Studio day', 'يوم استوديو', 1, 980),
        item('Edited photo', 'صورة معدّلة', 40, 12.5),
      ],
    },
    {
      title: text('Workshop catering', 'ضيافة ورشة العمل'),
      reason: text(
        'Thirty customers join a full-day workshop at our office.',
        'يحضر ثلاثون عميلًا ورشة ليوم كامل في مكتبنا.',
      ),
      supplier: 'Green Table Catering',
      items: [
        item('Lunch', 'وجبة غداء', 30, 18.5),
        item('Coffee and snacks', 'قهوة ووجبات خفيفة', 30, 7.25),
      ],
    },
  ],
  operations: [
    {
      title: text('Height-adjustable desks', 'مكاتب قابلة لتعديل الارتفاع'),
      reason: text(
        'Four desks are broken and cannot be repaired.',
        'أربعة مكاتب معطلة ولا يمكن إصلاحها.',
      ),
      supplier: 'Oakline Furniture',
      items: [item('Desk', 'مكتب', 4, 640)],
    },
    {
      title: text('Meeting room screens', 'شاشات غرف الاجتماعات'),
      reason: text(
        'Two meeting rooms have no way to join a video call.',
        'لا يمكن الانضمام إلى مكالمات الفيديو من غرفتي اجتماعات.',
      ),
      supplier: 'Fjord Supply',
      items: [
        item('65-inch screen', 'شاشة 65 بوصة', 2, 1190),
        item('Conference camera', 'كاميرا مؤتمرات', 2, 540),
      ],
    },
    {
      title: text('Air conditioning service', 'صيانة التكييف'),
      reason: text(
        'The yearly service is due before the summer.',
        'موعد الصيانة السنوية قبل بداية الصيف.',
      ),
      supplier: 'Northside Facilities',
      items: [item('Unit service', 'صيانة وحدة', 6, 145)],
    },
    {
      title: text('Office chairs', 'كراسي مكتبية'),
      reason: text(
        'The oldest chairs are twelve years old and cause back pain.',
        'أقدم الكراسي عمرها اثنا عشر عامًا وتسبب آلام الظهر.',
      ),
      supplier: 'Oakline Furniture',
      items: [item('Office chair', 'كرسي مكتبي', 15, 385)],
    },
    {
      title: text('First aid training', 'تدريب على الإسعافات الأولية'),
      reason: text(
        'Two people per floor must hold a valid certificate.',
        'يجب أن يحمل شخصان في كل طابق شهادة سارية.',
      ),
      supplier: 'Northside Facilities',
      items: [item('Training place', 'مقعد تدريبي', 8, 110)],
    },
    {
      title: text('Kitchen supplies', 'مستلزمات المطبخ'),
      reason: text(
        'Regular order for coffee, tea and cleaning products.',
        'طلب دوري للقهوة والشاي ومواد التنظيف.',
      ),
      supplier: 'Green Table Catering',
      items: [
        item('Coffee, 1 kg', 'قهوة، 1 كجم', 20, 16.9),
        item('Cleaning kit', 'مجموعة تنظيف', 5, 32),
      ],
    },
  ],
  finance: [
    {
      title: text('Accounting software seats', 'مستخدمون إضافيون لبرنامج المحاسبة'),
      reason: text(
        'Two new colleagues need access before the end of the quarter.',
        'يحتاج زميلان جديدان إلى صلاحية الدخول قبل نهاية الربع.',
      ),
      supplier: 'Signalpost Software',
      items: [item('Annual seat', 'مستخدم سنوي', 2, 540)],
    },
    {
      title: text('Annual audit support', 'دعم المراجعة السنوية'),
      reason: text(
        'The auditors need the documents two weeks earlier this year.',
        'يحتاج المدققون إلى المستندات قبل موعدها بأسبوعين هذا العام.',
      ),
      supplier: 'Ledger & Lane',
      items: [item('Consulting day', 'يوم استشارة', 7, 890)],
    },
    {
      title: text('Document scanner', 'ماسح مستندات'),
      reason: text(
        'Invoices on paper are still scanned one page at a time.',
        'ما زالت الفواتير الورقية تُمسح صفحة صفحة.',
      ),
      supplier: 'Fjord Supply',
      items: [item('Scanner', 'ماسح ضوئي', 1, 729)],
    },
    {
      title: text('Tax update course', 'دورة تحديثات الضرائب'),
      reason: text(
        'The reporting rules change at the start of next year.',
        'تتغير قواعد الإفصاح مع بداية العام المقبل.',
      ),
      supplier: 'Ledger & Lane',
      items: [item('Course place', 'مقعد في الدورة', 3, 420)],
    },
    {
      title: text('Fireproof cabinet', 'خزانة مقاومة للحريق'),
      reason: text(
        'Signed contracts must be stored safely for ten years.',
        'يجب حفظ العقود الموقعة بأمان لمدة عشر سنوات.',
      ),
      supplier: 'Oakline Furniture',
      items: [item('Cabinet', 'خزانة', 1, 1840)],
    },
    {
      title: text('Reporting tool', 'أداة تقارير'),
      reason: text(
        'Monthly reports are still copied together by hand.',
        'ما زالت التقارير الشهرية تُجمع يدويًا.',
      ),
      supplier: 'Signalpost Software',
      items: [item('Annual subscription', 'اشتراك سنوي', 1, 1680)],
    },
  ],
}

export const REJECTION_REASONS: readonly LocalizedText[] = [
  text(
    'The budget for this quarter is used up. Please ask again next quarter.',
    'ميزانية هذا الربع استُنفدت. يُرجى إعادة الطلب في الربع المقبل.',
  ),
  text(
    'We already have a contract with another supplier for this.',
    'لدينا عقد قائم مع مورّد آخر لهذا الغرض.',
  ),
  text(
    'The storage room still has unused stock.',
    'ما زال لدينا مخزون غير مستخدم في المستودع.',
  ),
]

export const CHANGES_NOTE = text(
  'Please add a second quote and explain the quantity.',
  'يُرجى إضافة عرض سعر ثانٍ وتوضيح سبب الكمية.',
)

export const COMMENTS: readonly LocalizedText[] = [
  text(
    'The supplier can deliver within two weeks.',
    'يستطيع المورّد التسليم خلال أسبوعين.',
  ),
  text('Is this price still valid?', 'هل ما زال هذا السعر ساريًا؟'),
  text('Thank you, this helps us a lot.', 'شكرًا، هذا يساعدنا كثيرًا.'),
]
