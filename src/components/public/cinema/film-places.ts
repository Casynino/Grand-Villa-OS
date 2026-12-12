/** Where each place sits on the first frame of the home film (0–1 of its width and height), printed by scripts/film/render.mjs. */
export type FilmKey = "standard" | "premium" | "restaurant" | "reception";
type Spot = { x: number; y: number; w: number; h: number };
export const FILM_PLACES: Record<FilmKey, { l: Spot; p: Spot }> = {
  standard: { l: { x: 0.5718, y: 0.5245, w: 0.0298, h: 0.0624 }, p: { x: 0.3606, y: 0.5523, w: 0.0638, h: 0.0397 } },
  premium: { l: { x: 0.6652, y: 0.4057, w: 0.0338, h: 0.0692 }, p: { x: 0.5571, y: 0.4791, w: 0.0696, h: 0.0425 } },
  restaurant: { l: { x: 0.7552, y: 0.7814, w: 0.0967, h: 0.0644 }, p: { x: 0.7368, y: 0.7177, w: 0.1883, h: 0.0405 } },
  reception: { l: { x: 0.6172, y: 0.7721, w: 0.0804, h: 0.0865 }, p: { x: 0.4568, y: 0.7131, w: 0.1671, h: 0.0557 } },
};

/** Every other window on the front of the house (floor, column). A click pushes the camera in on that window and opens a room of that kind; the four places above have a filmed flight. */
export const FILM_WINDOWS: { id: string; key: FilmKey; l: Spot; p: Spot }[] = [
  { id: "w10", key: "standard", l: { x: 0.4914, y: 0.6296, w: 0.0265, h: 0.0567 }, p: { x: 0.1845, y: 0.6196, w: 0.0588, h: 0.0372 } },
  { id: "w11", key: "standard", l: { x: 0.5719, y: 0.6361, w: 0.0298, h: 0.0601 }, p: { x: 0.3606, y: 0.6250, w: 0.0638, h: 0.0386 } },
  { id: "w12", key: "standard", l: { x: 0.6655, y: 0.6437, w: 0.0339, h: 0.0640 }, p: { x: 0.5571, y: 0.6311, w: 0.0695, h: 0.0402 } },
  { id: "w13", key: "standard", l: { x: 0.7695, y: 0.6521, w: 0.0388, h: 0.0683 }, p: { x: 0.7653, y: 0.6374, w: 0.0759, h: 0.0419 } },
  { id: "w20", key: "premium", l: { x: 0.4915, y: 0.5244, w: 0.0264, h: 0.0588 }, p: { x: 0.1843, y: 0.5497, w: 0.0589, h: 0.0382 } },
  { id: "w22", key: "premium", l: { x: 0.6653, y: 0.5246, w: 0.0339, h: 0.0666 }, p: { x: 0.5571, y: 0.5551, w: 0.0695, h: 0.0414 } },
  { id: "w23", key: "premium", l: { x: 0.7692, y: 0.5247, w: 0.0388, h: 0.0713 }, p: { x: 0.7655, y: 0.5582, w: 0.0759, h: 0.0432 } },
  { id: "w30", key: "premium", l: { x: 0.4915, y: 0.4194, w: 0.0264, h: 0.0608 }, p: { x: 0.1842, y: 0.4797, w: 0.0589, h: 0.0392 } },
  { id: "w31", key: "premium", l: { x: 0.5718, y: 0.4130, w: 0.0297, h: 0.0647 }, p: { x: 0.3604, y: 0.4794, w: 0.0638, h: 0.0408 } },
  { id: "w33", key: "premium", l: { x: 0.7690, y: 0.3975, w: 0.0387, h: 0.0743 }, p: { x: 0.7656, y: 0.4788, w: 0.0760, h: 0.0444 } },
  { id: "w40", key: "premium", l: { x: 0.4915, y: 0.3145, w: 0.0264, h: 0.0628 }, p: { x: 0.1840, y: 0.4096, w: 0.0589, h: 0.0401 } },
  { id: "w41", key: "premium", l: { x: 0.5717, y: 0.3017, w: 0.0297, h: 0.0670 }, p: { x: 0.3603, y: 0.4065, w: 0.0639, h: 0.0418 } },
  { id: "w42", key: "premium", l: { x: 0.6651, y: 0.2869, w: 0.0338, h: 0.0718 }, p: { x: 0.5572, y: 0.4030, w: 0.0696, h: 0.0437 } },
  { id: "w43", key: "premium", l: { x: 0.7688, y: 0.2705, w: 0.0387, h: 0.0773 }, p: { x: 0.7658, y: 0.3993, w: 0.0760, h: 0.0457 } },
];
