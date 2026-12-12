/** Where each place sits on the first frame of the home film (0–1 of its width and height), printed by scripts/film/render.mjs. */
export type FilmKey = "standard" | "premium" | "restaurant" | "reception";
type Spot = { x: number; y: number; w: number; h: number };
export const FILM_PLACES: Record<FilmKey, { l: Spot; p: Spot }> = {
  standard: { l: { x: 0.5718, y: 0.5245, w: 0.0298, h: 0.0624 }, p: { x: 0.3606, y: 0.5523, w: 0.0638, h: 0.0397 } },
  premium: { l: { x: 0.6652, y: 0.4057, w: 0.0338, h: 0.0692 }, p: { x: 0.5571, y: 0.4791, w: 0.0696, h: 0.0425 } },
  restaurant: { l: { x: 0.7552, y: 0.7814, w: 0.0967, h: 0.0644 }, p: { x: 0.7368, y: 0.7177, w: 0.1883, h: 0.0405 } },
  reception: { l: { x: 0.6172, y: 0.7721, w: 0.0804, h: 0.0865 }, p: { x: 0.4568, y: 0.7131, w: 0.1671, h: 0.0557 } },
};
