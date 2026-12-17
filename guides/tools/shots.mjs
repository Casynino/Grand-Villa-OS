// The list of pictures for the guide books. Each one: who is signed in (a practice account), which page, which size,
// what to press before the picture, and where the numbered marks go.
const REC = "neema@grandvilla.test";
const WTR = "baraka@grandvilla.test";
const CTR = "counter@grandvilla.test";
const CHEF = "chef@grandvilla.test";
const MGR = "manager@grandvilla.test";
const MD = "admin@grandvilla.test";
const BOSS = "owner@grandvilla.test";

export const SHOTS = [
  // first look — one home per role
  { id: "x-rec-home", as: REC, url: "/reception/dashboard" },
  { id: "x-wtr-home", as: WTR, url: "/staff", view: "phone" },
  { id: "x-ctr-home", as: CTR, url: "/staff", view: "tablet" },
  { id: "x-chef-home", as: CHEF, url: "/staff", view: "tablet" },
  { id: "x-mgr-home", as: MGR, url: "/staff" },
  { id: "x-md-home", as: MD, url: "/staff" },
  { id: "x-boss-home", as: BOSS, url: "/staff" },
  { id: "x-web-home", url: "/en", view: "phone" },
];
