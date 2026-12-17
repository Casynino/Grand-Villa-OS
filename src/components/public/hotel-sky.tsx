"use client";

import { useEffect, useRef } from "react";

/**
 * The evening over the hotel, fixed behind every public page: clouds coming slowly in from the sea, lit from under by the
 * last light, stars in the gaps, and the house itself standing among its palms at the foot of the screen (`.sky-house`),
 * its windows going on and off. The house stays dim while there are words over it and lights up where a page leaves room for it
 * (`[data-house-view]`, the end of a page). Scrolling moves the clouds a little. By day (light theme) the same sky is a pale morning.
 *
 * One small fragment shader, drawn at about half size and stretched (cloud is soft, so it does not show), at most 30 times
 * a second and never while the tab is hidden. Without WebGL the gradient in `.pub-sky` shows; with reduced motion it is one still frame.
 */

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes; uniform float uT, uFly, uNight; uniform vec2 uLook;
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p), u = f*f*(3.0-2.0*f); return mix(mix(hash(i), hash(i+vec2(1,0)), u.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), u.x), u.y); }
float fbm3(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a*noise(p); p = p*2.02 + vec2(17.1, 9.2); a *= 0.5; } return s / 0.875; }
float fbm5(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a*noise(p); p = p*2.03 + vec2(11.7, 5.3); a *= 0.5; } return s / 0.96875; }
float cloud(vec2 P){ vec2 w = vec2(fbm3(P*0.5 + 3.1), fbm3(P*0.5 - 7.7)) - 0.5; return fbm5(P + 1.5*w); }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  float hz = 0.07 + uLook.y * 0.008, y = max(uv.y - hz, 0.0);
  float west = exp(-abs(uv.x - 0.16) * mix(1.5, 0.9, step(asp, 1.0)));                       // where the sun went down
  vec3 top = mix(vec3(0.66, 0.79, 0.94), vec3(0.012, 0.026, 0.085), uNight);
  vec3 mid = mix(vec3(0.84, 0.90, 0.96), vec3(0.040, 0.075, 0.205), uNight);
  vec3 low = mix(mix(vec3(0.95, 0.95, 0.95), vec3(1.0, 0.92, 0.82), west), mix(vec3(0.17, 0.15, 0.31), vec3(0.62, 0.30, 0.22), west), uNight);
  vec3 col = mix(low, mid, smoothstep(0.0, 0.42, y)); col = mix(col, top, smoothstep(0.30, 0.95, y));
  // stars, only by night and high up
  vec2 g = floor(gl_FragCoord.xy); float s = step(0.9993, hash(g)) * smoothstep(0.25, 0.7, y) * uNight;
  float tw = 0.55 + 0.45 * sin(uT * 1.3 + hash(g + 3.0) * 40.0);
  // a ceiling of cloud, high over the roofs: near at the top of the screen, far at the horizon
  float z = 0.34 / (y + 0.16);
  vec2 P = vec2((uv.x - 0.5) * asp * z + uLook.x * 0.02, -z * 0.82) * 4.4 + vec2(uT * 0.016, uFly);
  float h = cloud(P), under = cloud(P + vec2(-0.16, -0.20));
  float cover = smoothstep(0.43, 0.60, h) * smoothstep(0.0, 0.12, y);
  float shade = clamp(0.5 + (h - under) * 3.6, 0.0, 1.0);
  float warm = exp(-y * 2.6) * (0.35 + 0.65 * west);
  vec3 lit = mix(vec3(1.0, 0.998, 0.99), mix(vec3(0.25, 0.31, 0.52), vec3(0.78, 0.42, 0.34), warm), uNight);
  vec3 dim = mix(mix(vec3(0.74, 0.81, 0.91), vec3(0.96, 0.88, 0.80), warm), mix(vec3(0.045, 0.070, 0.175), vec3(0.22, 0.14, 0.25), warm), uNight);
  col += s * tw * (1.0 - cover) * vec3(0.8, 0.85, 1.0) * 0.8;
  col = mix(col, mix(dim, lit, shade), cover * mix(0.88, 0.80, uNight));
  vec2 v = uv - 0.5; col *= 1.0 - dot(v, v) * mix(0.03, 0.30, uNight);
  col += (hash(gl_FragCoord.xy + fract(uT)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}`;

export function HotelSky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const house = useRef<HTMLDivElement>(null);

  // The house lights up as the open space at the end of the page comes into view.
  useEffect(() => {
    let raf = 0;
    const light = () => {
      raf = 0;
      const gap = document.querySelector("[data-house-view]")?.getBoundingClientRect(), h = window.innerHeight;
      const seen = gap ? Math.min(1, Math.max(0, (h - gap.top) / Math.max(1, gap.height))) : 0;
      house.current?.style.setProperty("--seen", seen.toFixed(3));
    };
    const ask = () => { raf ||= requestAnimationFrame(light); };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", ask); window.removeEventListener("resize", ask); };
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!canvas || !gl) return;
    const prog = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(prog, shader);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const [uRes, uT, uFly, uNight, uLook] = ["uRes", "uT", "uFly", "uNight", "uLook"].map((n) => gl.getUniformLocation(prog, n));

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isNight = () => (document.documentElement.dataset.pubTheme === "dark" ? 1 : 0);
    const page = () => window.scrollY / Math.max(1, window.innerHeight);
    let night = isNight(), scroll = page(), raf = 0, last = 0, t = 0;
    const look = [0, 0], lookTo = [0, 0];

    const size = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(0.6, Math.sqrt(480_000 / Math.max(1, w * h)));
      const cw = Math.max(2, Math.round(w * k)), ch = Math.max(2, Math.round(h * k));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; gl.viewport(0, 0, cw, ch); }
      gl.uniform2f(uRes, cw, ch);
    };
    const draw = (dt: number) => {
      t += dt;
      const ease = still ? 1 : 1 - Math.exp(-dt * 3);
      night += (isNight() - night) * ease;
      scroll += (page() - scroll) * ease;
      look[0] += (lookTo[0] - look[0]) * ease;
      look[1] += (lookTo[1] - look[1]) * ease;
      gl.uniform1f(uT, t);
      gl.uniform1f(uFly, t * 0.02 + scroll * 0.14);
      gl.uniform1f(uNight, night);
      gl.uniform2f(uLook, look[0], look[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.live = "true";
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 31) return;
      draw(Math.min(0.1, (now - (last || now)) / 1000));
      last = now;
    };
    const resize = () => { size(); if (still) draw(0); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lookTo[0] = (e.clientX / window.innerWidth) * 2 - 1;
      lookTo[1] = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const wake = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden && !still) raf = requestAnimationFrame(frame); };
    const theme = new MutationObserver(() => still && draw(0));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pub-theme"] });
    size();
    draw(0);
    wake();
    window.addEventListener("resize", resize);
    if (!still) window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      theme.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pub-sky">
      <canvas ref={ref} />
      <div ref={house} className="sky-ground">
        <span className="sky-house" />
        <span className="sky-house sky-house-b" />
      </div>
    </div>
  );
}
