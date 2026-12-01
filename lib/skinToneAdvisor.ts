export interface StyleTip {
  title: string;
  advice: string;
  colorPalette: { name: string; hex: string }[];
  avoidColors?: string[];
  recommendedStyles: string[];
  examplePieces: { name: string; category: string; reason: string }[];
}

export interface RecommendationResponse {
  skinToneKey: string;
  skinToneTitle: string;
  summary: string;
  undertoneAnalysis: string;
  tips: StyleTip;
  quickPrompts: string[];
}

export const SKIN_TONE_DATA: Record<string, RecommendationResponse> = {
  cokelat: {
    skinToneKey: "cokelat",
    skinToneTitle: "Kulit Cokelat / Sawo Matang (Warm & Tan Undertone)",
    summary:
      "Kulit sawo matang atau eksotis memiliki nuansa warm undertone alami yang memancarkan pesona tropis. Warna hangat, kontras seimbang, dan earth tone akan membuat kulit Anda terlihat bersinar (glowing), sehat, dan berkarakter kuat.",
    undertoneAnalysis:
      "Karakteristik sawo matang Indonesia umumnya condong ke warm hingga neutral-warm dengan kilau keemasan. Menghindari warna yang terlalu kusam (dull greyish) dan memilih warna kaya pigmen seperti Terracotta, Mustard, Olive, serta Broken White adalah kunci utama.",
    tips: {
      title: "Formula Warna Terbaik untuk Kulit Cokelat / Sawo Matang",
      advice:
        "Gunakan aturan kontras untuk hijab: padukan warna terang bernuansa hangat (seperti Broken White atau Warm Cream) dengan warna kontras dalam (Deep Navy, Forest Green, Terracotta, Rich Chocolate). Hindari warna abu-abu pucat atau neon pudar yang membuat wajah tampak kusam.",
      colorPalette: [
        { name: "Terracotta Warm", hex: "#C86D51" },
        { name: "Mustard Gold", hex: "#E5A93C" },
        { name: "Deep Olive / Army", hex: "#556B2F" },
        { name: "Broken White / Ivory", hex: "#F5F2EB" },
        { name: "Rich Chocolate Brown", hex: "#4B2810" },
        { name: "Deep Navy Blue", hex: "#1C2841" },
        { name: "Sage Green Light", hex: "#9CAF88" },
      ],
      avoidColors: [
        "Abu-abu pudar dingin (Cool Slate / Heather Grey tanpa aksen)",
        "Kuning neon pucat (membuat wajah tampak kusam)",
        "Magenta pucat dingin / Lilac pudar berlebih",
      ],
      recommendedStyles: ["Earth Tone Hijab", "Warm Neutral Minimalist", "Rich Color Pashmina", "Vintage Inspired Hijab"],
      examplePieces: [],
    },
    quickPrompts: [
      "Warna apa yang cocok untuk kulit sawo matang?",
      "Warna hijab yang cocok untuk kulit cokelat?",
      "Rekomendasi warna kerudung untuk kulit sawo matang",
      "Apakah warna sage green cocok untuk kulit cokelat?",
      "Palet warna hijab earth tone untuk sawo matang",
    ],
  },

  kuning_langsat: {
    skinToneKey: "kuning_langsat",
    skinToneTitle: "Kulit Kuning Langsat (Neutral Warm)",
    summary:
      "Kulit kuning langsat sangat fleksibel. Warna-warna pastel hangat, coral, emerald green, dan navy tua akan membuat kompleksi wajah terlihat cerah dan segar.",
    undertoneAnalysis:
      "Memiliki perpaduan pigmen kuning cerah alami. Sangat cocok dengan palet permata (jewel tones) dan warna alam lembut.",
    tips: {
      title: "Panduan Warna Hijab untuk Kulit Kuning Langsat",
      advice:
        "Padukan hijab warna cerah hangat seperti Peach, Coral, atau Sky Blue dengan busana berwarna netral agar tampilan tetap seimbang dan segar.",
      colorPalette: [
        { name: "Coral Peach", hex: "#F88379" },
        { name: "Emerald Green", hex: "#1B4D3E" },
        { name: "Warm Khaki", hex: "#C3B091" },
        { name: "Classic Navy", hex: "#000080" },
        { name: "Sky Blue", hex: "#87CEEB" },
      ],
      avoidColors: ["Kuning neon menyilaukan", "Mustard kusam"],
      recommendedStyles: ["Korean Minimalist Hijab", "Soft Pastel Pashmina", "Casual Everyday Hijab"],
      examplePieces: [],
    },
    quickPrompts: [
      "Warna hijab untuk kulit kuning langsat",
      "Rekomendasi kerudung pastel untuk kulit kuning langsat",
      "Apakah warna hitam cocok untuk kulit kuning langsat?",
    ],
  },

  gelap: {
    skinToneKey: "gelap",
    skinToneTitle: "Kulit Gelap Eksotis / Deep Dark Skin Tone",
    summary:
      "Kulit deep dark memiliki keunggulan spektakuler: mampu mengenakan warna-warna kontras tinggi, bold jewel tones, dan monokrom putih bersih dengan sangat stand out!",
    undertoneAnalysis:
      "Kontras tinggi adalah sahabat terbaik Anda. Pure White, Cobalt Blue, Bold Gold, Burgundy, dan Emerald menciptakan visual yang memukau dan berkelas tinggi.",
    tips: {
      title: "Eksplorasi Kontras Tinggi dan Warna Berani",
      advice:
        "Jangan ragu memakai Pure Optical White, Merah Maroon / Burgundy pekat, atau Kuning Emas. Kenakan aksesori emas berkilau untuk sentuhan luxury maksimal.",
      colorPalette: [
        { name: "Pure Bright White", hex: "#FFFFFF" },
        { name: "Cobalt Royal Blue", hex: "#0047AB" },
        { name: "Deep Burgundy", hex: "#800020" },
        { name: "Rich Gold", hex: "#DAA520" },
        { name: "Emerald Jewel", hex: "#046307" },
      ],
      avoidColors: ["Cokelat kusam yang sama persis dengan warna kulit tanpa pembeda kontras"],
      recommendedStyles: ["High Contrast Hijab", "Jewel Tone Kerudung", "Monochrome Hijab"],
      examplePieces: [],
    },
    quickPrompts: [
      "Warna hijab untuk kulit hitam / gelap",
      "Rekomendasi kerudung kontras tinggi untuk deep skin",
    ],
  },

  terang: {
    skinToneKey: "terang",
    skinToneTitle: "Kulit Putih / Cerah (Fair / Cool Undertone)",
    summary:
      "Kulit cerah cenderung memiliki undertone sejuk atau netral. Pilihan warna pastel elegan, navy, forest green, dan earthy charcoal akan mencegah tampilan terlihat pucat.",
    undertoneAnalysis:
      "Perlu warna dengan saturasi medium hingga tinggi agar tidak tampak 'washed out' (pucat). Hindari memakai hijab nude pucat tanpa aksen kontras agar wajah tidak tampak kurang bersinar.",
    tips: {
      title: "Keseimbangan Kontras untuk Kulit Cerah",
      advice:
        "Gunakan hijab bernada dalam seperti Navy, Maroon, Bottle Green, atau pastel sejuk seperti Lavender dan Mint.",
      colorPalette: [
        { name: "Deep Navy", hex: "#1A2A44" },
        { name: "Forest Green", hex: "#228B22" },
        { name: "Soft Lavender", hex: "#E6E6FA" },
        { name: "Wine Red", hex: "#722F37" },
        { name: "Charcoal Grey", hex: "#36454F" },
      ],
      avoidColors: ["Beige nude pucat tanpa kontras", "Putih pucat total tanpa aksesoris"],
      recommendedStyles: ["Minimalist Monochrome Hijab", "Soft Pastel Kerudung", "Elegant Neutral Hijab"],
      examplePieces: [],
    },
    quickPrompts: [
      "Warna hijab untuk kulit putih terang",
      "Kombinasi warna kerudung agar wajah tidak terlihat pucat",
    ],
  },
};

export function getConsultationResponse(query: string): RecommendationResponse {
  const normalized = query.toLowerCase();

  // 1. Deteksi pertanyaan Berat Badan / Proporsi Tubuh (misal: "berat badan 67kg", "bb 60", "gemuk", "kurus")
  const weightMatch = normalized.match(/(\d{2,3})\s*(kg|kilo|kilogram)?/);
  const isWeightQuery =
    Boolean(weightMatch) ||
    normalized.includes("berat badan") ||
    normalized.includes("berat") ||
    normalized.includes("bb") ||
    normalized.includes("gemuk") ||
    normalized.includes("kurus") ||
    normalized.includes("berisi") ||
    normalized.includes("proporsi") ||
    normalized.includes("perut");

  if (isWeightQuery) {
    const weightNum = weightMatch ? parseInt(weightMatch[1], 10) : 67;
    const isMediumToSolid = weightNum >= 60 && weightNum <= 80;

    return {
      skinToneKey: "custom",
      skinToneTitle: `Panduan Hijab Personal untuk Kebutuhan Anda`,
      summary: `Kunci tampilan rapi dan nyaman adalah memilih hijab dengan bahan ringan, ukuran yang cukup, serta jatuh kain yang rapi. Gunakan warna monokrom atau kontras yang seimbang agar penampilan terlihat proporsional dan percaya diri.`,
      undertoneAnalysis: `Hijab dengan lipatan panjang dan bahan yang tidak terlalu berat dapat memberi kesan rapi. Pilih warna yang mendekati warna kulit atau memberikan kontras lembut sesuai preferensi Anda.`,
      tips: {
        title: "Formula Hijab Nyaman dan Rapi",
        advice: isMediumToSolid
          ? "Pilih pashmina atau segi empat berbahan ringan dengan ukuran cukup untuk dibuat berlipat rapi. Padukan warna hijab netral agar mudah dipadukan dengan busana harian."
          : "Pilih hijab instan atau kerudung berbahan adem yang mudah diatur, dengan lipatan sederhana agar tetap nyaman dipakai seharian.",
        colorPalette: [
          { name: "Deep Charcoal Black", hex: "#1F2326" },
          { name: "Navy Blue Solid", hex: "#1C2841" },
          { name: "Olive Green Earth", hex: "#4A5D4E" },
          { name: "Broken White", hex: "#F5F2EB" },
          { name: "Terracotta Muted", hex: "#B85D43" },
          { name: "Warm Khaki", hex: "#C3B091" },
        ],
        avoidColors: [
          "Warna hijab yang kontrasnya terlalu keras bila menginginkan tampilan lembut",
          "Bahan hijab yang terlalu berat dan panas untuk penggunaan harian",
          "Lipatan terlalu tebal sehingga membuat hijab terlihat kurang rapi",
        ],
        recommendedStyles: [
          "Hijab Instan Praktis",
          "Pashmina Ringan",
          "Segi Empat Simpel",
          "Monokrom Neutral",
        ],
        examplePieces: [
          { name: "Hijab Pashmina Ceruty", category: "Hijab", reason: "Bahan ringan dengan jatuh kain yang rapi" },
          { name: "Hijab Instan Premium", category: "Hijab", reason: "Praktis diatur untuk aktivitas harian" },
          { name: "Segi Empat Voal", category: "Hijab", reason: "Fleksibel untuk berbagai gaya dan ukuran" },
        ],
      },
      quickPrompts: [
        "Warna hijab untuk acara kondangan",
        "Rekomendasi hijab nyaman untuk harian",
        "Cara memadukan warna pashmina dan busana",
        "Pilihan hijab instan untuk aktivitas santai",
      ],
    };
  }

  // 2. Deteksi Acara / Event / Formal / Kasual / Kantor / Kuliah
  if (
    normalized.includes("kondangan") ||
    normalized.includes("formal") ||
    normalized.includes("nikahan") ||
    normalized.includes("kantor") ||
    normalized.includes("kerja") ||
    normalized.includes("interview")
  ) {
    return {
      skinToneKey: "custom",
      skinToneTitle: "Panduan Hijab untuk Acara Formal & Semi-Formal",
      summary: "Tampilan rapi dan elegan untuk acara formal dicapai dengan memadukan hijab berwarna bernada dalam, busana muslimah berpotongan rapi, dan aksesori yang tidak berlebihan.",
      undertoneAnalysis: "Warna-warna permata (Navy, Charcoal, Deep Emerald, Wine Red) berpadu sempurna untuk acara formal karena memancarkan aura wibawa tanpa berlebihan.",
      tips: {
        title: "Formula Hijab Formal & Semi-Formal",
        advice: "Pilih hijab pashmina atau segiempat dengan warna Navy, Maroon, Emerald, atau Wine. Buat lipatan rapi, padukan dengan busana formal, dan gunakan aksesori sederhana untuk kesan elegan.",
        colorPalette: [
          { name: "Midnight Navy", hex: "#1A2536" },
          { name: "Charcoal Slate", hex: "#343A40" },
          { name: "Clean White", hex: "#FFFFFF" },
          { name: "Deep Maroon", hex: "#5C1D24" },
          { name: "Caramel Leather", hex: "#8A5A36" },
        ],
        avoidColors: ["Warna neon menyala", "Warna terang berlebihan tanpa aksen netral"],
        recommendedStyles: ["Elegant Neutral Hijab", "Jewel Tone Pashmina", "Minimalist Formal Kerudung"],
        examplePieces: [
          { name: "Pashmina Premium Navy", category: "Hijab", reason: "Warna elegan dan mudah dipadukan untuk acara formal" },
          { name: "Segi Empat Maroon", category: "Hijab", reason: "Memberi aksen warna berkelas tanpa berlebihan" },
        ],
      },
      quickPrompts: [
        "Warna hijab kondangan untuk kulit sawo matang",
        "Pilihan kerudung elegan untuk acara formal",
      ],
    };
  }

  // 3. Deteksi Warna Kulit
  if (
    normalized.includes("cokelat") ||
    normalized.includes("coklat") ||
    normalized.includes("sawo matang") ||
    normalized.includes("tan") ||
    normalized.includes("gelap hangat") ||
    normalized.includes("kulit sawo")
  ) {
    return SKIN_TONE_DATA.cokelat;
  }

  if (
    normalized.includes("kuning") ||
    normalized.includes("langsat") ||
    normalized.includes("kuning langsat")
  ) {
    return SKIN_TONE_DATA.kuning_langsat;
  }

  if (
    normalized.includes("gelap") ||
    normalized.includes("hitam") ||
    normalized.includes("deep") ||
    normalized.includes("dark")
  ) {
    return SKIN_TONE_DATA.gelap;
  }

  if (
    normalized.includes("putih") ||
    normalized.includes("cerah") ||
    normalized.includes("terang") ||
    normalized.includes("fair")
  ) {
    return SKIN_TONE_DATA.terang;
  }

  // 4. Default: Rekomendasi pintar umum berbasis pertanyaan user
  return {
    ...SKIN_TONE_DATA.cokelat,
    skinToneTitle: `Rekomendasi Hijab: "${query.trim().slice(0, 45)}"`,
    summary: `Berdasarkan pertanyaan Anda tentang "${query.trim()}", pilihlah warna hijab yang kontras seimbang dengan warna kulit dan busana. Utamakan bahan nyaman serta model yang mudah dipakai sehari-hari.`
  };
}
