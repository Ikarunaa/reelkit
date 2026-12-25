/* Crimson studio: a Three.js set drawn in two passes so page type can sit BETWEEN the set and the subject.
   Reads window.STUDIO = { shots:[{from,to,cam,pin,panel}], droop, light }. Pure function of time. */
import * as T from "./three.module.min.js";
const W = 1080, H = 1920, S = window.STUDIO, $ = (id) => document.getElementById(id);

/** Keyframes [[time, value|array, easeInto?], ...] -> value at t. */
export const key = (k, t) => {
  if (t <= k[0][0]) return k[0][1];
  const i = k.findIndex((f) => f[0] > t);
  if (i < 0) return k[k.length - 1][1];
  const [t0, a] = k[i - 1], [t1, b, e = "power2.inOut"] = k[i], p = gsap.parseEase(e)((t - t0) / (t1 - t0));
  return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * p) : a + (b - a) * p;
};
console.assert(key([[0, 0], [2, 10, "none"]], 1) === 5 && key([[0, 0], [2, 10]], 9) === 10, "key() broken");

const gl = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setSize(W, H, false); gl.setClearColor(0, 0);
gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, 0.1, 60);
const set = new T.Group(), subject = new T.Group(); scene.add(set, subject);
const mat = (c, r = 0.85) => new T.MeshStandardMaterial({ color: c, roughness: r });
const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const box = (w, h, d) => new T.BoxGeometry(w, h, d);

// --- the set: red floor, burgundy wall, near-black panel
add(set, new T.PlaneGeometry(40, 40), mat("#c10f1e")).rotation.x = -Math.PI / 2;
add(set, new T.PlaneGeometry(40, 20), mat("#8a0c18"), 0, 10, -3.6);
const panel = add(set, box(3.3, 5.2, 0.2), mat("#12060a", 0.7), 0.15, 2.6, -2.2);

// --- the subject: a white cube with a desk lamp on it. Swap this block for another white object.
const white = mat("#f4f1ee", 0.45), dark = mat("#2a0c12", 0.5), bulbM = new T.MeshStandardMaterial({ color: "#fff", emissive: "#ffd9c4", emissiveIntensity: 0 });
/** Box with rounded edges, centred. */
const soft = (w, h, d, r) => {
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, q = Math.PI / 2;
  s.absarc(x - r, y - r, r, 0, q); s.absarc(r - x, y - r, r, q, 2 * q); s.absarc(r - x, r - y, r, 2 * q, 3 * q); s.absarc(x - r, r - y, r, 3 * q, 4 * q);
  return new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 6, curveSegments: 10 }).center();
};
const rod = (r, l) => new T.CylinderGeometry(r, r, l, 28), ball = (r) => new T.SphereGeometry(r, 32, 20);
const turn = (pts, m) => new T.Mesh(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), 56), m);
add(subject, soft(1.6, 1.6, 1.6, 0.07), white, 0, 0.8, 0);
const foot = turn([[0, 0.13], [0.3, 0.13], [0.42, 0.1], [0.46, 0.04], [0.46, 0]].reverse(), white); foot.castShadow = foot.receiveShadow = true; foot.position.set(-0.4, 1.6, 0); subject.add(foot);
const arm = (len, parent) => {
  const g = new T.Group(); parent.add(g);
  for (const z of [-0.07, 0.07]) add(g, rod(0.028, len), white, 0, len / 2, z); // twin rods, dark knuckle
  add(g, rod(0.1, 0.24), dark).rotation.x = Math.PI / 2; add(g, ball(0.075), white, 0, 0, 0.13);
  return g;
};
const lo = arm(1.2, subject); lo.position.set(-0.4, 1.78, 0);
const up = arm(1.05, lo); up.position.y = 1.2;
const head = new T.Group(); up.add(head); head.position.y = 1.05;
const shell = new T.MeshStandardMaterial({ color: "#f4f1ee", roughness: 0.4, side: T.DoubleSide });
const shade = turn([[0.7, -0.68], [0.71, -0.65], [0.66, -0.5], [0.54, -0.3], [0.38, -0.12], [0.24, -0.01], [0.2, 0.03]], shell); shade.castShadow = shade.receiveShadow = true; head.add(shade);
add(head, rod(0.2, 0.2), white, 0, 0.12, 0); add(head, rod(0.12, 0.1), dark, 0, 0.26, 0);
const bulb = add(head, ball(0.2), bulbM, 0, -0.42, 0); bulb.castShadow = false;
const lampL = new T.SpotLight("#ffd0b0", 0, 0, 0.95, 0.6, 0); head.add(lampL, lampL.target); lampL.position.y = -0.62; lampL.target.position.y = -3;

// --- light: soft white key, coral rim, and a window pattern thrown on the wall
scene.add(new T.HemisphereLight("#ff9aa0", "#5a0008", 0.75));
const spot = (c, i, p, to, a, pen) => { const l = new T.SpotLight(c, i, 0, a, pen, 0); l.position.set(...p); l.target.position.set(...to); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.radius = 6; l.shadow.bias = -0.0008; scene.add(l, l.target); return l; };
const keyL = spot("#fff1ea", 2.8, [3.6, 7, 6], [0, 1.6, 0], 0.5, 0.9);
const rim = new T.DirectionalLight("#ff4a4a", 1.1); rim.position.set(-5, 4, -1.5); scene.add(rim);
const g = document.createElement("canvas"); g.width = g.height = 256;
const c = g.getContext("2d"); c.fillStyle = "#000"; c.fillRect(0, 0, 256, 256); c.filter = "blur(3px)"; c.fillStyle = "#fff";
for (let x = 0; x < 3; x++) for (let y = 0; y < 4; y++) c.fillRect(48 + x * 56, 30 + y * 51, 46, 42);
const win = spot("#ff5a4a", 5, [5, 4.5, 6], [-2.1, 3.4, -3.6], 0.3, 0.2); win.map = new T.CanvasTexture(g);

const back = $("back").getContext("2d"), front = $("front").getContext("2d"), v = new T.Vector3();
const solids = []; subject.traverse((o) => o.isMesh && solids.push(o.material));
const mask = (on) => solids.forEach((m) => { m.colorWrite = m.depthWrite = on; });
const at = (x, y, z) => { v.set(x, y, z); const d = v.distanceTo(cam.position); v.project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2, 11 / d]; };

function renderAt(t) {
  const s = S.shots.find((q) => t >= q.from && t < q.to);
  if (!s) return; // off the set: skip the 3D work
  const [x, y, z, a, b, d] = key(s.cam, t), droop = key(S.droop, t), light = key(S.light, t);
  cam.position.set(x, y, z); cam.lookAt(a, b, d); cam.updateMatrixWorld();
  panel.visible = s.panel !== false;
  lo.rotation.z = 0.36 + droop * 0.16; up.rotation.z = -1.25 - droop * 0.95; // droop 0 = looking up, 1 = hung head
  head.rotation.set(-0.55 * (1 - droop), 0, -(lo.rotation.z + up.rotation.z) + 0.35 * (1 - droop) - 0.1 * droop);
  lampL.intensity = 5 * light; bulbM.emissiveIntensity = 3.2 * light; keyL.intensity = 2.8 + 0.5 * light;
  scene.updateMatrixWorld(true);
  set.visible = true; mask(false); gl.render(scene, cam); back.clearRect(0, 0, W, H); back.drawImage(gl.domElement, 0, 0);
  set.visible = false; mask(true); gl.render(scene, cam); front.clearRect(0, 0, W, H); front.drawImage(gl.domElement, 0, 0);
  const [px, py, ps] = at(...s.pin), tf = `translate(${px}px,${py}px) scale(${ps})`;
  $("pinB").style.transform = $("pinF").style.transform = tf;
  bulb.getWorldPosition(v); const [gx, gy, gs] = at(v.x, v.y, v.z);
  $("glow").style.transform = `translate(${gx}px,${gy}px) scale(${gs})`; $("glow").style.opacity = light * 0.75;
}
window.addEventListener("hf-seek", (e) => renderAt(e.detail.time));
renderAt(0);
window.studioRender = renderAt;
