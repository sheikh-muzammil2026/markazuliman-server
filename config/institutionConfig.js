/**
 * ==============================================================================
 * CENTRALIZED BACKEND INSTITUTION CONFIGURATION (White-Label Template)
 * ==============================================================================
 * Single source of truth for all non-secret backend institution settings.
 * Only environment-specific secrets and runtime URLs live in `.env`.
 * ==============================================================================
 */

const parseCsv = (raw, fallback = []) => {
  if (!raw || typeof raw !== "string") return fallback;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

const dbName = process.env.MONGODB_DB_NAME || "markazulimandhaka";

const institutionConfig = {
  dbName,

  name: {
    bn: "মারকাযুল ঈমান ঢাকা",
    en: "Markazul Iman Dhaka",
    ar: "مركز الإيمان دكا",
    short: "MID",
    shortBn: "মারকাযুল ঈমান",
    fullBn: "মারকাযুল ঈমান ঢাকা — একটি বহুমুখী দ্বীনি শিক্ষা কেন্দ্র",
    fullEn: "Markazul Iman Dhaka — A Multipurpose Islamic Education Center",
  },

  address: {
    bn: "বাড়ি# ৪৮৪, রোড# ১২, পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা-১২১৫।",
    en: "House #484, Lane #12, West Nakhalpara, Tejgaon, Dhaka-1215.",
    shortBn: "পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা",
    campusAddressBn: "পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা-১২১৫",
  },

  contacts: {
    phone: "01644-968911",
    email: "info@markazulimandhaka.com", // TODO: Update with official email
    noReplyEmail: "no-reply@markazulimandhaka.com",
    website: "https://markazulimandhaka.com", // TODO: Confirm domain
    portalEmailDomain:
      process.env.PORTAL_EMAIL_DOMAIN || `portal.${dbName}.local`,
  },

  branding: {
    primaryColor: "#0D47A1",
    primaryDarkColor: "#082C66",
    accentColor: "#2196F3",
    surfaceTintColor: "#E3F2FD",
  },

  assets: {
    principalSignature: "/principal-signature.png",
    controllerSignature: "/controller-signature.png",
  },

  uploads: {
    cloudinaryRootFolder: "uploads",
  },

  finance: {
    openingDate: "2026-10-01",
    openingMonth: "2026-10",
    defaultAccountNumber: "", // TODO: Provide default bank account number
    funds: [
      {
        fundKey: "general_fund",
        nameSuffix: "",
        nameBn: "জেনারেল ব্যাংক হিসাব",
        accountNumber: "", // TODO: Provide account number
        openingBalance: 0,
        isActive: true,
        isDefault: true,
        headKeywords: ["জেনারেল"],
      },
      // TODO: Add Future, Donation, Zakat, or Yeatim fund accounts if applicable
    ],
  },

  campus: {
    latitude: 23.7662, // TODO: Verify exact GPS lat
    longitude: 90.3982, // TODO: Verify exact GPS lng
    radiusMeters: 200,
    maxAllowedAccuracyMeters: 500,
    accuracyToleranceMeters: 50,
    nameBn: "মারকাযুল ঈমান ঢাকা ক্যাম্পাস",
    timezone: "Asia/Dhaka",
  },

  academics: {
    currentSessionBn: "২০২৬",
    currentSessionEn: "2026",
    defaultExamNameBn: "২য় সাময়িক পরীক্ষা",
    strictClassOrder: [
      "প্লে",
      "নার্সারি",
      "প্রথম",
      "দ্বিতীয়",
      "তৃতীয়",
      "চতুর্থ",
      "পঞ্চম",
      "কায়দা/আমপারা",
      "নাজেরা",
      "প্রি-হিফজ",
      "হিফজ",
      "হিফজ রিভিশন",
    ],
  },

  assistant: {
    chatModel: "gemini-2.5-flash",
    featuresBn:
      "ইসলামী ও জেনারেল উভয় শিক্ষায়ই সমন্বিত আধুনিক সিলেবাসে পাঠদান। Arabic ও English Spoken আবশ্যক, তিন ভাষার হাতের লেখার আলাদা ক্লাস এবং নিরাপদ ও পরিচ্ছন্ন পরিবেশে পৃথক বালক ও বালিকা শাখা।",
    departmentsBn: [
      "প্রি-হিফজ, হিফজ ও হিফজ রিভিশন বিভাগ: দ্বিতীয় শ্রেণির মধ্যে পূর্ণ কুরআন খতম ও পঞ্চম শ্রেণির মধ্যে হাফেজ হওয়ার লক্ষ্য।",
      "কিতাব ও কিন্ডারগার্টেন বিভাগ: শিশু (প্লে) থেকে ৫ম শ্রেণি পর্যন্ত (আলেম ও আলেমা কোর্সসহ)।",
      "আফটার স্কুল মাকতাব ও আফটার স্কুল হিফজ: স্কুল শিক্ষার্থীদের জন্য দৈনিক ১ ঘণ্টা করে ৫টি ব্যাচে পাঠদান।",
      "বড়দের কুরআন ও দ্বীন শিক্ষা কোর্স এবং স্বল্পকালীন ও মৌসুমি কোর্স (ভ্যাকেশন কোর্স, রমযান কোর্স ও মাস্তুরাত মাকতাব)।",
    ],
    coCurricularBn:
      "শিক্ষার্থীর মেধা বিকাশ ও সামাজিক মূল্যবোধ তৈরির লক্ষ্যে সাংস্কৃতিক কর্মশালা এবং ভালোবাসা ও যত্নের সাথে আদব, আখলাক ও শিষ্টাচারের আমলী শিক্ষাদান।",
    admissionProcessBn:
      "শিশু থেকে ৫ম শ্রেণি (কিতাব ও কিন্ডারগার্টেন), প্রি-হিফজ, হিফজ ও ব্যাচভিত্তিক আফটার স্কুল মাকতাবে ভর্তি চলছে। অনলাইন ভর্তি ফরম সাইট থেকেই পূরণ করা যায়।",
  },

  cors: {
    allowedOrigins: parseCsv(process.env.CORS_ALLOWED_ORIGINS, [
      "http://localhost:3000",
      "https://markazuliman-ol8d.vercel.app",
      "https://markazulimandhaka.vercel.app",
      "https://markazuliman-server.vercel.app",
      "https://markazulimandhaka.com",
      "https://www.markazulimandhaka.com",
    ]),
    allowedDomainSuffixes: [".markazulimandhaka.com", ".vercel.app"],
  },
};

module.exports = institutionConfig;