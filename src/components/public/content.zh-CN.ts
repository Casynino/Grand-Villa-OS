import type { SiteContent } from "./content";

/**
 * PUBLIC SITE CONTENT IN CHINESE — the default Chinese for the website copy in content.ts (same structure, only the
 * text). Same facts as the English, nothing added. Image paths are shared by both languages; their alt texts are in
 * ALT_ZH below (keyed by the English alt, so a photo keeps its Chinese description wherever it is used).
 *
 * getSiteContent() shows, for a Chinese visitor: the Chinese saved by staff in Staff → Website → else this default,
 * but only while the English field is unchanged (an English edit shows in English until it is translated) → else the
 * English. Placeholders ({hotelName} {airportKm} …) stay exactly as in the English.
 */

export type DeepPartial<T> = T extends readonly (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export const CONTENT_ZH: DeepPartial<SiteContent> = {
  facts: { airportName: "朱利叶斯·尼雷尔国际机场 (DAR)", airportShort: "JNIA", locationLine: "Makumbusho · 达累斯萨拉姆" },
  services: [
    { name: "餐厅", description: "斯瓦希里、印度及国际美食，从早餐到晚餐。" },
    { name: "酒吧", description: "本地及进口啤酒、葡萄酒与烈酒。" },
    { name: "客房送餐", description: "扫描房内卡片，即可从完整菜单点餐。" },
    { name: "客房清洁", description: "用手机即可请求清洁或更换毛巾。" },
  ],
  seo: { homeTitle: "The Grand Villa Hotel — 达累斯萨拉姆 Makumbusho | 官网直订", homeDescription: "位于达累斯萨拉姆 Makumbusho 的别墅酒店，共 22 间客房，设有餐厅与酒吧。查看实时价格，官网直接预订。" },
  home: {
    hero: {
      title: "欢迎",
      titleAccent: "您在达累斯萨拉姆的家",
      intro: "二十二间安静客房，一间从海岸做到旁遮普的厨房，以及一扇开在 Makumbusho 的大门。",
      primaryCta: { label: "预订客房" },
      secondaryCta: { label: "查看客房" },
      slides: [{ caption: "别墅" }, { caption: "高级客房" }, { caption: "餐厅" }, { caption: "前台" }],
      highlights: ["22 间客房", "餐厅与酒吧", "客房送餐"],
      chips: [{ text: "标准客房与高级客房" }, { text: "酒店内设餐厅与酒吧" }, { text: "用手机点餐送至客房" }],
    },
    intro: {
      kicker: "这座别墅",
      title: "小到记得您的名字，",
      titleAccent: "大到足以好好休息。",
      paragraphs: ["The Grand Villa 仅有二十二间客房，抵达时更像是有人在等您，而不只是办理入住。", "酒店内设餐厅与酒吧，房内的一张卡片便能把整份菜单送到您的门前。"],
    },
    stay: {
      kicker: "在此的日子",
      title: "住宿、用餐、会面，",
      titleAccent: "尽在一处。",
      items: [
        { title: "住宿", body: "标准与高级客房，按晚计价。" },
        { title: "用餐", body: "斯瓦希里、印度及国际美食。" },
        { title: "点餐", body: "整份菜单，送到您的房间。" },
        { title: "会面", body: "会议与小型聚会，欢迎咨询。" },
      ],
    },
    rooms: { kicker: "客房", title: "两种客房，同样的款待", intro: "四间标准客房，十八间高级客房。所见价格即为每晚价格。" },
    experience: {
      kicker: "如何入住",
      title: "从预订到退房，都很简单",
      intro: "无需下载应用，也不必重复填表。",
      features: [
        { title: "查看空房", body: "选择日期，查看实时客房与价格。" },
        { title: "抵达并入住", body: "前台会给您房间和专属入住码。" },
        { title: "用手机点餐", body: "扫描房内卡片即可点餐或请求帮助。" },
        { title: "随时查看账单", body: "账单就在同一页面，实时更新。" },
      ],
    },
    services: { kicker: "服务", title: "别墅为您提供", intro: "为 {hotelName} 的每一位住客。" },
    restaurant: {
      kicker: "餐厅",
      title: "一间厨房，",
      titleAccent: "百味同席。",
      body: "Chips mayai 与 changamoto、biriani 与 pilau、披萨、意面，还有炭火现烤的肉串。",
      menuKicker: "菜单精选",
      cta: { label: "前往餐厅" },
    },
    bar: { kicker: "酒吧", title: "一天结束时，", titleAccent: "来点冰爽。", body: "本地与进口啤酒、葡萄酒、威士忌与金酒，按杯或按瓶。", cta: { label: "前往酒吧" } },
    meeting: {
      kicker: "会面",
      title: "会议室",
      body: "计划会议或小型聚会？告诉我们日期与人数，我们会尽快回复您。",
      events: ["会议", "研讨会", "小型聚会"],
      primaryCta: { label: "咨询会议室" },
      secondaryCta: { label: "了解更多" },
    },
    arrival: {
      kicker: "抵达",
      title: "从机场过来？",
      body: "预订时告诉 {hotelName} 您的航班，我们会告知可以如何安排接送。",
      steps: [
        { title: "告诉我们航班", body: "在预订中填写航班号和抵达时间。" },
        { title: "我们回复", body: "团队会确认可行方案与价格。" },
        { title: "直接前来", body: "您的房间已备好。" },
      ],
      cta: { label: "咨询接送" },
    },
    gallery: { kicker: "四处看看", title: "逐间走进这座别墅" },
    location: { kicker: "我们的位置", title: "达累斯萨拉姆 Makumbusho", points: [{ title: "Makumbusho", body: "位于达累斯萨拉姆的 Makumbusho 街区。" }] },
    cta: { kicker: "官网直订", title: "大门", titleAccent: "已为您敞开。", body: "选好日期，我们为您留房。" },
  },
  pages: {
    rooms: {
      kicker: "客房",
      title: "选择您的客房",
      intro: "二十二间客房，两种房型。选择日期查看空房。",
      includedTitle: "入住须知",
      includedNote: "入住时间 {checkIn} 起，退房时间 {checkOut} 前。",
      helpTitle: "不确定选哪一种？",
      helpBody: "告诉我们您的行程，前台会为您推荐合适的客房。",
    },
    hotel: {
      kicker: "这座别墅",
      title: "城市中央的一座别墅",
      intro: "{hotelName} 位于 {city} {address}。",
      aboutKicker: "关于我们",
      aboutTitle: "二十二间客房，悉心照料",
      about: ["别墅共有 {rooms} 间客房、{roomTypes} 种房型，并设有餐厅和酒吧。", "每间客房都有专属卡片：扫码即可点餐、请求清洁或查看账单，无需致电前台。"],
      servicesTitle: "别墅为您提供",
    },
    gallery: { kicker: "四处看看", title: "走进 The Grand Villa", intro: "酒店大楼、客房、餐厅，以及其间的点滴细节。" },
    restaurant: {
      kicker: "餐厅",
      title: "带着好胃口来",
      intro: "从早餐到晚餐，从斯瓦希里海岸到印度厨房，再到披萨与炭火烧烤。",
      cuisinesTitle: "我们的拿手菜",
      cuisinesBody: "市场鲜鱼、走地鸡、咖喱与抓饭、意面、披萨、汉堡与卷饼。",
      mealsTitle: "一日三餐",
      breakfastNote: "早餐可选全套，也可单点。",
      closingTitle: "计划多人聚餐？",
      closingBody: "联系我们，团队会为您安排。",
      cuisines: ["斯瓦希里菜", "印度菜", "意面", "披萨", "鱼类", "烧烤"],
      meals: ["早餐", "午餐", "晚餐"],
      dietary: ["素食"],
    },
    bar: {
      kicker: "酒吧",
      title: "坐下来，慢下来",
      intro: "冰镇 Kilimanjaro、一杯 Dodoma 红酒，或来点更烈的。",
      points: [
        { title: "就在楼下", body: "酒吧就在酒店内，离您的房间很近。" },
        { title: "按杯或按瓶", body: "威士忌、金酒与白兰地可按杯或按瓶。" },
        { title: "配点小食", body: "小食与肉串出自同一间厨房。" },
      ],
      closingTitle: "酒吧见",
    },
    meeting: {
      kicker: "会面",
      fallbackName: "会议室",
      fallbackDescription: "适合会议与小型聚会的私密空间。",
      whyTitle: "为什么选择这里",
      why: [
        { title: "Makumbusho", body: "达累斯萨拉姆的中心街区。" },
        { title: "酒店自有厨房", body: "茶点、午餐或晚餐均由本店餐厅提供。" },
        { title: "同一屋檐下的客房", body: "外地来宾可留宿一晚。" },
      ],
      stepsTitle: "简单三步",
      steps: [
        { title: "告诉我们您的计划", body: "日期、时间与人数。" },
        { title: "我们回复", body: "团队会确认会议室、细节与价格。" },
        { title: "开会", body: "来到 {hotelName}，会议室已准备好。" },
      ],
    },
    contact: { kicker: "联系我们", title: "与我们联系", intro: "给我们留言，团队会尽快回复您。", formTitle: "给我们留言", formIntro: "预订、会议、餐厅或其他任何事宜。" },
    book: { intro: "选择日期和人数，查看实时空房与价格。", pausedIntro: "目前暂停在线预订，前台很乐意直接为您预留客房。" },
    footer: { blurb: "位于达累斯萨拉姆 Makumbusho，二十二间客房，设有餐厅与酒吧。" },
  },
};

/** Chinese for the pictures' alt texts, keyed by the English. */
export const ALT_ZH: Record<string, string> = {
  "The hotel behind tall palms, with parking at the front": "高大棕榈树后的酒店与门前停车场",
  "A bright guest room with a wide bed, wooden headboard and blue curtains": "明亮客房：大床、木质床头与蓝色窗帘",
  "A guest being welcomed at the reception desk": "前台接待客人",
  "The bar counter with cold drinks and a plate of food": "吧台上的冷饮与餐点",
  "The city seen from the bed": "从床边望见的城市",
  "The Grand Villa building among tall pines under a blue sky": "蓝天下松树环绕的 The Grand Villa 大楼",
  "The restaurant with green tablecloths and fresh flowers": "铺着绿色桌布、摆放鲜花的餐厅",
  "A guest room with a wide bed and amber curtains": "大床与琥珀色窗帘的客房",
  "Chicken and chips with fresh salad and a fruit drink": "鸡肉薯条配新鲜沙拉与果汁",
  "Crisp white pillows and a blue cushion on the bed": "床上洁白的枕头与蓝色靠垫",
  "A tiled bathroom with folded towels": "铺瓷砖的浴室与叠好的毛巾",
  "The hotel entrance with The Grand Villa name above the palms": "棕榈树上方写着 The Grand Villa 的酒店入口",
  "A guest room with a view of the city skyline": "可眺望城市天际线的客房",
  "Set tables in a corner of the restaurant": "餐厅一角的餐桌",
  "Desk, small fridge and sofa in a guest room": "客房内的书桌、小冰箱与沙发",
  "A walk-in shower with stone tiles": "石纹瓷砖淋浴间",
  "Tea and coffee tray with cups and water": "茶与咖啡托盘，配杯子和水",
  "A fresh fruit drink on a set table": "餐桌上的鲜果饮品",
  "A guest room with a wide bed and red curtains": "大床与红色窗帘的客房",
  "The hotel seen from the street": "从街上看酒店",
  "A table set for dinner with fresh flowers": "摆好晚餐与鲜花的餐桌",
  "Desk, television, armchair and air conditioning in a guest room": "客房内的书桌、电视、扶手椅与空调",
  "Fresh white towels": "干净的白毛巾",
  "The reception hall": "前台大厅",
  "A guest room with a sofa beside the window": "窗边设有沙发的客房",
  "Desk, television and sofa in a guest room": "客房内的书桌、电视与沙发",
  "Palms in front of the hotel": "酒店门前的棕榈树",
  "A blue iced drink at a set table": "餐桌上的蓝色冰饮",
  "A safe inside the wardrobe": "衣柜内的保险箱",
  "The restaurant, with its counter behind": "餐厅与后方的吧台",
  "The front of the hotel": "酒店正面",
  "A guest room with a wooden sofa and red curtains": "配有木沙发与红色窗帘的客房",
  "Kettle, cups and water in a guest room": "客房内的水壶、杯子与饮用水",
  "A carved wooden desk with a tea tray and kettle": "木纹书桌上的茶盘与水壶",
  "The restaurant with its buffet table": "设有自助餐台的餐厅",
  "A wooden wardrobe in a guest room": "客房内的木衣柜",
  "The meeting room, drawn: a long table and green chairs": "会议室手绘图：长桌与绿色座椅",
};

export const altZh = (alt: string) => ALT_ZH[alt] ?? alt;

/** Lays a translation over the English: objects field by field, lists of objects item by item, a list of words whole. */
export function overlay(base: unknown, over: unknown): unknown {
  if (over === undefined || over === null) return base;
  if (Array.isArray(over)) {
    if (!Array.isArray(base) || over.every((x) => typeof x !== "object")) return over;
    return base.map((b, i) => (i < over.length ? overlay(b, over[i]) : b));
  }
  if (typeof over === "object") {
    if (!base || typeof base !== "object") return over;
    const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
    for (const [k, v] of Object.entries(over)) out[k] = overlay(out[k], v);
    return out;
  }
  return over;
}
