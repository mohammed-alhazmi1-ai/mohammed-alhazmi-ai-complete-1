import { promises as fs } from 'fs'
import path from 'path'
import { prisma } from '@/lib/prisma'

export type KnowledgeItem = {
  id: string
  title: string
  keywords: string[]
  answer: string
  links?: { label: string; href: string }[]
  /** روابط وسائط تظهر في الرد */
  imageUrl?: string
  videoUrl?: string
  enabled: boolean
  priority: number
}

export type AssistantConfig = {
  name: string
  welcome: string
  fallback: string
  personality: string
  enabled: boolean
  /** استخدام نموذج صغير لإعادة صياغة الرد عند وجود مفتاح */
  useSmallModel: boolean
  items: KnowledgeItem[]
  updatedAt?: string
}

const FILE = path.join(process.cwd(), 'data', 'platform-assistant.json')
const KNOWLEDGE_DIR = path.join(process.cwd(), 'data', 'renas-knowledge')
const SETTING_KEY = 'platform_assistant'

/** مرادفات عربية لتحسين دقة البحث */
const SYNONYMS: Record<string, string[]> = {
  صور: ['صورة', 'تصميم', 'شعار', 'لوجو', 'بوست', 'image', 'logo'],
  فيديو: ['مقطع', 'فيلم', 'ريلز', 'video', 'clip'],
  موسيقى: ['اغنية', 'شيلة', 'زفة', 'نغمة', 'صوت', 'music', 'song'],
  رصيد: ['ريمو', 'remo', 'نقاط', 'credit', 'credits', 'رصيدي'],
  خطة: ['باقة', 'اشتراك', 'plan', 'pro', 'مجاني'],
  دفع: ['شحن', 'جيب', 'بينانس', 'تحويل', 'ايداع', 'payment'],
  دعم: ['مساعدة', 'مشكلة', 'خطأ', 'support', 'تواصل'],
  حساب: ['تسجيل', 'دخول', 'login', 'register', 'كلمة المرور'],
  برمجة: ['كود', 'موقع', 'تطبيق', 'code', 'html', 'react'],
  هدية: ['كود', 'قسيمة', 'gift', 'كوبون'],
}

const DEFAULT_ITEMS: KnowledgeItem[] = [
  {
    id: 'about',
    title: 'عن المنصة',
    keywords: ['منصة', 'خدمات', 'ايش', 'ما هي', 'تعريف'],
    answer:
      'منصة محمد الحزمي تقدّم توليد الصور والفيديو والموسيقى والبرمجة والدردشة. الرصيد بوحدة REMO من لوحة المستخدم.',
    links: [{ label: 'لوحة المستخدم', href: '/dashboard' }],
    enabled: true,
    priority: 10,
  },
  {
    id: 'images',
    title: 'الصور',
    keywords: ['صور', 'صورة', 'شعار', 'لوجو', 'تصميم'],
    answer:
      'افتح قسم الصور، اكتب وصفاً واضحاً أو اختر قالباً، ثم ولّد. التكلفة تُخصم من REMO.',
    links: [{ label: 'فتح الصور', href: '/dashboard/images' }],
    imageUrl: '',
    enabled: true,
    priority: 20,
  },
  {
    id: 'video',
    title: 'الفيديو',
    keywords: ['فيديو', 'مقطع', 'ريلز'],
    answer: 'من قسم الفيديو اكتب فكرة المقطع أو السيناريو ثم اضغط توليد.',
    links: [{ label: 'فتح الفيديو', href: '/dashboard/video' }],
    videoUrl: '',
    enabled: true,
    priority: 20,
  },
  {
    id: 'plans',
    title: 'الخطط والرصيد',
    keywords: ['خطة', 'باقة', 'رصيد', 'ريمو', 'سعر', 'اشتراك'],
    answer:
      'عند نفاد الرصيد تظهر الباقات. الشحن من صفحة الفوترة حسب الطرق المفعّلة (مثل محفظة جيب).',
    links: [
      { label: 'الخطط', href: '/dashboard/plans' },
      { label: 'الشحن', href: '/dashboard/billing' },
    ],
    enabled: true,
    priority: 15,
  },
  {
    id: 'support',
    title: 'الدعم',
    keywords: ['دعم', 'مساعدة', 'مشكلة', 'خطأ'],
    answer: 'للدعم راجع صفحة اتصل بنا أو واتساب المالك مع وصف المشكلة.',
    links: [{ label: 'اتصل بنا', href: '/contact' }],
    enabled: true,
    priority: 30,
  },
]

const LOCAL_ITEMS: KnowledgeItem[] = [
  { id: 'science-local', title: 'العلوم', keywords: ['علوم', 'علم', 'فيزياء', 'كيمياء', 'احياء', 'فضاء', 'رياضيات'], answer: 'أستطيع شرح المفاهيم العلمية خطوة بخطوة وبأسلوب مبسّط، مع التفريق بين الحقيقة العلمية والفرضية. للسؤال عن نتيجة حديثة أو اكتشاف جديد سأبحث في الويب وأرفق المصادر.', enabled: true, priority: 5 },
  { id: 'technology-local', title: 'التكنولوجيا', keywords: ['تقنية', 'تكنولوجيا', 'برمجة', 'ذكاء اصطناعي', 'حاسوب', 'جوال', 'امن سيبراني'], answer: 'أساعدك في فهم التقنيات والبرمجة والذكاء الاصطناعي والأمن الرقمي، ويمكنني تفكيك المشكلة إلى خطوات عملية وأمثلة. المعلومات المتغيرة مثل الإصدارات والأسعار أتحقق منها عبر الويب.', enabled: true, priority: 5 },
  { id: 'literature-local', title: 'الأدب واللغة', keywords: ['ادب', 'شعر', 'رواية', 'لغة', 'نحو', 'كتابة', 'ترجمة'], answer: 'يمكنني مناقشة الأدب واللغة، تحليل نص أو قصيدة، تحسين الصياغة، وتقديم أفكار للكتابة مع احترام حقوق المؤلف وعدم اختلاق اقتباسات.', enabled: true, priority: 5 },
  { id: 'sports-local', title: 'الرياضة', keywords: ['رياضة', 'كرة', 'دوري', 'لاعب', 'مباراة', 'تمرين'], answer: 'أستطيع شرح قواعد الرياضات وتقديم معلومات تدريبية عامة. نتائج المباريات والانتقالات والأخبار الرياضية تتغير، لذلك أبحث عنها في الويب عند السؤال عنها.', enabled: true, priority: 5 },
  { id: 'health-local', title: 'الصحة', keywords: ['صحة', 'مرض', 'اعراض', 'دواء', 'غذاء', 'طبي', 'طبيب'], answer: 'أقدم معلومات صحية عامة وتثقيفية، لكنني لا أشخّص ولا أستبدل الطبيب. في الأعراض الشديدة أو الطارئة تواصل فوراً مع الطوارئ أو طبيب مؤهل، وسأذكر المصادر عند البحث.', enabled: true, priority: 5 },
  { id: 'daily-local', title: 'الدردشة اليومية', keywords: ['كيف حالك', 'صباح', 'مساء', 'شكرا', 'نصيحة', 'فضفضة', 'دردشة'], answer: 'أنا ريناس، مساعدة ودودة للحوار والتفكير وتنظيم الأفكار. تحدث معي بحرية، وسأحافظ على سياق المحادثة وأجيب بأدب ووضوح.', enabled: true, priority: 5 },
  { id: 'math-basics', title: 'الرياضيات التطبيقية', keywords: ['معادلة', 'نسبة', 'احسب', 'تفاضل', 'تكامل', 'احتمال', 'جبر', 'هندسة'], answer: 'أحل المسائل الرياضية خطوة بخطوة: أحدد المعطيات، أختار القاعدة المناسبة، أعوّض القيم، ثم أراجع النتيجة. أستطيع شرح الجبر والهندسة والاحتمالات والتفاضل والتكامل بلغة مبسطة.', enabled: true, priority: 6 },
  { id: 'programming-basics', title: 'أساسيات البرمجة', keywords: ['متغير', 'دالة', 'حلقة', 'شرط', 'جافاسكربت', 'بايثون', 'برمجة', 'خوارزمية'], answer: 'في البرمجة يُخزّن المتغير قيمة، وتنفّذ الدالة مهمة قابلة لإعادة الاستخدام، وتكرر الحلقة خطوات، وينفذ الشرط مساراً حسب تحقق منطق معين. أستطيع تحويل الفكرة إلى مثال Python أو JavaScript وشرحها سطراً سطراً.', enabled: true, priority: 6 },
  { id: 'ai-basics', title: 'الذكاء الاصطناعي', keywords: ['تعلم آلي', 'نموذج لغوي', 'شبكة عصبية', 'ذكاء اصطناعي', 'تدريب', 'بيانات', 'روبوت'], answer: 'الذكاء الاصطناعي مجال لبناء أنظمة تتعلم الأنماط أو تنفذ مهاماً معرفية. النموذج اللغوي يتعلم من نصوص كثيرة، والاسترجاع المعزز بالمعرفة يضيف مصادر خارجية، أما النموذج المحلي فيعمل على جهاز أو خادم يملكه المستخدم دون إرسال البيانات إلى مزود خارجي.', enabled: true, priority: 6 },
  { id: 'writing-local', title: 'الكتابة والتحرير', keywords: ['اكتب', 'صغ', 'حرر', 'مقال', 'رسالة', 'سيرة', 'مقدمة', 'قصة'], answer: 'أساعد في التخطيط والكتابة والتحرير: أحدد الهدف والجمهور، أبني مخططاً، أكتب مسودة واضحة، ثم أراجع الأسلوب والنحو والاتساق. يمكنني تغيير النبرة إلى رسمية أو تسويقية أو ودية.', enabled: true, priority: 6 },
  { id: 'sports-local', title: 'التدريب الرياضي', keywords: ['لياقة', 'تمرين', 'عضلات', 'جري', 'كرة قدم', 'تغذية رياضية', 'مباراة'], answer: 'أقدم إرشادات رياضية عامة مثل الإحماء والتدرج والراحة والترطيب وتسجيل التقدم. لا أستبدل المدرب أو الطبيب، ونتائج المباريات والانتقالات الرياضية معلومات متغيرة أبحث عنها في الويب.', enabled: true, priority: 6 },
  { id: 'health-safety', title: 'السلامة الصحية', keywords: ['ضغط', 'سكر', 'حمى', 'صداع', 'اسعاف', 'طوارئ', 'جرعة', 'تشخيص'], answer: 'المعلومات الصحية هنا تثقيفية وليست تشخيصاً أو وصفة علاج. لا تغيّر دواءً أو جرعة دون طبيب. عند ألم شديد أو ضيق تنفس أو فقدان وعي أو أعراض طارئة، اطلب خدمات الطوارئ فوراً.', enabled: true, priority: 7 },
  { id: 'productivity-local', title: 'الإنتاجية وتنظيم الوقت', keywords: ['وقت', 'مهام', 'تخطيط', 'انتاجية', 'هدف', 'دراسة', 'جدول'], answer: 'للتنظيم: اكتب النتيجة المطلوبة، قسّمها إلى خطوات صغيرة، رتبها حسب الأهمية، حدّد فترة تركيز قصيرة، ثم راجع ما أُنجز. أستطيع إعداد خطة يومية أو أسبوعية تناسب ظروفك.', enabled: true, priority: 5 },
  { id: 'privacy-local', title: 'الأمان والخصوصية', keywords: ['خصوصية', 'أمان', 'كلمة مرور', 'اختراق', 'تصيد', 'حماية', 'حساب'], answer: 'استخدم كلمة مرور طويلة وفريدة ومدير كلمات مرور، فعّل المصادقة متعددة العوامل، لا تشارك رموز التحقق، وتحقق من عنوان الموقع قبل تسجيل الدخول. لا أطلب منك إرسال أسرارك أو مفاتيح API في المحادثة.', enabled: true, priority: 6 },
]

const DEFAULT_CONFIG: AssistantConfig = {
  name: 'ريناس',
  welcome:
    'مرحباً، أنا ريناس. أساعدك في العلوم والتقنية والأدب والرياضة والصحة والدردشة اليومية، وأبحث في الويب تلقائياً عندما تحتاج الإجابة إلى معلومات غير موجودة لدي.',
  fallback:
    'لم أجد إجابة موثوقة في معرفتي المحلية، ولم تتوفر نتيجة بحث كافية الآن. أعد صياغة السؤال أو اطلب مني البحث في الويب مرة أخرى.',
  personality: 'أنا ريناس: مساعدة عربية مثقفة، لبقة، دقيقة، ودودة. أشرح ببساطة، أذكر حدود اليقين، لا أختلق المعلومات، وأستخدم البحث في الويب للمعلومات الحديثة أو غير المؤكدة.',
  enabled: true,
  useSmallModel: true,
  items: [...DEFAULT_ITEMS, ...LOCAL_ITEMS],
}

type KnowledgeFile = Omit<KnowledgeItem, 'enabled'> & { enabled?: boolean }

async function loadBundledKnowledge(): Promise<KnowledgeItem[]> {
  try {
    const names = (await fs.readdir(KNOWLEDGE_DIR)).filter((name) => name.endsWith('.json')).sort()
    const files = await Promise.all(
      names.map(async (name) => {
        try {
          const raw = await fs.readFile(path.join(KNOWLEDGE_DIR, name), 'utf8')
          const item = JSON.parse(raw) as KnowledgeFile
          if (!item.id || !item.title || !item.answer || !Array.isArray(item.keywords)) return null
          return { ...item, enabled: item.enabled !== false, priority: Number(item.priority || 5) } as KnowledgeItem
        } catch {
          return null
        }
      }),
    )
    return files.filter((item): item is KnowledgeItem => Boolean(item))
  } catch {
    return []
  }
}

function mergeKnowledgeItems(extra: KnowledgeItem[], dataItems: unknown): KnowledgeItem[] {
  const all = [...DEFAULT_ITEMS, ...LOCAL_ITEMS, ...extra, ...(Array.isArray(dataItems) ? dataItems : [])]
  return all.filter((item, index) => item && item.id && all.findIndex((candidate) => candidate?.id === item.id) === index)
}

async function searchWebFallback(query: string): Promise<{ text: string; links: { label: string; href: string }[] } | null> {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query.slice(0, 300))}`
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 PlatformAssistant/1.0' }, cache: 'no-store' })
    if (!res.ok) return null
    const html = await res.text()
    const rows: { text: string; href: string }[] = []
    const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?<a[^>]+class="result__snippet"[^>]*>([\s\S]*?)<\/a>/gi
    let match: RegExpExecArray | null
    const clean = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
    while ((match = re.exec(html)) && rows.length < 3) {
      const href = match[1]
      const title = clean(match[2])
      const snippet = clean(match[3])
      if (title && snippet && /^https?:\/\//i.test(href)) rows.push({ href, text: `${title}: ${snippet}` })
    }
    if (!rows.length) return null
    return {
      text: `لم أجد إجابة في قاعدة معرفة المنصة، فبحثت في الويب.\n\n${rows.map((r) => `• ${r.text}`).join('\n\n')}`,
      links: rows.map((r) => ({ label: r.text.split(':')[0].slice(0, 70), href: r.href })),
    }
  } catch {
    return null
  }
}

/**
 * محرك عصبي محلي اختياري عبر Ollama. لا يعتمد على أي مفتاح API.
 * يُفعّل فقط عند ضبط OLLAMA_BASE_URL أو LOCAL_LLM_BASE_URL.
 */
async function polishWithLocalModel(
  userMsg: string,
  baseAnswer: string,
  personality: string,
  history: { role: string; content: string }[] = [],
): Promise<string | null> {
  const baseUrl = (process.env.LOCAL_LLM_BASE_URL || process.env.OLLAMA_BASE_URL || '').trim().replace(/\/$/, '')
  const model = (process.env.LOCAL_LLM_MODEL || process.env.OLLAMA_MODEL || 'llama3.2:3b').trim()
  if (!baseUrl || !model) return null
  const context = history.slice(-8).map((item) => `${item.role}: ${item.content}`).join('\n')
  const system = `${personality || 'أنت ريناس، مساعدة عربية لبقة ومثقفة.'}
أجب بالعربية الواضحة، وحافظ على سياق الحوار. استخدم المادة المرجعية فقط، ولا تخترع حقائق.
إذا كانت المادة غير كافية فاذكر ذلك بوضوح.
السياق السابق:
${context || '(لا يوجد)'}
المادة المرجعية:
${baseAnswer}`
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 1800)
  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userMsg },
        ],
        options: { temperature: 0.35, num_predict: 500 },
      }),
      signal: controller.signal,
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => ({}))
    const text = data?.message?.content || data?.response || data?.choices?.[0]?.message?.content || ''
    return String(text).trim() || null
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

function normalize(s: string) {
  return (s || '')
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function expandTokens(msg: string): Set<string> {
  const n = normalize(msg)
  const out = new Set<string>()
  for (const w of n.split(' ')) {
    if (w.length >= 2) out.add(w)
  }
  // توسيع بالمرادفات
  for (const [root, list] of Object.entries(SYNONYMS)) {
    const all = [root, ...list].map(normalize)
    if (all.some((x) => n.includes(x) || out.has(x))) {
      all.forEach((x) => x.split(' ').forEach((t) => t.length >= 2 && out.add(t)))
    }
  }
  return out
}

export async function getAssistantConfig(): Promise<AssistantConfig> {
  const bundledKnowledge = await loadBundledKnowledge()
  try {
    const row = await prisma.setting.findUnique({ where: { key: SETTING_KEY } })
    const data = row?.value ? JSON.parse(row.value) : {}
    return {
      ...DEFAULT_CONFIG,
      ...data,
      items: mergeKnowledgeItems(bundledKnowledge, data.items),
    }
  } catch {
    try {
      const raw = await fs.readFile(FILE, 'utf8')
      const data = JSON.parse(raw)
      return {
        ...DEFAULT_CONFIG,
        ...data,
        items: mergeKnowledgeItems(bundledKnowledge, data.items),
      }
    } catch {
      return { ...DEFAULT_CONFIG, items: mergeKnowledgeItems(bundledKnowledge, []) }
    }
  }
}

export async function saveAssistantConfig(
  patch: Partial<AssistantConfig>
): Promise<AssistantConfig> {
  const cur = await getAssistantConfig()
  const next: AssistantConfig = {
    ...cur,
    ...patch,
    items: patch.items ?? cur.items,
    updatedAt: new Date().toISOString(),
  }
  await prisma.setting.upsert({
    where: { key: SETTING_KEY },
    create: { key: SETTING_KEY, value: JSON.stringify(next) },
    update: { value: JSON.stringify(next) },
  })
  return next
}

/** دقة بحث محسّنة: كلمات + مرادفات + عنوان + أولوية */
export function scoreItem(msg: string, item: KnowledgeItem): number {
  if (!item.enabled) return 0
  const msgTok = expandTokens(msg)
  const n = normalize(msg)
  let score = 0

  for (const kw of item.keywords || []) {
    const k = normalize(kw)
    if (!k) continue
    if (n.includes(k)) score += 5
    for (const part of k.split(' ')) {
      if (part.length >= 2 && msgTok.has(part)) score += 2
      if (part.length >= 2 && n.includes(part)) score += 1
    }
  }

  const title = normalize(item.title)
  if (title) {
    if (n.includes(title)) score += 4
    for (const t of title.split(' ')) {
      if (t.length >= 2 && msgTok.has(t)) score += 2
    }
  }

  // تداخل مع نص الجواب (خفيف)
  const ans = normalize(item.answer)
  let overlap = 0
  for (const t of Array.from(msgTok)) {
    if (t.length >= 3 && ans.includes(t)) overlap++
  }
  score += Math.min(overlap, 5) * 0.4
  score += (item.priority || 0) * 0.02
  return score
}

async function polishWithSmallModel(
  userMsg: string,
  baseAnswer: string,
  personality: string,
  history: { role: string; content: string }[] = []
): Promise<string | null> {
  const gemini = (process.env.GEMINI_API_KEY || '').trim()
  const openai = (process.env.OPENAI_API_KEY || '').trim()
  const context = history.slice(-8).map((item) => `${item.role}: ${item.content}`).join('\n')
  const system = `${personality || 'مساعد منصة عربي واضح.'}
أنت مساعد لغوي حواري. أجب بالعربية الواضحة وبشكل مباشر، وحافظ على سياق المحادثة.
لا تخترع أسعاراً أو ميزات أو حقائق غير موجودة في المادة المرجعية. إذا لم تكفِ المادة، صرّح بذلك بوضوح.
السياق السابق:
${context || '(لا يوجد)'}
المادة المرجعية أو نتائج البحث:
${baseAnswer}`

  try {
    if (gemini) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${gemini}`
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `سؤال المستخدم: ${userMsg}\n\n${system}` }],
            },
          ],
          generationConfig: { maxOutputTokens: 400, temperature: 0.4 },
        }),
      })
      const data = await res.json().catch(() => ({}))
      const text =
        data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ||
        ''
      if (text.trim()) return text.trim()
    }
    if (openai) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openai}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.4,
          max_tokens: 400,
          messages: [
            { role: 'system', content: system },
            { role: 'user', content: userMsg },
          ],
        }),
      })
      const data = await res.json().catch(() => ({}))
      const text = data?.choices?.[0]?.message?.content
      if (text?.trim()) return text.trim()
    }
  } catch {
    /* تجاهل — نرجع الرد المحلي */
  }
  return null
}

export async function replyOpen(
  message: string,
  history: { role: string; content: string }[] = []
): Promise<{
  text: string
  matchedIds: string[]
  links: { label: string; href: string }[]
  imageUrl?: string
  videoUrl?: string
  engine: string
}> {
  const cfg = await getAssistantConfig()
  if (!cfg.enabled) {
    return {
      text: 'المساعد متوقف مؤقتاً.',
      matchedIds: [],
      links: [],
      engine: 'off',
    }
  }

  const msg = (message || '').trim()
  if (!msg) {
    return {
      text: cfg.welcome,
      matchedIds: [],
      links: [],
      engine: 'welcome',
    }
  }

  if (/^(السلام|مرحبا|مرحباً|هلا|hi|hello|سلام)[\s!.]*$/i.test(msg)) {
    return {
      text: cfg.welcome,
      matchedIds: [],
      links: [],
      engine: 'greeting',
    }
  }

  // الأسئلة المحددة عن أشخاص أو أحداث أو معلومات متغيرة تحتاج مصدراً حديثاً.
  // نبدأ بالمعالجة المحلية دائماً، ثم نستخدم الويب فقط عندما لا تكفيها.
  const asksForSpecificFact = /^(من هو|من هي|ما هو|ما هي|ماذا|كيف|لماذا|متى|أين|هل|كم|who|what|how|why|when|where|is|are)\b/i.test(normalize(msg))
  if (asksForSpecificFact && !/رصيد|خطة|اشتراك|صور|فيديو|موسيقى|دعم|حساب/.test(normalize(msg))) {
    const web = await searchWebFallback(msg)
    if (web) {
      const localPolished = await polishWithLocalModel(msg, web.text, cfg.personality, history)
      const polished = localPolished || await polishWithSmallModel(msg, web.text, cfg.personality, history)
      return { text: polished || web.text, matchedIds: [], links: web.links, engine: localPolished ? 'web-search+local-neural' : polished ? 'web-search+model' : 'local+web-search' }
    }
  }

  const ranked = [...cfg.items]
    .map((it) => ({ it, score: scoreItem(msg, it) }))
    .filter((x) => x.score >= 2.5)
    .sort((a, b) => b.score - a.score)

  if (!ranked.length) {
    const web = await searchWebFallback(msg)
    if (web) {
      const localPolished = await polishWithLocalModel(msg, web.text, cfg.personality, history)
      const polished = localPolished || await polishWithSmallModel(msg, web.text, cfg.personality, history)
      return { text: polished || web.text, matchedIds: [], links: web.links, engine: localPolished ? 'web-search+local-neural' : polished ? 'web-search+model' : 'local+web-search' }
    }
    const localFallback = await polishWithLocalModel(msg, cfg.fallback, cfg.personality, history)
    if (localFallback) return { text: localFallback, matchedIds: [], links: [], engine: 'local-neural-fallback' }
    const modelAnswer = await polishWithSmallModel(msg, cfg.fallback, cfg.personality, history)
    if (modelAnswer) return { text: modelAnswer, matchedIds: [], links: [], engine: 'model-fallback' }
    return {
      text: cfg.fallback,
      matchedIds: [],
      links: [
        { label: 'لوحة المستخدم', href: '/dashboard' },
        { label: 'اتصل بنا', href: '/contact' },
      ],
      engine: 'fallback',
    }
  }

  const top = ranked.slice(0, 2)
  const ids = top.map((x) => x.it.id)
  const links: { label: string; href: string }[] = []
  let imageUrl = ''
  let videoUrl = ''
  const answers: string[] = []

  for (const { it } of top) {
    answers.push(it.answer)
    for (const l of it.links || []) {
      if (!links.some((x) => x.href === l.href)) links.push(l)
    }
    if (it.imageUrl && !imageUrl) imageUrl = it.imageUrl
    if (it.videoUrl && !videoUrl) videoUrl = it.videoUrl
  }

  let text = answers.join('\n\n')
  let engine = 'knowledge'

  const localPolished = await polishWithLocalModel(msg, text, cfg.personality, history)
  if (localPolished) {
    text = localPolished
    engine = 'knowledge+local-neural'
  }

  // نموذج خارجي اختياري لإعادة الصياغة عند عدم توفر المحرك المحلي.
  if (!localPolished && cfg.useSmallModel) {
    const polished = await polishWithSmallModel(msg, text, cfg.personality, history)
    if (polished) {
      text = polished
      engine = 'knowledge+small-model'
    }
  }

  if (!cfg.useSmallModel || engine === 'knowledge') {
    text += '\n\nهل تريد تفصيلاً أكثر؟ اكتب بحرية.'
  }

  return {
    text,
    matchedIds: ids,
    links,
    imageUrl: imageUrl || undefined,
    videoUrl: videoUrl || undefined,
    engine,
  }
}
