# The hotel film set

The moving building on the home page and the sign-in page is our own 3D model of the hotel (`scene.js`), built from the hotel's photos and
filmed frame by frame in headless Chrome. The site only plays the finished files in `public/film/`; nothing here ships to visitors.

```bash
npm i three --prefix /tmp/three         # kept out of the app on purpose
THREE=/tmp/three/node_modules/three node scripts/film/render.mjs home landscape public/film/home-l.mp4
```

| Shot | Files | Where |
|---|---|---|
| `home` (12 s loop) | `home-l`, `home-p` | Home page opening |
| `door` (12 s loop, later at night) | `door-l`, `door-p` | Staff sign-in, the banner on staff home pages |
| `reception`, `standard`, `premium`, `restaurant` (2.6 s) | `<shot>-l`, `<shot>-p` | "Step inside": the flight from the street to that place, ending on its real photo |

`-l` is landscape, `-p` portrait (phones). `--still <0..1>` writes one picture instead of a film: use it for the covers.
Rule for every video: the first frame is the cover (never a fade from black), the cover is embedded in the MP4 as `attached_pic`, and the loops
keep their cover beside them as `.jpg` and `.webp`.

The wet road is a mirror camera in `studio.js` (redrawn every 6th pass to keep renders quick). The `home` shot shifts the lens (`shift` in `scene.js`) so the building stands straight and fills the frame; after changing any camera, take the printed window positions from `setup` into `src/components/public/cinema/film-places.ts`.
