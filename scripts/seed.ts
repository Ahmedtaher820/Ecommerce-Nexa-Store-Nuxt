import { resolve } from 'node:path'
import { existsSync, readFileSync } from 'node:fs'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/libsql'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import * as schema from '../server/database/schema'
import {
  ALL_PERMISSION_KEYS,
  ROLE_PERMISSION_MAP
} from '../server/constants/permissions'
import {
  createAppLibsqlClient,
  getDatabaseUrl,
  isRemoteDatabaseUrl
} from '../server/database/connection'

/**
 * @description Load .env key/value pairs into process.env when missing
 * @returns {void}
 */
function loadDotEnv() {
  const envPath = resolve(process.cwd(), '.env')
  if (!existsSync(envPath)) return
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const idx = trimmed.indexOf('=')
    if (idx === -1) continue
    const key = trimmed.slice(0, idx)
    const value = trimmed.slice(idx + 1)
    if (!process.env[key]) process.env[key] = value
  }
}

loadDotEnv()

const databaseUrl = getDatabaseUrl()
const client = createAppLibsqlClient(databaseUrl)
const db = drizzle(client, { schema })

const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@nexa.local'
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin123!'
const customerEmail = process.env.SEED_CUSTOMER_EMAIL || 'customer@nexa.local'
const customerPassword = process.env.SEED_CUSTOMER_PASSWORD || 'Customer123!'

/**
 * @description Generate a UUID
 * @returns {string}
 */
function id() {
  return randomUUID()
}

const categoryDefs = [
  { slug: 'women', nameEn: 'Women', nameAr: 'نساء', sortOrder: 1 },
  { slug: 'men', nameEn: 'Men', nameAr: 'رجال', sortOrder: 2 },
  { slug: 'accessories', nameEn: 'Accessories', nameAr: 'إكسسوارات', sortOrder: 3 },
  { slug: 'beauty', nameEn: 'Beauty & Care', nameAr: 'الجمال والعناية', sortOrder: 4 },
  { slug: 'home', nameEn: 'Home & Living', nameAr: 'المنزل والمعيشة', sortOrder: 5 },
  { slug: 'shoes', nameEn: 'Shoes', nameAr: 'أحذية', sortOrder: 6 },
  { slug: 'bags', nameEn: 'Bags', nameAr: 'حقائب', sortOrder: 7 },
  { slug: 'jewelry', nameEn: 'Jewelry', nameAr: 'مجوهرات', sortOrder: 8 }
]

const PRODUCT_COUNT = 64

const brandDefs = [
  { en: 'Nexa', ar: 'نيكسـا' },
  { en: 'Atelier Luna', ar: 'أتيليه لونا' },
  { en: 'Maison Qamar', ar: 'ميزون قمر' },
  { en: 'Sahara Line', ar: 'خط الصحراء' },
  { en: 'Riyadh Atelier', ar: 'أتيليه الرياض' },
  { en: 'Noor Collective', ar: 'مجموعة نور' }
]

const productCatalog: Array<{
  nameEn: string
  nameAr: string
  descEn: string
  descAr: string
  materialEn: string
  materialAr: string
}> = [
  {
    nameEn: 'Silk Blouse',
    nameAr: 'بلوزة حريرية',
    descEn: 'Fluid silk with a relaxed drape and mother-of-pearl buttons for understated evenings.',
    descAr: 'حرير انسيابي بقصة مريحة وأزرار عاجية لأمسيات هادئة الأناقة.',
    materialEn: 'Mulberry silk',
    materialAr: 'حرير توت'
  },
  {
    nameEn: 'Linen Trousers',
    nameAr: 'بنطلون كتان',
    descEn: 'Breathable wide-leg linen tailored for warm Gulf afternoons.',
    descAr: 'كتان واسع مريح مفصل لأجواء الخليج الدافئة.',
    materialEn: 'European linen',
    materialAr: 'كتان أوروبي'
  },
  {
    nameEn: 'Cashmere Sweater',
    nameAr: 'كنزة كشمير',
    descEn: 'Featherweight cashmere knit with ribbed cuffs in sand and charcoal.',
    descAr: 'كشمير خفيف بحياكات ضيقة بألوان الرمال والفحمي.',
    materialEn: 'Grade-A cashmere',
    materialAr: 'كشمير فاخر'
  },
  {
    nameEn: 'Tailored Blazer',
    nameAr: 'بليزر مفصل',
    descEn: 'Structured shoulders and soft canvas lining for boardroom to gallery.',
    descAr: 'أكتاف مبنية وبطانة ناعمة من المكتب إلى المعرض.',
    materialEn: 'Wool blend',
    materialAr: 'خليط صوف'
  },
  {
    nameEn: 'Cotton Shirt',
    nameAr: 'قميص قطني',
    descEn: 'Crisp organic cotton with a curved hem and concealed placket.',
    descAr: 'قطن عضوي نقي بحافة منحنية وأزرار مخفية.',
    materialEn: 'Organic cotton',
    materialAr: 'قطن عضوي'
  },
  {
    nameEn: 'Wool Coat',
    nameAr: 'معطف صوف',
    descEn: 'Double-breasted wool coat in deep charcoal with horn buttons.',
    descAr: 'معطف صوف بصفي أزرار وأزرار قرن طبيعي.',
    materialEn: 'Italian wool',
    materialAr: 'صوف إيطالي'
  },
  {
    nameEn: 'Classic Watch',
    nameAr: 'ساعة كلاسيكية',
    descEn: 'Minimal dial, tan leather strap, sapphire crystal.',
    descAr: 'قرص بسيط، سوار جلد بُنّي، زجاج ياقوتي.',
    materialEn: 'Stainless steel & leather',
    materialAr: 'فولاذ وجلد'
  },
  {
    nameEn: 'Leather Belt',
    nameAr: 'حزام جلد',
    descEn: 'Vegetable-tanned leather belt with brushed brass buckle.',
    descAr: 'جلد دبغ نباتي مع إبزيم نحاسي مصقول.',
    materialEn: 'Full-grain leather',
    materialAr: 'جلد كامل'
  },
  {
    nameEn: 'Gold Hoops',
    nameAr: 'حلق ذهبي',
    descEn: 'Medium hoops in 18k gold vermeil with soft satin finish.',
    descAr: 'حلق متوسط بلمسة ذهبية مطفية بلمعة حريرية.',
    materialEn: 'Gold vermeil',
    materialAr: 'ذهب مطلي'
  },
  {
    nameEn: 'Ceramic Vase',
    nameAr: 'مزهرية سيراميك',
    descEn: 'Hand-glazed ceramic vase in cream with subtle speckle.',
    descAr: 'سيراميك يدوي الطلاء بلون كريمي ونقش خفيف.',
    materialEn: 'Stoneware ceramic',
    materialAr: 'سيراميك حجري'
  },
  {
    nameEn: 'Scented Candle',
    nameAr: 'شمعة معطرة',
    descEn: 'Oud and amber candle poured in reusable sand-toned glass.',
    descAr: 'شمعة عود وعنبر في وعاء زجاجي قابل لإعادة الاستخدام.',
    materialEn: 'Soy wax blend',
    materialAr: 'شمع صويا'
  },
  {
    nameEn: 'Face Serum',
    nameAr: 'سيروم للوجه',
    descEn: 'Hydrating serum with niacinamide and desert rose extract.',
    descAr: 'سيروم مرطب بنياسيناميد ومستخلص ورد الصحراء.',
    materialEn: 'Clean skincare',
    materialAr: 'عناية نقية'
  },
  {
    nameEn: 'Body Oil',
    nameAr: 'زيت للجسم',
    descEn: 'Lightweight body oil with argan and damask rose.',
    descAr: 'زيت خفيف بالأرغان والورد الدمشقي.',
    materialEn: 'Botanical oils',
    materialAr: 'زيوت نباتية'
  },
  {
    nameEn: 'Leather Sneakers',
    nameAr: 'سنيكرز جلد',
    descEn: 'Low-profile leather sneakers with gum sole and padded collar.',
    descAr: 'سنيكرز جلد منخفضة بنعل مطاطي وحافة مبطنة.',
    materialEn: 'Calf leather',
    materialAr: 'جلد عجل'
  },
  {
    nameEn: 'Suede Loafers',
    nameAr: 'حذاء شمواه',
    descEn: 'Soft suede loafers with hand-stitched apron toe.',
    descAr: 'حذاء شمواه بمقدمة مخيطة يدوياً.',
    materialEn: 'Italian suede',
    materialAr: 'شمواه إيطالي'
  },
  {
    nameEn: 'Crossbody Bag',
    nameAr: 'حقيبة كروس',
    descEn: 'Compact crossbody in pebbled leather with adjustable strap.',
    descAr: 'حقيبة كروس جلد محبب بحزام قابل للتعديل.',
    materialEn: 'Pebbled leather',
    materialAr: 'جلد محبب'
  },
  {
    nameEn: 'Tote Bag',
    nameAr: 'حقيبة توت',
    descEn: 'Structured tote with interior zip pocket and tan piping.',
    descAr: 'توت مبنية بجيب داخلي سحاب وتطريز بُني.',
    materialEn: 'Saffiano leather',
    materialAr: 'جلد سافيانو'
  },
  {
    nameEn: 'Pearl Necklace',
    nameAr: 'عقد لؤلؤ',
    descEn: 'Freshwater pearls on silk thread with magnetic clasp.',
    descAr: 'لؤلؤ مائي على خيط حرير بقفل مغناطيسي.',
    materialEn: 'Freshwater pearl',
    materialAr: 'لؤلؤ مائي'
  },
  {
    nameEn: 'Bracelet Set',
    nameAr: 'طقم أساور',
    descEn: 'Stack of three bronze-toned bangles with hammered texture.',
    descAr: 'مجموعة ثلاث أساور برونزية بملمس مطروق.',
    materialEn: 'Brass alloy',
    materialAr: 'سبيكة نحاسية'
  },
  {
    nameEn: 'Evening Clutch',
    nameAr: 'كلاتش سهرة',
    descEn: 'Slim satin clutch with magnetic frame and chain strap.',
    descAr: 'كلاتش ساتان رفيع بإطار مغناطيسي وسلسلة.',
    materialEn: 'Silk satin',
    materialAr: 'ساتان حرير'
  },
  {
    nameEn: 'Midi Dress',
    nameAr: 'فستان ميدي',
    descEn: 'Bias-cut midi in sand hue with side slit.',
    descAr: 'فستان ميدي بقصة مائلة بلون رملي وفتحة جانبية.',
    materialEn: 'Viscose blend',
    materialAr: 'خليط فيسكوز'
  },
  {
    nameEn: 'Wide Pants',
    nameAr: 'بنطلون واسع',
    descEn: 'High-waist wide pants with pressed crease and side pockets.',
    descAr: 'بنطلون واسع بخصر عالٍ وطية أمامية وجيوب جانبية.',
    materialEn: 'Wool twill',
    materialAr: 'صوف تويل'
  },
  {
    nameEn: 'Knit Cardigan',
    nameAr: 'كارديجان',
    descEn: 'Open-front cardigan in oatmeal knit with patch pockets.',
    descAr: 'كارديجان مفتوح بحياكة شوفان وجيوب رقعة.',
    materialEn: 'Merino wool',
    materialAr: 'صوف ميرينو'
  },
  {
    nameEn: 'Oxford Shirt',
    nameAr: 'قميص أكسفورد',
    descEn: 'Relaxed oxford with button-down collar and barrel cuffs.',
    descAr: 'أكسفورد مريح بياقة مثبتة وأساور أسطوانية.',
    materialEn: 'Oxford cotton',
    materialAr: 'قطن أكسفورد'
  },
  {
    nameEn: 'Chino Shorts',
    nameAr: 'شورت تشينو',
    descEn: 'Mid-length chino shorts with tonal stitching.',
    descAr: 'شورت تشينو بطول متوسط وتطريز بلون واحد.',
    materialEn: 'Stretch cotton',
    materialAr: 'قطن مرن'
  },
  {
    nameEn: 'Denim Jacket',
    nameAr: 'جاكيت دنيم',
    descEn: 'Washed denim jacket with bronze hardware.',
    descAr: 'جاكيت دنيم مغسول بقطع معدنية برونزية.',
    materialEn: 'Japanese denim',
    materialAr: 'دنيم ياباني'
  },
  {
    nameEn: 'Aviator Sunglasses',
    nameAr: 'نظارة طيار',
    descEn: 'Polarized aviators with gradient lenses and tan temples.',
    descAr: 'نظارة طيار مع عدسات متدرجة وذراعين بُنيين.',
    materialEn: 'Acetate & metal',
    materialAr: 'أسيتات ومعدن'
  },
  {
    nameEn: 'Silk Scarf',
    nameAr: 'وشاح حرير',
    descEn: 'Square silk scarf with abstract desert print.',
    descAr: 'وشاح حرير مربع بطباعة صحراوية تجريدية.',
    materialEn: 'Silk twill',
    materialAr: 'حرير تويل'
  },
  {
    nameEn: 'Desk Lamp',
    nameAr: 'مصباح مكتب',
    descEn: 'Adjustable brass desk lamp with linen shade.',
    descAr: 'مصباح مكتب نحاسي قابل للتوجيه بظلة كتان.',
    materialEn: 'Brass & linen',
    materialAr: 'نحاس وكتان'
  },
  {
    nameEn: 'Throw Blanket',
    nameAr: 'بطانية',
    descEn: 'Woven throw in cream and charcoal herringbone.',
    descAr: 'بطانية منسوجة بنمط عظم السمك كريمي وفحمي.',
    materialEn: 'Cotton weave',
    materialAr: 'قطن منسوج'
  },
  {
    nameEn: 'Night Cream',
    nameAr: 'كريم ليلي',
    descEn: 'Rich night cream with shea butter and retinol complex.',
    descAr: 'كريم ليلي غني بزبدة الشيا ومركب ريتينول.',
    materialEn: 'Dermatologist tested',
    materialAr: 'مختبر جلدياً'
  },
  {
    nameEn: 'Hand Cream',
    nameAr: 'كريم يدين',
    descEn: 'Non-greasy hand cream with pomegranate and vitamin E.',
    descAr: 'كريم يدين غير دهني بالرمان وفيتامين E.',
    materialEn: 'Vegan formula',
    materialAr: 'تركيبة نباتية'
  },
  {
    nameEn: 'Ankle Boots',
    nameAr: 'بوت كاحل',
    descEn: 'Chelsea ankle boots in polished leather with elastic gusset.',
    descAr: 'بوت تشيلسي جلد مصقول بحافة مطاطية.',
    materialEn: 'Polished leather',
    materialAr: 'جلد مصقول'
  },
  {
    nameEn: 'Canvas Slides',
    nameAr: 'سلايدز قماش',
    descEn: 'Minimal slides with contoured footbed and canvas upper.',
    descAr: 'سلايدز بسيطة بقاعدة مريحة وجزء علوي قماشي.',
    materialEn: 'Canvas & EVA',
    materialAr: 'قماش وEVA'
  },
  {
    nameEn: 'Mini Backpack',
    nameAr: 'حقيبة ظهر صغيرة',
    descEn: 'Compact backpack with suede base and top zip.',
    descAr: 'حقيبة ظهر صغيرة بقاعدة شمواه وسحاب علوي.',
    materialEn: 'Nylon & suede',
    materialAr: 'نايلون وشمواه'
  },
  {
    nameEn: 'Bucket Bag',
    nameAr: 'حقيبة باكيت',
    descEn: 'Drawstring bucket bag with interior organizer sleeve.',
    descAr: 'حقيبة باكيت برباط وجيب تنظيم داخلي.',
    materialEn: 'Smooth leather',
    materialAr: 'جلد ناعم'
  },
  {
    nameEn: 'Signet Ring',
    nameAr: 'خاتم',
    descEn: 'Oval signet ring in brushed gold with engraved initial.',
    descAr: 'خاتم بيضاوي ذهبي مصقول بحرف محفور.',
    materialEn: 'Gold-plated silver',
    materialAr: 'فضة مطلية ذهباً'
  },
  {
    nameEn: 'Drop Earrings',
    nameAr: 'أقراط متدلية',
    descEn: 'Linear drop earrings with onyx bead and gold hook.',
    descAr: 'أقراط متدلية بخرزة أونيكس وخطاف ذهبي.',
    materialEn: 'Onyx & gold',
    materialAr: 'أونيكس وذهب'
  },
  {
    nameEn: 'Elegant Handbag',
    nameAr: 'حقيبة أنيقة',
    descEn: 'Top-handle bag in ivory leather with structured silhouette.',
    descAr: 'حقيبة بمقبض علوي جلد عاجي بقصة مبنية.',
    materialEn: 'Calfskin',
    materialAr: 'جلد عجل'
  },
  {
    nameEn: 'Travel Wallet',
    nameAr: 'محفظة سفر',
    descEn: 'Zip travel wallet with passport slot and card sleeves.',
    descAr: 'محفظة سفر بسحاب وجيب جواز وبطاقات.',
    materialEn: 'Grain leather',
    materialAr: 'جلد محبب'
  },
  {
    nameEn: 'Pleated Skirt',
    nameAr: 'تنورة مطوية',
    descEn: 'Sunray pleated skirt that moves with quiet drama.',
    descAr: 'تنورة مطوية بحركة أنيقة هادئة.',
    materialEn: 'Poly satin',
    materialAr: 'ساتان'
  },
  {
    nameEn: 'Merino Polo',
    nameAr: 'بولو ميرينو',
    descEn: 'Fine merino polo with mother-of-pearl buttons.',
    descAr: 'بولو ميرينو ناعم بأزرار عاجية.',
    materialEn: 'Extra-fine merino',
    materialAr: 'ميرينو فائق النعومة'
  },
  {
    nameEn: 'Satin Camisole',
    nameAr: 'كاميس حريري',
    descEn: 'Adjustable satin camisole with lace trim.',
    descAr: 'كاميس ساتان بحمالات قابلة للتعديل وحافة دانتيل.',
    materialEn: 'Silk blend',
    materialAr: 'خليط حرير'
  },
  {
    nameEn: 'Trench Coat',
    nameAr: 'معطف ترينش',
    descEn: 'Water-resistant trench with removable belt.',
    descAr: 'ترينش مقاوم للماء بحزام قابل للإزالة.',
    materialEn: 'Cotton gabardine',
    materialAr: 'قطن جاباردين'
  },
  {
    nameEn: 'Wool Blazer',
    nameAr: 'بليزر صوف',
    descEn: 'Soft-shoulder wool blazer for refined layering.',
    descAr: 'بليزر صوف بأكتاف ناعمة للطبقات الراقية.',
    materialEn: 'Super 120s wool',
    materialAr: 'صوف فاخر'
  },
  {
    nameEn: 'Cable Knit Vest',
    nameAr: 'فيست حياكة',
    descEn: 'Cable knit vest in camel tone with V-neck.',
    descAr: 'فيست حياكة بيضاء بياقة V بلون جملي.',
    materialEn: 'Wool & cotton',
    materialAr: 'صوف وقطن'
  },
  {
    nameEn: 'Leather Gloves',
    nameAr: 'قفازات جلد',
    descEn: 'Touchscreen-compatible leather gloves lined in cashmere.',
    descAr: 'قفازات جلد متوافقة مع الشاشات وبطانة كشمير.',
    materialEn: 'Lambskin',
    materialAr: 'جلد حمل'
  },
  {
    nameEn: 'Structured Cap',
    nameAr: 'قبعة منظمة',
    descEn: 'Minimal cap in brushed cotton with embroidered monogram.',
    descAr: 'قبعة قطن مصقول بشعار مطرز.',
    materialEn: 'Brushed cotton',
    materialAr: 'قطن مصقول'
  },
  {
    nameEn: 'Lip Oil',
    nameAr: 'زيت شفاه',
    descEn: 'Tinted lip oil with jojoba and rosehip.',
    descAr: 'زيت شفاه ملون بالجوجوبا والورد البري.',
    materialEn: 'Clean beauty',
    materialAr: 'جمال نظيف'
  },
  {
    nameEn: 'Eau de Parfum',
    nameAr: 'عطر',
    descEn: 'Oud and white musk eau de parfum in frosted glass.',
    descAr: 'عطر عود ومسك أبيض في زجاجة ضبابية.',
    materialEn: 'Eau de parfum',
    materialAr: 'ماء عطر'
  },
  {
    nameEn: 'Bath Salts',
    nameAr: 'أملاح استحمام',
    descEn: 'Mineral bath salts with cedarwood and sage.',
    descAr: 'أملاح استحمام معدنية بخشب الأرز والميرمية.',
    materialEn: 'Dead Sea salt',
    materialAr: 'ملح البحر الميت'
  },
  {
    nameEn: 'Linen Napkin Set',
    nameAr: 'طقم مناديل كتان',
    descEn: 'Set of four stone-washed linen napkins.',
    descAr: 'طقم أربع مناديل كتان مغسولة بحجر.',
    materialEn: 'Belgian linen',
    materialAr: 'كتان بلجيكي'
  },
  {
    nameEn: 'Marble Tray',
    nameAr: 'صينية رخام',
    descEn: 'Polished marble vanity tray with brass feet.',
    descAr: 'صينية رخام مصقولة بأرجل نحاسية.',
    materialEn: 'Natural marble',
    materialAr: 'رخام طبيعي'
  },
  {
    nameEn: 'Platform Sandals',
    nameAr: 'صندل بمنصة',
    descEn: 'Leather platform sandals with ankle buckle.',
    descAr: 'صندل جلد بمنصة ومشبك كاحل.',
    materialEn: 'Leather sole',
    materialAr: 'نعل جلد'
  },
  {
    nameEn: 'Running Trainers',
    nameAr: 'حذاء جري',
    descEn: 'Lightweight trainers with knit upper and tan accents.',
    descAr: 'حذاء جري خفيف بجزء علوي محبوك ولمسات بُنية.',
    materialEn: 'Engineered knit',
    materialAr: 'حياكة هندسية'
  },
  {
    nameEn: 'Weekender Bag',
    nameAr: 'حقيبة أسبوع',
    descEn: 'Soft weekender with detachable shoulder strap.',
    descAr: 'حقيبة أسبوع ناعمة بحزام كتف قابل للفصل.',
    materialEn: 'Coated canvas',
    materialAr: 'قماش مطلي'
  },
  {
    nameEn: 'Chain Wallet',
    nameAr: 'محفظة بسلسلة',
    descEn: 'Compact wallet on chain with card slots.',
    descAr: 'محفظة صغيرة بسلسلة وجيوب بطاقات.',
    materialEn: 'Leather & chain',
    materialAr: 'جلد وسلسلة'
  },
  {
    nameEn: 'Charm Bracelet',
    nameAr: 'سوار تعليقات',
    descEn: 'Fine chain bracelet with three removable charms.',
    descAr: 'سوار سلسلة رفيع بثلاث تعليقات قابلة للإزالة.',
    materialEn: 'Sterling silver',
    materialAr: 'فضة استرليني'
  },
  {
    nameEn: 'Statement Cuff',
    nameAr: 'سوار مميز',
    descEn: 'Wide cuff in hammered bronze with hidden hinge.',
    descAr: 'سوار عريض برونزي مطروق بمفصل مخفي.',
    materialEn: 'Bronze',
    materialAr: 'برونز'
  },
  {
    nameEn: 'Wrap Dress',
    nameAr: 'فستان لف',
    descEn: 'Jersey wrap dress with tie waist in charcoal.',
    descAr: 'فستان لف جيرسي بخصر مربوط باللون الفحمي.',
    materialEn: 'Modal jersey',
    materialAr: 'جيرسي مودال'
  },
  {
    nameEn: 'Relaxed Blazer',
    nameAr: 'بليزر مريح',
    descEn: 'Unlined relaxed blazer in textured linen.',
    descAr: 'بليزر غير مبطن بكتان محكم الملمس.',
    materialEn: 'Textured linen',
    materialAr: 'كتان محكم'
  },
  {
    nameEn: 'Slim Tie',
    nameAr: 'ربطة عنق رفيعة',
    descEn: 'Silk slim tie in deep sand stripe.',
    descAr: 'ربطة عنق حريرية رفيعة بخطوط رملية.',
    materialEn: 'Pure silk',
    materialAr: 'حرير خالص'
  },
  {
    nameEn: 'Duffel Bag',
    nameAr: 'حقيبة دافل',
    descEn: 'Rolling duffel with reinforced base and tan trim.',
    descAr: 'حقيبة دافل بعجلات وقاعدة معززة وحواف بُنية.',
    materialEn: 'Ballistic nylon',
    materialAr: 'نايلون معزز'
  },
  {
    nameEn: 'Stud Earrings',
    nameAr: 'أقراط مرصعة',
    descEn: 'Diamond-cut stud earrings in white gold finish.',
    descAr: 'أقراط مرصعة بقطع ألماسي بتشطيب ذهب أبيض.',
    materialEn: 'Crystal & alloy',
    materialAr: 'كريستال وسبيكة'
  }
]

/**
 * @description Local product imagery paths for seed catalog
 * @param {number} index zero-based product index
 * @returns {{ primary: string; gallery: string[] }}
 */
function productImagePaths(index: number) {
  const pad = String(index + 1).padStart(2, '0')
  return {
    primary: `/images/products/product-${pad}.svg`,
    gallery: [
      `/images/products/product-${pad}-a.svg`,
      `/images/products/product-${pad}-b.svg`,
      `/images/products/product-${pad}-c.svg`
    ]
  }
}

/**
 * @description Seed RBAC, catalog, inventory, customers, reviews, orders, coupons
 * @returns {Promise<void>}
 */
async function main() {
  const roleIds = {
    super_admin: id(),
    admin: id(),
    customer: id()
  }

  await db.insert(schema.roles).values([
    {
      id: roleIds.super_admin,
      slug: 'super_admin',
      nameEn: 'Super Admin',
      nameAr: 'مشرف أعلى',
      descriptionEn: 'Full platform control including roles',
      descriptionAr: 'تحكم كامل بما في ذلك الأدوار'
    },
    {
      id: roleIds.admin,
      slug: 'admin',
      nameEn: 'Admin',
      nameAr: 'مشرف',
      descriptionEn: 'Manage catalog, orders, and moderation',
      descriptionAr: 'إدارة الكتالوج والطلبات والمراجعة'
    },
    {
      id: roleIds.customer,
      slug: 'customer',
      nameEn: 'Customer',
      nameAr: 'عميل',
      descriptionEn: 'Storefront shopper',
      descriptionAr: 'متسوق في المتجر'
    }
  ])

  const permissionRows = ALL_PERMISSION_KEYS.map((key) => ({
    id: id(),
    key,
    descriptionEn: key,
    descriptionAr: key
  }))
  await db.insert(schema.permissions).values(permissionRows)
  const permissionByKey = Object.fromEntries(permissionRows.map((row) => [row.key, row.id]))

  const rolePermissionRows = (
    Object.keys(ROLE_PERMISSION_MAP) as Array<keyof typeof ROLE_PERMISSION_MAP>
  ).flatMap((slug) =>
    ROLE_PERMISSION_MAP[slug].map((key) => {
      const permissionId = permissionByKey[key]
      if (!permissionId) throw new Error(`Missing permission id for ${key}`)
      return {
        id: id(),
        roleId: roleIds[slug],
        permissionId
      }
    })
  )
  await db.insert(schema.rolePermissions).values(rolePermissionRows)

  const superAdminId = id()
  const adminId = id()
  const customerIds: [string, string, string, string] = [id(), id(), id(), id()]

  await db.insert(schema.users).values([
    {
      id: superAdminId,
      email: 'superadmin@nexa.local',
      passwordHash: bcrypt.hashSync('SuperAdmin123!', 10),
      fullName: 'Nexa Super Admin',
      role: 'super_admin' as const,
      roleId: roleIds.super_admin
    },
    {
      id: adminId,
      email: adminEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      fullName: 'Nexa Admin',
      role: 'admin' as const,
      roleId: roleIds.admin
    },
    {
      id: customerIds[0],
      email: customerEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(customerPassword, 10),
      fullName: 'Sara Customer',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000001'
    },
    {
      id: customerIds[1],
      email: 'layla@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Layla Hassan',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000002'
    },
    {
      id: customerIds[2],
      email: 'omar@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Omar Farid',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000003'
    },
    {
      id: customerIds[3],
      email: 'nouf@nexa.local',
      passwordHash: bcrypt.hashSync('Customer123!', 10),
      fullName: 'Nouf Alami',
      role: 'customer' as const,
      roleId: roleIds.customer,
      phone: '+966500000004'
    }
  ])

  const categoryIds: string[] = []
  for (const [index, def] of categoryDefs.entries()) {
    const categoryId = id()
    categoryIds.push(categoryId)
    await db.insert(schema.categories).values({
      id: categoryId,
      slug: def.slug,
      nameEn: def.nameEn,
      nameAr: def.nameAr,
      descriptionEn: `${def.nameEn} collection`,
      descriptionAr: `مجموعة ${def.nameAr}`,
      imageUrl: `/images/categories/category-${index + 1}.svg`,
      sortOrder: def.sortOrder,
      isActive: true
    })
  }

  const shippingStandardId = id()
  const shippingExpressId = id()
  await db.insert(schema.shippingMethods).values([
    {
      id: shippingStandardId,
      code: 'standard',
      nameEn: 'Standard Delivery',
      nameAr: 'توصيل عادي',
      descriptionEn: '3–5 business days',
      descriptionAr: '٣–٥ أيام عمل',
      price: 0,
      estimatedDaysMin: 3,
      estimatedDaysMax: 5
    },
    {
      id: shippingExpressId,
      code: 'express',
      nameEn: 'Express Delivery',
      nameAr: 'توصيل سريع',
      descriptionEn: '1–2 business days',
      descriptionAr: '١–٢ يوم عمل',
      price: 15,
      estimatedDaysMin: 1,
      estimatedDaysMax: 2
    }
  ])

  await db.insert(schema.coupons).values([
    {
      id: id(),
      code: 'WELCOME10',
      type: 'percent',
      value: 10,
      minSubtotal: 50,
      isActive: true,
      usageLimit: 1000
    },
    {
      id: id(),
      code: 'SAVE25',
      type: 'fixed',
      value: 25,
      minSubtotal: 120,
      isActive: true,
      usageLimit: 200
    },
    {
      id: id(),
      code: 'NEXA15',
      type: 'percent',
      value: 15,
      minSubtotal: 80,
      isActive: true,
      usageLimit: 500
    }
  ])

  const productIds: string[] = []
  const variantIds: string[] = []

  const catalogRows =
    productCatalog.length >= PRODUCT_COUNT
      ? productCatalog.slice(0, PRODUCT_COUNT)
      : [
          ...productCatalog,
          ...Array.from({ length: PRODUCT_COUNT - productCatalog.length }, (_, idx) => {
            const base = productCatalog[idx % productCatalog.length]!
            return {
              ...base,
              nameEn: `${base.nameEn} Edition ${idx + productCatalog.length + 1}`,
              nameAr: `${base.nameAr} إصدار ${idx + productCatalog.length + 1}`
            }
          })
        ]

  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const productId = id()
    productIds.push(productId)
    const item = catalogRows[i]!
    const brand = brandDefs[i % brandDefs.length]!
    const categoryId = categoryIds[i % categoryIds.length]!
    const price = 35 + ((i * 19) % 385) + (i % 5) * 3
    const compareAt =
      i % 4 === 0 || i % 9 === 0 ? Math.round(price * (1.15 + (i % 3) * 0.05)) : null
    const images = productImagePaths(i)
    const slug = `${item.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i + 1}`

    await db.insert(schema.products).values({
      id: productId,
      slug,
      categoryId,
      brandEn: brand.en,
      brandAr: brand.ar,
      nameEn: item.nameEn,
      nameAr: item.nameAr,
      descriptionEn: item.descEn,
      descriptionAr: item.descAr,
      price,
      compareAtPrice: compareAt,
      isFeatured: i % 5 === 0 || i % 11 === 0,
      isTrending: i % 4 === 0 || i % 13 === 0,
      isNewArrival: i < 18,
      isBestSeller: i % 6 === 0 || i % 14 === 3,
      isActive: i % 23 !== 0,
      seoTitleEn: `${item.nameEn} | ${brand.en}`,
      seoTitleAr: `${item.nameAr} | ${brand.ar}`,
      seoDescriptionEn: item.descEn,
      seoDescriptionAr: item.descAr
    })

    await db.insert(schema.productImages).values([
      {
        id: id(),
        productId,
        url: images.primary,
        altEn: item.nameEn,
        altAr: item.nameAr,
        sortOrder: 0,
        isPrimary: true
      },
      ...images.gallery.map((url, gIndex) => ({
        id: id(),
        productId,
        url,
        altEn: `${item.nameEn} gallery ${gIndex + 1}`,
        altAr: `${item.nameAr} معرض ${gIndex + 1}`,
        sortOrder: gIndex + 1,
        isPrimary: false
      }))
    ])

    await db.insert(schema.productSpecifications).values([
      {
        id: id(),
        productId,
        keyEn: 'Material',
        keyAr: 'الخامة',
        valueEn: item.materialEn,
        valueAr: item.materialAr,
        sortOrder: 1
      },
      {
        id: id(),
        productId,
        keyEn: 'Brand',
        keyAr: 'العلامة',
        valueEn: brand.en,
        valueAr: brand.ar,
        sortOrder: 2
      },
      {
        id: id(),
        productId,
        keyEn: 'Care',
        keyAr: 'العناية',
        valueEn: i % 2 === 0 ? 'Dry clean or gentle hand wash' : 'Store away from direct sunlight',
        valueAr: i % 2 === 0 ? 'تنظيف جاف أو غسيل يدوي لطيف' : 'يُحفظ بعيداً عن أشعة الشمس المباشرة',
        sortOrder: 3
      }
    ])

    const colors = [
      { en: 'Ivory', ar: 'عاجي', hex: '#F7F3EE', size: 'M' },
      { en: 'Charcoal', ar: 'فحمي', hex: '#1A1A1A', size: 'L' },
      { en: 'Sand', ar: 'رملي', hex: '#E8DFD4', size: 'S' },
      { en: 'Bronze', ar: 'برونزي', hex: '#C4A574', size: 'XL' }
    ]
    const variantCount = i % 7 === 0 ? 4 : 3
    for (const [cIndex, color] of colors.slice(0, variantCount).entries()) {
      const variantId = id()
      variantIds.push(variantId)
      let stock = 6 + ((i + cIndex * 5) % 44)
      if (i % 13 === 0 && cIndex === variantCount - 1) stock = 0
      if (i % 17 === 0) stock = Math.min(stock, 2)
      if (i % 29 === 0 && cIndex === 0) stock = 0
      await db.insert(schema.productVariants).values({
        id: variantId,
        productId,
        sku: `NX-${String(i + 1).padStart(3, '0')}-${color.en.slice(0, 3).toUpperCase()}`,
        colorEn: color.en,
        colorAr: color.ar,
        colorHex: color.hex,
        size: color.size,
        stock,
        isActive: stock > 0 || cIndex === 0
      })
      const inventoryId = id()
      await db.insert(schema.inventory).values({
        id: inventoryId,
        variantId,
        quantity: stock,
        lowStockThreshold: 5
      })
      if (stock > 0) {
        await db.insert(schema.inventoryMovements).values({
          id: id(),
          inventoryId,
          variantId,
          delta: stock,
          reason: 'seed',
          note: 'Initial stock',
          createdBy: adminId
        })
      }
    }
  }

  const reviewSnippets = [
    {
      title: 'Beautiful quality',
      body: 'Quiet luxury feel and excellent finishing. Would buy again.',
      rating: 5
    },
    {
      title: 'Elegant everyday piece',
      body: 'Fabric feels premium and the color matches the photos.',
      rating: 4
    },
    {
      title: 'Luxurious details',
      body: 'Packaging and stitching are impeccable. True Nexa energy.',
      rating: 5
    },
    {
      title: 'Great fit',
      body: 'Sizing runs true. Shipping was fast to Riyadh.',
      rating: 4
    },
    {
      title: 'راقٍ جداً',
      body: 'الخامة ممتازة واللون أجمل من الصور. أنصح به.',
      rating: 5
    },
    {
      title: 'Worth it',
      body: 'Compare-at pricing made this a smart pickup.',
      rating: 4
    }
  ]

  const reviewCounts = new Map<string, { total: number; count: number }>()
  const orderTotal = 20
  const reviewTotal = 28

  for (let i = 0; i < orderTotal; i++) {
    const orderId = id()
    const buyerId = customerIds[i % customerIds.length]!
    const productIndex = i % productIds.length
    const productId = productIds[productIndex]!
    const item = catalogRows[productIndex]!
    const unitPrice = Number((60 + (i * 13) % 320).toFixed(2))
    const status = i % 9 === 0 ? 'processing' : i % 5 === 0 ? 'shipped' : 'delivered'
    await db.insert(schema.orders).values({
      id: orderId,
      orderNumber: `NX-SEED-${2000 + i}`,
      userId: buyerId,
      status,
      subtotal: unitPrice,
      discountTotal: i % 4 === 0 ? 10 : 0,
      shippingTotal: i % 3 === 0 ? 15 : 0,
      taxTotal: 0,
      grandTotal: unitPrice + (i % 3 === 0 ? 15 : 0) - (i % 4 === 0 ? 10 : 0),
      paymentMethod: 'simulated_card',
      paymentStatus: status === 'processing' ? 'pending' : 'paid',
      shippingMethodId: i % 2 === 0 ? shippingExpressId : shippingStandardId,
      shippingMethod: i % 2 === 0 ? 'express' : 'standard',
      shippingAddressJson: JSON.stringify({
        fullName: 'Seed Customer',
        phone: '+966500000000',
        line1: 'King Fahd Rd',
        city: 'Riyadh',
        postalCode: '11564',
        country: 'SA'
      })
    })
    await db.insert(schema.orderItems).values({
      id: id(),
      orderId,
      productId,
      variantId: variantIds[productIndex * 3]!,
      productNameEn: item.nameEn,
      productNameAr: item.nameAr,
      sku: `NX-${String(productIndex + 1).padStart(3, '0')}-IVO`,
      quantity: 1 + (i % 2),
      unitPrice,
      lineTotal: unitPrice * (1 + (i % 2))
    })
    if (status !== 'processing') {
      await db.insert(schema.payments).values({
        id: id(),
        orderId,
        provider: 'simulated_card',
        amount: unitPrice,
        status: 'paid',
        reference: `SIM-SEED-${2000 + i}`,
        simulated: true
      })
    }
  }

  for (let i = 0; i < reviewTotal; i++) {
    const productIndex = (i * 5) % productIds.length
    const productId = productIds[productIndex]!
    const buyerId = customerIds[i % customerIds.length]!
    const snippet = reviewSnippets[i % reviewSnippets.length]!
    const verified = i < 18
    await db.insert(schema.reviews).values({
      id: id(),
      productId,
      userId: buyerId,
      orderId: verified ? null : null,
      rating: snippet.rating - (i % 7 === 0 ? 1 : 0),
      title: snippet.title,
      body: snippet.body,
      isVerifiedPurchase: verified && i % 3 !== 0,
      status: i % 11 === 0 ? 'pending' : 'approved'
    })
    const stats = reviewCounts.get(productId) || { total: 0, count: 0 }
    stats.total += snippet.rating - (i % 7 === 0 ? 1 : 0)
    stats.count += 1
    reviewCounts.set(productId, stats)
  }

  await db.insert(schema.newsletterSubscribers).values([
    { id: id(), email: 'hello@nexa.local', locale: 'en' },
    { id: id(), email: 'مرحبا@example.com', locale: 'ar' }
  ])

  for (const [productId, stats] of reviewCounts.entries()) {
    if (stats.count === 0) continue
    await db
      .update(schema.products)
      .set({
        averageRating: Math.round((stats.total / stats.count) * 10) / 10,
        reviewCount: stats.count
      })
      .where(eq(schema.products.id, productId))
  }

  console.log(
    isRemoteDatabaseUrl(databaseUrl)
      ? `Seed complete (remote Turso/libsql: ${databaseUrl})`
      : `Seed complete (local: ${databaseUrl})`
  )
  console.log(`Super Admin: superadmin@nexa.local / SuperAdmin123!`)
  console.log(`Admin: ${adminEmail} / ${adminPassword}`)
  console.log(`Customer: ${customerEmail} / ${customerPassword}`)
  console.log(
    `Categories: 8 | Products: ${PRODUCT_COUNT} | Variants: ${variantIds.length} | Orders: ${orderTotal} | Reviews: ${reviewTotal} | Customers: 4 | Coupons: 3`
  )
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
