export interface HeroSlide {
  badge: string;
  titleLine1: string;
  titleHighlight: string;
  description: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  backgroundImage: string;
  statLabel: string;
  statValue: string;
}

export interface FounderProfile {
  fullName: string;
  popularName: string;
  foundationRole: string;
  publicTitle: string;
  businessTitle: string;
  origin: string;
  education: string[];
  portraitImage: string;
  quote: string;
  shortBio: string;
  fullBiography: string[];
  missionStatement: string;
  visionStatement: string;
}

export interface ImpactStat {
  label: string;
  value: number;
  suffix: string;
  prefix?: string;
  description: string;
  iconName: string;
}

export interface LeadershipMember {
  name: string;
  role: string;
  location: string;
  bio: string;
  image: string;
}

export interface TestimonialItem {
  name: string;
  role: string;
  community: string;
  quote: string;
  avatar: string;
}

export interface PartnerItem {
  name: string;
  category: string;
}

export interface SeoMeta {
  title: string;
  description: string;
  keywords: string;
}

export interface SiteConfigData {
  siteName: string;
  tagline: string;
  logoPath: string | null;
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
  officeHours: string;
  facebookUrl: string;
  instagramUrl: string;
  twitterUrl: string;
  youtubeUrl: string;
  founderProfile: FounderProfile;
  heroSlides: HeroSlide[];
  impactStats: ImpactStat[];
  leadership: LeadershipMember[];
  testimonials: TestimonialItem[];
  partners: PartnerItem[];
  seoMeta: SeoMeta;
}

export const DEFAULT_FOUNDER_PROFILE: FounderProfile = {
  fullName: "Hon. Olowonawu Solomon",
  popularName: "King Solomon",
  foundationRole: "Founder & Chairman, King Solomon Foundation (KSF)",
  publicTitle:
    "Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State, Nigeria",
  businessTitle: "Managing Director / Chairman, SkyFree Travels and Tours",
  origin: "Iyara, Ijumu Local Government Area, Kogi State, Nigeria",
  education: [
    "Saint Paul Primary School, Iyara",
    "Ijumu Anglican Science Secondary School, Iyara",
    "Ogun State University (Bachelor's Degree)",
  ],
  portraitImage: "/images/founder/founder-portrait.png",
  quote:
    "True leadership is measured by how many doors we hold open for our children, our widows, our youths, and our communities back home.",
  shortBio:
    "Born and raised in Iyara, Ijumu LGA of Kogi State, Hon. Olowonawu Solomon is a seasoned aviation and travel entrepreneur with over two decades of industry leadership, a dedicated public servant serving as Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State, and the driving visionary behind the King Solomon Foundation.",
  fullBiography: [
    "Hon. Olowonawu Solomon, affectionately known across Kogi State as 'King Solomon' or 'King Solomon Olowo', was born in Iyara, the administrative headquarters of Ijumu Local Government Area, Kogi State, Nigeria. His formative education began at Saint Paul Primary School in Iyara, continued at Ijumu Anglican Science Secondary School, and culminated in a university degree from Ogun State University.",
    "In the private sector, Hon. Solomon built a distinguished career spanning more than two decades in Nigeria's aviation and travel consultancy sector. As Managing Director and Chairman of SkyFree Travels and Tours, he has earned a strong reputation for corporate excellence, reliability, and enterprise leadership.",
    "Deeply rooted in community service and grassroots mobilization, he currently serves as the Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State, Nigeria. Beyond public service, his dedication to human capital development led him to establish the King Solomon Foundation (KSF), a structured philanthropic organization working to improve lives across Iyara, Ogidi, Ayere, Ekinrin-Adde, and the entire Ijumu Local Government Area.",
    "Through KSF, Hon. Olowonawu Solomon champions free JAMB registration drives (including a landmark 500-form rollout in 2026), annual WAEC/GCE sponsorships for indigent scholars, primary school writing material distributions, healthcare institutional grants such as the ₦1 million support to the Iyara Anglican Church Nursing School, annual December 11 widow palliatives, youth vocational training, and cultural preservation initiatives including Iyara Day.",
  ],
  missionStatement:
    "To uplift communities across Iyara and Ijumu Local Government Area through sustainable educational sponsorships, compassionate widow and elder welfare, practical youth vocational empowerment, and strengthened local healthcare institutions.",
  visionStatement:
    "A thriving, self-reliant Ijumu and Kogi State where every child has access to quality education, every woman and youth has the tools to prosper, and local heritage flourishes.",
};

export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    badge: "King Solomon Foundation • Ijumu LGA, Kogi State",
    titleLine1: "Empowering Futures Through",
    titleHighlight: "Education & Hope",
    description:
      "Distributing 500 free JAMB forms, sponsoring annual WAEC & GCE examinations, and equipping primary school pupils across Iyara, Ogidi, Ayere, and Ekinrin-Adde.",
    primaryCtaLabel: "Explore Programs",
    primaryCtaHref: "/programs",
    secondaryCtaLabel: "Meet Our Founder",
    secondaryCtaHref: "/about",
    backgroundImage: "/images/hero/hero-education.jpg",
    statLabel: "2026 JAMB Rollout",
    statValue: "500 Forms",
  },
  {
    badge: "Compassionate Grassroots Welfare • Iyara",
    titleLine1: "Standing Beside Our",
    titleHighlight: "Widows & Elders",
    description:
      "Delivering annual December 11 birthday outreach palliatives, food packages, clothing, and small-business grants that restore dignity and economic resilience for women across Ijumu.",
    primaryCtaLabel: "View Impact Projects",
    primaryCtaHref: "/projects",
    secondaryCtaLabel: "Contact Foundation",
    secondaryCtaHref: "/contact",
    backgroundImage: "/images/hero/hero-welfare.jpg",
    statLabel: "Annual Outreach",
    statValue: "Dec 11",
  },
  {
    badge: "Healthcare, Skills & Cultural Heritage",
    titleLine1: "Building Stronger",
    titleHighlight: "Communities Together",
    description:
      "Supporting healthcare training institutions like the Iyara Anglican Church Nursing School, training youths in ICT and trades, and celebrating our shared Iyara heritage.",
    primaryCtaLabel: "Latest News & Events",
    primaryCtaHref: "/news",
    secondaryCtaLabel: "Our Mission",
    secondaryCtaHref: "/about",
    backgroundImage: "/images/hero/hero-community.jpg",
    statLabel: "Nursing School Grant",
    statValue: "₦1 Million",
  },
];

export const DEFAULT_IMPACT_STATS: ImpactStat[] = [
  {
    label: "Free JAMB Forms (2026 Rollout)",
    value: 500,
    suffix: "+",
    description: "Distributed free to eligible Ijumu LGA students pursuing tertiary admission.",
    iconName: "GraduationCap",
  },
  {
    label: "Annual WAEC & GCE Scholars",
    value: 20,
    suffix: "+",
    description: "Indigent secondary school students sponsored every examination year.",
    iconName: "BookOpen",
  },
  {
    label: "Healthcare Institution Grant",
    value: 1,
    prefix: "₦",
    suffix: "M+",
    description: "Direct grant to strengthen the Iyara Anglican Church Nursing School.",
    iconName: "HeartPulse",
  },
  {
    label: "Ijumu Communities Reached",
    value: 15,
    suffix: "+",
    description: "Active grassroots outreach spanning Iyara, Ogidi, Ayere, Ekinrin-Adde & beyond.",
    iconName: "MapPin",
  },
];

export const DEFAULT_LEADERSHIP: LeadershipMember[] = [
  {
    name: "Hon. Olowonawu Solomon",
    role: "Founder & Chairman",
    location: "Iyara, Ijumu LGA",
    bio: "Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State and MD/Chairman of SkyFree Travels and Tours.",
    image: "/images/founder/founder-portrait.png",
  },
  {
    name: "KSF Education Desk",
    role: "Scholarships & School Outreach Coordinator",
    location: "Iyara & Ogidi Zone",
    bio: "Coordinates annual JAMB form verification, WAEC/GCE sponsorships, and Primary 1–3 writing material drives across public schools.",
    image: "/images/programs/education-program.jpg",
  },
  {
    name: "KSF Women & Welfare Unit",
    role: "Widows Palliative & Trade Grant Lead",
    location: "Iyara Headquarters",
    bio: "Organizes the annual December 11 widows and elders palliative distribution and women's micro-business capital support.",
    image: "/images/programs/welfare-program.jpg",
  },
  {
    name: "KSF Youth & Heritage Desk",
    role: "Skills Empowerment & Culture Lead",
    location: "Ayere & Ekinrin-Adde Zone",
    bio: "Facilitates ICT, tailoring, and mechanics training cohorts alongside farmer input support and Iyara Day cultural engagements.",
    image: "/images/programs/youth-program.jpg",
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    name: "Adebayo Samuel",
    role: "JAMB Scholarship Beneficiary",
    community: "Iyara, Ijumu LGA",
    quote:
      "Receiving a free JAMB registration form from the King Solomon Foundation lifted a huge burden off my parents. Today I am preparing confidently for university admission with renewed hope.",
    avatar: "/images/programs/education-program.jpg",
  },
  {
    name: "Mama Eunice Olorunfemi",
    role: "Annual Widows Outreach Beneficiary",
    community: "Iyara Community",
    quote:
      "Every December 11, Hon. Olowonawu Solomon remembers the widows and elderly in Iyara with food items, clothing, and financial support. The foundation truly treats us with dignity and love.",
    avatar: "/images/programs/welfare-program.jpg",
  },
  {
    name: "Mrs. Grace Tolorunju",
    role: "Primary School Head Teacher",
    community: "Ogidi, Ijumu LGA",
    quote:
      "When KSF brings exercise books and writing materials to our Primary 1 to Primary 3 pupils every year, classroom attendance and excitement soar immediately.",
    avatar: "/images/hero/hero-education.jpg",
  },
  {
    name: "Tunde Ojo",
    role: "Youth ICT & Vocational Trainee",
    community: "Ekinrin-Adde, Ijumu LGA",
    quote:
      "Through the foundation's youth empowerment and artisan support program, I gained practical digital skills and startup tools that now sustain my family.",
    avatar: "/images/programs/youth-program.jpg",
  },
];

export const DEFAULT_PARTNERS: PartnerItem[] = [
  { name: "SkyFree Travels & Tours", category: "Founding Corporate Partner" },
  { name: "Iyara Community Development Union", category: "Community Partner" },
  { name: "Iyara Anglican Church Nursing School", category: "Healthcare Institution" },
  { name: "Ijumu Public Primary Schools Network", category: "Education Partner" },
  { name: "Ijumu Anglican Science Secondary School Alumni", category: "Education Partner" },
  { name: "Iyara Day Cultural Committee", category: "Cultural Heritage" },
];

export const DEFAULT_SEO_META: SeoMeta = {
  title: "King Solomon Foundation (KSF), Empowering Iyara & Ijumu LGA, Kogi State",
  description:
    "Official website of King Solomon Foundation (KSF), founded by Hon. Olowonawu Solomon, SA on Grassroots Sensitization to the Executive Governor of Kogi State. Driving education, healthcare, widow welfare, youth empowerment, and cultural heritage in Iyara and Ijumu LGA.",
  keywords:
    "King Solomon Foundation, KSF, Hon. Olowonawu Solomon, King Solomon Olowo, Iyara, Ijumu LGA, Kogi State NGO, JAMB scholarship Kogi, Iyara Day, SkyFree Travels",
};

export const DEFAULT_SITE_CONFIG: SiteConfigData = {
  siteName: "King Solomon Foundation (KSF)",
  tagline: "Empowering Lives, Uplifting Iyara & Ijumu LGA",
  logoPath: "/images/brand/ksf-logo.png",
  contactEmail: "info@kingsolomonfoundation.org",
  contactPhone: "+234 800 573 4646",
  officeAddress: "Iyara, Ijumu Local Government Area, Kogi State, Nigeria",
  officeHours: "Mon - Fri: 8:00 AM - 5:00 PM WAT",
  facebookUrl: "https://facebook.com",
  instagramUrl: "https://instagram.com",
  twitterUrl: "https://twitter.com",
  youtubeUrl: "https://youtube.com",
  founderProfile: DEFAULT_FOUNDER_PROFILE,
  heroSlides: DEFAULT_HERO_SLIDES,
  impactStats: DEFAULT_IMPACT_STATS,
  leadership: DEFAULT_LEADERSHIP,
  testimonials: DEFAULT_TESTIMONIALS,
  partners: DEFAULT_PARTNERS,
  seoMeta: DEFAULT_SEO_META,
};

export const SEED_PROGRAMS = [
  {
    title: "Education & Student Support",
    slug: "education-student-support",
    category: "Education",
    shortDesc:
      "Free JAMB form rollouts, annual WAEC/GCE sponsorships for indigent scholars, tertiary tuition grants, and Primary 1–3 writing material drives across Ijumu LGA.",
    content: `Education is the cornerstone of the King Solomon Foundation's long-term vision for Iyara and Ijumu Local Government Area. Founded on Hon. Olowonawu Solomon's belief that financial hardship should never deny a bright child their future, KSF delivers structured support across every tier of schooling.

### Key Interventions
- **Free JAMB Form Distribution:** Acquiring and distributing free UTME/JAMB registration forms, including a 500-form rollout in 2026, to eligible students across Ijumu land to support tertiary admission.
- **Annual WAEC & GCE Sponsorship:** Covering full examination registration fees for at least 20 indigent secondary school students every year.
- **Tertiary Tuition Assistance:** Providing targeted school fee grants for deserving students enrolled in colleges, polytechnics, and universities.
- **Primary School Materials Drive:** Yearly distributions of exercise books and writing supplies to Primary 1 through Primary 3 pupils across public schools in Iyara, Ogidi, Ayere, and Ekinrin-Adde.`,
    iconName: "GraduationCap",
    coverImage: "/images/programs/education-program.jpg",
    impactMetric: "500+ JAMB Forms & 20+ WAEC Scholars",
    location: "Iyara, Ogidi, Ayere & Ekinrin-Adde",
    displayOrder: 1,
  },
  {
    title: "Women & Widow Welfare",
    slug: "women-widow-welfare",
    category: "Social Welfare",
    shortDesc:
      "Annual December 11 birthday outreach palliatives, food items, clothing, financial relief packages for widows and elderly residents, and small-business grants for women traders.",
    content: `KSF places special priority on restoring dignity, food security, and economic independence for widows, elderly citizens, and hardworking female traders in Iyara and neighboring communities.

### Key Interventions
- **Annual Widow & Elderly Palliatives:** Held annually, closely tied to Hon. Olowonawu Solomon's December 11 birthday outreach in Iyara, providing essential food items, quality clothing, and direct financial relief packages.
- **Women's Business Grants:** Direct non-repayable financial assistance empowering market women and small-scale female entrepreneurs to launch, restock, or expand local enterprises.
- **Festive & Emergency Relief:** Targeted outreach during Easter, Christmas, and community milestones so vulnerable households are never left behind.`,
    iconName: "HandHeart",
    coverImage: "/images/programs/welfare-program.jpg",
    impactMetric: "Annual Dec 11 Outreach & Trade Grants",
    location: "Iyara & Ijumu LGA, Kogi State",
    displayOrder: 2,
  },
  {
    title: "Youth Skills & Economic Empowerment",
    slug: "youth-skills-economic-empowerment",
    category: "Empowerment",
    shortDesc:
      "Practical vocational and digital training in ICT, tailoring, and mechanics, paired with agricultural inputs for local farmers and startup tools for artisans.",
    content: `Sustainable grassroots transformation depends on equipping young people, artisans, and farmers with modern skills and productive tools. KSF bridges the gap between ambition and livelihood across Ijumu LGA.

### Key Interventions
- **Vocational & Digital Training:** Structured hands-on training for Ijumu youths in high-demand technical and digital tracks including ICT, tailoring, and automotive/general mechanics.
- **Artisan Toolkits & Seed Capital:** Supplying trained artisans and emerging micro-business owners with practical tools and working capital to transition immediately into self-employment.
- **Agricultural Input Support:** Equipping local smallholder farmers with essential farming inputs to boost seasonal crop yields and household food security.`,
    iconName: "Briefcase",
    coverImage: "/images/programs/youth-program.jpg",
    impactMetric: "ICT, Tailoring, Mechanics & Farm Inputs",
    location: "Across Ijumu LGA, Kogi State",
    displayOrder: 3,
  },
  {
    title: "Healthcare, Institutions & Culture",
    slug: "healthcare-institutions-culture",
    category: "Healthcare & Heritage",
    shortDesc:
      "Direct institutional grants such as the ₦1 million support to the Iyara Anglican Church Nursing School, support for religious centers, and preservation of Iyara Day cultural heritage.",
    content: `Strong communities rely on resilient local institutions and shared cultural pride. KSF invests directly in healthcare training facilities, faith-based centers, and community heritage platforms across Ijumu land.

### Key Interventions
- **Medical Institution Grants:** Direct financial support to strengthen healthcare training and service delivery, highlighted by a ₦1 million donation to the Iyara Anglican Church Nursing School.
- **Community & Faith Institution Support:** Ongoing backing for local schools, churches, and civic infrastructure serving residents of Iyara and Ogidi.
- **Cultural Promotion (Iyara Day):** Active sponsorship and participation in cultural milestones such as Iyara Day to unite sons and daughters of Ijumu at home and in the diaspora.`,
    iconName: "HeartPulse",
    coverImage: "/images/programs/healthcare-program.svg",
    impactMetric: "₦1M Nursing School Grant & Iyara Day",
    location: "Iyara & Ogidi, Ijumu LGA",
    displayOrder: 4,
  },
];

export const SEED_CAMPAIGNS = [
  {
    title: "2026 Free 500 JAMB Form Rollout",
    slug: "2026-free-500-jamb-form-rollout",
    programSlug: "education-student-support",
    summary:
      "Flagship acquisition and free distribution of 500 UTME/JAMB registration forms to eligible secondary school graduates across Ijumu Local Government Area.",
    content: `Building on nearly a decade of consistent academic philanthropy, the King Solomon Foundation launched a milestone 500-form free JAMB distribution initiative in 2026 for eligible youths across Ijumu land.

Screening and distribution are coordinated transparently with community leaders and school principals across Iyara, Ogidi, Ayere, Ekinrin-Adde, and adjoining wards so that every deserving student can sit for university and polytechnic entrance examinations without financial barriers.`,
    coverImage: "/images/hero/hero-education.jpg",
    impactLabel: "500 Free JAMB Forms",
    beneficiaries: "Eligible Ijumu LGA Students",
    location: "All Wards, Ijumu LGA",
    year: "2026",
    status: "ACTIVE" as const,
    isFeatured: true,
    displayOrder: 1,
  },
  {
    title: "Annual WAEC & GCE Scholars Sponsorship",
    slug: "annual-waec-gce-scholars-sponsorship",
    programSlug: "education-student-support",
    summary:
      "Yearly examination fee coverage for at least 20 indigent secondary school students alongside targeted tertiary tuition support across Ijumu.",
    content: `Every examination cycle, KSF identifies and fully sponsors WAEC and GCE registration fees for at least 20 indigent senior secondary school students across Ijumu LGA.

Beyond secondary examinations, the foundation also extends periodic tuition grants to students enrolled in colleges and universities, ensuring academic momentum is never cut short by economic hardship.`,
    coverImage: "/images/programs/education-program.jpg",
    impactLabel: "20+ Students Sponsored Yearly",
    beneficiaries: "Indigent Secondary & Tertiary Students",
    location: "Iyara & Ijumu LGA",
    year: "Annual",
    status: "ACTIVE" as const,
    isFeatured: true,
    displayOrder: 2,
  },
  {
    title: "Primary 1–3 Writing Materials Drive",
    slug: "primary-school-writing-materials-drive",
    programSlug: "education-student-support",
    summary:
      "Yearly distribution of branded exercise books and writing supplies to Primary 1 through Primary 3 pupils in public schools across Iyara, Ogidi, Ayere, and Ekinrin-Adde.",
    content: `Strong educational foundations begin in early childhood. Each academic year, the King Solomon Foundation visits public primary schools across Iyara, Ogidi, Ayere, and Ekinrin-Adde to distribute exercise books, pencils, and core writing supplies directly to Primary 1 through Primary 3 pupils.

This grassroots intervention eases school-resumption costs for rural families and inspires young learners to take pride in their studies.`,
    coverImage: "/images/hero/hero-community.jpg",
    impactLabel: "4 Major Ijumu Communities",
    beneficiaries: "Primary 1–3 Public School Pupils",
    location: "Iyara, Ogidi, Ayere & Ekinrin-Adde",
    year: "Annual",
    status: "ACTIVE" as const,
    isFeatured: true,
    displayOrder: 3,
  },
  {
    title: "Women's Micro-Business & Trader Grants",
    slug: "womens-micro-business-trader-grants",
    programSlug: "women-widow-welfare",
    summary:
      "Direct working capital grants enabling women traders and small-scale entrepreneurs in Iyara and Ijumu to start or expand sustainable local businesses.",
    content: `Empowering a woman uplifts an entire household. Through KSF's Women's Business Grants, market traders, food vendors, and micro-entrepreneurs across Iyara and Ijumu LGA receive direct financial grants to strengthen inventory, purchase trade equipment, and build reliable family income.`,
    coverImage: "/images/programs/welfare-program.jpg",
    impactLabel: "Direct Trade Capital Grants",
    beneficiaries: "Women Traders & Entrepreneurs",
    location: "Iyara & Ijumu Markets",
    year: "Ongoing",
    status: "ACTIVE" as const,
    isFeatured: true,
    displayOrder: 4,
  },
  {
    title: "₦1 Million Grant to Iyara Anglican Church Nursing School",
    slug: "iyara-anglican-nursing-school-grant",
    programSlug: "healthcare-institutions-culture",
    summary:
      "Direct ₦1 million institutional donation to strengthen nursing education, clinical training resources, and healthcare delivery in Iyara and Ijumu LGA.",
    content: `Recognizing the critical importance of well-trained nurses and local medical infrastructure, Hon. Olowonawu Solomon through the King Solomon Foundation presented a ₦1 million direct institutional grant to the Iyara Anglican Church Nursing School.

The grant reinforces local health workforce training and expands community access to quality healthcare services across Kogi West.`,
    coverImage: "/images/programs/healthcare-program.svg",
    impactLabel: "₦1,000,000 Direct Grant",
    beneficiaries: "Nursing Students & Local Patients",
    location: "Iyara, Ijumu LGA",
    year: "Completed",
    status: "COMPLETED" as const,
    isFeatured: true,
    displayOrder: 5,
  },
  {
    title: "December 11 Annual Widows & Elderly Palliative Outreach",
    slug: "december-11-widows-elderly-palliative-outreach",
    programSlug: "women-widow-welfare",
    summary:
      "Signature yearly humanitarian outreach in Iyara providing food supplies, quality clothing, and cash palliatives to widows and elderly residents.",
    content: `Rather than lavish private celebrations, Hon. Olowonawu Solomon marks his December 11 birthday every year by giving back directly to the most vulnerable members of his hometown in Iyara.

Hundreds of widows and senior citizens receive essential foodstuffs, wrappers and clothing, and direct financial support packages in a warm atmosphere of community solidarity.`,
    coverImage: "/images/hero/hero-welfare.jpg",
    impactLabel: "Food, Clothing & Cash Support",
    beneficiaries: "Widows & Elderly Residents",
    location: "Iyara, Ijumu LGA",
    year: "Annual Milestone",
    status: "COMPLETED" as const,
    isFeatured: true,
    displayOrder: 6,
  },
  {
    title: "Ijumu Youth Vocational, ICT & Farmer Empowerment",
    slug: "ijumu-youth-vocational-farmer-empowerment",
    programSlug: "youth-skills-economic-empowerment",
    summary:
      "Hands-on vocational training in ICT, tailoring, and mechanics paired with farming inputs for smallholder farmers and startup tools for local artisans.",
    content: `To tackle youth unemployment and strengthen rural livelihoods, KSF equipped cohorts of young men and women in Ijumu LGA with practical skills in Information & Communications Technology (ICT), modern tailoring, and mechanics.

Alongside vocational empowerment, local farmers received productivity-enhancing agricultural inputs while artisans received essential tools and micro-capital.`,
    coverImage: "/images/programs/youth-program.jpg",
    impactLabel: "Skills, Tools & Farm Inputs",
    beneficiaries: "Ijumu Youths, Artisans & Farmers",
    location: "Ijumu LGA, Kogi State",
    year: "Completed",
    status: "COMPLETED" as const,
    isFeatured: false,
    displayOrder: 7,
  },
];

export const SEED_BLOG_POSTS = [
  {
    title: "King Solomon Foundation Rolls Out 500 Free JAMB Forms Across Ijumu LGA",
    slug: "ksf-rolls-out-500-free-jamb-forms-ijumu-lga",
    postType: "NEWS" as const,
    category: "Education",
    excerpt:
      "Hon. Olowonawu Solomon reaffirms his commitment to academic excellence as KSF distributes 500 free UTME/JAMB registration forms to deserving youths across Iyara and Ijumu.",
    content: `In a major boost to youth education in Kogi West, the King Solomon Foundation (KSF), led by Hon. Olowonawu Solomon, Special Adviser (SA) on Grassroots Sensitization to the Executive Governor of Kogi State, has rolled out 500 free JAMB registration forms for eligible candidates across Ijumu Local Government Area.

Speaking during the distribution exercise, Hon. Solomon emphasized that investing in education remains the surest pathway to building a prosperous Kogi State. Community leaders, parents, and school principals applauded the initiative for easing the financial pressure on families across Iyara, Ogidi, Ayere, and Ekinrin-Adde.`,
    coverImage: "/images/hero/hero-education.jpg",
    authorName: "KSF Media Desk",
    publishedAt: new Date("2026-02-14T09:00:00Z"),
  },
  {
    title: "KSF Strengthens Local Healthcare with ₦1 Million Grant to Iyara Anglican Church Nursing School",
    slug: "ksf-1m-grant-iyara-anglican-nursing-school",
    postType: "NEWS" as const,
    category: "Healthcare",
    excerpt:
      "The King Solomon Foundation extends direct institutional funding to support nursing education and elevate grassroots healthcare capacity in Ijumu LGA.",
    content: `As part of its Healthcare & Institutional Support pillar, the King Solomon Foundation delivered a ₦1 million financial grant to the Iyara Anglican Church Nursing School.

The donation reflects Hon. Olowonawu Solomon's commitment to supporting local institutions that train frontline healthcare professionals and deliver essential medical care to rural families across Ijumu and Kogi State.`,
    coverImage: "/images/programs/healthcare-program.svg",
    authorName: "KSF Media Desk",
    publishedAt: new Date("2026-01-22T10:00:00Z"),
  },
  {
    title: "Primary 1–3 Pupils Across Iyara, Ogidi, Ayere & Ekinrin-Adde Receive KSF Writing Materials",
    slug: "primary-pupils-iyara-ogidi-ayere-ekinrin-adde-writing-materials",
    postType: "NEWS" as const,
    category: "Community Outreach",
    excerpt:
      "Hundreds of public primary school pupils across four Ijumu communities start the school term equipped with KSF exercise books and writing supplies.",
    content: `The King Solomon Foundation education outreach team visited public primary schools across Iyara, Ogidi, Ayere, and Ekinrin-Adde to distribute exercise books and writing materials to Primary 1 through Primary 3 pupils.

School administrators noted that the consistent yearly drive continues to encourage enrollment, improve classroom readiness, and support rural parents.`,
    coverImage: "/images/programs/education-program.jpg",
    authorName: "KSF Media Desk",
    publishedAt: new Date("2025-11-18T08:30:00Z"),
  },
  {
    title: "Annual December 11 Birthday & Widows Palliative Outreach",
    slug: "annual-december-11-widows-palliative-outreach",
    postType: "EVENT" as const,
    category: "Welfare Event",
    excerpt:
      "Hon. Olowonawu Solomon's annual birthday philanthropy gathering in Iyara distributing food packages, clothing, and financial relief to widows and elders.",
    content: `Join the King Solomon Foundation for our annual December 11 Humanitarian Outreach in Iyara, Ijumu Local Government Area.

Every year, Hon. Olowonawu Solomon dedicates his birthday to celebrating and supporting widows, senior citizens, and vulnerable households with food items, clothing, and financial relief packages.`,
    coverImage: "/images/hero/hero-welfare.jpg",
    authorName: "KSF Events Desk",
    eventDate: new Date("2026-12-11T10:00:00Z"),
    eventVenue: "Iyara Community Square, Ijumu LGA, Kogi State",
    publishedAt: new Date("2026-11-01T09:00:00Z"),
  },
  {
    title: "Iyara Day Cultural Celebration & Community Development Showcase",
    slug: "iyara-day-cultural-celebration-showcase",
    postType: "EVENT" as const,
    category: "Culture & Heritage",
    excerpt:
      "Celebrating the rich heritage, unity, and grassroots progress of Iyara land alongside community elders, youths, and development partners.",
    content: `King Solomon Foundation proudly partners with sons, daughters, and traditional institutions of Iyara during the annual Iyara Day cultural festival.

The celebration highlights cultural preservation, community cohesion, youth recognition, and collective investment in Iyara's future.`,
    coverImage: "/images/hero/hero-community.jpg",
    authorName: "KSF Events Desk",
    eventDate: new Date("2026-12-26T10:00:00Z"),
    eventVenue: "Iyara Civic Ground, Ijumu LGA, Kogi State",
    publishedAt: new Date("2026-11-10T09:00:00Z"),
  },
];
