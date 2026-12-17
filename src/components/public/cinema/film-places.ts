/** Where each place sits on the first frame of the home film (0–1 of its width and height), printed by scripts/film/render.mjs. */
export type FilmKey = "standard" | "premium" | "restaurant" | "reception";
type Spot = { x: number; y: number; w: number; h: number };
export const FILM_PLACES: Record<FilmKey, { l: Spot; p: Spot }> = {
  standard: { l: { x: 0.5720, y: 0.5713, w: 0.0275, h: 0.0572 }, p: { x: 0.3764, y: 0.6957, w: 0.0552, h: 0.0337 } },
  premium: { l: { x: 0.6577, y: 0.4606, w: 0.0308, h: 0.0628 }, p: { x: 0.5445, y: 0.6331, w: 0.0585, h: 0.0354 } },
  restaurant: { l: { x: 0.7385, y: 0.7841, w: 0.0863, h: 0.0637 }, p: { x: 0.6947, y: 0.8240, w: 0.1544, h: 0.0369 } },
  reception: { l: { x: 0.6136, y: 0.7871, w: 0.0734, h: 0.0826 }, p: { x: 0.4592, y: 0.8267, w: 0.1423, h: 0.0496 } },
};

/** Every other window on the front of the house (floor, column). A click pushes the camera in on that window and opens a room of that kind; the four places above have a filmed flight.
 * Every room in the main building is Premium (101–306); the Standard rooms are the outside block 107–110 (client, 2026-12-17). */
export const FILM_WINDOWS: { id: string; key: FilmKey; l: Spot; p: Spot }[] = [
  { id: "w10", key: "premium", l: { x: 0.4973, y: 0.6703, w: 0.0247, h: 0.0525 }, p: { x: 0.2220, y: 0.7549, w: 0.0522, h: 0.0322 } },
  { id: "w11", key: "premium", l: { x: 0.5720, y: 0.6703, w: 0.0275, h: 0.0554 }, p: { x: 0.3764, y: 0.7560, w: 0.0552, h: 0.0331 } },
  { id: "w12", key: "premium", l: { x: 0.6577, y: 0.6703, w: 0.0308, h: 0.0587 }, p: { x: 0.5445, y: 0.7572, w: 0.0585, h: 0.0341 } },
  { id: "w13", key: "premium", l: { x: 0.7514, y: 0.6704, w: 0.0347, h: 0.0622 }, p: { x: 0.7179, y: 0.7585, w: 0.0621, h: 0.0352 } },
  { id: "w20", key: "premium", l: { x: 0.4973, y: 0.5763, w: 0.0247, h: 0.0542 }, p: { x: 0.2220, y: 0.6962, w: 0.0522, h: 0.0328 } },
  { id: "w22", key: "premium", l: { x: 0.6577, y: 0.5655, w: 0.0308, h: 0.0607 }, p: { x: 0.5445, y: 0.6951, w: 0.0585, h: 0.0348 } },
  { id: "w23", key: "premium", l: { x: 0.7514, y: 0.5591, w: 0.0347, h: 0.0646 }, p: { x: 0.7179, y: 0.6945, w: 0.0621, h: 0.0358 } },
  { id: "w30", key: "premium", l: { x: 0.4973, y: 0.4823, w: 0.0247, h: 0.0559 }, p: { x: 0.2220, y: 0.6376, w: 0.0522, h: 0.0334 } },
  { id: "w31", key: "premium", l: { x: 0.5720, y: 0.4722, w: 0.0275, h: 0.0591 }, p: { x: 0.3764, y: 0.6354, w: 0.0552, h: 0.0343 } },
  { id: "w33", key: "premium", l: { x: 0.7514, y: 0.4479, w: 0.0347, h: 0.0670 }, p: { x: 0.7179, y: 0.6306, w: 0.0621, h: 0.0365 } },
  { id: "w40", key: "premium", l: { x: 0.4973, y: 0.3884, w: 0.0247, h: 0.0575 }, p: { x: 0.2220, y: 0.5790, w: 0.0522, h: 0.0339 } },
  { id: "w41", key: "premium", l: { x: 0.5720, y: 0.3732, w: 0.0275, h: 0.0610 }, p: { x: 0.3764, y: 0.5752, w: 0.0552, h: 0.0349 } },
  { id: "w42", key: "premium", l: { x: 0.6577, y: 0.3557, w: 0.0308, h: 0.0649 }, p: { x: 0.5445, y: 0.5710, w: 0.0585, h: 0.0360 } },
  { id: "w43", key: "premium", l: { x: 0.7514, y: 0.3367, w: 0.0347, h: 0.0693 }, p: { x: 0.7179, y: 0.5666, w: 0.0621, h: 0.0372 } },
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
