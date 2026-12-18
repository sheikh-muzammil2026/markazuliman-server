/**
 * ==============================================================================
 * CENTRALIZED BACKEND INSTITUTION CONFIGURATION (White-Label Template)
 * ==============================================================================
 * Configure per-madrasah backend settings via environment variables or by editing
 * the defaults below. Eliminates hardcoded institution strings across the server.
 * ==============================================================================
 */

const parseCsv = (raw, fallback = []) => {
  if (!raw || typeof raw !== "string") return fallback;
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
};

const institutionConfig = {
  dbName: process.env.MONGODB_DB_NAME || "markazulimandhaka",

  name: {
    bn: process.env.INSTITUTION_NAME_BN || "মারকাযুল ঈমান ঢাকা",
    en: process.env.INSTITUTION_NAME_EN || "Markazul Iman Dhaka",
    ar: process.env.INSTITUTION_NAME_AR || "مركز الإيمان دكا",
    short: process.env.INSTITUTION_SHORT || "MID",
    shortBn: process.env.INSTITUTION_SHORT_BN || "মারকাযুল ঈমান",
    fullBn:
      process.env.INSTITUTION_FULL_BN ||
      "মারকাযুল ঈমান ঢাকা — একটি বহুমুখী দ্বীনি শিক্ষা কেন্দ্র",
    fullEn:
      process.env.INSTITUTION_FULL_EN ||
      "Markazul Iman Dhaka — A Multipurpose Islamic Education Center",
  },

  address: {
    bn:
      process.env.INSTITUTION_ADDRESS_BN ||
      "বাড়ি# ৪৮৪, রোড# ১২, পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা-১২১৫।",
    en:
      process.env.INSTITUTION_ADDRESS_EN ||
      "House #484, Lane #12, West Nakhalpara, Tejgaon, Dhaka-1215.",
    shortBn:
      process.env.INSTITUTION_SHORT_ADDRESS_BN ||
      "পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা",
    campusAddressBn:
      process.env.INSTITUTION_CAMPUS_ADDRESS_BN ||
      "পশ্চিম নাখালপাড়া, তেজগাঁও, ঢাকা-১২১৫",
  },

  contacts: {
    phone: process.env.INSTITUTION_PHONE || "01644-968911",
    email: process.env.INSTITUTION_EMAIL || "info@markazulimandhaka.com", // TODO: Update with official email
    noReplyEmail:
      process.env.SMTP_NO_REPLY || "no-reply@markazulimandhaka.com",
    website: process.env.INSTITUTION_WEBSITE || "https://markazulimandhaka.com", // TODO: Confirm domain
  },

  branding: {
    primaryColor: process.env.BRAND_PRIMARY_COLOR || "#0D47A1",
    primaryDarkColor: process.env.BRAND_PRIMARY_DARK_COLOR || "#082C66",
    accentColor: process.env.BRAND_ACCENT_COLOR || "#2196F3",
    surfaceTintColor: process.env.BRAND_SURFACE_TINT_COLOR || "#E3F2FD",
  },

  campus: {
    latitude: parseFloat(process.env.MADRASA_LAT || "23.7662"), // TODO: Verify exact GPS lat
    longitude: parseFloat(process.env.MADRASA_LNG || "90.3982"), // TODO: Verify exact GPS lng
    radiusMeters: parseFloat(process.env.MADRASA_RADIUS || "200"),
    maxAllowedAccuracyMeters: parseFloat(
      process.env.MADRASA_MAX_ACCURACY || "500"
    ),
    accuracyToleranceMeters: parseFloat(
      process.env.MADRASA_ACCURACY_TOLERANCE || "50"
    ),
    nameBn:
      process.env.INSTITUTION_CAMPUS_NAME_BN ||
      "মারকাযুল ঈমান ঢাকা ক্যাম্পাস",
    timezone: process.env.INSTITUTION_TIMEZONE || "Asia/Dhaka",
  },

  academics: {
    currentSessionBn: process.env.ACADEMIC_YEAR_BN || "২০২৬",
    currentSessionEn: process.env.ACADEMIC_YEAR_EN || "2026",
    defaultExamNameBn: process.env.DEFAULT_EXAM_NAME_BN || "২য় সাময়িক পরীক্ষা",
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

  cors: {
    allowedOrigins: parseCsv(process.env.CORS_ALLOWED_ORIGINS, [
      "http://localhost:3000",
      "https://markazulimandhaka.vercel.app",
      "https://markazuliman-server.vercel.app",
      "https://markazulimandhaka.com",
      "https://www.markazulimandhaka.com",
    ]),
    allowedDomainSuffixes: parseCsv(process.env.CORS_ALLOWED_SUFFIXES, [
      ".markazulimandhaka.com",
      ".vercel.app",
    ]),
  },
};

module.exports = institutionConfig;