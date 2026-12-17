/**
 * PUBLIC SITE CONTENT — the single source of every piece of public copy and
 * every image path/alt on the website. Pages read only from `getSiteContent()`.
 *
 * These are the verified defaults (English). The Chinese defaults are in
 * content.zh-CN.ts (same structure, only the text). Managers override individual
 * fields, in either language, in Staff → Website; `getSiteContent()` (server)
 * merges the overrides for the visitor's language.
 *
 * Text may contain placeholders filled from hotel settings at render time:
 *   {hotelName} {address} {city} {checkIn} {checkOut} {airportKm}
 * Only confirmed facts belong here — no ratings, awards or invented services.
 */

export interface Img {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  title?: string;
  category?: string;
}

export interface Service {
  key: string;
  name: string;
  icon: string; // lucide icon name (see icon.tsx)
  description: string;
}

export interface Cta {
  label: string;
  href: string;
}

// ───────────────────────────── Hotel photo library ─────────────────────────────

export type GalleryCategory = "exterior" | "lobby" | "rooms" | "bath" | "amenity";

export const GALLERY_CATEGORIES: { key: GalleryCategory; label: string }[] = [
  { key: "rooms", label: "Rooms" },
  { key: "bath", label: "Bathrooms" },
  { key: "lobby", label: "Reception" },
  { key: "exterior", label: "Exterior" },
  { key: "amenity", label: "Details" },
];

export interface GalleryImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  category: GalleryCategory;
}

/** The hotel's own photographs (scripts/brand/photos.mjs). Staff add more in Staff → Website. */
export const GALLERY: GalleryImage[] = [
  { src: "/images/hotel/palm-front.webp", width: 1920, height: 1280, category: "exterior", alt: "The hotel behind tall palms, with parking at the front" },
  { src: "/images/hotel/blue-bed.webp", width: 1920, height: 1280, category: "rooms", alt: "A bright guest room with a wide bed, wooden headboard and blue curtains" },
  { src: "/images/hotel/reception.webp", width: 1920, height: 1280, category: "lobby", alt: "A guest being welcomed at the reception desk" },
  { src: "/images/hotel/bar-counter.webp", width: 1536, height: 1920, category: "amenity", alt: "The bar counter with cold drinks and a plate of food" },
  { src: "/images/hotel/amber-view.webp", width: 1280, height: 1920, category: "rooms", alt: "The city seen from the bed" },
  { src: "/images/hotel/building.webp", width: 1280, height: 1920, category: "exterior", alt: "The Grand Villa building among tall pines under a blue sky" },
  { src: "/images/hotel/restaurant.webp", width: 1920, height: 1440, category: "amenity", alt: "The restaurant with green tablecloths and fresh flowers" },
  { src: "/images/hotel/amber-bed.webp", width: 1920, height: 1280, category: "rooms", alt: "A guest room with a wide bed and amber curtains" },
  { src: "/images/hotel/plate.webp", width: 1920, height: 1920, category: "amenity", alt: "Chicken and chips with fresh salad and a fruit drink" },
  { src: "/images/hotel/blue-pillows.webp", width: 1920, height: 1280, category: "rooms", alt: "Crisp white pillows and a blue cushion on the bed" },
  { src: "/images/hotel/bathroom.webp", width: 1536, height: 1920, category: "bath", alt: "A tiled bathroom with folded towels" },
  { src: "/images/hotel/entrance.webp", width: 1920, height: 1280, category: "exterior", alt: "The hotel entrance with The Grand Villa name above the palms" },
  { src: "/images/hotel/amber-window.webp", width: 1920, height: 1280, category: "rooms", alt: "A guest room with a view of the city skyline" },
  { src: "/images/hotel/restaurant-corner.webp", width: 1920, height: 1440, category: "amenity", alt: "Set tables in a corner of the restaurant" },
  { src: "/images/hotel/desk-fridge.webp", width: 1920, height: 1280, category: "rooms", alt: "Desk, small fridge and sofa in a guest room" },
  { src: "/images/hotel/shower.webp", width: 1280, height: 1920, category: "bath", alt: "A walk-in shower with stone tiles" },
  { src: "/images/hotel/tea-tray.webp", width: 1920, height: 1536, category: "amenity", alt: "Tea and coffee tray with cups and water" },
  { src: "/images/hotel/drink-orange.webp", width: 1920, height: 1280, category: "amenity", alt: "A fresh fruit drink on a set table" },
  { src: "/images/hotel/red-bed.webp", width: 1920, height: 1280, category: "rooms", alt: "A guest room with a wide bed and red curtains" },
  { src: "/images/hotel/street.webp", width: 1920, height: 1280, category: "exterior", alt: "The hotel seen from the street" },
  { src: "/images/hotel/table-set.webp", width: 1920, height: 1440, category: "amenity", alt: "A table set for dinner with fresh flowers" },
  { src: "/images/hotel/blue-desk.webp", width: 1920, height: 1536, category: "rooms", alt: "Desk, television, armchair and air conditioning in a guest room" },
  { src: "/images/hotel/towels.webp", width: 1920, height: 1536, category: "bath", alt: "Fresh white towels" },
  { src: "/images/hotel/reception-hall.webp", width: 1920, height: 1536, category: "lobby", alt: "The reception hall" },
  { src: "/images/hotel/lounge-bed.webp", width: 1920, height: 1440, category: "rooms", alt: "A guest room with a sofa beside the window" },
  { src: "/images/hotel/amber-desk.webp", width: 1920, height: 1280, category: "rooms", alt: "Desk, television and sofa in a guest room" },
  { src: "/images/hotel/palms.webp", width: 1536, height: 1920, category: "exterior", alt: "Palms in front of the hotel" },
  { src: "/images/hotel/drink-blue.webp", width: 1920, height: 1536, category: "amenity", alt: "A blue iced drink at a set table" },
  { src: "/images/hotel/safe.webp", width: 1920, height: 1920, category: "rooms", alt: "A safe inside the wardrobe" },
  { src: "/images/hotel/restaurant-tables.webp", width: 1920, height: 1440, category: "amenity", alt: "The restaurant, with its counter behind" },
  { src: "/images/hotel/facade.webp", width: 1920, height: 1280, category: "exterior", alt: "The front of the hotel" },
  { src: "/images/hotel/sofa-bed.webp", width: 1920, height: 1440, category: "rooms", alt: "A guest room with a wooden sofa and red curtains" },
  { src: "/images/hotel/amber-kettle.webp", width: 1920, height: 1920, category: "rooms", alt: "Kettle, cups and water in a guest room" },
  { src: "/images/hotel/blue-desk-detail.webp", width: 1920, height: 1536, category: "rooms", alt: "A carved wooden desk with a tea tray and kettle" },
  { src: "/images/hotel/restaurant-buffet.webp", width: 1920, height: 1440, category: "amenity", alt: "The restaurant with its buffet table" },
  { src: "/images/hotel/wardrobe.webp", width: 1280, height: 1920, category: "rooms", alt: "A wooden wardrobe in a guest room" },
];

const BY_SRC = new Map(GALLERY.map((g) => [g.src, g]));

/** Known dimensions + alt for a photo in /public/images (falls back to 4:3). */
export function photo(src: string): GalleryImage {
  return BY_SRC.get(src) ?? { src, width: 1024, height: 768, alt: "The Grand Villa Hotel", category: "rooms" };
}

/**
 * Portrait companions for landscape hero photos: on phones a page hero shows the portrait
 * photograph instead of a narrow crop of the landscape one (art direction, one download per device).
 * Keyed by the landscape photo, so a manager's own hero photo simply has no companion.
 */
const PORTRAIT: Record<string, string> = {
  "/images/hotel/entrance.webp": "/images/hotel/building.webp",
  "/images/hotel/blue-bed.webp": "/images/hotel/amber-view.webp",
};
export function portraitFor(src: string): string | undefined {
  return PORTRAIT[src];
}

/** Details found in the rooms, for the "from our rooms" rail; they belong to no single room type. */
export const ROOM_DETAILS: readonly string[] = ["tea-tray", "desk-fridge", "towels", "safe", "amber-kettle", "wardrobe"].map((n) => `/images/hotel/${n}.webp`);

// ───────────────────────────── Illustrative photography ─────────────────────────────
/** Scenes by subject: photographs where the hotel has one; the meeting room, city and arrival are drawings (scripts/brand/drawings.mjs). */
export const MEETING_GALLERY_KEYS = ["meetingRoom"] as const;
export interface IllustrativeImg { src: string; alt: string; width: number; height: number }
export const ILLUSTRATIVE = {
  restaurantWarm: { src: "/images/hotel/restaurant.webp", width: 1920, height: 1440, alt: "The restaurant with green tablecloths and fresh flowers" },
  restaurantLounge: { src: "/images/hotel/restaurant-corner.webp", width: 1920, height: 1440, alt: "Set tables in a corner of the restaurant" },
  dinnerCityNight: { src: "/images/hotel/table-set.webp", width: 1920, height: 1440, alt: "A table set for dinner with fresh flowers" },
  barCounter: { src: "/images/hotel/bar-counter.webp", width: 1536, height: 1920, alt: "The bar counter with cold drinks and a plate of food" },
  barPour: { src: "/images/hotel/bar-counter.webp", width: 1536, height: 1920, alt: "The bar counter with cold drinks and a plate of food" },
  barMartini: { src: "/images/hotel/drink-orange.webp", width: 1920, height: 1280, alt: "A fresh fruit drink on a set table" },
  meetingRoom: { src: "/images/villa/meeting.webp", width: 1600, height: 1200, alt: "The meeting room, drawn: a long table and green chairs" },
  darCityAerial: { src: "/images/hotel/palm-front.webp", width: 1920, height: 1280, alt: "The hotel behind tall palms, with parking at the front" },
  darCoastAerial: { src: "/images/hotel/street.webp", width: 1920, height: 1280, alt: "The hotel seen from the street" },
  darSkyline: { src: "/images/hotel/amber-window.webp", width: 1920, height: 1280, alt: "A guest room with a view of the city skyline" },
} satisfies Record<string, IllustrativeImg>;

// ───────────────────────────── Services (confirmed only) ─────────────────────────────

const SERVICES: Service[] = [
  {
    key: "restaurant",
    name: "Restaurant",
    icon: "UtensilsCrossed",
    description: "Swahili, Indian and international dishes, from breakfast to dinner.",
  },
  { key: "bar", name: "Bar", icon: "Wine", description: "Local and imported beers, wine and spirits." },
  { key: "room-service", name: "Room service", icon: "ConciergeBell", description: "Scan the card in your room and order from the full menu." },
  { key: "housekeeping", name: "Housekeeping", icon: "BrushCleaning", description: "Ask for cleaning or fresh towels from your phone." },
];

// ───────────────────────────── Default content ─────────────────────────────

export const DEFAULT_CONTENT = {
  gallery: GALLERY as Img[] & GalleryImage[],

  services: SERVICES,

  facts: { airportKm: 0, airportName: "Julius Nyerere International Airport (DAR)", airportShort: "JNIA", locationLine: "Makumbusho · Dar es Salaam" },

  seo: {
    ogImage: {
      src: "/images/hotel/entrance.webp",
      alt: "The hotel entrance with The Grand Villa name above the palms",
      width: 1920,
      height: 1280,
    },
    homeTitle: "The Grand Villa Hotel — Makumbusho, Dar es Salaam | Book direct",
    homeDescription: "A 22-room villa hotel in Makumbusho, Dar es Salaam, with its own restaurant and bar. See live prices and book your room direct.",
  },

  home: {
    hero: {
      image: { src: "/images/hotel/entrance.webp", alt: "The hotel entrance with The Grand Villa name above the palms" },
      title: "Karibu",
      titleAccent: "Your home in Dar es Salaam",
      intro: "Twenty-two quiet rooms, a kitchen that cooks from the coast to the Punjab, and a front door in Makumbusho.",
      primaryCta: { label: "Book a room", href: "/book" },
      secondaryCta: { label: "See the rooms", href: "/rooms" },
      slides: [
        {
          src: "/images/hotel/entrance.webp",
          alt: "The hotel entrance with The Grand Villa name above the palms",
          mobileSrc: "/images/hotel/building.webp",
          caption: "The villa",
        },
        { src: "/images/hotel/blue-bed.webp", alt: "A bright guest room with a wide bed, wooden headboard and blue curtains", caption: "Premium Room" },
        { src: "/images/hotel/restaurant.webp", alt: "The restaurant with green tablecloths and fresh flowers", caption: "The restaurant" },
        { src: "/images/hotel/reception.webp", alt: "A guest being welcomed at the reception desk", caption: "Reception" },
      ],
      highlights: ["22 rooms", "Restaurant & bar", "Room service"],
      chips: [
        { icon: "BedDouble", text: "Standard and Premium rooms" },
        { icon: "UtensilsCrossed", text: "Restaurant and bar in the house" },
        { icon: "ConciergeBell", text: "Order to your room by phone" },
      ],
    },
    intro: {
      kicker: "The house",
      title: "Small enough to know your name,",
      titleAccent: "grand enough to rest well.",
      paragraphs: [
        "The Grand Villa keeps just twenty-two rooms, so arriving feels less like checking in and more like being expected.",
        "There is a restaurant and a bar in the house, and a card in your room brings the whole menu to your door.",
      ],
      mainImage: { src: "/images/hotel/reception.webp", alt: "A guest being welcomed at the reception desk" },
      insetImage: { src: "/images/hotel/building.webp", alt: "The Grand Villa building among tall pines under a blue sky" },
    },
    stay: {
      kicker: "Your days here",
      title: "Stay, eat, meet,",
      titleAccent: "all in one house.",
      items: [
        { key: "stay", title: "Stay", body: "Standard and Premium rooms, priced per night.", image: "/images/hotel/blue-bed.webp", href: "/rooms" },
        { key: "dine", title: "Dine", body: "Swahili, Indian and international cooking.", href: "/restaurant" },
        { key: "connect", title: "Order", body: "The whole menu, brought to your room.", href: "/restaurant#room-service" },
        { key: "gather", title: "Meet", body: "Ask us about meetings and small gatherings.", image: "/images/villa/meeting.webp", href: "/meeting-room" },
      ],
    },
    rooms: {
      kicker: "Rooms",
      title: "Two kinds of room, one kind of welcome",
      intro: "Four Standard rooms and eighteen Premium rooms. The price you see is the price per night.",
    },
    experience: {
      kicker: "How it works",
      title: "Simple from booking to check-out",
      intro: "Nothing to download and no forms to fill in twice.",
      image: { src: "/images/hotel/reception.webp", alt: "A guest being welcomed at the reception desk" },
      features: [
        { icon: "CalendarDays", title: "See what is free", body: "Choose your dates and see live rooms and prices." },
        { icon: "KeyRound", title: "Arrive and check in", body: "Reception gives you your room and a private stay code." },
        { icon: "ConciergeBell", title: "Order from your phone", body: "Scan the card in your room to order food or ask for help." },
        { icon: "ReceiptText", title: "Follow your bill", body: "Your bill is on the same page, always up to date." },
      ],
    },
    services: { kicker: "Services", title: "What the house offers", intro: "For every guest of {hotelName}." },
    restaurant: {
      kicker: "The restaurant",
      title: "One kitchen,",
      titleAccent: "many tables.",
      body: "Chips mayai and changamoto, biriani and pilau, pizza, pasta and skewers straight from the charcoal.",
      menuKicker: "From the menu",
      cta: { label: "Visit the restaurant", href: "/restaurant" },
    },
    bar: {
      kicker: "The bar",
      title: "Something cold",
      titleAccent: "at the end of the day.",
      body: "Local and imported beers, wine, whisky and gin, by the glass or the bottle.",
      cta: { label: "Visit the bar", href: "/bar" },
    },
    meeting: {
      kicker: "Meet",
      title: "The Meeting Room",
      body: "Planning a meeting or a small gathering? Tell us the date and how many of you there are, and we will come back to you.",
      events: ["Meetings", "Workshops", "Small gatherings"],
      primaryCta: { label: "Ask about the meeting room", href: "/meeting-room#book" },
      secondaryCta: { label: "Learn more", href: "/meeting-room" },
    },
    arrival: {
      kicker: "Arriving",
      title: "Coming from the airport?",
      body: "Tell {hotelName} your flight when you book, and we will let you know how we can help with the ride.",
      steps: [
        { title: "Tell us your flight", body: "Add your flight number and arrival time to the booking." },
        { title: "We reply", body: "Our team confirms what is possible and the price." },
        { title: "Come straight here", body: "Your room will be waiting." },
      ],
      cta: { label: "Ask about a ride", href: "/transport" },
    },
    gallery: {
      kicker: "Look around",
      title: "The house, room by room",
      images: [
        "/images/hotel/entrance.webp",
        "/images/hotel/blue-bed.webp",
        "/images/hotel/restaurant.webp",
        "/images/hotel/reception.webp",
        "/images/hotel/amber-bed.webp",
        "/images/hotel/drink-orange.webp",
        "/images/villa/meeting.webp",
      ],
    },
    location: {
      kicker: "Where we are",
      title: "In Makumbusho, Dar es Salaam",
      image: { src: "/images/hotel/street.webp", alt: "The hotel seen from the street" },
      points: [{ icon: "MapPinned", title: "Makumbusho", body: "In the Makumbusho neighbourhood of Dar es Salaam." }],
    },
    cta: {
      kicker: "Book direct",
      title: "The door",
      titleAccent: "is open.",
      body: "Choose your dates and we will keep a room for you.",
      image: { src: "/images/hotel/entrance.webp", alt: "" },
    },
  },

  pages: {
    rooms: {
      kicker: "Rooms",
      title: "Choose your room",
      intro: "Twenty-two rooms in two kinds. Pick your dates to see what is free.",
      image: { src: "/images/hotel/blue-bed.webp", alt: "A bright guest room with a wide bed, wooden headboard and blue curtains" },
      includedTitle: "Good to know",
      includedNote: "Check-in from {checkIn}, check-out by {checkOut}.",
      helpTitle: "Not sure which to choose?",
      helpBody: "Tell us about your trip and our front desk will suggest the right room.",
    },
    hotel: {
      kicker: "The house",
      title: "A villa in the middle of the city",
      intro: "{hotelName} is at {address}, {city}.",
      image: { src: "/images/hotel/entrance.webp", alt: "The hotel entrance with The Grand Villa name above the palms" },
      aboutKicker: "About",
      aboutTitle: "Twenty-two rooms, looked after well",
      about: [
        "The house has {rooms} rooms in {roomTypes} kinds, a restaurant and a bar.",
        "Every room has its own card: scan it to order food, ask for housekeeping or check your bill, without calling down.",
      ],
      images: [
        { src: "/images/hotel/reception.webp", alt: "A guest being welcomed at the reception desk" },
        { src: "/images/hotel/amber-bed.webp", alt: "A guest room with a wide bed and amber curtains" },
        { src: "/images/hotel/restaurant.webp", alt: "The restaurant with green tablecloths and fresh flowers" },
        { src: "/images/hotel/drink-orange.webp", alt: "A fresh fruit drink on a set table" },
      ],
      servicesTitle: "What the house offers",
    },
    gallery: {
      kicker: "Look around",
      title: "Inside The Grand Villa",
      intro: "The building, the rooms, the restaurant and the small things in between.",
      image: { src: "/images/hotel/entrance.webp", alt: "The hotel entrance with The Grand Villa name above the palms" },
    },
    restaurant: {
      kicker: "The restaurant",
      title: "Come hungry",
      intro: "Breakfast to dinner, from the Swahili coast to the Indian kitchen, the pizza oven and the charcoal grill.",
      cuisinesTitle: "What we cook",
      cuisinesBody: "Fish from the market, local chicken, curries and pilau, pasta, pizza, burgers and wraps.",
      mealsTitle: "Through the day",
      breakfastNote: "Breakfast can be a full plate or ordered piece by piece.",
      closingTitle: "Planning a meal for a group?",
      closingBody: "Get in touch and our team will help.",
      cuisines: ["Swahili", "Indian", "Pasta", "Pizza", "Fish", "BBQ"],
      meals: ["Breakfast", "Lunch", "Dinner"],
      dietary: ["Vegetarian"],
    },
    bar: {
      kicker: "The bar",
      title: "Sit down, slow down",
      intro: "Cold Kilimanjaro, a glass of Dodoma red or a tot of something stronger.",
      points: [
        { title: "In the house", body: "The bar is in the hotel, so your room is never far." },
        { title: "By glass or bottle", body: "Whisky, gin and brandy are poured by the tot or sold by the bottle." },
        { title: "With something to eat", body: "Bites and skewers come from the same kitchen." },
      ],
      closingTitle: "See you at the bar",
    },
    meeting: {
      kicker: "Meet",
      fallbackName: "Meeting Room",
      fallbackDescription: "A private room for meetings and small gatherings.",
      whyTitle: "Why here",
      why: [
        { icon: "MapPinned", title: "Makumbusho", body: "A central neighbourhood of Dar es Salaam." },
        { icon: "UtensilsCrossed", title: "A kitchen in the house", body: "Tea, lunch or dinner from our own restaurant." },
        { icon: "BedDouble", title: "Rooms in the same house", body: "Guests from out of town can stay the night." },
      ],
      stepsTitle: "Three simple steps",
      steps: [
        { title: "Tell us your plans", body: "Your date, times and number of people." },
        { title: "We reply", body: "Our team confirms the room, the details and the price." },
        { title: "Meet", body: "Come to {hotelName}; the room will be ready." },
      ],
    },
    contact: {
      kicker: "Contact",
      title: "Talk to us",
      intro: "Send us a message and our team will get back to you as soon as we can.",
      image: { src: "/images/hotel/reception.webp", alt: "A guest being welcomed at the reception desk" },
      formTitle: "Send us a message",
      formIntro: "For bookings, meetings, the restaurant or anything else.",
    },
    book: {
      intro: "Choose your dates and guests to see live availability and prices.",
      pausedIntro: "Online booking is paused right now. Our front desk will happily reserve your room directly.",
    },
    footer: { blurb: "Twenty-two rooms, a restaurant and a bar in Makumbusho, Dar es Salaam." },
  },
};

export type SiteContent = typeof DEFAULT_CONTENT;

// Live content (defaults + manager edits + DB services/gallery) is served by
// `getSiteContent()` in src/server/services/site-content.ts — kept out of this
// module because client components import its constants.

/** Fill `{placeholder}` tokens in content strings. Unknown tokens are left as-is. */
export function fill(text: string, vars: Record<string, string | number | null | undefined>): string {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => (vars[k] === undefined || vars[k] === null ? m : String(vars[k])));
}
