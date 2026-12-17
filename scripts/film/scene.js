/* The Grand Villa at blue hour, as a 3D set. Built by eye from the hotel's own photographs (public/images/hotel).
   Loaded by render.mjs in headless Chrome; see README.md beside it. Units are metres; the front wall stands at z = 0. */
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* ── repeatable chance ── */
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const rr = (a, b) => a + (b - a) * rnd();
const pick = (a) => a[Math.floor(rnd() * a.length)];

export const PLACES = {
  standard: { photo: "amber-bed", floor: 2, col: 1, fx: 0.5, fy: 0.5 },
  premium: { photo: "blue-bed", floor: 3, col: 2, fx: 0.5, fy: 0.5 },
  restaurant: { photo: "restaurant-buffet", ground: 7.4 },
  reception: { photo: "reception-hall", door: true },
};

const W = 22, D = 16, FH = 3.25, H = FH * 5, G = 0.5; // building; G = plinth
const COLS = [-8.1, -2.75, 2.75, 8.1];

export async function buildSet(portrait) {
  const scene = new THREE.Scene();
  const loader = new THREE.TextureLoader();
  const tex = async (u, srgb = true) => { const t = await loader.loadAsync(u); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const stucco = await tex("stucco.png"); stucco.wrapS = stucco.wrapT = THREE.MirroredRepeatWrapping; stucco.repeat.set(0.28, 0.28);

  const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
  const wall = M("#f7ead6", 0.95, { map: stucco, bumpMap: stucco, bumpScale: 0.9 });
  const trim = M("#5f6977", 0.85), white = M("#e9e6dd", 0.7), fascia = M("#343a44", 0.7), yellow = M("#d9ab5c", 0.9, { bumpMap: stucco, bumpScale: 0.8 });
  const frame = M("#3a2a1c", 0.45), asphalt = M("#2b2e36", 0.9), kerb = M("#b9b9b4", 0.9), paving = M("#8b7f74", 0.95), grass = M("#2c4426", 1);
  const add = (geo, mat, x = 0, y = 0, z = 0, ry = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, ry, cast) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry, cast);

  /* ── walls with real openings on the front, so a camera can fly in ── */
  const world = (g, s = 1) => { // texture by position, so every wall carries the same plaster grain
    const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) Math.abs(n.getX(i)) > 0.5 ? uv.setXY(i, p.getZ(i) * s, p.getY(i) * s) : uv.setXY(i, p.getX(i) * s, p.getY(i) * s);
    return g;
  };
  const face = (w, holes) => {
    const s = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, H], [-w / 2, H]].map(([x, y]) => new THREE.Vector2(x, y)));
    for (const h of holes) s.holes.push(new THREE.Path([[h.x - h.w / 2, h.y], [h.x - h.w / 2, h.y + h.h], [h.x + h.w / 2, h.y + h.h], [h.x + h.w / 2, h.y]].map(([x, y]) => new THREE.Vector2(x, y))));
    return world(new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: false }));
  };
  const holesFront = [], holesSide = [];
  for (let f = 1; f < 5; f++) for (const [c, x] of COLS.entries()) holesFront.push({ x, y: f * FH + 0.95, w: 1.85, h: 1.8, f, c });
  holesFront.push({ x: 7.4, y: 0.75, w: 4.6, h: 2.0, ground: true }, { x: -7.6, y: 0.75, w: 3.2, h: 2.0, ground: true, plain: true }, { x: 0, y: 0, w: 4.6, h: 2.75, door: true });
  for (let f = 0; f < 5; f++) for (const x of [-5.2, 0.2, 5]) holesSide.push({ x, y: f * FH + 0.95, w: x === 5 ? 1.2 : 1.6, h: 1.8, f });
  const front = add(face(W, holesFront), wall, 0, G, -0.28);
  const right = add(face(D, holesSide), wall, W / 2 - 0.28, G, -D / 2, Math.PI / 2);
  const left = add(face(D, holesSide), wall, -W / 2 + 0.28, G, -D / 2, -Math.PI / 2);
  front.name = "front"; void right; void left;
  box(W, H, 0.3, wall, 0, G + H / 2, -D);
  box(W + 0.5, G, D + 0.5, trim, 0, G / 2, -D / 2);
  for (const [w, d, x, z] of [[W + 0.06, 0.1, 0, -0.02], [W + 0.06, 0.1, 0, -D], [0.1, D, W / 2, -D / 2], [0.1, D, -W / 2, -D / 2]]) box(w, 0.5, d, trim, x, G + FH - 0.05, z); // the blue-grey band over the ground floor
  for (const x of [-W / 2, W / 2]) for (let i = 0; i < 8; i++) box(0.62, 0.3, 0.62, trim, x - Math.sign(x) * 0.28, G + 0.2 + i * 0.36, -0.28 + 0.03);

  /* roof: deep eaves, dark fascia, low hip */
  box(W + 2.6, 0.12, D + 2.6, M("#cfc6b4", 0.9), 0, G + H + 0.06, -D / 2);
  box(W + 2.7, 0.34, D + 2.7, fascia, 0, G + H + 0.26, -D / 2);
  const hip = new THREE.CylinderGeometry(0.28, Math.SQRT1_2, 1, 4, 1); hip.rotateY(Math.PI / 4);
  const roof = add(hip, M("#4a525f", 0.7), 0, G + H + 1.15, -D / 2); roof.scale.set(W + 2.4, 1.5, D + 2.4);
  // a line of light where the wall meets the eaves
  box(W - 0.6, 0.05, 0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd7a0").multiplyScalar(3.2) }), 0, G + H - 0.1, 0.07, 0, false);
  box(0.05, 0.05, D - 0.6, new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd7a0").multiplyScalar(2.4) }), W / 2 + 0.07, G + H - 0.1, -D / 2, 0, false);
  

  /* ── what is behind each window ── */
  const lights = [];
  const curtainTex = (a, b) => { const c = document.createElement("canvas"); c.width = 256; c.height = 8; const g = c.getContext("2d"); for (let x = 0; x < 256; x++) { const k = 0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(x * 0.09) * 2.2); g.fillStyle = `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; g.fillRect(x, 0, 1, 8); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const CURTAINS = { amber: curtainTex([240, 186, 122], [190, 124, 70]), blue: curtainTex([158, 190, 206], [100, 138, 164]), red: curtainTex([226, 168, 118], [170, 106, 66]), sheer: curtainTex([255, 226, 178], [232, 188, 132]) };
  const glow = (color, power, map) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), ...(map ? { map } : {}) });
  const glass = new THREE.MeshStandardMaterial({ color: "#0b1420", roughness: 0.08, metalness: 0.9, transparent: true, opacity: 0.32, envMapIntensity: 1 });
  const photoMat = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } }, vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "uniform sampler2D map;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(map,v).rgb,0.);}" });

  const stone = M("#f3e6cf", 0.85), leaves = {};
  const surround = (g, w, h) => { for (const [sx, sy, x, y, d] of [[w + 0.36, 0.17, 0, h + 0.085, 0.14], [w + 0.5, 0.15, 0, -0.075, 0.26], [0.17, h, -w / 2 - 0.085, h / 2, 0.12], [0.17, h, w / 2 + 0.085, h / 2, 0.12]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, d), stone); m.position.set(x, y, 0.1 + d / 2); m.castShadow = m.receiveShadow = true; g.add(m); } };
  // two glazed leaves in front of a real room; they slide open as the camera flies in
  const doors = (key, g, w, h, curtain) => { const pair = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(s * w / 4, 0, -0.03); l.userData = { s, w }; const b = (sx, sy, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.06), frame); m.position.set(x, y, 0); l.add(m); }; const lw = w / 2;
      b(lw, 0.07, 0, 0.035); b(lw, 0.07, 0, h - 0.035); b(0.06, h, -lw / 2 + 0.03, h / 2); b(0.06, h, lw / 2 - 0.03, h / 2); if (curtain) b(lw, 0.045, 0, h * 0.72);
      if (curtain) { const cw = lw * 0.62, c = new THREE.Mesh(new THREE.PlaneGeometry(cw, h), glow("#ffffff", 1.05, CURTAINS[curtain])); c.position.set(s * (lw / 2 - cw / 2), h / 2, -0.16); l.add(c); }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(lw, h), glass); gl.position.set(0, h / 2, 0.01); l.add(gl); g.add(l); return l; }); leaves[key] = pair; };
  const windowUnit = (g, w, h, state) => {
    // frame, mullion, transom; then the glowing room, its curtains, and glass
    const b = (sx, sy, x, y, z = 0.04, d = 0.09) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, d), frame); m.position.set(x, y, z); m.castShadow = true; g.add(m); };
    b(w, 0.07, 0, 0.035); b(w, 0.07, 0, h - 0.035); b(0.07, h, -w / 2 + 0.035, h / 2); b(0.07, h, w / 2 - 0.035, h / 2);
    if (!state.open) { b(0.055, h, 0, h / 2); b(w, 0.055, 0, h * 0.72); }
    if (state.open) { doors(state.key, g, w, h, state.curtain); return; }
    const mats = [];
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), state.lit ? glow(state.tint ?? "#ffb765", state.power) : M("#0c1119", 0.35)); back.position.set(0, h / 2, -0.75); g.add(back); if (state.lit) mats.push(back.material);
    if (state.lit) { const ceil = new THREE.Mesh(new THREE.PlaneGeometry(w, h * 0.22), glow("#ffe2ae", state.power * 1.7)); ceil.position.set(0, h * 0.9, -0.74); g.add(ceil); mats.push(ceil.material); }
    const cm = state.lit ? glow("#ffffff", state.power * 0.62, CURTAINS[state.curtain]) : new THREE.MeshStandardMaterial({ map: CURTAINS[state.curtain], roughness: 1, color: "#8a8f9c" });
    for (const s of [-1, 1]) { const cw = w * state.draw; const c = new THREE.Mesh(new THREE.PlaneGeometry(cw, h), cm); c.position.set(s * (w / 2 - cw / 2), h / 2, -0.22); g.add(c); }
    if (state.lit) { mats.push(cm); if (state.blink) blinkers.push({ from: state.blink[0], to: state.blink[1], mats: mats.map((m) => [m, m.color.clone()]) }); }
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); gl.position.set(0, h / 2, 0); g.add(gl);
  };
  const anchors = {}, blinkers = [];
  const roomBehind = async (key, x, y, w, h) => {
    // the hotel's own photograph stands at the back of the room: the flight ends exactly on it
    const map = await tex(`photos/${PLACES[key].photo}.webp`);
    const ar = map.image.width / map.image.height;
    const big = key === "restaurant" || key === "reception", pw = big ? 5.2 : 3.6, ph = pw / ar, dist = big ? 3.4 : 2.7, cy = y + (key === "reception" ? ph / 2 - 0.35 : h / 2);
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), photoMat(map)); plane.position.set(x, cy, -0.3 - dist); scene.add(plane);
    const shell = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, dist), new THREE.MeshBasicMaterial({ color: new THREE.Color(key === "premium" ? "#b9a98c" : "#d8a866").multiplyScalar(big ? 0.62 : 0.3), side: THREE.BackSide })); shell.position.set(x, cy, -0.3 - dist / 2 - 0.01);
    const lip = new THREE.Mesh(new THREE.PlaneGeometry(pw + 2, ph + 2), M("#111")); void lip;
    scene.add(shell);
    if (!big) for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.2, h), glow("#ffffff", 0.75, CURTAINS[key === "premium" ? "blue" : "amber"])); c.position.set(x + s * (w / 2 - w * 0.1), cy, -0.34); scene.add(c); }
    anchors[key] = { x, y: cy, mark: y + h / 2, z: 0, w, h, plane: { w: pw, h: ph, z: -0.3 - dist } };
    const l = new THREE.PointLight(key === "premium" ? "#ffe2b8" : "#ffc98e", 1.6, 5, 1.8); l.position.set(x, cy, 1.1); scene.add(l);
  };
  const target = (f, c) => Object.entries(PLACES).find(([, p]) => p.floor === f && p.col === c)?.[0];
  for (const h of holesFront) {
    if (h.door) continue;
    const g = new THREE.Group(); g.position.set(h.x, G + h.y, -0.1); scene.add(g);
    const key = h.ground && !h.plain ? "restaurant" : h.f ? target(h.f, h.c) : null;
    if (key) { if (h.f) surround(g, h.w, h.h); windowUnit(g, h.w, h.h, { open: true, key, curtain: key === "standard" ? "amber" : key === "premium" ? "sheer" : null }); await roomBehind(key, h.x, G + h.y, h.w, h.h); continue; }
    if (h.f) anchors[`w${h.f}${h.c}`] = { x: h.x, y: G + h.y + h.h / 2, mark: G + h.y + h.h / 2, z: 0, w: h.w, h: h.h }; // every other window can be clicked too (no flight of its own)
    surround(g, h.w, h.h);
    windowUnit(g, h.w, h.h, { lit: h.plain || rnd() > 0.22, power: rr(0.95, 1.5), tint: pick(["#ffb765", "#ffc47c", "#ffae55"]), curtain: pick(["amber", "sheer", "sheer", "red", "sheer"]), draw: rr(0.2, 0.46), blink: rnd() > 0.6 ? [rr(0.05, 0.4), rr(0.5, 0.95)] : null });
  }
  for (const side of [1, -1]) for (const h of holesSide) {
    const g = new THREE.Group(); g.position.set(side * (W / 2 - 0.1), G + h.y, -D / 2 - side * h.x); g.rotation.y = side * Math.PI / 2; scene.add(g);
    surround(g, h.w, h.h);
    windowUnit(g, h.w, h.h, { lit: rnd() > 0.35, power: rr(0.8, 1.7), tint: pick(["#ffb765", "#ffc47c"]), curtain: pick(["amber", "sheer", "red", "sheer"]), draw: rr(0.22, 0.48), blink: rnd() > 0.6 ? [rr(0.05, 0.4), rr(0.5, 0.95)] : null });
  }

  /* ── the portico and its sign ── */
  const PY = G + FH + 0.15;
  box(10.6, 1.0, 3.4, M("#f3e4c8", 0.9), 0, PY, 1.5); box(10.9, 0.12, 3.7, trim, 0, PY + 0.55, 1.5); box(10.2, 0.05, 0.05, glow("#ffd9a4", 3.4), 0, PY - 0.5, 3.1, 0, false);
  for (let i = -5; i <= 5; i++) if (Math.abs(i) > 3) box(0.78, 0.5, 0.06, trim, i * 0.94, PY, 3.22);
  box(6.9, 0.78, 0.05, M("#2b3140", 0.6), 0, PY, 3.22);
  const sc = document.createElement("canvas"); sc.width = 2048; sc.height = 220; const sg = sc.getContext("2d"); sg.fillStyle = "#fff"; sg.font = "700 168px 'Times New Roman'"; sg.textAlign = "center"; sg.textBaseline = "middle"; sg.letterSpacing = "10px"; sg.fillText("THE GRAND VILLA", 1024, 118);
  const st = new THREE.CanvasTexture(sc); st.anisotropy = 16;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.1, 0.76), new THREE.MeshBasicMaterial({ map: st, alphaMap: st, transparent: true, color: new THREE.Color("#fff1d6").multiplyScalar(3.4) })); sign.position.set(0, PY + 0.01, 3.28); scene.add(sign);
  for (const x of [-4.4, 4.4]) { box(0.8, PY, 0.8, M("#e0cca6"), x, PY / 2, 2.6); for (let i = 0; i < 8; i++) box(0.86, 0.26, 0.86, trim, x, 0.5 + i * 0.44, 2.6); }
  for (const x of [-3, 0, 3]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), glow("#ffdca0", 7)); d.rotation.x = Math.PI / 2; d.position.set(x, PY - 0.44, 1.5); scene.add(d); }
  // the lobby through the open doors
  await roomBehind("reception", 0, G, 4.6, 2.75);
  { const g = new THREE.Group(); g.position.set(0, G, -0.1); scene.add(g); doors("reception", g, 4.6, 2.75, null); }
  for (const x of [-2.3, 2.3]) box(0.12, 2.75, 0.2, frame, x, G + 1.375, -0.06);
  for (let i = 0; i < 3; i++) box(6.2 - i * 0.5, 0.17, 1.4 - i * 0.4, M("#b9a58a", 0.8), 0, 0.085 + i * 0.165, 0.9 - i * 0.15);

  /* ── ground, road, the yellow wall ── */
  const ground = add(new THREE.PlaneGeometry(1600, 1600), M("#252d2c", 1), 0, -0.04, 0, 0, false); ground.rotation.x = -Math.PI / 2;
  const flat = (w, d, mat, x, y, z) => { const m = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, 0, false); m.rotation.x = -Math.PI / 2; return m; };
  flat(46, 34, paving, 0, 0, -5); flat(30, 4.4, grass, 0, 0.03, 6.6);
  flat(420, 9.4, asphalt, 0, 0.02, 17.2); flat(9.4, 300, asphalt, 31, 0.015, -90);
  for (let x = -200; x < 200; x += 6) flat(2.6, 0.14, M("#cfcfc4", 0.9), x, 0.035, 17.2);
  flat(420, 2, M("#75726d"), 0, 0.03, 11.4); box(420, 0.16, 0.25, kerb, 0, 0.08, 12.45); box(420, 0.16, 0.25, kerb, 0, 0.08, 22);
  flat(420, 2.4, M("#75726d"), 0, 0.03, 23.3); flat(420, 60, asphalt, 0, 0.01, 54.5);
  for (const [x0, x1] of [[-21, -3.4], [3.4, 21]]) { const w = x1 - x0, cx = (x0 + x1) / 2; box(w, 1.15, 0.3, yellow, cx, 0.68, 9.6); box(w, 0.28, 0.36, trim, cx, 0.14, 9.6); box(w, 0.14, 0.42, trim, cx, 1.32, 9.6); for (let x = x0; x <= x1 + 0.1; x += w / 4) { box(0.6, 1.62, 0.6, trim, x, 0.81, 9.6); const s = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), glow("#ffd9a0", 5)); s.position.set(x, 1.82, 9.6); scene.add(s); } }
  for (const z of [0, -12, -24]) { box(0.3, 1.3, 11, yellow, 21, 0.65, z + 4); box(0.3, 1.3, 11, yellow, -21, 0.65, z + 4); }

  const wet = { map: { value: null }, vp: { value: new THREE.Matrix4() }, jit: { value: new THREE.Vector2() } };
  asphalt.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { rMap: wet.map, rVP: wet.vp, rJit: wet.jit });
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform mat4 rVP;varying vec4 rP;varying vec3 rW;").replace("#include <project_vertex>", "#include <project_vertex>\nrW=(modelMatrix*vec4(position,1.)).xyz;rP=rVP*vec4(rW,1.);");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
      uniform sampler2D rMap;uniform vec2 rJit;varying vec4 rP;varying vec3 rW;
      float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+1.),f.x),f.y);}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      {vec2 uvR=rP.xy/rP.w*.5+.5;float w=smoothstep(.25,.75,rn(rW.xz*vec2(.16,.4))*.65+rn(rW.xz*vec2(.7,1.6))*.35);
      vec2 gr=vec2(rn(rW.xz*9.)-.5,rn(rW.xz*9.+40.)-.5);vec2 j=rJit*mix(vec2(.02,.085),vec2(.004,.018),w)+gr*.006;
      vec3 c=min(texture2D(rMap,uvR+j).rgb,vec3(6.));totalEmissiveRadiance+=c*mix(.1,.42,w);}`);
  };

  /* ── planting ── */
  const swayers = [];
  const instanced = (geo, mat, list, sway = 0) => { const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; const o = new THREE.Object3D(); const write = (t) => { list.forEach((l, i) => { o.position.copy(l.p); o.quaternion.copy(l.q); if (sway) { o.rotateX(Math.sin(t * Math.PI * 2 + l.ph) * sway); o.rotateZ(Math.sin(t * Math.PI * 4 + l.ph * 1.7) * sway * 0.6); } o.scale.setScalar(l.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; write(0); if (sway) swayers.push(write); scene.add(m); return m; };
  const leaf = (c, c2) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, side: THREE.DoubleSide, emissive: c2 ?? "#000", emissiveIntensity: 0.05 });
  // a frond lies along +z and droops
  const frond = (len, leaves, width, droop, rise = 0.5) => {
    const v = [], at = (t) => new THREE.Vector3(0, Math.sin(t * Math.PI * 0.62) * rise * len * 0.5 - t * t * droop * len, t * len * (1 - 0.12 * t * t));
    const tri = (a, b, c) => v.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    for (let i = 0; i < 12; i++) { const a = at(i / 12), b = at((i + 1) / 12), k = 0.035 * (1 - i / 13) * Math.sqrt(len); const s = new THREE.Vector3(k, 0, 0); tri(a.clone().sub(s), a.clone().add(s), b.clone().add(s)); tri(a.clone().sub(s), b.clone().add(s), b.clone().sub(s)); }
    for (let i = 0; i < leaves; i++) { const t = 0.12 + 0.87 * (i / leaves), p = at(t), l = width * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.92) + 0.1; for (const s of [-1, 1]) tri(p.clone().add(new THREE.Vector3(0, 0, -0.04 * len / 3)), p.clone().add(new THREE.Vector3(0, 0, 0.04 * len / 3)), p.clone().add(new THREE.Vector3(s * l, -l * rr(0.3, 0.62), l * rr(0.42, 0.62)))); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  };
  const Q = (yaw, pitch, roll = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, roll, "YXZ"));
  const palmF = [], cycF = [], trunks = [], cycT = [];
  const palm = (x, z, h, s = 1) => { trunks.push({ p: new THREE.Vector3(x, h / 2, z), h }); const n = 17; for (let i = 0; i < n; i++) palmF.push({ p: new THREE.Vector3(x, h, z), q: Q(i * 2.4 + rr(-0.2, 0.2), -rr(-0.35, 0.95)), s: s * rr(0.85, 1.12), ph: rr(0, 6.28) }); };
  for (const [x, z, h] of [[-13.6, 5, 10.5], [-16.8, 2.4, 12.4], [18.8, -3, 12], [19.2, 5.6, 8.6], [-19.4, 7.4, 9], [-25, -8, 12], [26, 3, 11], [40, -8, 12], [43, 6, 10], [-33, 4, 11], [-44, -3, 13], [52, -20, 12], [-30, -24, 13], [-38, 27, 10]]) palm(x, z, h);
  const cyc = (x, z, s = 1, h = 1.5) => { cycT.push({ p: new THREE.Vector3(x, h / 2, z), q: new THREE.Quaternion(), s: 1, h }); for (let i = 0; i < 30; i++) cycF.push({ p: new THREE.Vector3(x, h, z), q: Q(i * 2.4, -rr(-0.3, 1.15)), s: s * rr(0.8, 1.1), ph: rr(0, 6.28) }); };
  cyc(-3.6, 5.4, 1.1); cyc(3.7, 5.5, 1.1); cyc(-6.2, 6.4, 0.9, 1); cyc(-10.6, 6.6, 0.9, 0.9); cyc(11.9, 7.4, 0.75, 0.6);
  instanced(frond(3.5, 34, 0.75, 0.5, 0.75), leaf("#5f8a3c", "#2c4a1c"), palmF, 0.035);
  instanced(frond(1.9, 36, 0.3, 0.42, 0.7), leaf("#4c7d38", "#26421a"), cycF, 0.02);
  for (const t of trunks) { const g = new THREE.CylinderGeometry(0.16, 0.27, t.h, 12, 6); add(g, M("#9a9384", 0.95), t.p.x, t.p.y, t.p.z); add(new THREE.CylinderGeometry(0.14, 0.2, 1.2, 12), M("#7c9b55", 0.6), t.p.x, t.h - 0.35, t.p.z); }
  for (const t of cycT) add(new THREE.CylinderGeometry(0.2, 0.26, t.h, 10), M("#5b4a38", 1), t.p.x, t.p.y, t.p.z);

  // Norfolk pine: whorls of branches, each a feathered arm that lifts at the tip
  const armGeo = (() => { const v = []; const L = 1; for (let i = 0; i < 46; i++) { const t = i / 46, y = t * t * 0.2, z = t * L, w = 0.2 * (1 - t * 0.55); for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + i * 0.7; v.push(0, y, z - 0.016, 0, y, z + 0.026, Math.cos(a) * w, y + Math.abs(Math.sin(a)) * w * 1.1, z + 0.12); } } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; })();
  const arms = [];
  const pine = (x, z, h, r) => { const n = Math.round(h * 2.7); for (let i = 0; i < n; i++) { const t = i / n, y = 0.9 + t * (h - 1.1), rad = r * Math.pow(1 - t, 0.75) + 0.18, c = 9; for (let k = 0; k < c; k++) arms.push({ p: new THREE.Vector3(x, y, z), q: Q((k / c) * Math.PI * 2 + i * 0.5 + rr(-0.12, 0.12), rr(-0.08, 0.16)), s: rad * rr(0.86, 1.1), ph: rr(0, 6.28) }); } add(new THREE.CylinderGeometry(0.05, 0.24, h, 10), M("#4d4034", 1), x, h / 2, z); };
  pine(16.6, 4.4, 8.6, 2.1); pine(-14.6, 3.4, 12.2, 2.4); pine(24.6, -12, 11, 2.6); pine(-27, 2, 9, 2.4); pine(47, 4, 10, 2.6);
  instanced(armGeo, leaf("#3f6d3a", "#1d3a1b"), arms, 0.012);

  // round trees and hedges: clouds of single leaves
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.12, 0.02, 0.16, 0, 0, 0.4, 0, 0, 0, 0, 0, 0.4, -0.12, 0.02, 0.16], 3)); lg.computeVertexNormals();
  const leavesA = [], leavesB = [], leavesC = [];
  const crown = (x, y, z, r, n, into, sq = 0.75) => { for (let i = 0; i < n; i++) { const d = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize().multiplyScalar(r * Math.pow(rnd(), 0.28)); d.y *= sq; into.push({ p: new THREE.Vector3(x + d.x, y + d.y, z + d.z), q: Q(rr(0, 6.28), rr(-1, 1), rr(-1, 1)), s: rr(0.7, 1.3), ph: rr(0, 6.28) }); } };
  const tree = (x, z, h, r, n = 900) => { add(new THREE.CylinderGeometry(0.12, 0.22, h, 8), M("#4a3d31", 1), x, h / 2, z); for (let i = 0; i < 4; i++) crown(x + rr(-r, r) * 0.55, h + rr(0, r) * 0.5, z + rr(-r, r) * 0.55, r * rr(0.6, 0.85), n / 4, i % 2 ? leavesA : leavesB); };
  for (let x = -20; x <= 20; x += 0.9) if (Math.abs(x) > 4) crown(x, 0.5, 8.7, 0.6, 46, pick([leavesA, leavesB]), 0.9);
  for (const [x, z, h, r, n] of [[19.6, 2, 3.4, 2.5, 1500], [-21.5, -2, 4, 2.8, 1500], [24, 9, 3, 2.2, 1100], [-24.5, 9, 3.4, 2.4, 1100], [38, 3, 4, 3, 900], [-38, 8, 4, 3, 900], [36, -16, 4, 3.4, 900], [-36, -14, 4, 3.4, 900], [0, -24, 5, 3.6, 900], [14, -26, 5, 3.6, 900], [-14, -27, 5, 3.6, 900], [56, 8, 4, 3, 700], [-54, 8, 4, 3, 700], [-20, 27, 3.2, 2.6, 900], [44, 27, 3.2, 2.6, 900]]) tree(x, z, h, r, n);
  for (let i = 0; i < 46; i++) { const a = rr(0, 6.28), d = rr(60, 170); tree(Math.cos(a) * d, -20 - Math.abs(Math.sin(a) * d), rr(3, 5), rr(2.6, 4.4), 180); }
  for (const [x, r] of [[-19, 1], [-15.6, 1.15], [-12.4, 0.9], [-8.6, 1.1], [6.4, 1.05], [10.2, 0.9], [13.8, 1.2], [18, 1]]) { crown(x, 1.25, 9, r, 260, leavesB, 0.6); crown(x, 1.45, 9.2, r * 1.06, 900, leavesC, 0.6); }
  for (let i = 0; i < 26; i++) { const x = rr(4.6, 11) * (i % 2 ? 1 : -1); crown(x, 0.4, rr(2.4, 3.4), 0.5, 70, pick([leavesA, leavesB]), 0.9); }
  for (const l of leavesC) l.s *= 0.46; instanced(lg, leaf("#c4487f", "#5a1638"), leavesC); instanced(lg, leaf("#56803a", "#25401a"), leavesA); instanced(lg, leaf("#3c662f", "#1c3414"), leavesB);

  // flagpoles
  for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.05, 0.06, 8.4, 10), white, -7.8 - i * 0.75, 4.2, 7.4 - i * 0.12);

  /* ── the city around it ── */
  const cityTex = (warm) => { const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 256, 512); for (let y = 10; y < 512; y += 22) for (let x = 8; x < 256; x += 20) if (rnd() < 0.42) { g.fillStyle = pick(warm); g.globalAlpha = rr(0.35, 1); g.fillRect(x, y, 10, 12); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const cm = [0, 1, 2, 3].map((i) => new THREE.MeshStandardMaterial({ color: ["#4a4c58", "#5c5752", "#3f4654", "#565862"][i], roughness: 0.9, emissive: "#fff", emissiveIntensity: 0.5, emissiveMap: cityTex(["#ffcf8a", "#ffe2b0", "#ffb35e", "#cfe0ff"]) }));
  const house = (x, z) => { const w = rr(8, 14), d = rr(7, 11), h = rr(3.2, 6.8); box(w, h, d, M(pick(["#a7967c", "#8f8a80", "#a08a70", "#77808c"]), 0.95), x, h / 2, z, rr(-0.06, 0.06)); const r = add(hip, M(pick(["#5d3027", "#33414f", "#4b4a4a", "#2f4a44"]), 0.8), x, h + 0.9, z); r.scale.set(w + 1.2, 1.8, d + 1.2); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), glow("#ffbf72", rr(0.6, 1.5))); m.position.set(x + rr(-w / 3, w / 3), rr(1.4, Math.max(1.6, h - 1)), z + d / 2 + 0.36); scene.add(m); } };
  for (const z of [-34, -50, -68, -90]) for (let x = -150; x < 150; x += 17) if (Math.abs(x) > 10 || z < -40) house(x + rr(-3, 3), z + rr(-4, 4));
  for (const x of [-34, -50, -66, -84, -102, 44, 60, 77, 95, 113]) { house(x, -4 + rr(-3, 3)); house(x + 4, -20 + rr(-3, 3)); }
  const tower = (x, z, w, d, h) => { const m = cm[Math.floor(rnd() * 4)].clone(); m.emissiveMap = m.emissiveMap.clone(); m.emissiveMap.wrapS = m.emissiveMap.wrapT = THREE.RepeatWrapping; m.emissiveMap.repeat.set(Math.max(1, Math.round(w / 12)), Math.max(1, Math.round(h / 30))); m.emissiveMap.needsUpdate = true; box(w, h, d, m, x, h / 2, z, rr(-0.3, 0.3), false); };
  for (let i = 0; i < 90; i++) { const x = rr(-520, 520), z = -rr(150, 560); tower(x, z, rr(14, 34), rr(14, 30), rr(10, 34) + Math.max(0, 70 - Math.abs(x - 130) * 0.5) * rnd()); }
  for (const [x, z, w, h] of [[120, -330, 22, 118], [152, -360, 20, 96], [94, -380, 26, 84], [186, -400, 24, 74], [-190, -420, 26, 72], [-240, -440, 22, 88], [-60, -460, 24, 62]]) tower(x, z, w, w * 0.9, h);

  /* ── light ── */
  scene.fog = new THREE.FogExp2("#232c48", 0.0030);
  const key = new THREE.DirectionalLight("#fff", 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -38, right: 38, top: 34, bottom: -34, near: 1, far: 180 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.05; scene.add(key, key.target); key.target.position.set(0, 5, 0);
  scene.add(new THREE.HemisphereLight("#7f9ae0", "#8a6a52", 0.28));
  const P = (c, i, d, x, y, z, k = 1.7) => { const l = new THREE.PointLight(c, i, d, k); l.position.set(x, y, z); scene.add(l); return l; };
  P("#ffcb90", 30, 11, 0, 2.9, 1.8); P("#ffcf98", 20, 10, 0, 1.6, 5.6); P("#ffcf98", 12, 10, 0, 4.8, 6);
  for (const x of [-3.7, 3.7, -8, 8.6]) P("#ffd49a", 9, 6, x, 0.7, 6.8);
  for (const x of [-10.2, -5.45, 0, 5.45, 10.2]) { const s = new THREE.SpotLight("#ffdfbc", Math.abs(x) < 1 ? 62 : 118, 30, 0.62, 1, 1.25); s.position.set(x, Math.abs(x) < 5 ? 4.6 : 0.8, 2.7); s.target.position.set(x, 15, -0.5); scene.add(s, s.target); }
  for (const x of [-8, -2.7, 2.7, 8]) P("#ffd2a0", 5, 7, x, 15.6, 1.1);
  for (const z of [-4, -11]) { const s = new THREE.SpotLight("#ffcf9a", 60, 24, 0.6, 1, 1.5); s.position.set(14.2, 0.7, z); s.target.position.set(11, 12, z); scene.add(s, s.target); }
  for (const x of [-17, -8, 8, 17]) P("#ffd6a4", 5, 7, x, 2, 10.6);
  const lamp = (x, z, dir) => { add(new THREE.CylinderGeometry(0.07, 0.1, 7.2, 10), fascia, x, 3.6, z); box(0.09, 0.09, 1.8, fascia, x, 7.2, z + dir * 0.9); const m = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.1, 0.7, 2, 0.04), glow("#ffd7a0", 9)); m.position.set(x, 7.12, z + dir * 1.7); scene.add(m); P("#ffc98a", 70, 20, x, 6.9, z + dir * 1.7, 1.8); };
  lamp(-28, 23.4, -1); lamp(22.6, 12.2, 1); lamp(50, 23.4, -1);

  /* cars: a cabin on a body, with lamps that light the road */
  const carGeo = (() => { const s = new THREE.Shape(); s.moveTo(-2.1, 0.32); s.lineTo(-2.14, 0.8); s.quadraticCurveTo(-2.05, 0.98, -1.75, 1.0); s.quadraticCurveTo(-1.15, 1.5, -0.6, 1.5); s.lineTo(0.45, 1.5); s.quadraticCurveTo(0.95, 1.42, 1.25, 1.0); s.quadraticCurveTo(2.0, 0.96, 2.12, 0.72); s.lineTo(2.14, 0.32); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.12, bevelSegments: 4 }); g.translate(0, 0, -0.75); return g; })();
  const glassGeo = (() => { const s = new THREE.Shape(); s.moveTo(-1.55, 1.02); s.quadraticCurveTo(-1.05, 1.43, -0.6, 1.43); s.lineTo(0.42, 1.43); s.quadraticCurveTo(0.82, 1.36, 1.1, 1.02); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1.78, bevelEnabled: false }); g.translate(0, 0, -0.89); return g; })();
  const car = (color, lit) => {
    const g = new THREE.Group(); const b = new THREE.Mesh(carGeo, M(color, 0.28, { metalness: 0.45 })); b.castShadow = true; g.add(b, new THREE.Mesh(glassGeo, M("#0c1118", 0.1, { metalness: 0.6 })));
    for (const x of [-1.3, 1.3]) for (const z of [-0.8, 0.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 24), M("#14161a", 0.8)); w.rotation.x = Math.PI / 2; w.position.set(x, 0.34, z); g.add(w); }
    for (const z of [-0.6, 0.6]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.34), glow("#fff0d0", lit ? 14 : 0.4)); f.position.set(2.2, 0.72, z); const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.34), glow("#ff2a18", lit ? 5 : 0.25)); r.position.set(-2.2, 0.8, z); g.add(f, r); }
    if (lit) { const s = new THREE.SpotLight("#ffeecb", 260, 26, 0.42, 0.8, 1.5); s.position.set(2.2, 0.8, 0); s.target.position.set(12, 0, 0); g.add(s, s.target); }
    scene.add(g); return g;
  };
  const p1 = car("#8f969e", false); p1.position.set(15.6, 0, 1.2); p1.rotation.y = 1.5; const p2 = car("#1d2026", false); p2.position.set(18, 0, -1.4); p2.rotation.y = 1.62; const p3 = car("#e8e6e0", false); p3.position.set(-15.4, 0, 0.6); p3.rotation.y = 1.6;
  const c1 = car("#d8d9d6", true), c2 = car("#232a38", true), c3 = car("#9b2d22", true);

  /* ── sky: blue hour over the Indian Ocean side, last light low in the west ── */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, late: { value: 0 } }, vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 d;uniform float t,late;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);float w=pow(max(dot(normalize(vec3(v.x,0.,v.z)),normalize(vec3(-.55,0.,-.8))),0.),2.);
    vec3 top=vec3(.004,.011,.035),mid=vec3(.013,.036,.105),low=mix(vec3(.05,.07,.15),vec3(.62,.25,.09),w);
    vec3 c=mix(low,mid,smoothstep(0.,.13+.1*w,y));c=mix(c,top,smoothstep(.12,.6,y));
    c=mix(c,c*vec3(.5,.55,.72),late);w*=1.-late*.55;vec2 q=v.xz/(y+.16);float cl=smoothstep(.5,.86,fb(q*vec2(.55,1.25)+vec2(3.+.04*sin(t*6.2832),1.)));
    c=mix(c,mix(vec3(.022,.036,.085),vec3(.5,.18,.1),w*exp(-y*7.)),cl*.7*smoothstep(.02,.14,y));
    vec2 g=floor(v.xz/(v.y+.35)*430.);float s=step(.9978,h(g))*smoothstep(.16,.5,y)*(1.-cl);c+=s*vec3(.75,.8,.95)*(.6+.4*sin(t*12.5664+h(g+3.)*40.));
    gl_FragColor=vec4(c,1.);}` })); scene.add(sky);
  // the sky, small, as reflection for glass and cars
  const env = new THREE.Scene(); const es = sky.clone(); env.add(es); scene.userData.env = env;

  /* ── motion: t runs 0→1 over the loop and meets itself ── */
  const drive = (c, t, from, to, z, dir) => { c.position.set(from + (to - from) * t, 0, z); c.rotation.y = dir > 0 ? 0 : Math.PI; };
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const place = (t) => { for (const b of blinkers) { const on = 1 - smooth(b.from, b.from + 0.012, t) * (1 - smooth(b.to, b.to + 0.012, t)) * 0.93; for (const [m, c] of b.mats) m.color.copy(c).multiplyScalar(on); } for (const s of swayers) s(t); sky.material.uniforms.t.value = t; drive(c1, (t + 0.44) % 1, -95, 95, 19.4, 1); drive(c2, (t + 0.62) % 1, 95, -95, 15, -1); drive(c3, (t + 0.86) % 1, 120, -120, 15, -1); };

  /* ── cameras ── */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const fov = portrait ? 40 : 32;
  // the lens is shifted, as an architect's photographer does: the camera stands in the street and every wall stays upright
  const home = (t) => { const a = Math.sin(t * Math.PI * 2) * 0.035, r = portrait ? 73 : 56, ang = (portrait ? 0.42 : 0.5) + a, y = (portrait ? 7.6 : 5.4) + Math.sin(t * Math.PI * 2 + 1) * 0.25; return { pos: V(Math.sin(ang) * r, y, Math.cos(ang) * r), look: V(portrait ? 0.9 : -8.6, y, -1), fov, shift: portrait ? 0.215 : 0.17 }; };
  const door = (t) => { const a = Math.sin(t * Math.PI * 2) * 0.05, r = portrait ? 66 : 62, ang = -0.2 + a; return { pos: V(Math.sin(ang) * r, (portrait ? 5.6 : 5) + Math.cos(t * Math.PI * 2) * 0.5, Math.cos(ang) * r), look: portrait ? V(0.4, 16.5, 0) : V(0, 14.2, 0), fov: portrait ? 42 : 33 }; };
  // the picture behind the inside pages: the house small among its palms, seen from across the road with the city behind it
  const grounds = () => ({ pos: V(34, 15, 128), look: V(2, 15, 0), fov: 17, shift: 0 });
  const jet = new THREE.Group(); const jl = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff", fog: false })), jr = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 8), new THREE.MeshBasicMaterial({ color: "#f33", fog: false })); jr.position.x = -5; jet.add(jl, jr); scene.add(jet); jet.visible = false;
  const night = (on, t) => { sky.material.uniforms.late.value = on ? 1 : 0; jet.visible = on; jet.position.set(-420 + 840 * t, 300 + 40 * t, -620); const p = (t * 12) % 1; jl.material.color.setScalar(p < 0.12 ? 9 : 1.6); jr.material.color.setRGB(p > 0.5 && p < 0.62 ? 8 : 1.4, 0.15, 0.12); };
  const ease = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
  const flight = (key, u) => {
    const a = anchors[key], s = home(0), e = ease(u), aspect = portrait ? 9 / 16 : 16 / 9;
    const ar = a.plane.w / a.plane.h, vis = aspect > ar ? a.plane.w / aspect : a.plane.h; // visible height of the photo when it just covers the frame
    const low = portrait && a.plane.w > 4; // tall frame, low rooms: land a little higher and closer, clear of the floor slab
    const endFov = a.plane.w > 4 ? 58 : portrait ? 46 : 40, dist = vis / 2 / Math.tan((endFov * Math.PI) / 360) * (low ? 0.84 : 0.985), ey = a.y + (low ? vis * 0.07 : 0);
    const end = V(a.x, ey, a.plane.z + dist), gate = V(a.x + 0.6, a.y + 0.2, 11);
    const c = new THREE.CubicBezierCurve3(s.pos, s.pos.clone().lerp(gate, 0.45).add(V(0, 1.5, 0)), gate, end);
    const l = s.look.clone().lerp(V(a.x, ey, a.plane.z), Math.min(1, ease(Math.min(1, u * 1.35))));
    return { pos: c.getPoint(e), look: l, fov: s.fov + (endFov - s.fov) * e, shift: s.shift * (1 - Math.min(1, e * 1.6)) ** 2 };
  };
  const open = (key, u) => { for (const [k, pair] of Object.entries(leaves)) { const o = k === key ? smooth(0.42, 0.72, u) : 0; for (const l of pair) { l.position.x = l.userData.s * l.userData.w * (0.25 + 0.5 * o); l.position.z = -0.03 - 0.24 * smooth(0, 0.12, o); l.visible = o < 0.999; } } };
  return { wet, open, scene, key, place, home, door, grounds, cars: [c1, c2, c3], night, flight, anchors, env, sky };
}
