import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Cookie,
  Copy,
  Croissant,
  CupSoda,
  ExternalLink,
  MapPin,
  Moon,
  Navigation,
  Star,
  Sun,
  Utensils,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

type Lang = "id" | "en";
type MenuCategory =
  | "Matcha & Non Coffee"
  | "Coffee"
  | "Manual Brew"
  | "Patisserie"
  | "Snacks"
  | "Menu Makanan";

interface LocalizedText {
  id: string;
  en: string;
}

interface MenuItem {
  id: string;
  name: string;
  price: string;
  category: MenuCategory;
  badge?: string;
  description: LocalizedText;
  temperature: "Iced" | "Hot" | "Hot / Iced" | "Serve";
}

interface HighlightPillar {
  id: "smoking-area" | "vvip-billiard" | "playing-area";
  title: LocalizedText;
  morningAtmosphere: LocalizedText;
  eveningAtmosphere: LocalizedText;
  amenities: Record<Lang, string[]>;
  morningSources: string[];
  eveningSources: string[];
}

interface BranchLocation {
  id: "karya" | "pancing";
  label: LocalizedText;
  address: string;
  plusCode?: string;
  hours: Record<Lang, string[]>;
  mapsUrl: string;
  mapsEmbedUrl: string;
}

interface GoogleReview {
  id: string;
  author: string;
  meta: LocalizedText;
  rating: number;
  date: LocalizedText;
  quote: LocalizedText;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;
const EASE_SLOW_RIPPLE = [0.25, 0.85, 0.25, 1] as const;
const COLOR_TRANSITION_SEC = 1;
const MENU_SLIDE_DURATION_SEC = 0.35;
const MENU_SLIDE_COOLDOWN_MS = 400;

const pexels = (id: string, w = 900) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;
const unsplash = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const FALLBACK_MATCHA = unsplash("1536256263959-770b48d82b0a", 1000);

const LOGO_CANDIDATES = [
  "/logo.png",
  "/logo-hen.png",
  "/hen-logo.png",
  "/logo.svg",
  "/logo.jpg",
  "/logo.webp",
  "/logo-hen.jpg",
  "/logo-hen.webp",
] as const;

const HERO_MATCHA_CANDIDATES = [
  "/hero-matcha.png",
  "/matcha.png",
  "/matcha.jpg",
  FALLBACK_MATCHA,
] as const;
const SIDE_COFFEE_LEFT_CANDIDATES = [
  "/side-coffee-1.png",
  unsplash("1461023058943-07fcbe16d735", 700),
] as const;
const SIDE_COFFEE_RIGHT_CANDIDATES = [
  "/side-coffee-2.png",
  unsplash("1514432324607-a09d9b4aefdd", 700),
] as const;

const STOCK = {
  icedMatcha: unsplash("1536256263959-770b48d82b0a", 800),
  hotMatcha: unsplash("1515823662972-da6a2e4d3002", 800),
  matchaAlt: pexels("29173450", 800),
  chocolate: unsplash("1517578239113-b03992dcdd25", 800),
  chocolateAlt: pexels("13238604", 800),
  peachTea: unsplash("1499638673689-79a0b5115d87", 800),
  lemonTea: unsplash("1556679343-c7306c1976bc", 800),
  jasmineTea: unsplash("1544787219-7f47ccb76574", 800),
  teaAlt: pexels("33573170", 800),
  icedLatte: unsplash("1517701550927-30cf4ba1dba5", 800),
  icedCoffee: unsplash("1461023058943-07fcbe16d735", 800),
  americano: unsplash("1514432324607-a09d9b4aefdd", 800),
  hotAmericano: unsplash("1497935586351-b67a49e012bf", 800),
  latteArt: unsplash("1541167760496-1628856ab772", 800),
  caramel: unsplash("1572442388796-11668a67e53d", 800),
  cappuccino: unsplash("1534778101976-62847782c213", 800),
  sanger: unsplash("1509042239860-f550ce710b93", 800),
  coffeePour: unsplash("1511920170033-f8396924c348", 800),
  pourOver: unsplash("1447933601403-0c6688de566e", 800),
  coldBrew: unsplash("1517701604599-bb29b565090c", 800),
  honeyCoffee: unsplash("1511537190424-bbbab87ac5eb", 800),
  espresso: unsplash("1510591509098-f4fdc6d0ff04", 800),
  beansCup: unsplash("1495474472287-4d71bcdd2085", 800),
  croissant: unsplash("1555507036-ab1f4038808a", 800),
  cake: unsplash("1578985545062-69928b1d9587", 800),
  riceBowl: unsplash("1603133872878-684f208fb84b", 800),
  friedRiceAlt: pexels("31423007", 800),
  friedNoodles: unsplash("1585032226651-759b368d7246", 800),
  ramenBowl: unsplash("1569718212165-3a8278d5f624", 800),
  ramenAlt: pexels("28177414", 800),
  chickenNuggets: unsplash("1562967914-608f82629710", 800),
  sweetPotato: unsplash("1598679253544-2c97992403ea", 800),
  cafeInteriorDay: unsplash("1554118811-1e0d58224f24", 900),
  cafeInteriorWarm: unsplash("1501339847302-ac426a4a7cbb", 900),
  cafeExteriorDay: unsplash("1521017432531-fbd92d768814", 900),
  cafeNightVibe: unsplash("1442512595331-e89e73853f31", 900),
};

const CATEGORY_ORDER: MenuCategory[] = [
  "Matcha & Non Coffee",
  "Coffee",
  "Manual Brew",
  "Patisserie",
  "Snacks",
  "Menu Makanan",
];

const localMenuPaths = (id: string): string[] => [
  `/menu/${id}.jpg`,
  `/menu/${id}.png`,
  `/menu/${id}.webp`,
];

const localSuasanaPaths = (name: string): string[] => [
  `/suasana/${name}.jpg`,
  `/suasana/${name}.png`,
  `/suasana/${name}.webp`,
];

const MENU_IMAGE_CANDIDATES: Record<string, string[]> = {
  "ice-matcha-latte": [
    ...localMenuPaths("ice-matcha-latte"),
    "/hero-matcha.png",
    STOCK.icedMatcha,
    STOCK.matchaAlt,
  ],
  "ice-chocolate": [
    ...localMenuPaths("ice-chocolate"),
    STOCK.chocolate,
    STOCK.chocolateAlt,
  ],
  "sparkling-amethyst": [
    ...localMenuPaths("sparkling-amethyst"),
    STOCK.lemonTea,
  ],
  "peach-flourite": [...localMenuPaths("peach-flourite"), STOCK.peachTea],
  "lychee-flourite": [
    ...localMenuPaths("lychee-flourite"),
    STOCK.lemonTea,
    STOCK.peachTea,
  ],
  "jasmine-milk-tea": [
    ...localMenuPaths("jasmine-milk-tea"),
    STOCK.jasmineTea,
    STOCK.teaAlt,
  ],
  "thai-tea": [...localMenuPaths("thai-tea"), STOCK.caramel, STOCK.teaAlt],
  butterscotch: [
    ...localMenuPaths("butterscotch"),
    STOCK.caramel,
    STOCK.cappuccino,
  ],
  "hot-latte": [
    ...localMenuPaths("hot-latte"),
    STOCK.latteArt,
    STOCK.cappuccino,
  ],
  morganite: [
    ...localMenuPaths("morganite"),
    STOCK.icedCoffee,
    STOCK.coffeePour,
  ],
  selenite: [...localMenuPaths("selenite"), STOCK.coldBrew, STOCK.icedLatte],
  "emerald-latte": [
    ...localMenuPaths("emerald-latte"),
    STOCK.hotMatcha,
    STOCK.icedMatcha,
  ],
  "ice-americano": [
    ...localMenuPaths("ice-americano"),
    STOCK.americano,
    STOCK.coldBrew,
  ],
  "sanger-panas": [
    ...localMenuPaths("sanger-panas"),
    STOCK.sanger,
    STOCK.coffeePour,
  ],
  "hot-americano": [
    ...localMenuPaths("hot-americano"),
    STOCK.hotAmericano,
    STOCK.espresso,
  ],
  "sanger-dingin": [
    ...localMenuPaths("sanger-dingin"),
    STOCK.icedLatte,
    STOCK.icedCoffee,
  ],
  "ice-spanish-latte": [
    ...localMenuPaths("ice-spanish-latte"),
    STOCK.icedLatte,
    STOCK.icedCoffee,
  ],
  "kopsuren-ice": [
    ...localMenuPaths("kopsuren-ice"),
    STOCK.icedLatte,
    STOCK.caramel,
  ],
  "manual-tutti-fruity": [
    ...localMenuPaths("manual-tutti-fruity"),
    STOCK.pourOver,
    STOCK.beansCup,
  ],
  "manual-gold": [
    ...localMenuPaths("manual-gold"),
    STOCK.pourOver,
    STOCK.honeyCoffee,
  ],
  "manual-red-fraise": [
    ...localMenuPaths("manual-red-fraise"),
    STOCK.pourOver,
    STOCK.beansCup,
  ],
  "manual-platinum-ethiopia": [
    ...localMenuPaths("manual-platinum-ethiopia"),
    STOCK.pourOver,
    STOCK.espresso,
  ],
  "manual-diamond-kenya": [
    ...localMenuPaths("manual-diamond-kenya"),
    STOCK.beansCup,
    STOCK.pourOver,
  ],
  "manual-golden-enrekang": [
    ...localMenuPaths("manual-golden-enrekang"),
    STOCK.espresso,
    STOCK.pourOver,
  ],
  "muffin-choco": [...localMenuPaths("muffin-choco"), STOCK.cake],
  "triple-cheese-croissant": [
    ...localMenuPaths("triple-cheese-croissant"),
    STOCK.croissant,
  ],
  "choco-croissant": [...localMenuPaths("choco-croissant"), STOCK.croissant],
  "almond-croissant": [...localMenuPaths("almond-croissant"), STOCK.croissant],
  "plain-butter-croissant": [
    ...localMenuPaths("plain-butter-croissant"),
    STOCK.croissant,
  ],
  "garlic-croissant": [...localMenuPaths("garlic-croissant"), STOCK.croissant],
  "mini-pie": localMenuPaths("mini-pie"),
  "kacang-tojin-medium": localMenuPaths("kacang-tojin-medium"),
  "kacang-tojin-kecil": localMenuPaths("kacang-tojin-kecil"),
  "nasi-goreng-teri-kecombrang": [
    ...localMenuPaths("nasi-goreng-teri-kecombrang"),
    STOCK.riceBowl,
    STOCK.friedRiceAlt,
  ],
  "indomie-goreng": [...localMenuPaths("indomie-goreng"), STOCK.friedNoodles],
  "crispy-chicken-barbeque": [
    ...localMenuPaths("crispy-chicken-barbeque"),
    STOCK.chickenNuggets,
  ],
  "rice-bowl-crispy-chicken-barbeque": [
    ...localMenuPaths("rice-bowl-crispy-chicken-barbeque"),
    STOCK.riceBowl,
  ],
  "nasi-sambel-ikan-tongkol": localMenuPaths("nasi-sambel-ikan-tongkol"),
  "rice-bowl-chicken-salted-egg": [
    ...localMenuPaths("rice-bowl-chicken-salted-egg"),
    STOCK.riceBowl,
  ],
  "pisang-goreng": localMenuPaths("pisang-goreng"),
  "nugget-ayam": [...localMenuPaths("nugget-ayam"), STOCK.chickenNuggets],
  "chicken-wings": [...localMenuPaths("chicken-wings"), STOCK.chickenNuggets],
  "sweet-potato": [...localMenuPaths("sweet-potato"), STOCK.sweetPotato],
  "pangsit-udang": localMenuPaths("pangsit-udang"),
  "dimsum-pangsit-kulit-tahu": localMenuPaths("dimsum-pangsit-kulit-tahu"),
  "dimsum-udang": localMenuPaths("dimsum-udang"),
  "dimsum-kepiting": localMenuPaths("dimsum-kepiting"),
  "dimsum-rumput-laut": localMenuPaths("dimsum-rumput-laut"),
  "dimsum-ayam": localMenuPaths("dimsum-ayam"),
  "indomie-kuah-spesial": [
    ...localMenuPaths("indomie-kuah-spesial"),
    STOCK.ramenBowl,
    STOCK.ramenAlt,
  ],
};

const getMenuSources = (item: MenuItem): string[] =>
  MENU_IMAGE_CANDIDATES[item.id] ?? localMenuPaths(item.id);

const HEN_INFO = {
  brandName: "HEN",
  legalName: "HEN Coffee",
  phoneDisplay: "0822 7725 9977",
  whatsappUrl: "https://wa.me/6282277259977",
  rating: { id: "4,9", en: "4.9" },
  reviewCount: 71,
  priceRangeShort: { id: "Rp 25–50K / orang", en: "IDR 25–50K / person" },
  googleMapsUrl: "https://maps.app.goo.gl/P2Mn7EDBQ1pMasfr5",
  socials: {
    instagram: "@hen.coffee",
    instagramUrl: "https://www.instagram.com/hen.coffee/",
    tiktok: "@hencoffee5",
    tiktokUrl: "https://www.tiktok.com/@hencoffee5",
  },
};

const BRANCHES: BranchLocation[] = [
  {
    id: "karya",
    label: { id: "Jl. Karya No. 190", en: "Jl. Karya No. 190" },
    address:
      "Jl. Karya No.190, Karang Berombak, Kec. Medan Bar., Kota Medan, Sumatera Utara 20117",
    plusCode: "JM88+C9 Karang Berombak, Kota Medan, Sumatera Utara",
    hours: {
      id: [
        "Senin – Jumat: 08.00 – 22.00",
        "Sabtu: 08.00 – 00.00",
        "Minggu: 11.00 – 22.00",
      ],
      en: [
        "Mon – Fri: 08:00 – 22:00",
        "Saturday: 08:00 – 00:00",
        "Sunday: 11:00 – 22:00",
      ],
    },
    mapsUrl: HEN_INFO.googleMapsUrl,
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=Hen+Coffee,+Jl.+Karya+No.190,+Karang+Berombak,+Kec.+Medan+Bar.,+Kota+Medan,+Sumatera+Utara+20117&z=17&output=embed",
  },
  {
    id: "pancing",
    label: { id: "Mutiara Residence R62", en: "Mutiara Residence R62" },
    address:
      "Komplek mutiara residence, Blok R62, Kenangan Baru, Percut Sei Tuan, Deli Serdang, Sumatera Utara 20371",
    hours: {
      id: ["Senin – Sabtu: 09.00 – 19.00", "Minggu: TUTUP"],
      en: ["Mon – Sat: 09:00 – 19:00", "Sunday: CLOSED"],
    },
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Hen+Coffee+Mutiara+Residence+R62+Medan",
    mapsEmbedUrl:
      "https://maps.google.com/maps?q=Hen+Coffee+Mutiara+Residence+R62+RS+Haji+Medan&z=16&output=embed",
  },
];

const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "rev-1",
    author: "Andhika Dwi Aryo",
    meta: {
      id: "Local Guide · 25 ulasan · 16 foto",
      en: "Local Guide · 25 reviews · 16 photos",
    },
    rating: 5,
    date: { id: "5 bulan lalu", en: "5 months ago" },
    quote: {
      id: "sanger panasnya mantap. harganya pun merakyat.. tempatnya cozy. bisa untuk nongkrong, dan kalau mau sambil kerja buka laptop juga nyaman disini. lagi promo juga all drink disini weeee... diskon 30% semua minuman!!",
      en: "sanger panasnya mantap. harganya pun merakyat.. tempatnya cozy. bisa untuk nongkrong, dan kalau mau sambil kerja buka laptop juga nyaman disini. lagi promo juga all drink disini weeee... diskon 30% semua minuman!!",
    },
  },
  {
    id: "rev-2",
    author: "yenni Floren",
    meta: { id: "2 ulasan · 2 foto", en: "2 reviews · 2 photos" },
    rating: 5,
    date: { id: "5 bulan lalu", en: "5 months ago" },
    quote: {
      id: "Coffe nya recommend dan tempat nya cozy nyaman untuk kerja Smoking room tersedia dan barista nya ramah..",
      en: "Coffe nya recommend dan tempat nya cozy nyaman untuk kerja Smoking room tersedia dan barista nya ramah..",
    },
  },
  {
    id: "rev-3",
    author: "yenni floren",
    meta: { id: "1 ulasan · 1 foto", en: "1 review · 1 photo" },
    rating: 5,
    date: { id: "4 bulan lalu", en: "4 months ago" },
    quote: {
      id: "Tempat nya nyaman dan cozy. Cocok untuk wfc dan santai",
      en: "Tempat nya nyaman dan cozy. Cocok untuk wfc dan santai",
    },
  },
];

const HIGHLIGHT_IMAGE_URLS = {
  smoking:
    "https://images.unsplash.com/photo-1789729419172-e329881a8a34?q=80&w=735&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  billiard:
    "https://images.unsplash.com/photo-1676333047876-0c5ee0716681?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
  playing:
    "https://images.unsplash.com/photo-1656850713613-e4b663338bff?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
} as const;

const HIGHLIGHT_PILLARS: HighlightPillar[] = [
  {
    id: "smoking-area",
    title: {
      id: "Smoking Area",
      en: "Smoking Area",
    },
    morningAtmosphere: {
      id: "Area merokok terpisah yang nyaman di pagi hingga siang, menjaga ruangan utama tetap bebas asap untuk WFC dan bersantai.",
      en: "A separate designated smoking room from morning to afternoon, keeping the main room smoke-free for WFC and relaxing.",
    },
    eveningAtmosphere: {
      id: "Ruang terpisah untuk menikmati kopi dan mengobrol santai dari sore hingga malam hari.",
      en: "A separate room for enjoying coffee and unwinding with friends into the evening.",
    },
    amenities: {
      id: ["Ruang Terpisah", "Area Khusus", "Nyaman Santai"],
      en: ["Separate Room", "Designated Area", "Relaxed Spot"],
    },
    morningSources: [
      HIGHLIGHT_IMAGE_URLS.smoking,
      ...localSuasanaPaths("smoking"),
      ...localSuasanaPaths("smoking-pagi"),
      STOCK.cafeExteriorDay,
      STOCK.cafeInteriorDay,
    ],
    eveningSources: [
      HIGHLIGHT_IMAGE_URLS.smoking,
      ...localSuasanaPaths("smoking"),
      ...localSuasanaPaths("smoking-malam"),
      STOCK.cafeNightVibe,
      STOCK.cafeInteriorWarm,
    ],
  },
  {
    id: "vvip-billiard",
    title: {
      id: "VVIP Billiard",
      en: "VVIP Billiard",
    },
    morningAtmosphere: {
      id: "Area billiard khusus untuk mengisi waktu luang di siang hari dengan suasana yang lebih tenang.",
      en: "A dedicated billiard area to enjoy daytime sessions in a calmer setting.",
    },
    eveningAtmosphere: {
      id: "Pilihan pas untuk melepas penat di sore hingga malam sambil bermain billiard bersama teman.",
      en: "An ideal spot to unwind in the evening with friends over a game of billiard.",
    },
    amenities: {
      id: ["Ruang VVIP", "Billiard", "Ditemani Kopi"],
      en: ["VVIP Space", "Billiards", "Coffee Friendly"],
    },
    morningSources: [
      HIGHLIGHT_IMAGE_URLS.billiard,
      ...localSuasanaPaths("billiard"),
      ...localSuasanaPaths("billiard-pagi"),
      STOCK.cafeInteriorWarm,
      STOCK.cafeInteriorDay,
    ],
    eveningSources: [
      HIGHLIGHT_IMAGE_URLS.billiard,
      ...localSuasanaPaths("billiard"),
      ...localSuasanaPaths("billiard-malam"),
      STOCK.cafeNightVibe,
      STOCK.cafeInteriorWarm,
    ],
  },
  {
    id: "playing-area",
    title: {
      id: "Playing Area",
      en: "Playing Area",
    },
    morningAtmosphere: {
      id: "Sudut bermain santai yang cocok untuk istirahat sejenak di sela aktivitas pagi atau kerja.",
      en: "A casual play corner ideal for a light break between morning work or activities.",
    },
    eveningAtmosphere: {
      id: "Seru untuk berkumpul malam hari sambil bermain catur, domino, dan permainan santai lainnya bersama teman.",
      en: "A fun evening hangout spot for chess, dominoes, and casual tabletop games with friends.",
    },
    amenities: {
      id: ["Catur", "Domino", "Nongkrong Bareng"],
      en: ["Chess", "Dominoes", "Group Hangout"],
    },
    morningSources: [
      HIGHLIGHT_IMAGE_URLS.playing,
      ...localSuasanaPaths("playing"),
      ...localSuasanaPaths("playing-pagi"),
      STOCK.cafeInteriorDay,
      STOCK.cafeExteriorDay,
    ],
    eveningSources: [
      HIGHLIGHT_IMAGE_URLS.playing,
      ...localSuasanaPaths("playing"),
      ...localSuasanaPaths("playing-malam"),
      STOCK.cafeInteriorWarm,
      STOCK.cafeNightVibe,
    ],
  },
];

const MENU_ITEMS: MenuItem[] = [
  {
    id: "ice-matcha-latte",
    name: "Ice Matcha Latte",
    price: "30",
    category: "Matcha & Non Coffee",
    badge: "Hero",
    temperature: "Iced",
    description: {
      id: "Matcha creamy dingin berpadu susu putih segar dengan rasa seimbang.",
      en: "Creamy iced matcha layered with fresh milk for a balanced finish.",
    },
  },
  {
    id: "ice-chocolate",
    name: "Ice Chocolate",
    price: "24",
    category: "Matcha & Non Coffee",
    temperature: "Iced",
    description: {
      id: "Cokelat dingin kental lembut dan manis pas untuk pecinta non-kopi.",
      en: "Rich chilled chocolate drink, smooth and comforting.",
    },
  },
  {
    id: "sparkling-amethyst",
    name: "Sparkling Amethyst",
    price: "19",
    category: "Matcha & Non Coffee",
    temperature: "Iced",
    description: {
      id: "Minuman bersoda segar berkarakter fruity yang ringan di siang hari.",
      en: "Refreshing sparkling fruit blend for warm afternoons.",
    },
  },
  {
    id: "peach-flourite",
    name: "Peach Flourite",
    price: "24",
    category: "Matcha & Non Coffee",
    badge: "Flourite",
    temperature: "Iced",
    description: {
      id: "Perpaduan sirup peach pilihan dengan Yakult yang manis, asem, dan creamy.",
      en: "Peach syrup blended with Yakult: sweet, tangy, and creamy.",
    },
  },
  {
    id: "lychee-flourite",
    name: "Lychee Flourite",
    price: "24",
    category: "Matcha & Non Coffee",
    badge: "Flourite",
    temperature: "Iced",
    description: {
      id: "Perpaduan sirup buah leci segar dengan Yakult yang menyegarkan.",
      en: "Lychee syrup paired with Yakult for a crisp refreshment.",
    },
  },
  {
    id: "jasmine-milk-tea",
    name: "Jasmine Milk Tea",
    price: "21",
    category: "Matcha & Non Coffee",
    temperature: "Hot / Iced",
    description: {
      id: "Teh melati wangi yang dipadukan susu lembut nan ringan.",
      en: "Fragrant jasmine tea paired with creamy milk.",
    },
  },
  {
    id: "thai-tea",
    name: "Thai Tea",
    price: "23",
    category: "Matcha & Non Coffee",
    temperature: "Hot / Iced",
    description: {
      id: "Teh Thailand aromatik berpadu susu manis creamy klasik.",
      en: "Classic aromatic Thai tea blended with sweet creamy milk.",
    },
  },
  {
    id: "butterscotch",
    name: "Butterscotch",
    price: "24",
    category: "Coffee",
    temperature: "Hot / Iced",
    description: {
      id: "Kopi susu lembut dengan sentuhan butterscotch gurih dan manis.",
      en: "Smooth milk coffee enriched with toasted butterscotch.",
    },
  },
  {
    id: "hot-latte",
    name: "Hot Latte",
    price: "22",
    category: "Coffee",
    temperature: "Hot",
    description: {
      id: "Caffè latte hangat dengan foam susu halus dan rasa kopi seimbang.",
      en: "Warm velvety caffè latte with silky steamed milk.",
    },
  },
  {
    id: "morganite",
    name: "Morganite",
    price: "21",
    category: "Coffee",
    temperature: "Iced",
    description: {
      id: "Racikan kopi signature HEN Coffee dengan profil rasa ringan dan unik.",
      en: "HEN Coffee signature creation with a smooth profile.",
    },
  },
  {
    id: "selenite",
    name: "Selenite",
    price: "21",
    category: "Coffee",
    temperature: "Iced",
    description: {
      id: "Varian kopi signature bernuansa lembut dan bersih untuk teman santai.",
      en: "Clean, softly balanced signature coffee drink.",
    },
  },
  {
    id: "emerald-latte",
    name: "Emerald Latte",
    price: "24",
    category: "Coffee",
    temperature: "Hot / Iced",
    description: {
      id: "Perpaduan kopi dan sentuhan hijau segar khas seri Emerald.",
      en: "Signature latte marrying espresso notes with a fresh green twist.",
    },
  },
  {
    id: "ice-americano",
    name: "Ice Americano",
    price: "20",
    category: "Coffee",
    temperature: "Iced",
    description: {
      id: "Espresso 100% arabica dingin yang ringan dan menyegarkan.",
      en: "Chilled 100% arabica espresso served crisp and clean.",
    },
  },
  {
    id: "sanger-panas",
    name: "Sanger Panas",
    price: "15",
    category: "Coffee",
    badge: "Best Seller",
    temperature: "Hot",
    description: {
      id: "Kopi sanger hangat andalan dengan karakter mantap dan harga bersahabat.",
      en: "House-favorite hot sanger coffee with rich body.",
    },
  },
  {
    id: "hot-americano",
    name: "Hot Americano",
    price: "18",
    category: "Coffee",
    temperature: "Hot",
    description: {
      id: "Kopi hitam panas klasik dari biji 100% arabica tanpa susu.",
      en: "Classic hot black coffee brewed from 100% arabica beans.",
    },
  },
  {
    id: "sanger-dingin",
    name: "Sanger Dingin",
    price: "18",
    category: "Coffee",
    badge: "Best Seller",
    temperature: "Iced",
    description: {
      id: "Versi dingin sanger favorit dengan rasa kopi kuat dan manis pas.",
      en: "Chilled fan-favorite sanger with bold coffee character.",
    },
  },
  {
    id: "ice-spanish-latte",
    name: "Ice Spanish Latte",
    price: "25",
    category: "Coffee",
    badge: "Best Seller",
    temperature: "Iced",
    description: {
      id: "Kopi susu dingin creamy dan sedikit manis, salah satu menu paling laris.",
      en: "Creamy, lightly sweet iced milk coffee and top bestseller.",
    },
  },
  {
    id: "kopsuren-ice",
    name: "Kopsuren Ice",
    price: "25",
    category: "Coffee",
    temperature: "Iced",
    description: {
      id: "Kopi susu gula aren dingin khas dengan rasa legit dan seimbang.",
      en: "Iced palm sugar milk coffee with balanced richness.",
    },
  },
  {
    id: "manual-tutti-fruity",
    name: "Tutti Fruity",
    price: "36",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Seduh manual berkarakter aroma buah tropis yang cerah.",
      en: "Manual brew showcasing bright fruity aromatics.",
    },
  },
  {
    id: "manual-gold",
    name: "Gold",
    price: "34",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Seduh manual halus dan seimbang untuk penikmat kopi harian.",
      en: "Balanced, clean manual brew roast for smooth sipping.",
    },
  },
  {
    id: "manual-red-fraise",
    name: "Red Fraise",
    price: "32",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Biji pilihan dengan nuansa rasa segar menyerupai beri merah.",
      en: "Bright pour-over profile accented by gentle red-berry notes.",
    },
  },
  {
    id: "manual-platinum-ethiopia",
    name: "Platinum Ethiopia",
    price: "40",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Single origin Ethiopia dengan aroma kompleks dan aftertaste bersih.",
      en: "Single-origin Ethiopia beans with layered aroma.",
    },
  },
  {
    id: "manual-diamond-kenya",
    name: "Diamond Kenya",
    price: "40",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Single origin Kenya berkarakter tajam, jernih, dan penuh aroma.",
      en: "Vibrant single-origin Kenya brew with bright clarity.",
    },
  },
  {
    id: "manual-golden-enrekang",
    name: "Golden Enrekang",
    price: "38",
    category: "Manual Brew",
    badge: "V60 / Vietnam Drip",
    temperature: "Hot / Iced",
    description: {
      id: "Biji lokal pilihan Enrekang dengan karakter autentik dan aroma khas.",
      en: "Indonesian Enrekang single origin with authentic body.",
    },
  },
  {
    id: "muffin-choco",
    name: "Muffin Choco",
    price: "23",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Muffin cokelat lembut dan moist dengan potongan cokelat asli.",
      en: "Rich, moist chocolate muffin with real chocolate chunks.",
    },
  },
  {
    id: "triple-cheese-croissant",
    name: "Triple Cheese Croissant",
    price: "24",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Croissant buttery dan flaky dengan tiga jenis keju pilihan yang gurih creamy.",
      en: "Buttery flaky croissant topped with three melted cheeses.",
    },
  },
  {
    id: "choco-croissant",
    name: "Choco Croissant",
    price: "25",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Croissant berlapis renyah dengan isian cokelat lumer di dalam.",
      en: "Flaky buttery pastry filled with rich melted chocolate.",
    },
  },
  {
    id: "almond-croissant",
    name: "Almond Croissant",
    price: "27",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Croissant buttery dengan taburan irisan almond panggang yang renyah.",
      en: "Buttery croissant topped with crisp toasted almond slices.",
    },
  },
  {
    id: "plain-butter-croissant",
    name: "Plain Butter Croissant",
    price: "19",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Croissant klasik renyah di luar, lembut dan wangi mentega di dalam.",
      en: "Classic pure-butter croissant, crisp outside and soft inside.",
    },
  },
  {
    id: "garlic-croissant",
    name: "Garlic Croissant",
    price: "27",
    category: "Patisserie",
    temperature: "Serve",
    description: {
      id: "Croissant renyah dengan olesan garlic butter gurih dan harum.",
      en: "Flaky croissant glazed with savory aromatic garlic butter.",
    },
  },
  {
    id: "mini-pie",
    name: "Pie (Coklat / Cookies en Cream)",
    price: "6",
    category: "Snacks",
    temperature: "Serve",
    description: {
      id: "Pie mini berkulit renyah dengan pilihan rasa Coklat atau Cookies en Cream.",
      en: "Mini crisp-crust pie in Chocolate or Cookies en Cream flavor.",
    },
  },
  {
    id: "kacang-tojin-medium",
    name: "Kacang Tojin Bawang Putih (Medium)",
    price: "8",
    category: "Snacks",
    temperature: "Serve",
    description: {
      id: "Kacang tojin renyah dengan bumbu bawang putih gurih kemasan medium.",
      en: "Crunchy garlic-seasoned tojin peanuts in medium pack.",
    },
  },
  {
    id: "kacang-tojin-kecil",
    name: "Kacang Tojin Bawang Putih (Kecil)",
    price: "2",
    category: "Snacks",
    temperature: "Serve",
    description: {
      id: "Kacang tojin gurih renyah ukuran kecil untuk teman ngopi ringan.",
      en: "Crunchy garlic-seasoned tojin peanuts in snack-size pack.",
    },
  },
  {
    id: "nasi-goreng-teri-kecombrang",
    name: "Nasi Goreng Teri Kecombrang",
    price: "23",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Nasi goreng harum kecombrang berpadu teri gurih renyah.",
      en: "Fragrant torch-ginger fried rice with crispy anchovies.",
    },
  },
  {
    id: "indomie-goreng",
    name: "Indomie Goreng",
    price: "19",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Indomie goreng klasik sajian hangat yang pas untuk teman nongkrong.",
      en: "Classic savory fried noodles served warm.",
    },
  },
  {
    id: "crispy-chicken-barbeque",
    name: "Crispy Chicken Barbeque",
    price: "20",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Ayam goreng renyah dibalut saus barbeque manis gurih.",
      en: "Crispy fried chicken glazed with tangy barbeque sauce.",
    },
  },
  {
    id: "rice-bowl-crispy-chicken-barbeque",
    name: "Rice Bowl Crispy Chicken Barbeque",
    price: "25",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Nasi hangat dengan topping ayam crispy saus barbeque.",
      en: "Warm rice bowl topped with crispy barbeque chicken.",
    },
  },
  {
    id: "nasi-sambel-ikan-tongkol",
    name: "Nasi Sambel Ikan Tongkol",
    price: "25",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Nasi hangat dengan suwiran ikan tongkol sambal pedas gurih.",
      en: "Warm rice served with savory spicy tuna sambal.",
    },
  },
  {
    id: "rice-bowl-chicken-salted-egg",
    name: "Rice Bowl Chicken Salted Egg",
    price: "25",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Nasi hangat dengan ayam renyah bersaus telur asin creamy.",
      en: "Rice bowl with crispy chicken tossed in creamy salted egg sauce.",
    },
  },
  {
    id: "pisang-goreng",
    name: "Pisang Goreng",
    price: "15",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Pisang goreng hangat renyah cocok dinikmati bersama kopi sanger.",
      en: "Crispy warm fried banana ideal alongside hot sanger.",
    },
  },
  {
    id: "nugget-ayam",
    name: "Nugget Ayam",
    price: "22",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Nugget ayam goreng garing untuk camilan berbagi.",
      en: "Golden crispy chicken nuggets great for sharing.",
    },
  },
  {
    id: "chicken-wings",
    name: "Chicken Wings",
    price: "30",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Sayap ayam goreng bumbu gurih untuk menemani waktu santai.",
      en: "Savory fried chicken wings made for hangouts.",
    },
  },
  {
    id: "sweet-potato",
    name: "Sweet Potato",
    price: "17",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Stik ubi manis goreng renyah di luar lembut di dalam.",
      en: "Crispy sweet potato fries soft on the inside.",
    },
  },
  {
    id: "pangsit-udang",
    name: "Pangsit Udang",
    price: "18",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Pangsit isian udang gurih disajikan hangat.",
      en: "Savory shrimp wontons served warm.",
    },
  },
  {
    id: "dimsum-pangsit-kulit-tahu",
    name: "Dimsum Pangsit Kulit Tahu",
    price: "22",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Dimsum gulung kulit tahu lembut dengan isian padat.",
      en: "Tender tofu-skin dim sum rolls with savory filling.",
    },
  },
  {
    id: "dimsum-udang",
    name: "Dimsum Udang",
    price: "19",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Dimsum kukus hangat dengan isian udang segar.",
      en: "Steamed dim sum filled with tender shrimp.",
    },
  },
  {
    id: "dimsum-kepiting",
    name: "Dimsum Kepiting",
    price: "18",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Dimsum lembut berpadu cita rasa kepiting gurih.",
      en: "Steamed dim sum with savory crab filling.",
    },
  },
  {
    id: "dimsum-rumput-laut",
    name: "Dimsum Rumput Laut",
    price: "22",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Dimsum balut rumput laut dengan aroma khas dan tekstur kenyal.",
      en: "Steamed seaweed-wrapped dim sum.",
    },
  },
  {
    id: "dimsum-ayam",
    name: "Dimsum Ayam",
    price: "18",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Dimsum ayam klasik lembut dan gurih disajikan hangat.",
      en: "Classic tender steamed chicken dim sum.",
    },
  },
  {
    id: "indomie-kuah-spesial",
    name: "Indomie Kuah Spesial",
    price: "19",
    category: "Menu Makanan",
    temperature: "Serve",
    description: {
      id: "Mi kuah hangat berbumbu spesial cocok dinikmati sore atau malam.",
      en: "Warm special broth noodles comforting any time of day.",
    },
  },
];

const UI_COPY = {
  id: {
    nav: {
      home: "Beranda",
      reviews: "Ulasan",
      highlights: "Suasana",
      menu: "Menu",
      location: "Lokasi",
      ctaMenu: "Lihat Menu",
    },
    hero: {
      titleLine1: "HEN COFFEE",
      titleLine2: "MATCHA & BREW",
      hoursLabel: "Cabang Utama",
      hoursValue: "Jl. Karya & Pancing",
      waLabel: "WhatsApp",
      desc: "Ruang santai bernuansa hijau segar di Medan untuk menikmati matcha, kopi, patisserie, camilan hingga bermain bersama teman.",
      ctaMenu: "LIHAT MENU",
      sideLeftLabel: "ICED COFFEE",
      sideRightLabel: "MANUAL BREW",
    },
    highlights: {
      title: "Segar di cangkir, nyaman untuk WFC & santai.",
      dayBtn: "Pagi / Siang",
      nightBtn: "Malam / Relax",
    },
    menu: {
      sidebarLabel: "DAFTAR MENU",
      iced: "Dingin",
      hot: "Panas",
      hotOrIced: "Panas / Dingin",
      serve: "Sajian",
      itemsUnit: "item",
      photoSoon: "Foto segera hadir",
    },
    reviews: {
      title: "Google Review",
      reviewsUnit: "ulasan",
      openMaps: "Buka di Google Maps",
    },
    visit: {
      eyebrow: "LOKASI & KONTAK",
      title: "Dua lokasi HEN Coffee di Medan.",
      subtitle:
        "Pilih cabang terdekat untuk cek jam operasional dan petunjuk arah.",
      addressTitle: "Alamat Cabang",
      copyAddress: "Salin Alamat",
      copied: "Tersalin",
      openMaps: "Petunjuk Arah",
      hoursTitle: "Jam Operasional",
      contactTitle: "Kontak & Sosial Media",
    },
    footer: {
      tagline: "Matcha, kopi 100% arabica, patisserie & play space di Medan.",
      rights: "© 2026 HEN Coffee. Seluruh hak cipta dilindungi.",
    },
  },
  en: {
    nav: {
      home: "Home",
      reviews: "Reviews",
      highlights: "Space",
      menu: "Menu",
      location: "Location",
      ctaMenu: "Explore Menu",
    },
    hero: {
      titleLine1: "HEN COFFEE",
      titleLine2: "MATCHA & BREW",
      hoursLabel: "Branches",
      hoursValue: "Jl. Karya & Pancing",
      waLabel: "WhatsApp",
      desc: "A fresh green hangout spot in Medan for matcha, coffee, patisserie, snacks, and casual games with friends.",
      ctaMenu: "EXPLORE MENU",
      sideLeftLabel: "ICED COFFEE",
      sideRightLabel: "MANUAL BREW",
    },
    highlights: {
      title: "Fresh in the cup, cozy for WFC & hangouts.",
      dayBtn: "Morning / Day",
      nightBtn: "Night / Relax",
    },
    menu: {
      sidebarLabel: "MENU LIST",
      iced: "Iced",
      hot: "Hot",
      hotOrIced: "Hot / Iced",
      serve: "Serve",
      itemsUnit: "items",
      photoSoon: "Photo coming soon",
    },
    reviews: {
      title: "Google Review",
      reviewsUnit: "reviews",
      openMaps: "View on Google Maps",
    },
    visit: {
      eyebrow: "LOCATION & CONTACT",
      title: "Two HEN Coffee spots in Medan.",
      subtitle: "Pick your nearest branch for opening hours and directions.",
      addressTitle: "Branch Address",
      copyAddress: "Copy Address",
      copied: "Copied",
      openMaps: "Directions",
      hoursTitle: "Opening Hours",
      contactTitle: "Contact & Socials",
    },
    footer: {
      tagline: "Matcha, 100% arabica coffee, patisserie & play space in Medan.",
      rights: "© 2026 HEN Coffee. All rights reserved.",
    },
  },
};

function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

function InstagramIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

// Judul muncul per kata saat di-scroll memakai GSAP + ScrollTrigger, ukuran teks memakai rem
function WordRevealTitle({
  text,
  className = "",
  style,
  as = "h2",
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  as?: "h1" | "h2" | "p";
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const words = useMemo(() => text.split(" "), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const wordEls = el.querySelectorAll<HTMLElement>("[data-word]");
      gsap.fromTo(
        wordEls,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );
    }, containerRef);
    return () => ctx.revert();
  }, [text]);

  const Tag = as;
  return (
    <div ref={containerRef}>
      <Tag className={className} style={style}>
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} data-word="" className="inline-block">
            {word}
            {idx < words.length - 1 ? "\u00A0" : ""}
          </span>
        ))}
      </Tag>
    </div>
  );
}

function CategoryIcon({
  category,
  className,
}: {
  category: MenuCategory;
  className?: string;
}) {
  if (category === "Matcha & Non Coffee")
    return <CupSoda className={className} />;
  if (category === "Coffee" || category === "Manual Brew")
    return <Coffee className={className} />;
  if (category === "Patisserie") return <Croissant className={className} />;
  if (category === "Snacks") return <Cookie className={className} />;
  return <Utensils className={className} />;
}

function HighlightIcon({
  id,
  className,
}: {
  id: HighlightPillar["id"];
  className?: string;
}) {
  if (id === "smoking-area") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M2 16h15v3H2z" />
        <path d="M19.5 16v3" />
        <path d="M22 16v3" />
        <path d="M18 12c0-2 2-2 2-4" />
        <path d="M21 12c0-2-1.5-2.5-1.5-4.5" />
      </svg>
    );
  }
  if (id === "vvip-billiard") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <path d="M12 3 3.5 19a1.5 1.5 0 0 0 1.3 2h14.4a1.5 1.5 0 0 0 1.3-2Z" />
        <circle cx="12" cy="10" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="10.2" cy="13.5" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="13.8" cy="13.5" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="8.5" cy="17" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="12" cy="17" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="15.5" cy="17" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="5.5" r="2" />
      <path d="M9.5 10h5l-1 5.5h-3Z" />
      <path d="M8 19.5h8" />
      <path d="M12 7.5V10" />
      <circle cx="6.2" cy="11.5" r="1.4" />
      <path d="M4.5 19.5h3.5l-.8-5h-2Z" />
      <circle cx="17.8" cy="11.5" r="1.4" />
      <path d="M16 19.5h3.5l-.7-5h-2Z" />
    </svg>
  );
}

function HighlightImage({
  pillar,
  mode,
  lang,
}: {
  pillar: HighlightPillar;
  mode: "day" | "night";
  lang: Lang;
}) {
  const sources =
    mode === "day" ? pillar.morningSources : pillar.eveningSources;
  const [idx, setIdx] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIdx(0);
    setExhausted(false);
  }, [pillar.id, mode]);

  if (exhausted || sources.length === 0) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center p-[1.5rem] text-center transition-colors duration-1000 ${
          mode === "night" ? "text-[#E6ECE1]" : "text-[#1E352B]"
        }`}
        style={{
          background:
            mode === "night"
              ? "radial-gradient(ellipse 80% 80% at 50% 40%, #274836 0%, #183024 65%, #112219 100%)"
              : "radial-gradient(ellipse 80% 80% at 50% 40%, #FFFFFF 0%, #EDF4E6 60%, #D5E6C9 100%)",
        }}
      >
        <span
          className={`inline-flex h-14 w-14 items-center justify-center rounded-full border transition-colors duration-1000 ${
            mode === "night"
              ? "border-white/15 bg-white/10 text-[#C5DFB6]"
              : "border-[#1E352B]/15 bg-white/85 text-[#2E5939]"
          }`}
        >
          <HighlightIcon id={pillar.id} className="h-6 w-6" />
        </span>
        <p className="mt-[0.75rem] font-serif text-[1rem] font-semibold leading-snug">
          {pillar.title[lang]}
        </p>
      </div>
    );
  }

  return (
    <img
      src={sources[idx]}
      alt={pillar.title[lang]}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
      onError={() => {
        if (idx < sources.length - 1) {
          setIdx((p) => p + 1);
        } else {
          setExhausted(true);
        }
      }}
    />
  );
}

function MenuSquareImage({
  item,
  emptyLabel,
}: {
  item: MenuItem;
  emptyLabel: string;
}) {
  const sources = useMemo(() => getMenuSources(item), [item]);
  const [idx, setIdx] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    setIdx(0);
    setExhausted(false);
  }, [item.id]);

  if (exhausted || sources.length === 0) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center p-[1.5rem] text-center text-[#1E352B]"
        style={{
          background:
            "radial-gradient(ellipse 75% 75% at 50% 45%, #FFFFFF 0%, #EDF4E6 60%, #D5E6C9 100%)",
        }}
      >
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#1E352B]/15 bg-white/80">
          <CategoryIcon
            category={item.category}
            className="h-7 w-7 text-[#2E5939]"
          />
        </span>
        <p className="mt-[1rem] max-w-[85%] font-serif text-[1.125rem] font-semibold leading-snug text-[#1E352B]">
          {item.name}
        </p>
        <span className="mt-[0.5rem] rounded-full bg-[#1E352B]/10 px-[0.75rem] py-[0.25rem] text-[0.625rem] font-semibold uppercase tracking-[0.14em] text-[#2E5939]">
          {emptyLabel}
        </span>
      </div>
    );
  }

  const src = sources[idx];
  const isCutout = src === "/hero-matcha.png";

  return (
    <div
      className="h-full w-full"
      style={
        isCutout
          ? {
              background:
                "radial-gradient(ellipse 72% 72% at 50% 55%, #FFFFFF 0%, #DDF0CE 55%, #8CC074 100%)",
            }
          : undefined
      }
    >
      <img
        src={src}
        alt={item.name}
        loading="lazy"
        decoding="async"
        className={`h-full w-full ${
          isCutout
            ? "object-contain object-bottom p-[0.75rem]"
            : "object-cover object-center"
        }`}
        onError={() => {
          if (idx < sources.length - 1) {
            setIdx((p) => p + 1);
          } else {
            setExhausted(true);
          }
        }}
      />
    </div>
  );
}

function SmartImage({
  sources,
  alt,
  className,
  style,
  loading = "lazy",
}: {
  sources: readonly string[];
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: "eager" | "lazy";
}) {
  const [idx, setIdx] = useState(0);
  const key = sources[0];
  useEffect(() => {
    setIdx(0);
  }, [key]);
  const src = sources[Math.min(idx, sources.length - 1)];
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      style={style}
      className={className}
      onError={() => {
        if (idx < sources.length - 1) setIdx((p) => p + 1);
      }}
    />
  );
}

function LogoMark({
  className = "h-10 w-10",
  ringTone = "light",
}: {
  className?: string;
  ringTone?: "light" | "dark";
}) {
  const [idx, setIdx] = useState(0);
  const [failedAll, setFailedAll] = useState(false);

  if (failedAll) {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full border font-extrabold tracking-widest ${
          ringTone === "light"
            ? "border-white/60 bg-white/10 text-[0.75rem] text-white"
            : "border-[#1E352B]/35 bg-[#1E352B]/5 text-[0.75rem] text-[#1E352B]"
        } ${className}`}
      >
        H
      </span>
    );
  }

  return (
    <img
      src={LOGO_CANDIDATES[idx]}
      alt="Logo HEN Coffee"
      loading="eager"
      decoding="async"
      className={`shrink-0 object-contain ${className}`}
      onError={() => {
        if (idx < LOGO_CANDIDATES.length - 1) {
          setIdx((p) => p + 1);
        } else {
          setFailedAll(true);
        }
      }}
    />
  );
}

export function App() {
  const [lang, setLang] = useState<Lang>("id");
  const [mode, setMode] = useState<"day" | "night">("day");
  const [prevMode, setPrevMode] = useState<"day" | "night">("day");
  const [rippleKey, setRippleKey] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(
    "Matcha & Non Coffee",
  );
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [selectedBranchId, setSelectedBranchId] = useState<"karya" | "pancing">(
    "karya",
  );
  const [copied, setCopied] = useState(false);
  const [expandedReviewId, setExpandedReviewId] = useState<string | null>(null);

  const heroRef = useRef<HTMLElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lockRef = useRef(false);
  const t = UI_COPY[lang];

  const categoryItems = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === activeCategory),
    [activeCategory],
  );
  const activeItem = categoryItems[activeItemIdx] ?? categoryItems[0];
  const branch = useMemo(
    () => BRANCHES.find((b) => b.id === selectedBranchId) ?? BRANCHES[0],
    [selectedBranchId],
  );

  useEffect(() => {
    const fontId = "hen-barlow-condensed-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800;900&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pasang Lenis untuk smooth scroll & simpan instance-nya agar navigasi bergeser halus
  useEffect(() => {
    const lenis = new Lenis({ duration: 0.95, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Parallax ringan di layar md: ke atas agar HP tetap enteng
  useEffect(() => {
    if (!heroRef.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      gsap.to(".hero-parallax-main", {
        y: 18,
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    e.preventDefault();
    const lenis = lenisRef.current;

    if (targetId === "#home") {
      if (lenis) {
        lenis.scrollTo(0, {
          duration: 1.15,
          easing: (x: number) => 1 - Math.pow(1 - x, 3),
        });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      window.history.replaceState(null, "", targetId);
      return;
    }

    const el = document.querySelector<HTMLElement>(targetId);
    if (!el) return;

    if (lenis) {
      lenis.scrollTo(el, {
        offset: -68,
        duration: 1.15,
        easing: (x: number) => 1 - Math.pow(1 - x, 3),
      });
    } else {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.history.replaceState(null, "", targetId);
  };

  const handleModeChange = (next: "day" | "night") => {
    if (next === mode) return;
    setPrevMode(mode);
    setMode(next);
    setRippleKey((k) => k + 1);
  };

  const handleCategoryChange = (cat: MenuCategory) => {
    setActiveCategory(cat);
    setActiveItemIdx(0);
  };

  const stepItem = (dir: -1 | 1) => {
    if (lockRef.current || categoryItems.length <= 1) return;
    lockRef.current = true;
    setActiveItemIdx(
      (prev) => (prev + dir + categoryItems.length) % categoryItems.length,
    );
    window.setTimeout(() => {
      lockRef.current = false;
    }, MENU_SLIDE_COOLDOWN_MS);
  };

  const tempLabel = (temp: MenuItem["temperature"]) => {
    if (temp === "Iced") return t.menu.iced;
    if (temp === "Hot") return t.menu.hot;
    if (temp === "Hot / Iced") return t.menu.hotOrIced;
    return t.menu.serve;
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(branch.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F6F5F0] text-[1rem] text-[#1E352B] selection:bg-[#7B9A6E]/30">
      {/* NAVBAR */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-white/15 bg-[#163826]/95 py-[0.75rem] backdrop-blur-md"
            : "bg-transparent py-[1rem] md:py-[1.25rem]"
        }`}
      >
        <div className="mx-auto flex w-[92%] max-w-7xl items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr]">
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, "#home")}
            className={`flex w-fit items-center gap-[0.625rem] text-[1.125rem] font-extrabold tracking-[0.18em] transition md:justify-self-start ${
              scrolled ? "text-white" : "text-[#143623]"
            }`}
          >
            <span
              className={`inline-flex items-center justify-center rounded-full transition ${
                scrolled ? "" : "bg-[#163826] p-[0.25rem]"
              }`}
            >
              <LogoMark className="h-8 w-8 rounded-full" ringTone="light" />
            </span>
            <span>{HEN_INFO.brandName}</span>
          </a>

          <nav
            className={`hidden items-center gap-[1.25rem] text-[0.875rem] font-semibold transition md:flex md:justify-self-center lg:gap-[2rem] ${
              scrolled ? "text-white/90" : "text-[#143623]"
            }`}
          >
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, "#home")}
              className={`transition ${scrolled ? "hover:text-white" : "hover:text-[#3A7D39]"}`}
            >
              {t.nav.home}
            </a>
            <a
              href="#reviews"
              onClick={(e) => handleNavClick(e, "#reviews")}
              className={`transition ${scrolled ? "hover:text-white" : "hover:text-[#3A7D39]"}`}
            >
              {t.nav.reviews}
            </a>
            <a
              href="#highlights"
              onClick={(e) => handleNavClick(e, "#highlights")}
              className={`transition ${scrolled ? "hover:text-white" : "hover:text-[#3A7D39]"}`}
            >
              {t.nav.highlights}
            </a>
            <a
              href="#menu"
              onClick={(e) => handleNavClick(e, "#menu")}
              className={`transition ${scrolled ? "hover:text-white" : "hover:text-[#3A7D39]"}`}
            >
              {t.nav.menu}
            </a>
            <a
              href="#location"
              onClick={(e) => handleNavClick(e, "#location")}
              className={`transition ${scrolled ? "hover:text-white" : "hover:text-[#3A7D39]"}`}
            >
              {t.nav.location}
            </a>
          </nav>

          <div className="flex items-center gap-[0.5rem] md:justify-self-end">
            <div
              className={`flex items-center rounded-md bg-white/95 p-[0.125rem] text-[0.6875rem] font-bold ${
                scrolled ? "" : "border border-[#163826]/15"
              }`}
            >
              <button
                onClick={() => setLang("id")}
                className={`rounded px-[0.5rem] py-[0.25rem] transition ${lang === "id" ? "bg-[#163826] text-white" : "text-[#163826]"}`}
              >
                ID
              </button>
              <button
                onClick={() => setLang("en")}
                className={`rounded px-[0.5rem] py-[0.25rem] transition ${lang === "en" ? "bg-[#163826] text-white" : "text-[#163826]"}`}
              >
                EN
              </button>
            </div>
            {/* Di desktop disembunyikan karena Lokasi sudah pindah ke navbar tengah */}
            <a
              href="#location"
              onClick={(e) => handleNavClick(e, "#location")}
              className={`hidden rounded-md bg-white px-[1rem] py-[0.375rem] text-[0.75rem] font-bold text-[#163826] transition hover:bg-[#EBF0E6] sm:inline-flex md:hidden ${
                scrolled ? "" : "border border-[#163826]/15"
              }`}
            >
              {t.nav.location}
            </a>
            <a
              href="#menu"
              onClick={(e) => handleNavClick(e, "#menu")}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-[#143623]/20 bg-[#C4FF00] px-[1.25rem] py-[0.5625rem] text-[0.875rem] font-extrabold text-[#143623] shadow-sm transition hover:bg-[#D2FF33]"
            >
              {t.nav.ctaMenu}
            </a>
          </div>
        </div>
      </header>

      {/* HERO / BERANDA (100vw full-screen section, ringan di HP) */}
      <section
        id="home"
        ref={heroRef}
        className="relative flex min-h-[100svh] w-[100vw] flex-col overflow-hidden pt-[4.75rem] sm:pt-[5.25rem]"
        style={{
          backgroundColor: "#EBF5E2",
          backgroundImage: [
            "radial-gradient(ellipse 68% 64% at 4% 96%, #FFFFFF 0%, #F7FBF3 42%, rgba(255,255,255,0) 76%)",
            "radial-gradient(ellipse 64% 62% at 98% 6%, #FFFFFF 0%, #F6FAF1 36%, rgba(255,255,255,0) 74%)",
            "radial-gradient(ellipse 52% 48% at 34% 4%, #62A948 0%, #7CBF5F 45%, rgba(124,191,95,0) 80%)",
            "radial-gradient(ellipse 54% 58% at 10% 34%, #8EC872 0%, rgba(142,200,114,0) 72%)",
            "radial-gradient(ellipse 62% 58% at 64% 56%, #BFE1A4 0%, #D2EBC0 45%, rgba(210,235,192,0) 78%)",
          ].join(", "),
        }}
      >
        <div className="relative z-10 mx-auto w-[92%] max-w-[1440px] text-center">
          <h1
            className="select-none font-black uppercase tracking-[-0.015em] text-[#143623]"
            style={{
              fontFamily:
                "'Barlow Condensed', 'Oswald', 'Arial Narrow', Impact, sans-serif",
              fontSize: "clamp(3.25rem, min(11.5vw, 19vh), 11rem)",
              lineHeight: 0.85,
            }}
          >
            <span className="block whitespace-nowrap">{t.hero.titleLine1}</span>
            <span className="block whitespace-nowrap">{t.hero.titleLine2}</span>
          </h1>
        </div>

        {/* PITA SATIN DI BELAKANG KOPI & MATCHA */}
        <img
          src="/pita.png"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className="pointer-events-none absolute left-1/2 top-[52%] z-[5] h-auto w-[140%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none sm:w-[115%] md:top-[50%] lg:w-full"
          style={{
            // Jika file di public masih .jpg berlatar hitam, hapus tanda "//" di bawah:
            // mixBlendMode: "screen",
            filter: "drop-shadow(0 10px 18px rgba(20,54,35,0.14))",
          }}
        />

        {/* KOPI KIRI */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 z-[15] -translate-x-[calc(50%+140px)] sm:-translate-x-[calc(50%+215px)] lg:-translate-x-[calc(50%+245px)] xl:-translate-x-[calc(50%+300px)]">
          <div className="relative flex flex-col items-center">
            <span className="relative z-30 mb-0 hidden translate-y-4 rounded-full border border-white/30 bg-[#143623]/85 px-[0.875rem] py-[0.25rem] text-[0.625rem] font-bold tracking-[0.16em] text-white backdrop-blur-sm md:inline-block lg:translate-y-6">
              {t.hero.sideLeftLabel}
            </span>
            <div className="relative aspect-square w-[12.5rem] translate-y-[24%] sm:w-[18rem] lg:w-[22rem] xl:w-[26rem]">
              <SmartImage
                sources={SIDE_COFFEE_LEFT_CANDIDATES}
                alt={t.hero.sideLeftLabel}
                loading="eager"
                className="h-full w-full origin-bottom -rotate-6 scale-[1.18] object-contain object-bottom"
                style={{
                  filter: "drop-shadow(0 14px 20px rgba(20,54,35,0.22))",
                }}
              />
            </div>
          </div>
        </div>

        {/* MATCHA TENGAH */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 z-20 -translate-x-1/2">
          <div className="hero-parallax-main">
            <div className="relative h-[54svh] w-[20rem] translate-y-[10%] sm:h-[58svh] sm:w-[27rem] lg:h-[62svh] lg:w-[33rem] xl:h-[64svh] xl:w-[39rem]">
              <SmartImage
                sources={HERO_MATCHA_CANDIDATES}
                alt="Ice Matcha Latte HEN Coffee"
                loading="eager"
                className="h-full w-full origin-bottom scale-[1.14] object-contain object-bottom"
                style={{
                  filter: "drop-shadow(0 16px 24px rgba(20,54,35,0.24))",
                }}
              />
            </div>
          </div>
        </div>

        {/* KOPI KANAN */}
        <div className="pointer-events-none absolute bottom-0 left-1/2 z-[15] translate-x-[calc(-50%+140px)] sm:translate-x-[calc(-50%+215px)] lg:translate-x-[calc(-50%+245px)] xl:translate-x-[calc(-50%+300px)]">
          <div className="relative flex flex-col items-center">
            <span className="relative z-30 mb-0 hidden translate-y-4 rounded-full border border-white/30 bg-[#143623]/85 px-[0.875rem] py-[0.25rem] text-[0.625rem] font-bold tracking-[0.16em] text-white backdrop-blur-sm md:inline-block lg:translate-y-6">
              {t.hero.sideRightLabel}
            </span>
            <div className="relative aspect-square w-[12.5rem] translate-y-[24%] sm:w-[18rem] lg:w-[22rem] xl:w-[26rem]">
              <SmartImage
                sources={SIDE_COFFEE_RIGHT_CANDIDATES}
                alt={t.hero.sideRightLabel}
                loading="eager"
                className="h-full w-full origin-bottom rotate-6 scale-[1.18] object-contain object-bottom"
                style={{
                  filter: "drop-shadow(0 14px 20px rgba(20,54,35,0.22))",
                }}
              />
            </div>
          </div>
        </div>

        {/* Info Sudut Bawah Kiri (Desktop) */}
        <div className="absolute bottom-[1.75rem] left-[1.25rem] z-30 hidden max-w-[13rem] flex-col gap-[0.75rem] rounded-2xl border border-[#163826]/15 bg-white/75 p-[1rem] text-[#143623] backdrop-blur-md lg:flex xl:left-[2.5rem] xl:max-w-[14.5rem]">
          <div className="flex items-center gap-[0.75rem]">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#163826] p-[0.25rem]">
              <LogoMark
                className="h-full w-full rounded-full"
                ringTone="light"
              />
            </span>
            <div>
              <p className="text-[0.625rem] font-semibold uppercase tracking-[0.16em] text-[#143623]/70">
                {HEN_INFO.legalName}
              </p>
              <p className="text-[0.75rem] font-bold text-[#143623]">Medan</p>
            </div>
          </div>
          <div className="grid gap-[0.5rem] border-t border-[#163826]/10 pt-[0.625rem] text-[0.75rem]">
            <div>
              <p className="text-[0.625rem] text-[#143623]/70">
                {t.hero.hoursLabel}
              </p>
              <p className="font-bold text-[#143623]">{t.hero.hoursValue}</p>
            </div>
            <div>
              <p className="text-[0.625rem] text-[#143623]/70">
                {t.hero.waLabel}
              </p>
              <a
                href={HEN_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-[#143623] underline-offset-4 hover:underline"
              >
                {HEN_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Info & CTA Sudut Bawah Kanan (Desktop) */}
        <div className="absolute bottom-[1.75rem] right-[1.25rem] z-30 hidden max-w-[13.5rem] flex-col items-end rounded-2xl border border-[#163826]/15 bg-white/75 p-[1rem] text-right text-[#143623] backdrop-blur-md lg:flex xl:right-[2.5rem] xl:max-w-[15.5rem]">
          <p className="text-[0.75rem] leading-relaxed text-[#143623]/85">
            {t.hero.desc}
          </p>
          <a
            href="#menu"
            onClick={(e) => handleNavClick(e, "#menu")}
            className="mt-[0.75rem] inline-flex items-center gap-[0.5rem] rounded-md bg-[#163826] px-[1rem] py-[0.5rem] text-[0.6875rem] font-extrabold tracking-[0.12em] text-white transition hover:bg-[#235238]"
          >
            {t.hero.ctaMenu} <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Bar Bawah Khusus Mobile / Tablet */}
        <div className="relative z-30 mt-auto pb-[1.25rem] lg:hidden">
          <div className="mx-auto flex w-[92%] max-w-md items-center justify-between gap-[0.75rem] rounded-2xl border border-[#163826]/15 bg-white/85 p-[0.875rem] text-[#143623] backdrop-blur-md">
            <div className="flex items-center gap-[0.625rem] text-left text-[0.75rem]">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#163826] p-[0.25rem]">
                <LogoMark
                  className="h-full w-full rounded-full"
                  ringTone="light"
                />
              </span>
              <div>
                <p className="font-bold leading-tight">{t.hero.hoursValue}</p>
                <a
                  href={HEN_INFO.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[0.6875rem] text-[#143623]/80 underline-offset-2 hover:underline"
                >
                  {HEN_INFO.phoneDisplay}
                </a>
              </div>
            </div>
            <a
              href="#menu"
              onClick={(e) => handleNavClick(e, "#menu")}
              className="inline-flex shrink-0 items-center gap-[0.375rem] rounded-md bg-[#163826] px-[0.875rem] py-[0.5rem] text-[0.6875rem] font-extrabold tracking-[0.1em] text-white"
            >
              {t.hero.ctaMenu} <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* GOOGLE REVIEWS */}
      <section
        id="reviews"
        className="scroll-mt-20 bg-[#1E352B] py-[2rem] text-[#F6F5F0] md:py-[2.25rem]"
      >
        <div className="mx-auto w-[92%] max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-[0.75rem]">
            <div className="flex flex-wrap items-center gap-[0.625rem]">
              <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-[#A8C19A]">
                {t.reviews.title}
              </span>
              <span className="font-serif text-[1.5rem] font-semibold leading-none">
                {HEN_INFO.rating[lang]}
              </span>
              <div className="flex gap-[0.125rem]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span className="text-[0.75rem] text-[#CFD9CE]">
                {HEN_INFO.reviewCount} {t.reviews.reviewsUnit}
              </span>
              <span className="hidden text-[0.75rem] text-[#A8B8AC] sm:inline">
                · {HEN_INFO.priceRangeShort[lang]}
              </span>
            </div>
            <a
              href={HEN_INFO.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-[0.375rem] rounded-full border border-white/25 px-[0.875rem] py-[0.375rem] text-[0.75rem] font-medium transition hover:bg-white/10"
            >
              {t.reviews.openMaps} <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <div className="mt-[1rem] grid gap-[0.75rem] md:grid-cols-3">
            {GOOGLE_REVIEWS.map((rev, idx) => {
              const isExpanded = expandedReviewId === rev.id;
              return (
                <motion.button
                  key={rev.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.08,
                    ease: EASE_EDITORIAL,
                  }}
                  whileHover={{ y: -3 }}
                  onClick={() =>
                    setExpandedReviewId(isExpanded ? null : rev.id)
                  }
                  className="flex flex-col rounded-2xl border border-white/10 bg-white/5 px-[1rem] py-[0.75rem] text-left transition hover:bg-white/10"
                >
                  <p
                    className={`text-[0.75rem] leading-relaxed text-[#E6ECE1] ${isExpanded ? "" : "line-clamp-2"}`}
                  >
                    “{rev.quote[lang]}”
                  </p>
                  <div className="mt-[0.625rem] flex items-center justify-between gap-[0.5rem] text-[0.6875rem]">
                    <span className="font-semibold text-white">
                      {rev.author}
                    </span>
                    <span className="shrink-0 text-[#A8B8AC]">
                      {rev.date[lang]}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS / SPACE */}
      <section
        id="highlights"
        className="relative scroll-mt-20 overflow-hidden py-[5rem]"
        style={{
          backgroundColor: prevMode === "night" ? "#172821" : "#EBF0E6",
        }}
      >
        {rippleKey > 0 && (
          <motion.div
            key={rippleKey}
            aria-hidden="true"
            initial={{ clipPath: "circle(0% at 50% 50%)" }}
            animate={{ clipPath: "circle(150% at 50% 50%)" }}
            transition={{
              duration: COLOR_TRANSITION_SEC,
              ease: EASE_SLOW_RIPPLE,
            }}
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              backgroundColor: mode === "night" ? "#172821" : "#EBF0E6",
            }}
          />
        )}

        <div
          className={`relative z-10 mx-auto w-[92%] max-w-6xl transition-colors duration-1000 ${
            mode === "night" ? "text-[#F2F1EC]" : "text-[#1E352B]"
          }`}
        >
          <div className="flex flex-wrap items-end justify-between gap-[1.5rem]">
            <WordRevealTitle
              text={t.highlights.title}
              className="max-w-xl font-serif text-[1.875rem] leading-tight md:text-[2.25rem]"
            />
            <div className="inline-flex rounded-full border border-current/15 p-[0.25rem] text-[0.75rem] font-semibold">
              <button
                type="button"
                onClick={() => handleModeChange("day")}
                className={`inline-flex items-center gap-[0.375rem] rounded-full px-[1rem] py-[0.5rem] transition duration-500 ${
                  mode === "day"
                    ? "bg-[#1E352B] text-[#F6F5F0]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <Sun className="h-3.5 w-3.5" /> {t.highlights.dayBtn}
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("night")}
                className={`inline-flex items-center gap-[0.375rem] rounded-full px-[1rem] py-[0.5rem] transition duration-500 ${
                  mode === "night"
                    ? "bg-[#DCE5D6] text-[#1E352B]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                <Moon className="h-3.5 w-3.5" /> {t.highlights.nightBtn}
              </button>
            </div>
          </div>

          <div className="mt-[3rem] grid gap-[1.5rem] md:grid-cols-3">
            {HIGHLIGHT_PILLARS.map((pillar, idx) => (
              <motion.article
                key={pillar.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.1,
                  ease: EASE_EDITORIAL,
                }}
                whileHover={{ y: -6 }}
                className={`group flex flex-col overflow-hidden rounded-3xl border transition-colors duration-1000 ${
                  mode === "night"
                    ? "border-white/10 bg-white/5"
                    : "border-[#1E352B]/10 bg-white"
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <HighlightImage pillar={pillar} mode={mode} lang={lang} />
                </div>
                <div className="flex flex-1 flex-col p-[1.5rem]">
                  <h3 className="font-serif text-[1.25rem]">
                    {pillar.title[lang]}
                  </h3>
                  <p className="mt-[0.5rem] text-[0.875rem] leading-relaxed opacity-80">
                    {mode === "day"
                      ? pillar.morningAtmosphere[lang]
                      : pillar.eveningAtmosphere[lang]}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-[0.5rem] pt-[1.25rem]">
                    {pillar.amenities[lang].map((tag) => (
                      <span
                        key={tag}
                        className={`rounded-full px-[0.75rem] py-[0.25rem] text-[0.6875rem] font-medium transition-colors duration-1000 ${
                          mode === "night"
                            ? "bg-white/10 text-[#E6ECE1]"
                            : "bg-[#EBF0E6] text-[#284738]"
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* MENU */}
      <section id="menu" className="scroll-mt-20 py-[5rem]">
        <div className="mx-auto w-[92%] max-w-6xl">
          <div className="grid gap-[1.5rem] lg:grid-cols-12 lg:items-stretch">
            {/* KIRI: Jenis-jenis Menu */}
            <aside className="flex flex-col lg:col-span-3">
              <WordRevealTitle
                text={t.menu.sidebarLabel}
                className="text-[1.125rem] font-extrabold tracking-[0.12em] text-[#285437] md:text-[1.25rem]"
              />
              <div className="mt-[1rem] flex flex-wrap gap-[0.5rem] lg:flex-col">
                {CATEGORY_ORDER.map((cat) => {
                  const count = MENU_ITEMS.filter(
                    (i) => i.category === cat,
                  ).length;
                  const active = cat === activeCategory;
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCategoryChange(cat)}
                      className={`flex items-center justify-between rounded-2xl px-[1rem] py-[0.625rem] text-left text-[0.875rem] font-medium transition ${
                        active
                          ? "bg-[#1E352B] text-[#F6F5F0]"
                          : "bg-white text-[#2F443A] hover:bg-[#EBF0E6]"
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`ml-[0.75rem] rounded-full px-[0.5rem] py-[0.125rem] text-[0.6875rem] ${
                          active ? "bg-white/15" : "bg-[#EBF0E6]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-[1rem] text-[0.75rem] font-medium text-[#607067]">
                Total: {MENU_ITEMS.length} {t.menu.itemsUnit}
              </p>
            </aside>

            {/* TENGAH: Gambar Kotak 1:1 Terkunci */}
            <div className="lg:col-span-4">
              {activeItem && (
                <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[#1E352B]/10 bg-white">
                  <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[#EBF0E6]">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeItem.id}
                        initial={{ opacity: 0, scale: 1.02 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: MENU_SLIDE_DURATION_SEC,
                          ease: EASE_EDITORIAL,
                        }}
                        className="absolute inset-0 h-full w-full"
                      >
                        <MenuSquareImage
                          item={activeItem}
                          emptyLabel={t.menu.photoSoon}
                        />
                      </motion.div>
                    </AnimatePresence>

                    {activeItem.badge && (
                      <span className="pointer-events-none absolute left-[0.75rem] top-[0.75rem] z-10 rounded-full bg-[#1E352B]/90 px-[0.75rem] py-[0.25rem] text-[0.625rem] font-semibold tracking-wide text-[#F6F5F0] backdrop-blur-sm">
                        {activeItem.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-[0.75rem] px-[1rem] py-[0.75rem]">
                    <div className="flex min-h-[2.75rem] min-w-0 flex-1 items-center">
                      <h3 className="line-clamp-2 font-serif text-[1.125rem] font-semibold leading-snug text-[#1E352B]">
                        {activeItem.name}
                      </h3>
                    </div>
                    <span className="shrink-0 font-serif text-[1.875rem] font-semibold leading-none text-[#1E352B]">
                      {activeItem.price}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-[#1E352B]/10 px-[1rem] py-[0.625rem] text-[0.75rem] text-[#5A6C62]">
                    <span>{tempLabel(activeItem.temperature)}</span>
                    <div className="flex items-center gap-[0.375rem]">
                      <button
                        onClick={() => stepItem(-1)}
                        aria-label="Sebelumnya"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1E352B]/20 text-[#1E352B] transition hover:bg-[#EBF0E6]"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[3rem] text-center text-[0.6875rem] font-medium">
                        {activeItemIdx + 1} / {categoryItems.length}
                      </span>
                      <button
                        onClick={() => stepItem(1)}
                        aria-label="Berikutnya"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#1E352B]/20 text-[#1E352B] transition hover:bg-[#EBF0E6]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* KANAN: Daftar Menu dalam Satu Jenis */}
            <div className="lg:relative lg:col-span-5">
              <div className="flex max-h-[23.75rem] flex-col overflow-hidden rounded-3xl border border-[#1E352B]/10 bg-white lg:absolute lg:inset-0 lg:max-h-none">
                <div className="flex shrink-0 items-center justify-between border-b border-[#1E352B]/10 bg-[#F9F8F4] px-[1.25rem] py-[0.875rem]">
                  <span className="text-[0.75rem] font-bold uppercase tracking-[0.14em] text-[#1E352B]">
                    {activeCategory}
                  </span>
                  <span className="text-[0.75rem] font-medium text-[#5E6F66]">
                    {categoryItems.length} {t.menu.itemsUnit}
                  </span>
                </div>

                <div className="flex-1 space-y-[0.25rem] overflow-y-auto p-[0.625rem]">
                  {categoryItems.map((item, idx) => {
                    const selected = idx === activeItemIdx;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveItemIdx(idx)}
                        className={`flex w-full items-center justify-between gap-[1rem] rounded-xl px-[0.875rem] py-[0.625rem] text-left transition ${
                          selected
                            ? "bg-[#1E352B] text-[#F6F5F0]"
                            : "text-[#1E352B] hover:bg-[#EBF0E6]"
                        }`}
                      >
                        <span className="min-w-0 flex-1 text-[0.875rem] font-medium leading-snug">
                          {item.name}
                        </span>
                        <span
                          className={`shrink-0 font-serif text-[1.125rem] font-semibold tabular-nums ${
                            selected ? "text-[#F6F5F0]" : "text-[#1E352B]"
                          }`}
                        >
                          {item.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LOCATION & CONTACT */}
      <section
        id="location"
        className="scroll-mt-20 border-t border-[#1E352B]/10 bg-[#EEF2EB] py-[5rem]"
      >
        <div className="mx-auto w-[92%] max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-[1.5rem]">
            <div>
              <p className="text-[0.75rem] font-semibold tracking-[0.2em] text-[#5A7B52]">
                {t.visit.eyebrow}
              </p>
              <WordRevealTitle
                text={t.visit.title}
                className="mt-[0.5rem] font-serif text-[1.875rem] md:text-[2.25rem]"
              />
              <p className="mt-[0.5rem] text-[0.875rem] text-[#55665D]">
                {t.visit.subtitle}
              </p>
            </div>

            {/* Tab Pemilih Cabang bernuansa hijau matcha */}
            <div className="inline-flex rounded-full border border-[#163826]/20 bg-[#D7E8CD] p-[0.25rem] text-[0.875rem] font-semibold">
              {BRANCHES.map((b) => (
                <button
                  key={b.id}
                  onClick={() => {
                    setSelectedBranchId(b.id);
                    setCopied(false);
                  }}
                  className={`rounded-full px-[1rem] py-[0.5rem] transition ${
                    selectedBranchId === b.id
                      ? "bg-[#163826] text-white shadow-sm"
                      : "text-[#163826] hover:bg-[#C6DEC0]"
                  }`}
                >
                  {b.label[lang]}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-[2.5rem] grid gap-[1.5rem] lg:grid-cols-12">
            <div className="space-y-[1.25rem] lg:col-span-5">
              {/* 1. Alamat Cabang — prioritas utama (hijau hutan tua) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, ease: EASE_EDITORIAL }}
                whileHover={{ y: -3 }}
                className="rounded-3xl border border-[#163826] bg-[#163826] p-[1.5rem] text-[#F6F5F0] shadow-sm"
              >
                <div className="flex items-center gap-[0.5rem] text-[0.75rem] font-semibold uppercase tracking-widest text-[#BFE1A4]">
                  <MapPin className="h-4 w-4" /> {t.visit.addressTitle}
                </div>
                <p className="mt-[0.75rem] text-[0.875rem] leading-relaxed text-white/95">
                  {branch.address}
                </p>
                {branch.plusCode && (
                  <p className="mt-[0.5rem] text-[0.75rem] text-[#CFE0C8]">
                    Plus Code: {branch.plusCode}
                  </p>
                )}
                <div className="mt-[1.25rem] flex flex-wrap gap-[0.5rem]">
                  <button
                    onClick={handleCopyAddress}
                    className="inline-flex items-center gap-[0.375rem] rounded-full border border-white/30 bg-white/10 px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white transition hover:bg-white/20"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-[#BFE1A4]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? t.visit.copied : t.visit.copyAddress}
                  </button>
                  <a
                    href={branch.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[0.375rem] rounded-full bg-[#BFE1A4] px-[1rem] py-[0.5rem] text-[0.75rem] font-bold text-[#143623] transition hover:bg-[#D2EBC0]"
                  >
                    <Navigation className="h-3.5 w-3.5" /> {t.visit.openMaps}
                  </a>
                </div>
              </motion.div>

              {/* 2. Jam Operasional — prioritas kedua (hijau matcha sedang) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.5,
                  delay: 0.08,
                  ease: EASE_EDITORIAL,
                }}
                whileHover={{ y: -3 }}
                className="rounded-3xl border border-[#163826]/15 bg-[#CFE4C4] p-[1.5rem] text-[#143623]"
              >
                <div className="flex items-center gap-[0.5rem] text-[0.75rem] font-semibold uppercase tracking-widest text-[#163826]">
                  <Clock className="h-4 w-4" /> {t.visit.hoursTitle}
                </div>
                <ul className="mt-[0.75rem] space-y-[0.375rem] text-[0.875rem] font-medium text-[#1E352B]">
                  {branch.hours[lang].map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </motion.div>

              {/* 3. Kontak & Sosial Media — prioritas ketiga (hijau sage lembut) */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.5,
                  delay: 0.16,
                  ease: EASE_EDITORIAL,
                }}
                whileHover={{ y: -3 }}
                className="rounded-3xl border border-[#163826]/15 bg-[#E5F0DE] p-[1.5rem] text-[#143623]"
              >
                <p className="text-[0.75rem] font-semibold uppercase tracking-widest text-[#285437]">
                  {t.visit.contactTitle}
                </p>
                <div className="mt-[0.875rem] flex flex-wrap gap-[0.625rem]">
                  <a
                    href={HEN_INFO.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[0.5rem] rounded-full bg-[#163826] px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white transition hover:bg-[#235238]"
                  >
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-white" />
                    <span>{HEN_INFO.phoneDisplay}</span>
                  </a>
                  <a
                    href={HEN_INFO.socials.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[0.5rem] rounded-full bg-[#163826] px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white transition hover:bg-[#235238]"
                  >
                    <InstagramIcon className="h-4 w-4 shrink-0 text-white" />
                    <span>{HEN_INFO.socials.instagram}</span>
                  </a>
                  <a
                    href={HEN_INFO.socials.tiktokUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-[0.5rem] rounded-full bg-[#163826] px-[1rem] py-[0.5rem] text-[0.75rem] font-semibold text-white transition hover:bg-[#235238]"
                  >
                    <TikTokIcon className="h-4 w-4 shrink-0 text-white" />
                    <span>{HEN_INFO.socials.tiktok}</span>
                  </a>
                </div>
              </motion.div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#163826]/15 bg-[#E6ECE1] lg:col-span-7">
              <iframe
                key={branch.id}
                src={branch.mapsEmbedUrl}
                title={`Google Maps ${branch.label[lang]}`}
                className="h-full min-h-[23.75rem] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1E352B]/10 bg-[#E2EADC] py-[2.5rem]">
        <div className="mx-auto flex w-[92%] max-w-6xl flex-col items-start justify-between gap-[1rem] sm:flex-row sm:items-center">
          <div className="flex items-center gap-[0.75rem]">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#163826] p-[0.375rem]">
              <LogoMark
                className="h-full w-full rounded-full"
                ringTone="light"
              />
            </span>
            <div>
              <p className="font-serif text-[1.125rem] font-semibold tracking-[0.16em]">
                {HEN_INFO.legalName}
              </p>
              <p className="mt-[0.125rem] text-[0.75rem] text-[#54655C]">
                {t.footer.tagline}
              </p>
            </div>
          </div>
          <p className="text-[0.75rem] text-[#54655C]">{t.footer.rights}</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
