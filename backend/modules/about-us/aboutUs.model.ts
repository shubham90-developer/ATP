import { Schema, model } from "mongoose";
import type { IAboutUs, IAboutContent } from "./aboutUs.interface";

export const ABOUT_US_ID = "about-us";
const local = new Schema(
  { en: { type: String, default: "" }, ar: { type: String, default: "" } },
  { _id: false },
);
const media = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);
const images = new Schema(
  { en: { type: [media], default: [] }, ar: { type: [media], default: [] } },
  { _id: false },
);
const heading = {
  badge: local,
  title: local,
  highlightedTitle: local,
  titleSuffix: local,
};
const card = { number: String, title: local, text: local, icon: String };
const stat = { value: local, label: local, icon: String };
const imageItem = { id: { type: String, required: true }, image: images };
const member = { ...imageItem, name: local, role: local };
const sub = (shape: object) => new Schema(shape, { _id: false });

const aboutUsSchema = new Schema<IAboutUs>(
  {
    _id: { type: String, default: ABOUT_US_ID },
    watermark: images,
    hero: sub({
      ...heading,
      subtitle: local,
      description: local,
      heroImage: images,
    }),
    globalFootprint: sub({
      ...heading,
      locations: [sub({ city: local, country: local })],
    }),
    counter: sub({ ...heading, counters: [sub(stat)] }),
    methodology: sub({
      ...heading,
      steps: [
        sub({
          ...imageItem,
          number: String,
          title: local,
          text: local,
          imageSide: { type: String, enum: ["left", "right"] },
        }),
      ],
    }),
    market: sub({
      ...heading,
      quote: local,
      quoteAuthor: local,
      description: local,
      image: images,
    }),
    whoWeServe: sub({ ...heading, cards: [sub(card)] }),
    quote: sub({ text: local, author: local }),
    founder: sub({
      ...heading,
      paragraphs: [local],
      name: local,
      role: local,
      imageAlt: local,
      image: images,
    }),
    leadershipManagement: sub({ ...heading, cards: [sub(card)] }),
    awards: sub({
      ...heading,
      totalLabel: local,
      swipeLabel: local,
      items: [sub({ ...imageItem, year: Number, by: local, title: local })],
    }),
    leadership: sub({ ...heading, members: [sub(member)] }),
    team: sub({
      ...heading,
      buttonLabel: local,
      buttonHref: String,
      members: [sub({ ...member, moveUp: Number, zoom: Number })],
    }),
    successStory: sub({ ...heading, cards: [sub(card)] }),
    faq: sub({ ...heading, items: [sub({ question: local, answer: local })] }),
    homeAbout: sub({
      ...heading,
      description: local,
      images: [sub(imageItem)],
      stats: [sub(stat)],
      buttonLabel: local,
      buttonHref: String,
    }),
    seo: sub({
      title: local,
      description: local,
      keywords: sub({ en: [String], ar: [String] }),
      openGraph: sub({
        title: local,
        description: local,
        type: { type: String, enum: ["website"] },
      }),
    }),
  },
  { timestamps: true, optimisticConcurrency: true, collection: "atp_about_us" },
);

export const AboutUs = model<IAboutUs>("ATPAboutUs", aboutUsSchema);

// Default content is kept here so the module needs only five files.
// English is copied from the frontend; Arabic is translated.
const t = (en: string, ar: string) => ({ en, ar });
const m = (url: string) => ({
  en: [{ url, publicId: "" }],
  ar: [{ url, publicId: "" }],
});
const h = (
  badge: ReturnType<typeof t>,
  title: ReturnType<typeof t>,
  highlightedTitle: ReturnType<typeof t>,
  titleSuffix = t("", ""),
) => ({ badge, title, highlightedTitle, titleSuffix });
const c = (
  number: string,
  title: ReturnType<typeof t>,
  text: ReturnType<typeof t>,
  icon: string,
) => ({ number, title, text, icon });
const statDefault = (
  value: ReturnType<typeof t>,
  label: ReturnType<typeof t>,
  icon?: string,
) => ({ value, label, ...(icon ? { icon } : {}) });
const l = (city: ReturnType<typeof t>) => ({
  city,
  country: t("United Arab Emirates", "الإمارات العربية المتحدة"),
});
const memberDefault = (
  id: string,
  name: ReturnType<typeof t>,
  role: ReturnType<typeof t>,
  url: string,
) => ({ id, name, role, image: m(url) });
const awardDefault = (
  id: string,
  year: number,
  by: ReturnType<typeof t>,
  title: ReturnType<typeof t>,
  url: string,
) => ({ id, year, by, title, image: m(url) });
const f = (question: ReturnType<typeof t>, answer: ReturnType<typeof t>) => ({
  question,
  answer,
});

const companyDescription = t(
  "Established in 2013, Al Tharwaneya Property and General Maintenance in Abu Dhabi offers comprehensive real estate services, including buying, selling, renting, and maintenance for various property types. Our experienced team holds all necessary certificates and licenses, providing innovative solutions and expert advice to lead in the industry.",
  "تأسست الثروانية للعقارات والصيانة العامة في أبوظبي عام 2013، وتقدم خدمات عقارية شاملة تشمل شراء وبيع وتأجير وصيانة مختلف أنواع العقارات. يمتلك فريقنا ذو الخبرة جميع الشهادات والتراخيص اللازمة، ويقدم حلولاً مبتكرة واستشارات متخصصة للريادة في القطاع العقاري.",
);
const founderName = t("SHAKEEL NASIRUDDIN KHAN", "شكيل ناصر الدين خان");
const advisoryText = t(
  "Market expertise backed by analytical thinking, a deep understanding of investor psychology and exit strategies, and multilingual, multicultural client engagement.",
  "خبرة في السوق مدعومة بالتفكير التحليلي والفهم العميق لنفسية المستثمرين واستراتيجيات التخارج، والتواصل مع العملاء بمختلف اللغات والثقافات.",
);
const operationsText = t(
  "Asset oversight, tenant relations, maintenance coordination, and post-handover property management focused on long-term performance.",
  "الإشراف على الأصول وعلاقات المستأجرين وتنسيق الصيانة وإدارة العقارات بعد التسليم، مع التركيز على الأداء طويل الأجل.",
);
const governanceText = t(
  "Transactions managed through licensed and regulated partners, with processes aligned to financial, regulatory, and digital compliance, supported by strict confidentiality and data protection.",
  "إدارة المعاملات من خلال شركاء مرخصين وخاضعين للرقابة، وفق إجراءات تتوافق مع متطلبات الامتثال المالي والتنظيمي والرقمي، مع ضمان السرية الصارمة وحماية البيانات.",
);

export const DEFAULT_ABOUT_US: IAboutContent = {
  watermark: m("/img/logo.webp"),
  // ChooseArea.tsx
  hero: {
    ...h(
      t("Choosing AL THARWANEYA", "اختيار الثروانية"),
      t("An Exclusive Real Estate", "تجربة عقارية"),
      t("Experience", "استثنائية"),
    ),
    subtitle: t(
      "Built in Five Years, Recognized Among Real Estate Leaders.",
      "بُنيت خلال خمس سنوات وحظيت بالتقدير بين رواد القطاع العقاري.",
    ),
    description: companyDescription,
    heroImage: m("/img/projects/1.avif"),
  },
  // GlobalFootprint.tsx
  globalFootprint: {
    ...h(
      t("Global Footprint", "الحضور العالمي"),
      t("From the", "من"),
      t("Abu Dhabi", "أبوظبي"),
      t("outward.", "إلى العالم."),
    ),
    locations: [
      l(t("Abu Dhabi", "أبوظبي")),
      l(t("Dubai", "دبي")),
      l(t("Ras Al Khaimah", "رأس الخيمة")),
      l(t("AL Shamkha", "الشامخة")),
      l(t("Fujaira", "الفجيرة")),
      l(t("Yas Golf", "ياس غولف")),
    ],
  },
  // Counter.tsx
  counter: {
    ...h(
      t("The House in Numbers", "الشركة بالأرقام"),
      t("Built on", "مبنية على"),
      t("structure.", "أسس منظمة."),
    ),
    counters: [
      statDefault(
        t("15+", "+15"),
        t("Years Combined Experience", "سنوات من الخبرة المشتركة"),
      ),
      statDefault(t("8", "8"), t("Global Markets", "أسواق عالمية")),
      statDefault(t("12", "12"), t("Cities Covered", "مدينة ضمن نطاق التغطية")),
      statDefault(t("6", "6"), t("Services", "خدمات")),
    ],
  },
  // OurMethodology.tsx
  methodology: {
    ...h(
      t("Our Values", "قيمنا"),
      t("We deliver Real Estate", "نقدم"),
      t("projects", "مشاريع عقارية"),
    ),
    steps: [
      {
        id: "1",
        number: "01",
        title: t("Our Mission", "رسالتنا"),
        text: t(
          "Excel in real estate with quality, transparency, sustainability, and innovation, your trusted partner in property excellence.",
          "التميز في العقارات من خلال الجودة والشفافية والاستدامة والابتكار، لنكون شريككم الموثوق في التميز العقاري.",
        ),
        image: m("/img/projects/1.avif"),
        imageSide: "left",
      },
      {
        id: "2",
        number: "02",
        title: t("Our Vision", "رؤيتنا"),
        text: t(
          "At ATP, we aim to lead in Real Estate and Maintenance, setting gold standards for success.",
          "نسعى في ATP إلى الريادة في العقارات والصيانة ووضع معايير ذهبية للنجاح.",
        ),
        image: m("/img/projects/2.avif"),
        imageSide: "right",
      },
      {
        id: "3",
        number: "03",
        title: t("Core Values", "القيم الأساسية"),
        text: t(
          "A dedication to continuous development and innovation in the real estate and maintenance services field, with a focus on meeting evolving customer demands.",
          "الالتزام بالتطوير المستمر والابتكار في مجال العقارات وخدمات الصيانة، مع التركيز على تلبية متطلبات العملاء المتغيرة.",
        ),
        image: m("/img/projects/3.avif"),
        imageSide: "left",
      },
    ],
  },
  // MarketSection.tsx
  market: {
    ...h(
      t("The UAE Market", "سوق الإمارات"),
      t("Invest Where Opportunity Continues to", "استثمر حيث تستمر الفرص في"),
      t("Grow.", "النمو."),
    ),
    quote: t(
      '"Volume creates noise, Precision creates trust."',
      '"الكثرة تخلق الضجيج، والدقة تبني الثقة."',
    ),
    quoteAuthor: founderName,
    description: companyDescription,
    image: m("/img/projects/1.avif"),
  },
  // WhoServe.tsx
  whoWeServe: {
    ...h(
      t("Who We Serve", "من نخدم"),
      t("Built for Discerning", "مصممة لتلبية تطلعات ملاك"),
      t("Abu Dhabi", "أبوظبي"),
      t("Owners.", "ذوي الذوق الرفيع."),
    ),
    cards: [
      c(
        "01",
        t("High-Net-Worth Individuals", "الأفراد ذوو الملاءة المالية العالية"),
        t(
          "Private clients who value discretion, structure, and relationships measured in decades rather than transactions.",
          "عملاء من القطاع الخاص يقدّرون الخصوصية والتنظيم والعلاقات التي تُقاس بالعقود لا بالمعاملات.",
        ),
        "LuDiamond",
      ),
      c(
        "02",
        t(
          "Regional & International Investors",
          "المستثمرون الإقليميون والدوليون",
        ),
        t(
          "Investors seeking exposure to the UAE market through data-driven yield analysis, capital appreciation planning, and clearly defined exit strategies.",
          "مستثمرون يسعون إلى دخول سوق الإمارات من خلال تحليل العوائد المعتمد على البيانات والتخطيط لنمو رأس المال واستراتيجيات التخارج الواضحة.",
        ),
        "LuCompass",
      ),
      c(
        "03",
        t("Business Owners & Entrepreneurs", "أصحاب الأعمال ورواد الأعمال"),
        t(
          "Business owners structuring commercial acquisitions, relocations, and compliant transactions through regulated partners.",
          "أصحاب أعمال ينظمون عمليات الاستحواذ التجارية والانتقال والمعاملات المتوافقة مع اللوائح عبر شركاء خاضعين للرقابة.",
        ),
        "LuHandshake",
      ),
      c(
        "04",
        t(
          "Corporate Clients & Executives",
          "عملاء الشركات والمديرون التنفيذيون",
        ),
        t(
          "Organizations and executives requiring coordinated, end-to-end real estate and relocation support.",
          "مؤسسات ومديرون تنفيذيون يحتاجون إلى دعم عقاري متكامل ومنسق وخدمات الانتقال.",
        ),
        "LuShield",
      ),
      c(
        "05",
        t("Strategic Development Partners", "شركاء التطوير الاستراتيجي"),
        t(
          "Developers and institutions partnering on curated distribution strategies and long-term development projects.",
          "مطوّرون ومؤسسات يتشاركون في استراتيجيات توزيع مدروسة ومشاريع تطوير طويلة الأجل.",
        ),
        "LuHandshake",
      ),
    ],
  },
  // QuoteSection.tsx
  quote: {
    text: t(
      "Markets move fast. Structure is what protects capital when they do.",
      "تتحرك الأسواق بسرعة، والتنظيم هو ما يحمي رأس المال عندما يحدث ذلك.",
    ),
    author: t(
      "— SHAKEEL NASIRUDDIN KHAN, Founder",
      "— شكيل ناصر الدين خان، المؤسس",
    ),
  },
  // CEOIntro.tsx
  founder: {
    ...h(
      t("From Our Founder", "من مؤسسنا"),
      t(
        "The transaction ends. Our responsibility",
        "تنتهي المعاملة. لكن مسؤوليتنا",
      ),
      t("doesn't.", "لا تنتهي."),
    ),
    paragraphs: [
      t(
        "Successfully obtain MBA in INTERNATIONAL BUSINESS covering 19 subjects with “INTERNATIONAL BUSINESS AS MAJOR SUBJECT” from INTER AMERICAN UNIVERSITY (WASHINGTION DC)",
        "حصل بنجاح على ماجستير إدارة الأعمال في الأعمال الدولية، والذي شمل 19 مادة مع تخصص رئيسي في الأعمال الدولية، من جامعة إنتر أمريكان (واشنطن العاصمة).",
      ),
      t(
        "Additionally Completed Supply and Change Management FROM DELFT in HOLLAND & Successfully completed trainings in following areas “Coaching workshop” “Recruit the Best” “LEADING CHANGE” “Front line business Management”, covering 3 Important Modules of Business “Employee Engagement, Business Ops & Managing performance culture”",
        "كما أكمل دراسة إدارة الإمداد والتغيير في دلفت بهولندا، وأتم بنجاح تدريبات في مجالات ورشة التدريب، واستقطاب الأفضل، وقيادة التغيير، وإدارة الأعمال في الخطوط الأمامية، وشملت ثلاثة محاور مهمة: مشاركة الموظفين وعمليات الأعمال وإدارة ثقافة الأداء.",
      ),
    ],
    name: founderName,
    role: t("Founder & Chief Executive Officer", "المؤسس والرئيس التنفيذي"),
    imageAlt: t(
      "Ahmad Abuisnaineh, Founder & Chief Executive Officer",
      "أحمد أبو سنينة، المؤسس والرئيس التنفيذي",
    ),
    image: m("/img/team/CEO STANDING.webp"),
  },
  // LeadershipManagement.tsx
  leadershipManagement: {
    ...h(
      t("Leadership & Management", "القيادة والإدارة"),
      t("Expertise,", "خبرة"),
      t("Structured.", "منظمة."),
    ),
    cards: [
      c(
        "01",
        t("Advisory & Sales", "الاستشارات والمبيعات"),
        advisoryText,
        "LuDiamond",
      ),
      c(
        "02",
        t("Property Operations", "العمليات العقارية"),
        operationsText,
        "LuCompass",
      ),
      c(
        "03",
        t("Governance & Standards", "الحوكمة والمعايير"),
        governanceText,
        "LuHandshake",
      ),
    ],
  },
  // Awards.tsx — frontend labels the awards as sample data.
  awards: {
    ...h(
      t("Recognition", "التقدير"),
      t("Award-winning,", "حائزون على الجوائز،"),
      t("by every measure.", "بكل المقاييس."),
    ),
    totalLabel: t("18+ recognitions", "أكثر من 18 تكريماً"),
    swipeLabel: t("swipe →", "اسحب ←"),
    items: [
      awardDefault(
        "1",
        2026,
        t("Binghatti", "بن غاطي"),
        t("Broker Recognition Award", "جائزة تقدير الوسطاء"),
        "/img/about/2.jpg",
      ),
      awardDefault(
        "2",
        2026,
        t("Azizi", "عزيزي"),
        t("Channel Partnership Award", "جائزة شراكة قنوات التوزيع"),
        "/img/about/3.jpg",
      ),
      awardDefault(
        "3",
        2026,
        t("dubizzle", "دوبيزل"),
        t("Agency of the Year", "وكالة العام"),
        "/img/about/3.jpg",
      ),
      awardDefault(
        "4",
        2026,
        t("Modon", "مدن"),
        t("Top Broker Award", "جائزة أفضل وسيط"),
        "/img/about/2.jpg",
      ),
      awardDefault(
        "5",
        2025,
        t("Aldar · SODIC", "الدار · سوديك"),
        t("Top #1 Performing Broker Agency", "وكالة الوساطة الأولى أداءً"),
        "/img/about/3.jpg",
      ),
      awardDefault(
        "6",
        2025,
        t("Company Name", "اسم الشركة"),
        t("Award Title", "اسم الجائزة"),
        "/img/about/2.jpg",
      ),
    ],
  },
  // Ourleadership.tsx
  leadership: {
    ...h(
      t("Meet Our Experts", "تعرّف على خبرائنا"),
      t("Our", "فريق"),
      t("leadership.", "قيادتنا."),
    ),
    members: [
      memberDefault(
        "1",
        t(
          "ABDULLA KHALFAN SALEM MIFTAH ALMANSOORI",
          "عبدالله خلفان سالم مفتاح المنصوري",
        ),
        t("Chairman", "رئيس مجلس الإدارة"),
        "/img/team/chairman.webp",
      ),
      memberDefault(
        "2",
        founderName,
        t("Chief Executive Officer", "الرئيس التنفيذي"),
        "/img/team/CEO STANDING.webp",
      ),
    ],
  },
  // OurTeam.tsx
  team: {
    ...h(
      t("Our Experts", "خبراؤنا"),
      t("The Team Behind Every Success at", "الفريق وراء كل نجاح في"),
      t("Al Tharwaneya.", "الثروانية."),
    ),
    buttonLabel: t("Meet the Full Team", "تعرّف على الفريق بالكامل"),
    buttonHref: "/our-team",
    members: [
      {
        ...memberDefault(
          "1",
          t("GOHAR", "جوهر"),
          t("IT DIRECTOR", "مدير تقنية المعلومات"),
          "/img/team/GOHAR.webp",
        ),
        moveUp: 0,
        zoom: 1,
      },
      {
        ...memberDefault(
          "2",
          t("SHAM", "شام"),
          t("MARKETING MANAGER", "مدير التسويق"),
          "/img/team/SHAM.webp",
        ),
        moveUp: 0,
        zoom: 1,
      },
      {
        ...memberDefault(
          "3",
          t("ARSHAD", "أرشد"),
          t("ACCOUNTANT", "محاسب"),
          "/img/team/ARSHAD.webp",
        ),
        moveUp: 0,
        zoom: 1,
      },
    ],
  },
  // SuccessStory.tsx
  successStory: {
    ...h(
      t("Success, Defined Properly", "النجاح بمفهومه الصحيح"),
      t("Measured after the", "يُقاس بعد"),
      t("transaction.", "إتمام المعاملة."),
    ),
    cards: [
      c(
        "01",
        t("Repeat Client Engagement", "استمرار تعامل العملاء"),
        advisoryText,
        "LuDiamond",
      ),
      c(
        "02",
        t("Asset Performance Beyond Handover", "أداء الأصول بعد التسليم"),
        operationsText,
        "LuCompass",
      ),
      c(
        "03",
        t("Long-Term Portfolio Outcomes", "نتائج المحافظ طويلة الأجل"),
        governanceText,
        "LuHandshake",
      ),
      c(
        "04",
        t("Decision Durability Over Time", "استدامة القرارات بمرور الوقت"),
        governanceText,
        "LuHandshake",
      ),
    ],
  },
  // Faq.tsx — About page-specific list
  faq: {
    ...h(
      t("FAQ", "الأسئلة الشائعة"),
      t("Frequently Asked", "الأسئلة"),
      t("Questions", "المتكررة"),
    ),
    items: [
      f(
        t(
          "How do you help me find the right property?",
          "كيف تساعدونني في العثور على العقار المناسب؟",
        ),
        t(
          "We start by understanding your goals, budget and lifestyle, then shortlist properties that fit and guide you through every viewing and decision.",
          "نبدأ بفهم أهدافك وميزانيتك ونمط حياتك، ثم نختار العقارات المناسبة ونرشدك خلال كل معاينة وقرار.",
        ),
      ),
      f(
        t(
          "Do you assist with financing and paperwork?",
          "هل تساعدون في التمويل والإجراءات الورقية؟",
        ),
        t(
          "Yes. We coordinate with banks and regulated partners and handle the documentation so the transaction stays clear and compliant.",
          "نعم. ننسق مع البنوك والشركاء الخاضعين للرقابة ونتولى الوثائق لضمان وضوح المعاملة وامتثالها للأنظمة.",
        ),
      ),
      f(
        t(
          "Do you work with international buyers?",
          "هل تتعاملون مع المشترين الدوليين؟",
        ),
        t(
          "Yes. We support buyers from around the world, including remote viewings, legal guidance and relocation support.",
          "نعم. ندعم المشترين من جميع أنحاء العالم، بما يشمل المعاينات عن بُعد والإرشاد القانوني ودعم الانتقال.",
        ),
      ),
      f(
        t(
          "What types of properties do you offer?",
          "ما أنواع العقارات التي تقدمونها؟",
        ),
        t(
          "We offer residential and commercial properties, including apartments, villas and off-plan developments.",
          "نقدم عقارات سكنية وتجارية، بما في ذلك الشقق والفلل والمشاريع على الخارطة.",
        ),
      ),
      f(
        t("Can I schedule a private viewing?", "هل يمكنني حجز معاينة خاصة؟"),
        t(
          "Of course. Contact us and we will arrange a private viewing at a time that suits you.",
          "بالطبع. تواصل معنا وسنرتب معاينة خاصة في الوقت المناسب لك.",
        ),
      ),
      f(
        t("What about post-purchase service?", "ماذا عن خدمات ما بعد الشراء؟"),
        t(
          "Our support continues after closing, from property management and maintenance to resale and portfolio advice.",
          "يستمر دعمنا بعد إتمام الصفقة، من إدارة العقارات والصيانة إلى إعادة البيع والاستشارات المتعلقة بالمحافظ العقارية.",
        ),
      ),
    ],
  },
  // app/pages/AboutUs.tsx — homepage teaser (separate from /about)
  homeAbout: {
    ...h(
      t("About Us", "من نحن"),
      t("We deliver Real Estate", "نقدم"),
      t("projects", "مشاريع عقارية"),
    ),
    description: companyDescription,
    images: [
      { id: "1", image: m("/img/about/2.jpg") },
      { id: "2", image: m("/img/about/1.webp") },
      { id: "3", image: m("/img/about/3.jpg") },
    ],
    stats: [
      statDefault(
        t("15+ years", "أكثر من 15 عاماً"),
        t("Combined Experience", "الخبرة المشتركة"),
        "FiAward",
      ),
      statDefault(
        t("10 markets", "10 أسواق"),
        t("UAE & Worldwide", "الإمارات والعالم"),
        "FiMapPin",
      ),
      statDefault(
        t("6 services", "6 خدمات"),
        t("One Partner, Total Coverage", "شريك واحد وتغطية شاملة"),
        "FiHome",
      ),
      statDefault(
        t("Multilingual", "متعدد اللغات"),
        t("Client Engagement", "التواصل مع العملاء"),
        "LuLanguages",
      ),
    ],
    buttonLabel: t("Read Our Story", "اقرأ قصتنا"),
    buttonHref: "/about",
  },
  // app/about/page.tsx metadata (as currently written in the frontend).
  seo: {
    title: t(
      "AL THARWANEYA | Interior Solutions & Operable Walls UAE",
      "الثروانية | حلول الديكور الداخلي والجدران المتحركة في الإمارات",
    ),
    description: t(
      "AL THARWANEYA provides premium interior solutions, operable walls, movable partitions, and acoustic sliding folding wall systems across the UAE and GCC.",
      "تقدم الثروانية حلولاً داخلية متميزة وجدراناً متحركة وقواطع قابلة للنقل وأنظمة جدران منزلقة وقابلة للطي وعازلة للصوت في الإمارات ودول مجلس التعاون الخليجي.",
    ),
    keywords: {
      en: [
        "AL THARWANEYA",
        "Interior Solutions UAE",
        "Operable Walls UAE",
        "Movable Partitions",
        "Acoustic Sliding Folding Walls",
        "Office Partitions",
        "Space Management Solutions",
        "Interior Fit Out UAE",
      ],
      ar: [
        "الثروانية",
        "الحلول الداخلية في الإمارات",
        "الجدران المتحركة في الإمارات",
        "القواطع المتحركة",
        "الجدران المنزلقة القابلة للطي والعازلة للصوت",
        "قواطع المكاتب",
        "حلول إدارة المساحات",
        "التجهيزات الداخلية في الإمارات",
      ],
    },
    openGraph: {
      title: t(
        "AL THARWANEYA | Interior Solutions",
        "الثروانية | الحلول الداخلية",
      ),
      description: t(
        "Discover innovative interior solutions, operable walls, and movable partition systems by AL THARWANEYA.",
        "اكتشف الحلول الداخلية المبتكرة والجدران المتحركة وأنظمة القواطع المتحركة من الثروانية.",
      ),
      type: "website",
    },
  },
};
