/** Where each place sits on the first frame of the home film (0–1 of its width and height), printed by scripts/film/render.mjs. */
export type FilmKey = "standard" | "premium" | "restaurant" | "reception";
type Spot = { x: number; y: number; w: number; h: number };
export const FILM_PLACES: Record<FilmKey, { l: Spot; p: Spot }> = {
  standard: { l: { x: 0.5718, y: 0.5245, w: 0.0298, h: 0.0624 }, p: { x: 0.3606, y: 0.5523, w: 0.0638, h: 0.0397 } },
  premium: { l: { x: 0.6652, y: 0.4057, w: 0.0338, h: 0.0692 }, p: { x: 0.5571, y: 0.4791, w: 0.0696, h: 0.0425 } },
  restaurant: { l: { x: 0.7552, y: 0.7814, w: 0.0967, h: 0.0644 }, p: { x: 0.7368, y: 0.7177, w: 0.1883, h: 0.0405 } },
  reception: { l: { x: 0.6172, y: 0.7721, w: 0.0804, h: 0.0865 }, p: { x: 0.4568, y: 0.7131, w: 0.1671, h: 0.0557 } },
};

/** Every other window on the front of the house (floor, column). A click pushes the camera in on that window and opens a room of that kind; the four places above have a filmed flight.
 * Every room in the main building is Premium (101–306); the Standard rooms are the outside block 107–110 (client, 2026-12-17). */
export const FILM_WINDOWS: { id: string; key: FilmKey; l: Spot; p: Spot }[] = [
  { id: "w10", key: "premium", l: { x: 0.4914, y: 0.6296, w: 0.0265, h: 0.0567 }, p: { x: 0.1845, y: 0.6196, w: 0.0588, h: 0.0372 } },
  { id: "w11", key: "premium", l: { x: 0.5719, y: 0.6361, w: 0.0298, h: 0.0601 }, p: { x: 0.3606, y: 0.6250, w: 0.0638, h: 0.0386 } },
  { id: "w12", key: "premium", l: { x: 0.6655, y: 0.6437, w: 0.0339, h: 0.0640 }, p: { x: 0.5571, y: 0.6311, w: 0.0695, h: 0.0402 } },
  { id: "w13", key: "premium", l: { x: 0.7695, y: 0.6521, w: 0.0388, h: 0.0683 }, p: { x: 0.7653, y: 0.6374, w: 0.0759, h: 0.0419 } },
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

/** The same windows as the sign-in film sees them (the `door` shot), worked out from the set's camera. */
export const DOOR_WINDOWS: { id: string; key: FilmKey; l: Spot; p: Spot }[] = [
  { id: "w10", key: "premium", l: { x: 0.374, y: 0.734, w: 0.029, h: 0.0513 }, p: { x: 0.1965, y: 0.7154, w: 0.0665, h: 0.0374 } },
  { id: "w11", key: "premium", l: { x: 0.458, y: 0.7341, w: 0.0284, h: 0.0504 }, p: { x: 0.3894, y: 0.7152, w: 0.0651, h: 0.0367 } },
  { id: "w12", key: "premium", l: { x: 0.5413, y: 0.7341, w: 0.0277, h: 0.0495 }, p: { x: 0.5811, y: 0.715, w: 0.0637, h: 0.0361 } },
  { id: "w13", key: "premium", l: { x: 0.6196, y: 0.7342, w: 0.0271, h: 0.0487 }, p: { x: 0.7615, y: 0.7149, w: 0.0625, h: 0.0355 } },
  { id: "w20", key: "premium", l: { x: 0.3749, y: 0.6421, w: 0.0288, h: 0.0511 }, p: { x: 0.1989, y: 0.6483, w: 0.066, h: 0.0372 } },
  { id: "w21", key: "premium", l: { x: 0.4583, y: 0.6437, w: 0.0282, h: 0.0502 }, p: { x: 0.3903, y: 0.6493, w: 0.0646, h: 0.0366 } },
  { id: "w22", key: "premium", l: { x: 0.541, y: 0.6454, w: 0.0275, h: 0.0493 }, p: { x: 0.5805, y: 0.6502, w: 0.0633, h: 0.0359 } },
  { id: "w23", key: "premium", l: { x: 0.6188, y: 0.6469, w: 0.0269, h: 0.0485 }, p: { x: 0.7595, y: 0.6511, w: 0.062, h: 0.0354 } },
  { id: "w30", key: "premium", l: { x: 0.3759, y: 0.5516, w: 0.0286, h: 0.0509 }, p: { x: 0.2013, y: 0.5823, w: 0.0655, h: 0.037 } },
  { id: "w31", key: "premium", l: { x: 0.4586, y: 0.5548, w: 0.0279, h: 0.05 }, p: { x: 0.3911, y: 0.5843, w: 0.0641, h: 0.0364 } },
  { id: "w32", key: "premium", l: { x: 0.5407, y: 0.5579, w: 0.0273, h: 0.0491 }, p: { x: 0.5799, y: 0.5864, w: 0.0628, h: 0.0358 } },
  { id: "w33", key: "premium", l: { x: 0.6179, y: 0.5608, w: 0.0267, h: 0.0483 }, p: { x: 0.7576, y: 0.5883, w: 0.0615, h: 0.0352 } },
  { id: "w40", key: "premium", l: { x: 0.3768, y: 0.4624, w: 0.0284, h: 0.0507 }, p: { x: 0.2036, y: 0.5174, w: 0.0649, h: 0.0368 } },
  { id: "w41", key: "premium", l: { x: 0.4589, y: 0.467, w: 0.0277, h: 0.0498 }, p: { x: 0.3919, y: 0.5204, w: 0.0636, h: 0.0362 } },
  { id: "w42", key: "premium", l: { x: 0.5404, y: 0.4717, w: 0.0271, h: 0.0489 }, p: { x: 0.5793, y: 0.5235, w: 0.0623, h: 0.0356 } },
  { id: "w43", key: "premium", l: { x: 0.6171, y: 0.476, w: 0.0265, h: 0.0481 }, p: { x: 0.7557, y: 0.5263, w: 0.0611, h: 0.035 } },
  { id: "rest", key: "restaurant", l: { x: 0.6103, y: 0.8256, w: 0.0675, h: 0.0537 }, p: { x: 0.7401, y: 0.7818, w: 0.1555, h: 0.0392 } },
  { id: "door", key: "reception", l: { x: 0.5, y: 0.8383, w: 0.0703, h: 0.0761 }, p: { x: 0.486, y: 0.7913, w: 0.1617, h: 0.0555 } },
];
