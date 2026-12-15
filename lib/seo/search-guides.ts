/** High-intent student search landing pages in English (/guides/[slug]),
 * Uzbek (/uz/guides/[slug]) and Russian (/ru/guides/[slug]).
 * Every page combines curated guidance with live data from our university
 * catalogue and verified scholarship dataset. */
import type { Filters } from "@/lib/research";
import { defaultFilters } from "@/lib/research";
import type { SeoLocale } from "./localized-articles";

export type GuideCopy = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  highlights: string[];
  faq: { question: string; answer: string }[];
};

export type SearchGuide = {
  slug: string;
  /** Filters passed to hostedExplore / exploreCatalogue to show matching universities. */
  universityFilter: Partial<Filters>;
  /** Query string for the "Explore all matching universities" button. */
  exploreQuery: string;
  /** Optional country codes to filter scholarships (empty = all Central Asia / global). */
  scholarshipCountries?: string[];
  /** Explicit scholarship slugs to prioritize at the top of the list. */
  priorityScholarships?: string[];
  /** Approved own article slugs related to this topic. */
  articleSlugs: string[];
  copy: Record<SeoLocale, GuideCopy>;
};

export const SEARCH_GUIDES: SearchGuide[] = [
  {
    slug: "scholarships-for-uzbek-students",
    universityFilter: { scholarships: "yes", sort: "rank" },
    exploreQuery: "scholarships=yes",
    priorityScholarships: [
      "stipendium-hungaricum",
      "gks-korea-undergraduate",
      "turkiye-burslari-undergraduate",
      "mext-japan-undergraduate",
      "csc-china-undergraduate",
      "daad-study-scholarships",
    ],
    articleSlugs: [
      "uzbekistan-11-year-certificate",
      "stipendium-hungaricum-central-asia",
      "south-korea-gks-direct",
      "us-need-based-aid-internationals",
    ],
    copy: {
      en: {
        title: "Scholarships for Uzbek students abroad 2027",
        description:
          "Verified full and partial scholarships open to students from Uzbekistan and Central Asia for 2027 intake, with official deadlines and university links.",
        h1: "Scholarships for Uzbek & Central Asian students (2027)",
        intro:
          "Compare official government and university scholarships open to citizens of Uzbekistan, Kazakhstan, Kyrgyzstan and Tajikistan. Every entry links directly to the funding body.",
        highlights: [
          "Government full-funding tracks: Stipendium Hungaricum (Hungary), GKS (South Korea), Türkiye Bursları, China CSC and Japan MEXT.",
          "Check eligibility carefully: some awards require applying through the embassy track, others directly through a host university.",
          "Plan 9–12 months ahead: most 2027 full-scholarship windows open between October and March.",
        ],
        faq: [
          {
            question: "Which full scholarships are open to Uzbek citizens for bachelor's degrees?",
            answer:
              "Major government schemes open to Uzbekistan include Stipendium Hungaricum, Global Korea Scholarship (GKS), Türkiye Bursları, China CSC and Japan MEXT, alongside university need-based aid in the US.",
          },
          {
            question: "Can I apply with Uzbekistan's 11-year school certificate?",
            answer:
              "Yes for most destinations (USA, Korea, Hungary, Turkey, China). Countries like Germany or the UK often require a foundation year, Studienkolleg, or one year of local university.",
          },
          {
            question: "Do all scholarships require IELTS?",
            answer:
              "Most English-taught programmes ask for IELTS 5.5–6.5 or TOEFL iBT, though several government scholarships also offer a 1-year preparatory language track in the local language.",
          },
        ],
      },
      uz: {
        title: "Oʻzbekistonlik talabalar uchun xorijiy grantlar 2027",
        description:
          "Oʻzbekiston va Markaziy Osiyo abituriyentlari uchun 2027-yilgi rasmiy toʻliq va qisman grantlar, muddatlar hamda universitetlar roʻyxati.",
        h1: "Oʻzbekistonlik talabalar uchun xorijda oʻqish grantlari (2027)",
        intro:
          "Oʻzbekiston va qoʻshni davlat fuqarolari topshira oladigan davlat hamda universitet grantlarini bir joyda solishtiring. Har bir grant rasmiy manbaga bogʻlangan.",
        highlights: [
          "Eng mashhur toʻliq davlat grantlari: Stipendium Hungaricum (Vengriya), GKS (Janubiy Koreya), Türkiye Bursları, Xitoy CSC va Yaponiya MEXT.",
          "Topshirish yoʻlini tekshiring: ayrim grantlar elchixona orqali, boshqalari esa toʻgʻridan-toʻgʻri universitet orqali qabul qilinadi.",
          "Kamida 9–12 oy oldin tayyorlaning: 2027-yil kuzgi qabul uchun koʻpchilik grantlar oktabrdan martgacha ochiladi.",
        ],
        faq: [
          {
            question: "Oʻzbekistonlik abituriyentlar bakalavr uchun qaysi toʻliq grantlarga topshira oladi?",
            answer:
              "Oʻzbekiston fuqarolari uchun Stipendium Hungaricum, Global Korea Scholarship (GKS), Türkiye Bursları, Xitoy CSC, Yaponiya MEXT va AQSh universitetlarining need-based moliyaviy yordami ochiq.",
          },
          {
            question: "11-sinf shahodatnomasi bilan xorijiy grantga topshirish mumkinmi?",
            answer:
              "Ha, AQSh, Koreya, Vengriya, Turkiya va Xitoyda 11 yillik shahodatnoma odatda qabul qilinadi. Germaniya va Buyuk Britaniyada koʻpincha Studienkolleg yoki Foundation yili talab qilinadi.",
          },
          {
            question: "Barcha grantlar uchun IELTS majburiymi?",
            answer:
              "Ingliz tilidagi dasturlar odatda IELTS 5.5–6.5 soʻraydi, biroq koʻplab davlat grantlarida mahalliy tilni 1 yil bepul oʻrganish tayyorlov bosqichi ham mavjud.",
          },
        ],
      },
      ru: {
        title: "Гранты и стипендии для студентов из Узбекистана 2027",
        description:
          "Проверенные полные и частичные гранты за границей для абитуриентов из Узбекистана и Центральной Азии на 2027 год с официальными дедлайнами.",
        h1: "Гранты и стипендии за границей для студентов из Узбекистана (2027)",
        intro:
          "Сравните официальные государственные и университетские стипендии, открытые для граждан Узбекистана, Казахстана, Кыргызстана и Таджикистана. Каждая запись ведёт на официальный источник.",
        highlights: [
          "Крупнейшие полные госпрограммы: Stipendium Hungaricum (Венгрия), GKS (Южная Корея), Türkiye Bursları, Китай CSC и Япония MEXT.",
          "Проверяйте трек подачи: часть программ идёт через посольство, часть — напрямую через выбранный университет.",
          "Начинайте подготовку за 9–12 месяцев: большинство окон подачи на осень 2027 открываются с октября по март.",
        ],
        faq: [
          {
            question: "Какие полные гранты доступны гражданам Узбекистана на бакалавриат?",
            answer:
              "Среди крупнейших программ — Stipendium Hungaricum, Global Korea Scholarship (GKS), Türkiye Bursları, China CSC, Japan MEXT, а также need-based финансовая помощь университетов США.",
          },
          {
            question: "Можно ли поступать с 11-летним аттестатом Узбекистана?",
            answer:
              "Да, в США, Корею, Венгрию, Турцию и Китай обычно принимают напрямую. Для Германии и Великобритании часто требуется Studienkolleg, Foundation или 1 курс местного вуза.",
          },
          {
            question: "Нужен ли IELTS для всех грантов?",
            answer:
              "Для программ на английском обычно нужен IELTS 5.5–6.5 или TOEFL, но многие государственные гранты включают бесплатный год изучения местного языка до начала бакалавриата.",
          },
        ],
      },
    },
  },
  {
    slug: "universities-under-5000",
    universityFilter: { cost_max: 5000, sort: "rank" },
    exploreQuery: "cost_max=5000",
    scholarshipCountries: ["DE", "IT", "HU", "PL", "AT", "NO", "FR"],
    articleSlugs: [
      "budget-year-abroad",
      "germany-studienkolleg",
      "stipendium-hungaricum-central-asia",
      "balanced-university-list",
    ],
    copy: {
      en: {
        title: "Affordable universities abroad under $5,000/year (2027)",
        description:
          "Explore ranked universities worldwide with published tuition under $5,000 per year, plus official funding options and real living-cost planning.",
        h1: "Universities abroad with tuition under $5,000/year",
        intro:
          "Browse universities in our catalogue with verified annual tuition at or below $5,000 USD, sorted by global ranking. Remember to budget separately for housing, health insurance and visa proof of funds.",
        highlights: [
          "Public universities in Germany, Austria, Italy, France and Poland often charge €0–€3,500/year even for international students.",
          "Always verify whether the published amount is international tuition or a domestic/semester contribution.",
          "Visa blocked-account or bank-statement rules often matter more than tuition itself.",
        ],
        faq: [
          {
            question: "Which countries have the lowest tuition for international bachelor's students?",
            answer:
              "Germany (most public universities charge only a semester fee), Italy (income-based fees and DSU regional grants), Austria, Poland, Hungary and several public universities in France and Malaysia.",
          },
          {
            question: "Does low tuition mean studying abroad is completely free?",
            answer:
              "No. You still need to cover accommodation, food, health insurance and flight costs — typically $6,000–$12,000 per year in Europe unless you also hold a living-stipend scholarship.",
          },
          {
            question: "Are English-taught bachelor's degrees available under $5,000?",
            answer:
              "Yes — especially in Germany, Italy, Poland, Hungary, Austria and Malaysia, though the widest choice of low-tuition programmes is in local languages.",
          },
        ],
      },
      uz: {
        title: "Yiliga $5,000 gacha boʻlgan xorijiy universitetlar (2027)",
        description:
          "Yillik kontrakt narxi $5,000 dan oshmaydigan reytingli xorijiy universitetlar, arzon Yevropa davlatlari va yashash xarajatlari boʻyicha qoʻllanma.",
        h1: "Yillik kontrakti $5,000 gacha boʻlgan xorijiy universitetlar",
        intro:
          "Katalogimizda yillik kontrakti $5,000 va undan arzon boʻlgan universitetlarni global reyting boʻyicha koʻring. Kontraktdan tashqari yotoqxona, sugʻurta va viza uchun hisob talablarini ham alohida rejalashtiring.",
        highlights: [
          "Germaniya, Avstriya, Italiya, Fransiya va Polsha davlat universitetlarida kontrakt koʻpincha €0–€3,500 atrofida boʻladi.",
          "Har bir sahifada narx xalqaro talabalar uchunmi yoki mahalliy semestr toʻlovimi ekanini rasmiy manbadan tekshiring.",
          "Koʻp hollarda kontrakt emas, balki viza uchun bank hisobida koʻrsatiladigan yashash mablagʻi asosiy byudjetni tashkil etadi.",
        ],
        faq: [
          {
            question: "Xorijlik talabalar uchun eng arzon oʻqish qaysi davlatlarda?",
            answer:
              "Germaniya (aksar davlat OTMlarida faqat semestr toʻlovi), Italiya (oilaviy daromadga qarab chegirma va DSU granti), Avstriya, Polsha, Vengriya va Malayziya.",
          },
          {
            question: "Kontrakt arzon boʻlsa, oʻqish butunlay bepul boʻladimi?",
            answer:
              "Yoʻq. Yashash joyi, ovqatlanish, tibbiy sugʻurta va aviachipta uchun Yevropada odatda yiliga $6,000–$12,000 kerak boʻladi (agar toʻliq stipendiya yutmasangiz).",
          },
          {
            question: "$5,000 gacha ingliz tilidagi bakalavr dasturlari bormi?",
            answer:
              "Ha, ayniqsa Italiya, Germaniya, Polsha, Vengriya va Malayziyada ingliz tilidagi arzon dasturlar koʻp.",
          },
        ],
      },
      ru: {
        title: "Университеты за границей до $5 000 в год (2027)",
        description:
          "Рейтинговые зарубежные вузы со стоимостью обучения до $5 000 в год, недорогие страны Европы и расчёт реальных расходов на проживание.",
        h1: "Университеты за границей со стоимостью обучения до $5 000/год",
        intro:
          "Подборка университетов из нашего каталога с подтверждённой стоимостью обучения до $5 000 в год, отсортированных по мировому рейтингу. Закладывайте отдельно бюджет на жильё, страховку и выписку для визы.",
        highlights: [
          "Государственные вузы Германии, Австрии, Италии, Франции и Польши часто стоят €0–€3 500 в год для иностранцев.",
          "Всегда проверяйте, указана ли международная ставка или семестровый взнос — на каждой карточке есть ссылка на источник.",
          "На практике сумма на проживание для студенческой визы часто важнее самой стоимости обучения.",
        ],
        faq: [
          {
            question: "В каких странах самое недорогое обучение на бакалавриате?",
            answer:
              "Германия (в большинстве госвузов только семестровый сбор), Италия (скидки по доходу семьи и грант DSU), Австрия, Польша, Венгрия и Малайзия.",
          },
          {
            question: "Если обучение бесплатное, какие расходы всё равно остаются?",
            answer:
              "Проживание, питание, страховка и перелёт — в Европе обычно $6 000–$12 000 в год, если у вас нет стипендии на проживание.",
          },
          {
            question: "Есть ли программы на английском до $5 000?",
            answer:
              "Да, особенно в Италии, Германии, Польше, Венгрии, Австрии и Малайзии.",
          },
        ],
      },
    },
  },
  {
    slug: "study-in-korea",
    universityFilter: { country: "KR", sort: "rank" },
    exploreQuery: "country=KR",
    scholarshipCountries: ["KR"],
    priorityScholarships: ["gks-korea-undergraduate"],
    articleSlugs: ["south-korea-gks-direct", "english-tests-central-asia", "uzbekistan-11-year-certificate"],
    copy: {
      en: {
        title: "Study in South Korea for Uzbek & Central Asian students 2027",
        description:
          "Top South Korean universities, Global Korea Scholarship (GKS), IELTS/TOPIK requirements and tuition comparisons for 2027 admission.",
        h1: "Study in South Korea (2027): universities, GKS & requirements",
        intro:
          "South Korea is one of the most popular destinations for students from Uzbekistan and Central Asia, combining strong STEM and business programmes with GKS full scholarships and university tuition waivers.",
        highlights: [
          "Two main paths: the Global Korea Scholarship (GKS, embassy or university track) or direct admission with merit tuition waivers (30%–100%).",
          "English tracks (KAIST, UNIST, Yonsei UIC, Korea University, SKKU, Hanyang) accept IELTS/TOEFL; Korean tracks ask for TOPIK 3–4+.",
          "Two intakes per year: Spring (March, applications around Sep–Nov) and Fall (September, applications around Mar–May).",
        ],
        faq: [
          {
            question: "Can I study in South Korea in English without TOPIK?",
            answer:
              "Yes. KAIST, UNIST, POSTECH, Yonsei UIC, Sungkyunkwan, Hanyang and several others offer full English-taught bachelor's tracks accepting IELTS or TOEFL.",
          },
          {
            question: "When does GKS Undergraduate open?",
            answer:
              "GKS-U typically opens in September–October each year for entry the following year, covering tuition, airfare, 1 year of Korean language and a monthly stipend.",
          },
          {
            question: "Do Korean universities offer scholarships for IELTS or TOPIK scores?",
            answer:
              "Many private and national Korean universities automatically reduce first-semester tuition by 30%–100% for strong TOPIK or IELTS/TOEFL scores.",
          },
        ],
      },
      uz: {
        title: "Janubiy Koreyada oʻqish 2027: universitetlar, GKS granti va talablar",
        description:
          "Oʻzbekistonlik talabalar uchun Janubiy Koreya universitetlari, GKS toʻliq granti, IELTS/TOPIK talablari va kontrakt narxlari.",
        h1: "Janubiy Koreyada oʻqish (2027): universitetlar, GKS va talablar",
        intro:
          "Janubiy Koreya Oʻzbekiston va Markaziy Osiyo talabalari orasida eng mashhur yoʻnalishlardan biri: kuchli IT va biznes dasturlari, GKS toʻliq granti hamda universitetlarning 30%–100% chegirmalari mavjud.",
        highlights: [
          "Ikki asosiy yoʻl: GKS (Global Korea Scholarship — elchixona yoki universitet orqali) yoxud toʻgʻridan-toʻgʻri qabul va kontrakt chegirmalari.",
          "Ingliz tilidagi dasturlar (KAIST, UNIST, Yonsei UIC, Korea University, SKKU, Hanyang) IELTS/TOEFL bilan qabul qiladi; koreyscha dasturlar TOPIK 3–4+ soʻraydi.",
          "Yiliga ikki qabul: Bahorgi (mart, hujjatlar sentabr–noyabrda) va Kuzgi (sentabr, hujjatlar mart–mayda).",
        ],
        faq: [
          {
            question: "TOPIK siz faqat IELTS bilan Koreyada oʻqish mumkinmi?",
            answer:
              "Ha. KAIST, UNIST, Yonsei UIC, SKKU, Hanyang va boshqa qator universitetlarda toʻliq ingliz tilidagi bakalavr yoʻnalishlari mavjud.",
          },
          {
            question: "GKS bakalavr granti qachon ochiladi?",
            answer:
              "GKS-U odatda har yili sentabr–oktabr oylarida ochiladi va kontrakt, aviachipta, 1 yillik koreys tili kursi hamda oylik stipendiyani qoplaydi.",
          },
          {
            question: "Koreya universitetlari IELTS yoki TOPIK uchun chegirma beradimi?",
            answer:
              "Koʻplab koreys universitetlari yuqori TOPIK yoki IELTS/TOEFL balli uchun birinchi semestr kontraktiga 30% dan 100% gacha chegirma beradi.",
          },
        ],
      },
      ru: {
        title: "Учёба в Южной Корее 2027: вузы, грант GKS и требования",
        description:
          "Топ университетов Южной Кореи, стипендия Global Korea Scholarship (GKS), требования IELTS/TOPIK и стоимость обучения на 2027 год.",
        h1: "Учёба в Южной Корее (2027): вузы, GKS и требования",
        intro:
          "Южная Корея — одно из главных направлений для абитуриентов из Узбекистана и СНГ благодаря сильным STEM- и бизнес-программам, полному гранту GKS и университетским скидкам на обучение.",
        highlights: [
          "Два основных пути: госпрограмма GKS (через посольство или вуз) либо прямое поступление со скидкой 30%–100% за высокие баллы.",
          "Англоязычные треки (KAIST, UNIST, Yonsei UIC, Korea University, SKKU, Hanyang) принимают IELTS/TOEFL; корейские — TOPIK 3–4+.",
          "Два набора в год: весенний (март, подача в сентябре–ноябре) и осенний (сентябрь, подача в марте–мае).",
        ],
        faq: [
          {
            question: "Можно ли поступить в Корею на английском без TOPIK?",
            answer:
              "Да. KAIST, UNIST, Yonsei UIC, SKKU, Hanyang и ряд других вузов предлагают полноценные бакалаврские программы на английском по IELTS/TOEFL.",
          },
          {
            question: "Когда открывается подача на грант GKS?",
            answer:
              "GKS для бакалавриата обычно открывается в сентябре–октябре и покрывает обучение, перелёт, год корейского языка и ежемесячную стипендию.",
          },
          {
            question: "Дают ли корейские вузы скидки за IELTS или TOPIK?",
            answer:
              "Да, многие университеты автоматически снижают стоимость первого семестра на 30%–100% при высоком балле TOPIK или IELTS.",
          },
        ],
      },
    },
  },
  {
    slug: "study-in-germany",
    universityFilter: { country: "DE", sort: "rank" },
    exploreQuery: "country=DE",
    scholarshipCountries: ["DE"],
    priorityScholarships: ["daad-study-scholarships"],
    articleSlugs: ["germany-studienkolleg", "uzbekistan-11-year-certificate", "budget-year-abroad"],
    copy: {
      en: {
        title: "Study in Germany 2027: free tuition, Studienkolleg & universities",
        description:
          "Public German universities with low or zero tuition, Studienkolleg rules for 11-year school certificates from Central Asia, and DAAD scholarships.",
        h1: "Study in Germany (2027): tuition-free public universities & Studienkolleg",
        intro:
          "Most public universities in Germany charge no tuition for bachelor's degrees (only a semester fee around €150–€400; Baden-Württemberg charges €1,500/semester for non-EU students).",
        highlights: [
          "11-year school graduates from Uzbekistan or Kazakhstan typically enter via Studienkolleg (1 year) or after completing 1–2 years at a recognized local university.",
          "Verify your exact school qualification in Germany's official ANABIN database before applying via uni-assist.",
          "Student visa requires a German blocked account (Sperrkonto) covering one year of living expenses.",
        ],
        faq: [
          {
            question: "Is university really tuition-free in Germany for Uzbek students?",
            answer:
              "At most German public universities outside Baden-Württemberg (and selected TUM programmes), yes — you pay only a semester contribution that often includes local public transport.",
          },
          {
            question: "Do I need Studienkolleg after 11th grade in Uzbekistan?",
            answer:
              "In most cases yes, unless you hold an IB Diploma, A-Levels, or complete the required period at an accredited home university. Check ANABIN for your exact diploma.",
          },
          {
            question: "Can I study in Germany in English?",
            answer:
              "Some public bachelor's degrees are taught in English, though most tuition-free bachelor's courses and almost all public Studienkollegs require German (B1–B2 to enter, C1/DSH/TestDaF for university).",
          },
        ],
      },
      uz: {
        title: "Germaniyada bepul oʻqish 2027: universitetlar va Studienkolleg",
        description:
          "Germaniya davlat universitetlarida bepul oʻqish, Oʻzbekiston 11-sinf shahodatnomasi uchun Studienkolleg talablari va DAAD grantlari.",
        h1: "Germaniyada oʻqish (2027): davlat universitetlari va Studienkolleg",
        intro:
          "Germaniyaning aksariyat davlat universitetlarida bakalavr bosqichi bepul (faqat €150–€400 semestr toʻlovi; Baden-Vyurtemberg shtatida non-EU talabalar uchun semestriga €1,500).",
        highlights: [
          "Oʻzbekiston yoki Qozogʻistonning 11 yillik maktab bitiruvchilari odatda 1 yillik Studienkolleg orqali yoki mahalliy OTMda 1–2 yil oʻqib kirishadi.",
          "uni-assist orqali topshirishdan oldin diplom maqomini rasmiy ANABIN bazasida tekshiring.",
          "Talaba vizasi uchun bir yillik yashash xarajatini qoplaydigan bloklangan hisob (Sperrkonto) talab qilinadi.",
        ],
        faq: [
          {
            question: "Germaniyada oʻzbekistonlik talabalar uchun oʻqish chindan ham bepulmi?",
            answer:
              "Baden-Vyurtemberg va ayrim TUM dasturlaridan tashqari aksariyat davlat universitetlarida kontrakt yoʻq — faqat jamoat transportini ham oʻz ichiga oladigan semestr toʻlovi toʻlanadi.",
          },
          {
            question: "11-sinfdan keyin Studienkolleg shartmi?",
            answer:
              "Koʻp hollarda ha (IB yoki A-Levels boʻlmasa). Aniq shartlarni ANABIN bazasidan maktab shahodatnomangiz boʻyicha tekshiring.",
          },
          {
            question: "Germaniyada ingliz tilida oʻqish mumkinmi?",
            answer:
              "Ayrim bakalavr dasturlari ingliz tilida bor, lekin bepul dasturlarning aksariyati va davlat Studienkolleglari nemis tilini (B1–B2 / C1) talab qiladi.",
          },
        ],
      },
      ru: {
        title: "Бесплатная учёба в Германии 2027: вузы и Studienkolleg",
        description:
          "Государственные университеты Германии без платы за обучение, правила Studienkolleg для аттестатов Узбекистана и СНГ, стипендии DAAD.",
        h1: "Учёба в Германии (2027): бесплатные госвузы и Studienkolleg",
        intro:
          "Большинство государственных университетов Германии не берут плату за обучение на бакалавриате (только семестровый сбор около €150–€400; в земле Баден-Вюртемберг €1 500/семестр для граждан вне ЕС).",
        highlights: [
          "Выпускники 11-летней школы Узбекистана и Казахстана обычно поступают через Studienkolleg (1 год) либо после 1–2 курсов аккредитованного вуза дома.",
          "Перед подачей через uni-assist проверьте статус вашего аттестата в официальной базе ANABIN.",
          "Для студенческой визы требуется блокированный счёт (Sperrkonto) на год проживания.",
        ],
        faq: [
          {
            question: "Действительно ли учёба в Германии бесплатна для студентов из СНГ?",
            answer:
              "В большинстве государственных вузов за пределами Баден-Вюртемберга и части программ TUM — да, оплачивается только семестровый взнос.",
          },
          {
            question: "Нужен ли Studienkolleg после 11 класса?",
            answer:
              "В большинстве случаев да, если нет IB или A-Levels. Точный статус диплома проверяется в базе ANABIN.",
          },
          {
            question: "Можно ли учиться в Германии на английском?",
            answer:
              "Англоязычные программы бакалавриата есть, но самый широкий выбор бесплатных направлений и государственные Studienkolleg требуют немецкий язык (B1–B2 / C1).",
          },
        ],
      },
    },
  },
  {
    slug: "study-in-europe-low-tuition",
    universityFilter: { country: "HU,IT,PL,AT,CZ,DE", cost_max: 6000, sort: "rank" },
    exploreQuery: "country=HU,IT,PL,AT,CZ,DE&cost_max=6000",
    scholarshipCountries: ["HU", "IT", "PL", "DE", "AT"],
    priorityScholarships: ["stipendium-hungaricum", "italy-dsu-regional"],
    articleSlugs: ["stipendium-hungaricum-central-asia", "germany-studienkolleg", "budget-year-abroad"],
    copy: {
      en: {
        title: "Low-tuition universities in Europe 2027 (Hungary, Italy, Poland, Germany)",
        description:
          "Compare affordable European universities with English-taught degrees, Stipendium Hungaricum, Italian DSU grants and transparent tuition.",
        h1: "Low-tuition universities in Europe (2027)",
        intro:
          "Compare top low-cost public universities across Hungary, Italy, Poland, Austria, Czechia and Germany — the strongest value destinations in Europe for Central Asian students.",
        highlights: [
          "Hungary: Stipendium Hungaricum offers full tuition + dormitory/stipend for Uzbek and Kazakh citizens.",
          "Italy: Public universities calculate tuition by family income, and regional DSU grants can cover housing and meals.",
          "Poland & Czechia: Wide selection of English bachelor's degrees starting around €2,000–€4,500/year.",
        ],
        faq: [
          {
            question: "Which European country is easiest to fund for Central Asian students?",
            answer:
              "Hungary (via Stipendium Hungaricum) and Italy (via regional DSU need-based grants) are the two most accessible funded options for bachelor's students.",
          },
          {
            question: "Do European public universities accept 11-year diplomas?",
            answer:
              "Hungary, Poland and several Czech universities accept 11-year certificates directly; Italy and Germany usually require 12 years of schooling (or 1 year of local university/foundation).",
          },
          {
            question: "When are European admission deadlines?",
            answer:
              "Stipendium Hungaricum closes in mid-January; Italy pre-enrollment runs spring–summer; German winter intake typically closes July 15 (earlier for uni-assist).",
          },
        ],
      },
      uz: {
        title: "Yevropada arzon va grantli oʻqish 2027 (Vengriya, Italiya, Polsha, Germaniya)",
        description:
          "Vengriya, Italiya, Polsha, Avstriya va Germaniyadagi arzon Yevropa universitetlari, Stipendium Hungaricum hamda DSU grantlari.",
        h1: "Yevropada arzon va grantli universitetlar (2027)",
        intro:
          "Markaziy Osiyolik talabalar uchun Yevropadagi eng hamyonbop davlat universitetlari — Vengriya, Italiya, Polsha, Avstriya, Chexiya va Germaniya boʻyicha solishtirma.",
        highlights: [
          "Vengriya: Stipendium Hungaricum Oʻzbekiston va Qozogʻiston fuqarolari uchun toʻliq kontrakt + yotoqxona va stipendiya beradi.",
          "Italiya: davlat universitetlari kontraktni oila daromadiga qarab belgilaydi, DSU granti esa yashash va ovqatlanishni qoplaydi.",
          "Polsha va Chexiya: ingliz tilidagi bakalavr dasturlari odatda yiliga €2,000–€4,500 dan boshlanadi.",
        ],
        faq: [
          {
            question: "Markaziy Osiyolik talabalar uchun Yevropada qaysi davlat eng qulay?",
            answer:
              "Grant olish imkoniyati boʻyicha Vengriya (Stipendium Hungaricum) va Italiya (DSU hududiy grantlari) eng ommabop hisoblanadi.",
          },
          {
            question: "11 yillik maktab diplomi Yevropada oʻtadimi?",
            answer:
              "Vengriya va Polshada koʻpincha toʻgʻridan-toʻgʻri qabul qilinadi; Italiya va Germaniya odatda 12 yillik taʼlim (yoki mahalliy OTMning 1-kursi) talab qiladi.",
          },
          {
            question: "Yevropa universitetlarida qabul muddatlari qachon?",
            answer:
              "Stipendium Hungaricum odatda yanvar oʻrtasida yopiladi; Italiya bahor–yozda; Germaniya qishki semestri esa 15-iyulgacha davom etadi.",
          },
        ],
      },
      ru: {
        title: "Недорогая учёба в Европе 2027 (Венгрия, Италия, Польша, Германия)",
        description:
          "Доступные государственные вузы Европы с программами на английском, гранты Stipendium Hungaricum, итальянские стипендии DSU и реальные цены.",
        h1: "Недорогие университеты Европы для студентов из СНГ (2027)",
        intro:
          "Сравните доступные государственные университеты Венгрии, Италии, Польши, Австрии, Чехии и Германии — лучшие по соотношению цены и качества направления в Европе.",
        highlights: [
          "Венгрия: Stipendium Hungaricum полностью покрывает обучение, общежитие и стипендию для граждан Узбекистана и Казахстана.",
          "Италия: стоимость зависит от дохода семьи, а региональные гранты DSU покрывают жильё и питание.",
          "Польша и Чехия: широкий выбор англоязычного бакалавриата от €2 000–€4 500 в год.",
        ],
        faq: [
          {
            question: "В какой стране Европы проще получить финансирование на бакалавриат?",
            answer:
              "Венгрия (Stipendium Hungaricum) и Италия (региональные гранты DSU) — два самых доступных варианта с реальным покрытием расходов.",
          },
          {
            question: "Принимают ли в Европе 11-летний аттестат?",
            answer:
              "Венгрия и Польша часто принимают напрямую; Италия и Германия обычно требуют 12 лет обучения (или 1 курс местного вуза / Foundation).",
          },
          {
            question: "Когда дедлайны подачи в Европе?",
            answer:
              "Stipendium Hungaricum закрывается в середине января, Италия — весной и летом, Германия на зимний семестр — до 15 июля.",
          },
        ],
      },
    },
  },
  {
    slug: "study-in-usa-financial-aid",
    universityFilter: { country: "US", aid: "yes", sort: "rank" },
    exploreQuery: "country=US&aid=yes",
    scholarshipCountries: ["US"],
    articleSlugs: [
      "us-need-based-aid-internationals",
      "common-app-2026-27",
      "common-app-essay-practical",
      "sat-central-asia",
    ],
    copy: {
      en: {
        title: "US universities with financial aid for international students (2027)",
        description:
          "Top US colleges offering need-based financial aid or merit scholarships to international applicants, plus Common App and SAT guidance.",
        h1: "US universities with financial aid for international students (2027)",
        intro:
          "Compare US universities that publish international financial aid or scholarship policies. Use the CSS Profile and Common App deadlines carefully — international aid is competitive, so build a balanced list.",
        highlights: [
          "Need-blind & full-need US colleges are ultra-selective; pair them with strong merit-aid universities and non-US backups.",
          "Early Action / Early Decision deadlines cluster around November 1–15; Regular Decision around January 1–15.",
          "A strong SAT score (1450+) significantly boosts international merit scholarships even at test-optional schools.",
        ],
        faq: [
          {
            question: "Can international students get a full ride in the USA?",
            answer:
              "Yes — a small group of private US universities meet 100% of demonstrated financial need for international students, and several public/private colleges offer full-tuition merit awards for high SAT + GPA.",
          },
          {
            question: "What financial form do international students submit for US aid?",
            answer:
              "Most private US colleges require the CSS Profile (or ISFAA) with translated family income documents. International students are not eligible for US federal FAFSA aid.",
          },
          {
            question: "Do I need SAT to apply to US universities for 2027?",
            answer:
              "Several top US universities have reinstated required SAT/ACT scores, and even at test-optional schools a high SAT strengthens scholarship chances for Central Asian applicants.",
          },
        ],
      },
      uz: {
        title: "AQShda grant va financial aid bilan oʻqish 2027: eng yaxshi universitetlar",
        description:
          "Xalqaro talabalarga need-based financial aid va stipendiya beruvchi AQSh universitetlari, Common App hamda SAT boʻyicha qoʻllanma.",
        h1: "AQShda moliyaviy yordam (financial aid) beruvchi universitetlar (2027)",
        intro:
          "Xalqaro abituriyentlarga moliyaviy yordam yoki merit stipendiya taqdim etuvchi AQSh universitetlarini solishtiring. Raqobat yuqori boʻlgani uchun roʻyxatni muvozanatli tuzing.",
        highlights: [
          "Toʻliq need-based yordam beruvchi top AQSh universitetlariga kirish qiyin, shu sababli ularni merit-grantli OTMlar va boshqa davlatlar bilan birga tanlang.",
          "Early Action / Early Decision muddatlari 1–15-noyabr, Regular Decision esa 1–15-yanvarda boʻladi.",
          "Yuqori SAT natijasi (1450+) test-optional universitetlarda ham stipendiya olish imkoniyatini sezilarli oshiradi.",
        ],
        faq: [
          {
            question: "Oʻzbekistonlik talaba AQShda 100% grant yutishi mumkinmi?",
            answer:
              "Ha. Bir qator xususiy AQSh universitetlari xalqaro talabalarning 100% moliyaviy ehtiyojini qoplaydi, shuningdek yuqori SAT va GPA uchun toʻliq kontrakt grantlari ham bor.",
          },
          {
            question: "AQShda financial aid olish uchun qaysi anketani toʻldirish kerak?",
            answer:
              "Xususiy universitetlarning koʻpchiligi CSS Profile (yoki ISFAA) hamda oila daromadi haqidagi hujjatlarni soʻraydi. FAFSA faqat AQSh fuqarolari uchun.",
          },
          {
            question: "2027-yil qabulida SAT kerakmi?",
            answer:
              "Koʻplab yetakchi AQSh universitetlari SAT/ACT talabini qaytardi; test-optional joylarda ham kuchli SAT balli grant olishda katta ustunlik beradi.",
          },
        ],
      },
      ru: {
        title: "Учёба в США со стипендией и financial aid 2027",
        description:
          "Университеты США с financial aid и merit-стипендиями для иностранных студентов, дедлайны Common App и советы по SAT на 2027 год.",
        h1: "Университеты США с financial aid для иностранных студентов (2027)",
        intro:
          "Сравните вузы США, предоставляющие need-based помощь или стипендии за заслуги иностранным абитуриентам. Конкурс на полное финансирование высокий, поэтому важно собрать сбалансированный список.",
        highlights: [
          "Колледжи США с полным покрытием потребностей крайне селективны — комбинируйте их с вузами с merit-стипендиями и запасными странами.",
          "Дедлайны Early Action / Early Decision приходятся на 1–15 ноября, Regular Decision — на 1–15 января.",
          "Высокий SAT (1450+) заметно усиливает шансы на стипендию даже в test-optional университетах.",
        ],
        faq: [
          {
            question: "Можно ли получить полное финансирование в США иностранцу?",
            answer:
              "Да: ряд частных университетов покрывают 100% доказанной финансовой потребности иностранных студентов, а также существуют крупные merit-стипендии за высокий SAT и GPA.",
          },
          {
            question: "Какую форму нужно подавать на financial aid в США?",
            answer:
              "Большинство частных вузов используют CSS Profile (или ISFAA) с подтверждением дохода семьи. FAFSA доступна только гражданам и резидентам США.",
          },
          {
            question: "Нужен ли SAT для поступления в США в 2027 году?",
            answer:
              "Часть ведущих вузов вернула обязательный SAT/ACT, а в остальных высокий результат существенно повышает шансы на стипендию.",
          },
        ],
      },
    },
  },
  {
    slug: "study-in-uk-ucas",
    universityFilter: { country: "GB", sort: "rank" },
    exploreQuery: "country=GB",
    scholarshipCountries: ["GB"],
    articleSlugs: ["ucas-2027", "english-tests-central-asia", "uzbekistan-11-year-certificate"],
    copy: {
      en: {
        title: "Study in the UK & UCAS 2027 guide for Central Asian students",
        description:
          "Top UK universities, UCAS 2027 deadlines, foundation-year routes for 11-year certificates, IELTS requirements and UK scholarships.",
        h1: "Study in the UK (2027): universities, UCAS & entry routes",
        intro:
          "Explore ranked British universities and how UCAS 2027 works for applicants from Uzbekistan and Central Asia — including the 5-choice limit, October/January deadlines and foundation pathways.",
        highlights: [
          "All UK undergraduate applications go through UCAS (up to 5 choices). Oxford, Cambridge and Medicine close mid-October; equal-consideration deadline is in January.",
          "11-year school graduates from Uzbekistan/Kazakhstan typically apply via an International Foundation Year, A-Levels, IB, or 1st year of a local university.",
          "UK bachelor's degrees in England/Wales take 3 years (4 in Scotland), reducing total living costs compared to 4-year programmes.",
        ],
        faq: [
          {
            question: "Can I enter a UK bachelor's degree directly after 11th grade?",
            answer:
              "Usually no — most UK universities require an International Foundation Year, A-Levels, IB Diploma, or one completed year at a recognized university in your home country.",
          },
          {
            question: "How many UK universities can I apply to on UCAS?",
            answer:
              "Up to 5 courses in one UCAS cycle (with a single application fee), and you cannot apply to both Oxford and Cambridge in the same year.",
          },
          {
            question: "What IELTS score do UK universities require?",
            answer:
              "Typical undergraduate minimums range from IELTS 6.0 to 7.0 overall (often UKVI IELTS for foundation years).",
          },
        ],
      },
      uz: {
        title: "Buyuk Britaniyada oʻqish va UCAS 2027 qoʻllanmasi",
        description:
          "Buyuk Britaniya universitetlari, UCAS 2027 muddatlari, 11-sinf bitiruvchilari uchun Foundation yoʻli va IELTS talablari.",
        h1: "Buyuk Britaniyada oʻqish (2027): universitetlar va UCAS",
        intro:
          "Britaniya universitetlari reytingi, kontraktlari hamda Oʻzbekiston va Markaziy Osiyo abituriyentlari uchun UCAS 2027 tizimi qoidalari.",
        highlights: [
          "Britaniyada bakalavrga hujjatlar yagona UCAS portali orqali (5 tagacha dasturga) topshiriladi: Oksford/Kembrij va tibbiyot oktabr oʻrtasida, asosiy qabul yanvarda yopiladi.",
          "11 yillik shahodatnoma egalari odatda International Foundation Year, A-Levels, IB yoki mahalliy OTMning 1-kursidan soʻng kiradi.",
          "Angliya va Uelsda bakalavriat 3 yil davom etadi (Shotlandiyada 4 yil), bu umumiy yashash xarajatini kamaytiradi.",
        ],
        faq: [
          {
            question: "11-sinfdan keyin toʻgʻridan-toʻgʻri Britaniya bakalavriga kirish mumkinmi?",
            answer:
              "Odatda yoʻq — koʻpchilik Britaniya universitetlari International Foundation Year, A-Levels, IB yoki mahalliy universitetning 1-kursini talab qiladi.",
          },
          {
            question: "UCAS orqali nechta universitetga topshirish mumkin?",
            answer:
              "Bir qabul mavsumida 5 tagacha yoʻnalishga topshirish mumkin (Oksford va Kembrijga bir yilda ikkalasiga birdaniga topshirib boʻlmaydi).",
          },
          {
            question: "Britaniya universitetlari qancha IELTS soʻraydi?",
            answer:
              "Odatda umumiy IELTS 6.0–7.0 talab qilinadi (Foundation bosqichi uchun koʻpincha UKVI IELTS kerak).",
          },
        ],
      },
      ru: {
        title: "Учёба в Великобритании и UCAS 2027 для студентов из СНГ",
        description:
          "Лучшие университеты Великобритании, дедлайны UCAS 2027, поступление через Foundation после 11 класса, требования IELTS и стипендии.",
        h1: "Учёба в Великобритании (2027): вузы, UCAS и требования",
        intro:
          "Подборка британских университетов и ключевые правила поступления через UCAS 2027 для абитуриентов из Узбекистана, Казахстана и СНГ.",
        highlights: [
          "Подача на бакалавриат идёт через UCAS (до 5 программ): Оксфорд, Кембридж и медицина закрываются в середине октября, основной дедлайн — в январе.",
          "После 11-летнего аттестата обычно поступают через International Foundation Year, A-Levels, IB или после 1 курса местного вуза.",
          "Бакалавриат в Англии и Уэльсе длится 3 года (в Шотландии 4), что снижает общие расходы на проживание.",
        ],
        faq: [
          {
            question: "Можно ли поступить в британский вуз сразу после 11 класса?",
            answer:
              "Обычно нет — требуется International Foundation Year, A-Levels, IB либо законченный 1 курс признанного вуза дома.",
          },
          {
            question: "В сколько вузов можно подать через UCAS?",
            answer:
              "До 5 программ за один цикл (при этом нельзя одновременно подавать в Оксфорд и Кембридж).",
          },
          {
            question: "Какой балл IELTS нужен для Великобритании?",
            answer:
              "Обычно 6.0–7.0 на бакалавриат (для Foundation часто требуется именно IELTS for UKVI).",
          },
        ],
      },
    },
  },
  {
    slug: "government-scholarships-abroad",
    universityFilter: { country: "CN,TR,JP,KR,HU", scholarships: "yes", sort: "rank" },
    exploreQuery: "country=CN,TR,JP,KR,HU&scholarships=yes",
    scholarshipCountries: ["CN", "TR", "JP", "KR", "HU"],
    priorityScholarships: [
      "csc-china-undergraduate",
      "turkiye-burslari-undergraduate",
      "mext-japan-undergraduate",
      "gks-korea-undergraduate",
      "stipendium-hungaricum",
    ],
    articleSlugs: [
      "stipendium-hungaricum-central-asia",
      "south-korea-gks-direct",
      "student-visa-basics",
    ],
    copy: {
      en: {
        title: "Government scholarships abroad 2027: China CSC, Türkiye Bursları, Japan MEXT & GKS",
        description:
          "Compare the major full-ride government scholarships open to Central Asian students: CSC, Türkiye Bursları, MEXT, GKS and Stipendium Hungaricum.",
        h1: "Government scholarships abroad (2027): CSC, Türkiye Bursları, MEXT & GKS",
        intro:
          "Compare national full scholarships that cover tuition, housing and a monthly stipend for bachelor's students from Uzbekistan and Central Asia.",
        highlights: [
          "Türkiye Bursları: single online portal (Jan–Feb), includes 1-year Turkish course, dormitory, flights and stipend.",
          "China CSC: Type A (embassy) and Type B (university direct), usually Jan–Mar.",
          "Japan MEXT & Korea GKS: embassy-screened full scholarships with 1-year preparatory language training.",
        ],
        faq: [
          {
            question: "Can I apply to multiple government scholarships in the same year?",
            answer:
              "Yes — you can apply to Stipendium Hungaricum, Türkiye Bursları, China CSC, GKS and MEXT in parallel, then accept the best offer.",
          },
          {
            question: "Do government scholarships cover flights and accommodation?",
            answer:
              "Türkiye Bursları, GKS and MEXT include round-trip airfare and housing/stipend; Stipendium Hungaricum and CSC cover tuition, dormitory (or housing allowance) and monthly stipend.",
          },
          {
            question: "What GPA is competitive for national scholarships?",
            answer:
              "Aim for at least 80%–85%+ (equivalent to 4.2+/5.0), strong motivation letters, and clean official transcripts.",
          },
        ],
      },
      uz: {
        title: "Xorijiy davlat grantlari 2027: Xitoy CSC, Türkiye Bursları, Yaponiya MEXT va GKS",
        description:
          "Markaziy Osiyo talabalari uchun toʻliq davlat grantlarini solishtiring: Xitoy CSC, Turkiya Burslari, Yaponiya MEXT, Koreya GKS va Stipendium Hungaricum.",
        h1: "Xorijiy davlat grantlari (2027): CSC, Türkiye Bursları, MEXT va GKS",
        intro:
          "Kontrakt, yotoqxona va oylik stipendiyani toʻliq qoplaydigan eng yirik davlat grant dasturlari hamda ularga kiruvchi universitetlar.",
        highlights: [
          "Türkiye Bursları: yagona onlayn portal (yanvar–fevral), 1 yillik turk tili, yotoqxona, aviachipta va stipendiya.",
          "Xitoy CSC: Type A (elchixona) va Type B (universitet orqali), odatda yanvar–mart.",
          "Yaponiya MEXT va Koreya GKS: 1 yillik til tayyorlov kursi bilan toʻliq davlat grantlari.",
        ],
        faq: [
          {
            question: "Bir yilda bir nechta davlat grantiga topshirsa boʻladimi?",
            answer:
              "Ha, Stipendium Hungaricum, Türkiye Bursları, CSC, GKS va MEXT ga parallel topshirib, eng yaxshi taklifni tanlash mumkin.",
          },
          {
            question: "Davlat grantlari aviachipta va yotoqxonani qoplaydimi?",
            answer:
              "Türkiye Bursları, GKS va MEXT aviachipta hamda yashash xarajatini qoplaydi; Stipendium Hungaricum va CSC esa kontrakt, yotoqxona va oylik stipendiya beradi.",
          },
          {
            question: "Raqobatbardosh boʻlish uchun maktab baholari qanday boʻlishi kerak?",
            answer:
              "Kamida 80%–85%+ (5 ballikda 4.2+), kuchli motivatsion xat va toʻgʻri tayyorlangan rasmiy hujjatlar tavsiya etiladi.",
          },
        ],
      },
      ru: {
        title: "Государственные гранты за границей 2027: Китай CSC, Türkiye Bursları, Япония MEXT и GKS",
        description:
          "Сравнение главных полных госстипендий для студентов из Узбекистана и СНГ: China CSC, Türkiye Bursları, Japan MEXT, Korea GKS и Stipendium Hungaricum.",
        h1: "Государственные гранты за границей (2027): CSC, Türkiye Bursları, MEXT и GKS",
        intro:
          "Подборка полных национальных стипендий, покрывающих обучение, общежитие и ежемесячные расходы на бакалавриате для абитуриентов из Центральной Азии.",
        highlights: [
          "Türkiye Bursları: единый портал (январь–февраль), включает год турецкого языка, общежитие, перелёт и стипендию.",
          "Китай CSC: Type A (посольство) и Type B (вуз напрямую), обычно январь–март.",
          "Япония MEXT и Корея GKS: полные государственные гранты с подготовительным языковым годом.",
        ],
        faq: [
          {
            question: "Можно ли подавать сразу на несколько госгрантов в один год?",
            answer:
              "Да — подача в Stipendium Hungaricum, Türkiye Bursları, CSC, GKS и MEXT независима, после результатов можно выбрать лучшее предложение.",
          },
          {
            question: "Покрывают ли госгранты перелёт и жильё?",
            answer:
              "Türkiye Bursları, GKS и MEXT покрывают перелёт, жильё и стипендию; Stipendium Hungaricum и CSC — обучение, общежитие (или компенсацию) и ежемесячную выплату.",
          },
          {
            question: "Какой средний балл нужен для участия?",
            answer:
              "Ориентируйтесь на 80%–85%+ (от 4.2/5.0), сильное мотивационное письмо и вовремя подготовленные переводы документов.",
          },
        ],
      },
    },
  },
];

export const getSearchGuide = (slug: string): SearchGuide | undefined =>
  SEARCH_GUIDES.find((g) => g.slug === slug);

export function searchGuideFilters(guide: SearchGuide): Filters {
  return { ...defaultFilters, ...guide.universityFilter };
}

export function guidePath(locale: SeoLocale, slug?: string): string {
  const prefix = locale === "en" ? "" : `/${locale}`;
  return slug ? `${prefix}/guides/${slug}` : `${prefix}/guides`;
}
