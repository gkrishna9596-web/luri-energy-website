// Luri Energy — 3D scenes for the inner page headers.
// Each page picks a scene with <div class="page-stage" data-scene="...">.
// All scenes are illustrative. Without WebGL the header simply stays as it is.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const stage = document.querySelector(".page-stage");

const C = { teal: 0x0f8f9c, glow: 0x6fc6cf, ice: 0xd5e2e7, brass: 0xe8b04a, navy: 0x123b52, white: 0xffffff };
const rand = (a, b) => a + Math.random() * (b - a);
const ease = (k) => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3);
const metal = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, metalness: 0.55, roughness: 0.3 }, o));
const glowLine = (op = 0.6, color = C.glow) => new THREE.LineBasicMaterial({ color, transparent: true, opacity: op });

function fib(n, r) {
  const pts = [], g = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), a = i * g;
    pts.push(new THREE.Vector3(Math.cos(a) * rr * r, y * r, Math.sin(a) * rr * r));
  }
  return pts;
}

// ---------------------------------------------------------------- scenes
const SCENES = {
  // Technologies: an alkaline electrolyser stack that breathes apart and back together
  stack() {
    const g = new THREE.Group();
    const plates = [];
    const n = 11;
    for (let i = 0; i < n; i++) {
      const end = i === 0 || i === n - 1;
      const geo = new THREE.BoxGeometry(end ? 0.22 : 0.08, 2.6, 2.6);
      const mat = end ? metal(0x1c4a5e, { metalness: 0.7 })
        : i % 2 ? metal(C.teal, { emissive: 0x0b6f7a, emissiveIntensity: 0.4 }) : metal(C.ice, { metalness: 0.35, emissive: 0x2a4652, emissiveIntensity: 0.3 });
      const m = new THREE.Mesh(geo, mat);
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), glowLine(end ? 0.35 : 0.7));
      m.add(edges);
      m.userData.k = i - (n - 1) / 2;
      g.add(m); plates.push(m);
    }
    const rods = [];
    for (const [y, z] of [[1.15, 1.15], [1.15, -1.15], [-1.15, 1.15], [-1.15, -1.15]]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 16), metal(C.brass, { emissive: 0x4a3008, emissiveIntensity: 0.4 }));
      r.rotation.z = Math.PI / 2; r.position.set(0, y, z); g.add(r); rods.push(r);
    }
    // gas leaving the top manifolds
    const bub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), metal(0xbaf4f8, { emissive: 0x1fb3c0, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 }), 90);
    const bs = Array.from({ length: 90 }, () => ({ x: rand(-1.4, 1.4), y: rand(1.3, 3), z: rand(-0.3, 0.3), v: rand(0.4, 0.9), s: rand(0.02, 0.045) }));
    g.add(bub);
    const d = new THREE.Object3D();
    g.rotation.set(0.35, -0.7, 0);
    return {
      obj: g, cam: 8.5,
      update(t, dt) {
        const gap = 0.16 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.8)) + (1 - ease(t / 1.6)) * 0.6;
        plates.forEach((p) => { p.position.x = p.userData.k * gap; });
        rods.forEach((r) => { r.scale.y = (plates.length - 1) * gap + 0.5; });
        g.rotation.y = -0.7 + Math.sin(t * 0.25) * 0.35;
        bs.forEach((b, i) => {
          b.y += b.v * dt; if (b.y > 3.2) { b.y = 1.3; b.x = rand(-1.4, 1.4) * gap * 5; }
          d.position.set(b.x, b.y, b.z); d.scale.setScalar(b.s * ease(t - 1)); d.updateMatrix(); bub.setMatrixAt(i, d.matrix);
        });
        bub.instanceMatrix.needsUpdate = true;
      },
    };
  },

  // Hydrogen R&D: water molecules drifting in, hydrogen molecules rising out
  molecules() {
    const g = new THREE.Group();
    const H = new THREE.SphereGeometry(0.16, 24, 16), O = new THREE.SphereGeometry(0.26, 24, 16);
    const hMat = metal(0xeaf6f8, { metalness: 0.2, roughness: 0.25, emissive: 0x2a5a66, emissiveIntensity: 0.4 });
    const h2Mat = metal(0xbaf4f8, { metalness: 0.2, roughness: 0.2, emissive: 0x1fb3c0, emissiveIntensity: 0.7 });
    const oMat = metal(C.teal, { metalness: 0.3, emissive: 0x0b6f7a, emissiveIntensity: 0.4 });
    const bond = new THREE.CylinderGeometry(0.04, 0.04, 1, 8);
    const bondMat = metal(C.ice, { metalness: 0.2 });
    const mols = [];
    function link(a, b) {
      const m = new THREE.Mesh(bond, bondMat);
      m.position.copy(a).add(b).multiplyScalar(0.5);
      m.scale.y = a.distanceTo(b);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      return m;
    }
    for (let i = 0; i < 34; i++) {
      const isH2 = i % 3 !== 0;
      const m = new THREE.Group();
      if (isH2) {
        const a = new THREE.Vector3(-0.19, 0, 0), b = new THREE.Vector3(0.19, 0, 0);
        [a, b].forEach((p) => { const s = new THREE.Mesh(H, h2Mat); s.position.copy(p); m.add(s); });
        m.add(link(a, b));
      } else {
        const o = new THREE.Mesh(O, oMat); m.add(o);
        const a = new THREE.Vector3(-0.3, -0.22, 0), b = new THREE.Vector3(0.3, -0.22, 0);
        [a, b].forEach((p) => { const s = new THREE.Mesh(H, hMat); s.position.copy(p); m.add(s); m.add(link(new THREE.Vector3(), p)); });
      }
      m.userData = { v: rand(0.25, 0.6) * (isH2 ? 1.2 : 0.6), r: new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(0.8), ph: rand(0, 6) };
      m.position.set(rand(-2.3, 2.6), rand(-2.6, 2.6), rand(-2, 1.2));
      m.scale.setScalar(0.001);
      g.add(m); mols.push(m);
    }
    return {
      obj: g, cam: 8,
      update(t, dt) {
        mols.forEach((m, i) => {
          const u = m.userData;
          m.position.y += u.v * dt;
          m.position.x += Math.sin(t * 0.6 + u.ph) * 0.002;
          if (m.position.y > 2.8) m.position.y = -2.8;
          m.rotation.x += u.r.x * dt; m.rotation.y += u.r.y * dt; m.rotation.z += u.r.z * dt;
          m.scale.setScalar(Math.max(0.001, ease((t - i * 0.04) / 1.2)));
        });
        g.rotation.y = Math.sin(t * 0.15) * 0.3;
      },
    };
  },

  // About / Careers: a network of people and partners, with signals moving between them
  network() {
    const g = new THREE.Group();
    const pts = fib(70, 2.3).map((p) => p.add(new THREE.Vector3(rand(-0.15, 0.15), rand(-0.15, 0.15), rand(-0.15, 0.15))));
    const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), metal(0xbaf4f8, { emissive: 0x1fb3c0, emissiveIntensity: 0.6 }), pts.length);
    const d = new THREE.Object3D();
    const edges = [];
    pts.forEach((p, i) => {
      d.position.copy(p); d.scale.setScalar(i % 7 === 0 ? 0.09 : 0.045); d.updateMatrix(); nodes.setMatrixAt(i, d.matrix);
      pts.map((q, j) => [j, p.distanceTo(q)]).filter(([j, dd]) => j > i && dd < 1.05).forEach(([j]) => edges.push([i, j]));
    });
    g.add(nodes);
    const pos = [];
    edges.forEach(([a, b]) => pos.push(...pts[a].toArray(), ...pts[b].toArray()));
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const lines = new THREE.LineSegments(lg, glowLine(0.28));
    g.add(lines);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), metal(C.teal, { emissive: 0x0b6f7a, emissiveIntensity: 0.5, flatShading: true }));
    core.add(new THREE.LineSegments(new THREE.EdgesGeometry(core.geometry), glowLine(0.8)));
    g.add(core);
    const sig = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), 40);
    const sigs = Array.from({ length: 40 }, () => ({ e: edges[(Math.random() * edges.length) | 0], k: Math.random(), v: rand(0.4, 1) }));
    g.add(sig);
    return {
      obj: g, cam: 8,
      update(t, dt) {
        const k = ease(t / 1.8);
        g.scale.setScalar(0.6 + 0.4 * k);
        lines.material.opacity = 0.28 * k;
        g.rotation.y = t * 0.12; g.rotation.x = 0.25 + Math.sin(t * 0.2) * 0.1;
        core.rotation.x = t * 0.3; core.rotation.y = -t * 0.4;
        sigs.forEach((s, i) => {
          s.k += s.v * dt; if (s.k > 1) { s.k = 0; s.e = edges[(Math.random() * edges.length) | 0]; }
          d.position.lerpVectors(pts[s.e[0]], pts[s.e[1]], s.k); d.scale.setScalar(k); d.updateMatrix(); sig.setMatrixAt(i, d.matrix);
        });
        sig.instanceMatrix.needsUpdate = true;
      },
    };
  },

  // Applications: hydrogen travelling down a pipeline to the places that use it
  flow() {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.4, 1.4, 0), new THREE.Vector3(-1.8, 1.6, 0.6), new THREE.Vector3(-0.6, 0.2, 0),
      new THREE.Vector3(0.8, -0.6, -0.6), new THREE.Vector3(2.4, -0.4, 0), new THREE.Vector3(3.4, -1.2, 0.4)]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.13, 20), new THREE.MeshStandardMaterial({ color: C.glow, transparent: true, opacity: 0.16, depthWrite: false }));
    tube.add(new THREE.Mesh(tube.geometry, new THREE.MeshBasicMaterial({ color: C.glow, wireframe: true, transparent: true, opacity: 0.12 })));
    g.add(tube);
    const src = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 40), metal(C.ice, { metalness: 0.35, emissive: 0x2a4652, emissiveIntensity: 0.3 }));
    src.position.set(-3.6, 1.0, 0); g.add(src);
    src.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.46, 0.46, 1.3, 12)), glowLine(0.5)));
    const towers = [];
    [[2.3, 1.1], [3.0, 1.7], [3.7, 0.8], [2.9, 0.6]].forEach(([x, hgt], i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, hgt, 0.5), metal(i % 2 ? C.teal : 0x1c4a5e, { emissive: 0x0b6f7a, emissiveIntensity: i % 2 ? 0.4 : 0.1 }));
      b.position.set(x, -1.5 + hgt / 2, i === 3 ? -0.9 : 0.6);
      b.add(new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), glowLine(0.6)));
      b.userData.h = hgt; g.add(b); towers.push(b);
    });
    const N = 70;
    const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 10, 8), metal(0xbaf4f8, { emissive: 0x1fb3c0, emissiveIntensity: 0.9 }), N);
    g.add(parts);
    const d = new THREE.Object3D();
    const grid = new THREE.GridHelper(10, 20, 0x1f5468, 0x12394b); grid.position.y = -1.52; grid.material.transparent = true; grid.material.opacity = 0.5; g.add(grid);
    g.rotation.set(0.32, -0.35, 0);
    g.scale.setScalar(0.72);
    return {
      obj: g, cam: 10,
      update(t) {
        const k = ease(t / 1.5);
        towers.forEach((b, i) => { const kk = ease((t - 0.3 - i * 0.15) / 1); b.scale.y = Math.max(0.001, kk); b.position.y = -1.5 + (b.userData.h * kk) / 2; });
        for (let i = 0; i < N; i++) {
          const u = (i / N + t * 0.09) % 1;
          d.position.copy(curve.getPointAt(u)); d.scale.setScalar(k * (0.6 + 0.4 * Math.sin(u * 40))); d.updateMatrix(); parts.setMatrixAt(i, d.matrix);
        }
        parts.instanceMatrix.needsUpdate = true;
        g.rotation.y = -0.35 + Math.sin(t * 0.2) * 0.2;
      },
    };
  },

  // Collaborations: interlocking rings, each turning on its own axis
  rings() {
    const g = new THREE.Group();
    const mats = [metal(C.teal, { emissive: 0x0b6f7a, emissiveIntensity: 0.5, metalness: 0.7 }), metal(C.ice, { metalness: 0.5, emissive: 0x2a4652, emissiveIntensity: 0.3 }),
      metal(C.brass, { metalness: 0.75, emissive: 0x4a3008, emissiveIntensity: 0.3 }), metal(0x2fb3c0, { emissive: 0x0b6f7a, emissiveIntensity: 0.6 })];
    const rings = mats.map((m, i) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.1, 24, 140), m);
      const piv = new THREE.Group(); piv.add(r);
      piv.position.set(Math.cos((i / 4) * Math.PI * 2) * 0.7, 0, Math.sin((i / 4) * Math.PI * 2) * 0.7);
      r.rotation.set(rand(0, 3), rand(0, 3), 0);
      r.userData.s = new THREE.Vector3(rand(0.2, 0.5), rand(0.2, 0.5), rand(-0.3, 0.3));
      g.add(piv); return r;
    });
    const orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, 2.6, 2.6).getPoints(160).map((p) => new THREE.Vector3(p.x, 0, p.y))), glowLine(0.25));
    g.add(orbit);
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xbaf4f8 }), 24);
    g.add(dots);
    const d = new THREE.Object3D();
    g.rotation.x = 0.3;
    return {
      obj: g, cam: 8.5,
      update(t, dt) {
        const k = ease(t / 1.6);
        rings.forEach((r, i) => {
          r.rotation.x += r.userData.s.x * dt; r.rotation.y += r.userData.s.y * dt; r.rotation.z += r.userData.s.z * dt;
          r.parent.position.setLength(0.7 + (1 - ease((t - i * 0.15) / 1.4)) * 3);
        });
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2 + t * 0.4;
          d.position.set(Math.cos(a) * 2.6, Math.sin(a * 3 + t) * 0.12, Math.sin(a) * 2.6); d.scale.setScalar(k); d.updateMatrix(); dots.setMatrixAt(i, d.matrix);
        }
        dots.instanceMatrix.needsUpdate = true;
        g.rotation.y = t * 0.1;
      },
    };
  },

  // News: sheets of paper fanning out and settling
  pages() {
    const g = new THREE.Group();
    const sheets = [];
    for (let i = 0; i < 7; i++) {
      const geo = new THREE.BoxGeometry(2.1, 2.8, 0.02);
      const m = new THREE.Mesh(geo, metal(i === 6 ? C.ice : i % 2 ? 0x1c4a5e : 0x163c4f, { metalness: 0.2, roughness: 0.5, emissive: i === 6 ? 0x2a4652 : 0x000000, emissiveIntensity: 0.3 }));
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), glowLine(i === 6 ? 0.9 : 0.45)));
      if (i === 6) for (let l = 0; l < 7; l++) {
        const bar = new THREE.Mesh(new THREE.PlaneGeometry(l === 0 ? 1.2 : rand(1.1, 1.6), l === 0 ? 0.14 : 0.05), new THREE.MeshBasicMaterial({ color: l === 0 ? C.navy : 0x7f9aa6 }));
        bar.position.set(-0.85 + (bar.geometry.parameters.width) / 2, 1.05 - l * 0.26 - (l ? 0.12 : 0), 0.012); m.add(bar);
      }
      m.userData.i = i; g.add(m); sheets.push(m);
    }
    g.rotation.set(-0.15, -0.5, 0);
    return {
      obj: g, cam: 8,
      update(t) {
        const k = ease(t / 1.6);
        sheets.forEach((s) => {
          const i = s.userData.i - 3;
          const fan = k * (0.9 + 0.25 * Math.sin(t * 0.7));
          s.position.set(i * 0.32 * fan, Math.sin(t * 0.9 + i) * 0.06, i * 0.25 * fan);
          s.rotation.set(0, i * 0.12 * fan, i * 0.04 * fan);
        });
        g.rotation.y = -0.5 + Math.sin(t * 0.25) * 0.25;
      },
    };
  },

  // Careers: a hydrogen atom, electron orbits tilting around the nucleus
  atom() {
    const g = new THREE.Group();
    const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.42, 40, 30), metal(C.teal, { emissive: 0x1fb3c0, emissiveIntensity: 0.6 }));
    g.add(nuc);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), new THREE.MeshBasicMaterial({ color: C.glow, transparent: true, opacity: 0.08 }));
    g.add(halo);
    const orbs = [];
    for (let i = 0; i < 3; i++) {
      const piv = new THREE.Group();
      const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, 2.2, 1.25).getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, 0))), glowLine(0.45));
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      piv.add(ring, e); piv.rotation.set(Math.PI / 2 + i * 0.6, i * 1.05, 0);
      g.add(piv); orbs.push({ piv, e, ph: i * 2.1, v: 1.1 + i * 0.25 });
    }
    const dust = new THREE.Points(new THREE.BufferGeometry().setFromPoints(fib(300, 3.4)), new THREE.PointsMaterial({ color: C.glow, size: 0.03, transparent: true, opacity: 0.5 }));
    g.add(dust);
    return {
      obj: g, cam: 8,
      update(t) {
        const k = ease(t / 1.5);
        g.scale.setScalar(0.5 + 0.5 * k);
        orbs.forEach((o) => { const a = t * o.v + o.ph; o.e.position.set(Math.cos(a) * 2.2, Math.sin(a) * 1.25, 0); o.piv.rotation.z += 0.002; });
        halo.scale.setScalar(1 + Math.sin(t * 2) * 0.08);
        dust.rotation.y = t * 0.03;
        g.rotation.y = Math.sin(t * 0.2) * 0.4;
      },
    };
  },

  // Contact: a globe of points with Bengaluru marked
  globe() {
    const g = new THREE.Group();
    const R = 1.85;
    const dots = new THREE.Points(new THREE.BufferGeometry().setFromPoints(fib(1600, R)), new THREE.PointsMaterial({ color: 0x8fe6ee, size: 0.055, transparent: true, opacity: 0.95 }));
    g.add(dots);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32), new THREE.MeshStandardMaterial({ color: 0x123b52, emissive: 0x0b3a48, emissiveIntensity: 0.6, transparent: true, opacity: 0.9 }));
    g.add(shell);
    const lat = THREE.MathUtils.degToRad(12.97), lon = THREE.MathUtils.degToRad(77.59);
    const at = (r) => new THREE.Vector3(r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon));
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: C.brass }));
    pin.position.copy(at(R * 1.01)); g.add(pin);
    const stem = new THREE.Line(new THREE.BufferGeometry().setFromPoints([at(R), at(R * 1.28)]), glowLine(0.9, C.brass)); g.add(stem);
    const pulse = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.1, 48), new THREE.MeshBasicMaterial({ color: C.brass, transparent: true, side: THREE.DoubleSide }));
    pulse.position.copy(at(R * 1.012)); pulse.lookAt(at(R * 2)); g.add(pulse);
    const eq = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.EllipseCurve(0, 0, R * 1.15, R * 1.15).getPoints(160).map((p) => new THREE.Vector3(p.x, 0, p.y))), glowLine(0.25));
    g.add(eq);
    const face = -lon;
    g.rotation.set(0.25, face - 1.2, 0);
    return {
      obj: g, cam: 8,
      update(t) {
        const k = ease(t / 2);
        g.rotation.y = face - 1.2 * (1 - k) + Math.sin(t * 0.25) * 0.35;
        const p = (t * 0.6) % 1; pulse.scale.setScalar(1 + p * 6); pulse.material.opacity = (1 - p) * k;
      },
    };
  },
};

// ---------------------------------------------------------------- runtime
function init() {
  const make = SCENES[stage.dataset.scene];
  if (!make) return;
  const canvas = stage.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xd6eef4, 0x081c27, 1.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(0x5fd6e0, 40, 20, 2); rim.position.set(-4, 2, -3); scene.add(rim);
  const front = new THREE.PointLight(0x3fc6d2, 20, 14, 2); front.position.set(2, -1, 4); scene.add(front);

  const s = make();
  const holder = new THREE.Group(); holder.add(s.obj); scene.add(holder);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.6, s.cam || 8);

  let w = 1, h = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (w > 900) camera.setViewOffset(w, h, -w * 0.26, 0, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage); resize();

  const hero = stage.closest(".page-hero");
  let tx = 0, ty = 0, mx = 0, my = 0, sk = 0;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2; ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  window.addEventListener("scroll", () => { sk = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight)); }, { passive: true });

  let visible = true, running = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });

  const clock = new THREE.Clock();
  let t = reduce ? 6 : 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (running && visible) {
      if (!reduce) t += dt;
      s.update(t, reduce ? 0 : dt);
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      holder.rotation.y = mx * 0.3; holder.rotation.x = my * 0.15;
      holder.position.y = sk * 1.2;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  frame();
  stage.classList.add("ready");
}

if (stage) init();
