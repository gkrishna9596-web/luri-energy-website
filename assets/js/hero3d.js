// Luri Energy — interactive CAMC cell for the home page hero.
// An illustrative model: one central anode inside a mesh separator, six cathodes
// around it. Hydrogen bubbles rise from the cathodes at twice the count of the
// oxygen bubbles from the anode (2H2O -> 2H2 + O2). If WebGL or the library is
// unavailable, the page keeps showing the SVG drawing instead.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const stage = document.getElementById("hero-stage");
const hero = document.querySelector(".hero");
// Phones and low-power machines get a lighter scene: fewer bubbles, coarser water surface, lower resolution
const LITE = innerWidth < 700 || (navigator.hardwareConcurrency || 8) <= 4;
const Q = LITE ? 0.55 : 1;

if (stage && hero) init();

function init() {
  const canvas = stage.querySelector("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) { return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, LITE ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x081c27, 14, 28);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const CAM = new THREE.Vector3(0, 5.4, 14.6);
  camera.position.copy(CAM);

  // ---------- Lights
  scene.add(new THREE.HemisphereLight(0xd6eef4, 0x081c27, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(5, 9, 6);
  scene.add(key);
  const glow = new THREE.PointLight(0x3fc6d2, 40, 14, 2);
  glow.position.set(0, 0.2, 0);
  scene.add(glow);
  const rim = new THREE.PointLight(0x5fd6e0, 30, 16, 2);
  rim.position.set(-4, 3, -4);
  scene.add(rim);

  const cell = new THREE.Group();
  cell.position.y = -0.3;
  scene.add(cell);

  // ---------- Floor grid & base
  const grid = new THREE.GridHelper(30, 60, 0x1f5468, 0x12394b);
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.position.y = -1.95;
  scene.add(grid);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(2.75, 2.85, 0.22, 96),
    new THREE.MeshStandardMaterial({ color: 0x173f52, metalness: 0.7, roughness: 0.45 })
  );
  base.position.y = -1.72;
  cell.add(base);

  const LIQUID = 1.15, BOTTOM = -1.6, VESSEL_R = 2.35;

  // ---------- Vessel: faint glass + drawn rims
  const vessel = new THREE.Mesh(
    new THREE.CylinderGeometry(VESSEL_R, VESSEL_R, 3.4, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x9fe3ea, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false, metalness: 0, roughness: 0.1 })
  );
  vessel.position.y = 0.1;
  cell.add(vessel);

  // ---------- Sealed lid: glass plate, bolted metal flange, gland fittings where things pass through
  const LID_Y = 1.8;
  const lidGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(VESSEL_R + 0.02, VESSEL_R + 0.02, 0.07, 96),
    new THREE.MeshStandardMaterial({ color: 0x9fe3ea, emissive: 0x0b6f7a, emissiveIntensity: 0.2, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false })
  );
  lidGlass.position.y = LID_Y;
  lidGlass.renderOrder = 6;
  cell.add(lidGlass);
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c9d1, metalness: 0.85, roughness: 0.28, emissive: 0x1d3c4a, emissiveIntensity: 0.3 });
  const flange = new THREE.Mesh(new THREE.TorusGeometry(VESSEL_R + 0.02, 0.07, 14, 128), steel);
  flange.rotation.x = Math.PI / 2;
  flange.position.y = LID_Y;
  cell.add(flange);
  const boltGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.1, 12);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const b = new THREE.Mesh(boltGeo, steel);
    b.position.set(Math.cos(a) * (VESSEL_R + 0.02), LID_Y + 0.08, Math.sin(a) * (VESSEL_R + 0.02));
    cell.add(b);
  }
  // gland fittings: anode terminal and both gas outlets pass through the lid
  const glandGeo = new THREE.CylinderGeometry(0.2, 0.22, 0.12, 32);
  [[0, 0], [1.13, 1.13], [-0.5, -0.25]].forEach(([x, z], i) => {
    const g = new THREE.Mesh(glandGeo, steel);
    g.position.set(x, LID_Y + 0.07, z);
    if (i === 0) g.scale.set(1.35, 1, 1.35);
    cell.add(g);
  });

  const lineMat = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o });
  function ring(r, y, mat, seg = 128) {
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = (i / seg) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
  }
  cell.add(ring(VESSEL_R, 1.8, lineMat(0x8fd8df, 0.75)));
  cell.add(ring(VESSEL_R, -1.6, lineMat(0x8fd8df, 0.5)));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(a) * VESSEL_R, -1.6, Math.sin(a) * VESSEL_R),
      new THREE.Vector3(Math.cos(a) * VESSEL_R, 1.8, Math.sin(a) * VESSEL_R)]);
    cell.add(new THREE.Line(g, lineMat(0x8fd8df, 0.12)));
  }

  // ---------- Water (alkaline electrolyte): a glassy body that fills the tank
  const WATER_R = VESSEL_R - 0.05, WATER_H = LIQUID - BOTTOM;
  const waterMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uDeep: { value: new THREE.Color(0x04424f) }, uTop: { value: new THREE.Color(0x2fbfcc) } },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vK; varying vec3 vP;
      void main() {
        vK = clamp(position.y / ${WATER_H.toFixed(3)} + 0.5, 0.0, 1.0);
        vP = position;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uDeep; uniform vec3 uTop;
      varying vec3 vN; varying vec3 vV; varying float vK; varying vec3 vP;
      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
        vec3 col = mix(uDeep, uTop, pow(vK, 1.4));
        float caus = sin(vP.y * 9.0 - uTime * 1.6 + sin(atan(vP.z, vP.x) * 7.0 + uTime) * 1.5);
        col += 0.07 * smoothstep(0.6, 1.0, caus);
        float a = 0.16 + 0.5 * fres + 0.12 * vK;
        gl_FragColor = vec4(col, a);
      }`,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(WATER_R, WATER_R, WATER_H, 96, 1, false), waterMat);
  water.renderOrder = 1;
  cell.add(water);

  // Live surface: rings of vertices so it can ripple, with rings spreading from each cathode
  const surfGeo = new THREE.RingGeometry(0.001, WATER_R, LITE ? 72 : 120, LITE ? 16 : 28);
  const surface = new THREE.Mesh(surfGeo, new THREE.MeshStandardMaterial({
    color: 0x7fe3ec, emissive: 0x0b6f7a, emissiveIntensity: 0.45, transparent: true, opacity: 0.42,
    roughness: 0.08, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false,
  }));
  surface.rotation.x = -Math.PI / 2;
  surface.renderOrder = 3;
  cell.add(surface);
  const surfPos = surfGeo.attributes.position;
  const surfXY = Float32Array.from(surfPos.array);
  const waterRim = ring(WATER_R, LIQUID, lineMat(0x9feef4, 0.8), 192);
  cell.add(waterRim);

  // ---------- Electrodes
  const electrodes = [];
  const anode = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 3.2, 64),
    new THREE.MeshStandardMaterial({ color: 0xd5e2e7, metalness: 0.35, roughness: 0.32, emissive: 0x2a4652, emissiveIntensity: 0.35 })
  );
  anode.position.y = 0.05;
  cell.add(anode);
  electrodes.push(anode);

  const anodeCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.5, 32),
    new THREE.MeshStandardMaterial({ color: 0xe8b04a, metalness: 0.8, roughness: 0.3, emissive: 0x4a3008, emissiveIntensity: 0.4 })
  );
  anodeCap.position.y = 1.9;
  cell.add(anodeCap);
  electrodes.push(anodeCap);

  // Separator: an open mesh tube around the anode
  const sep = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 2.7, 40, 10, true),
    new THREE.MeshBasicMaterial({ color: 0x6fd0da, wireframe: true, transparent: true, opacity: 0.22 })
  );
  sep.position.y = -0.2;
  cell.add(sep);
  electrodes.push(sep);

  const CATH_R = 1.6, cathodes = [];
  const cathMat = new THREE.MeshStandardMaterial({ color: 0x0f8f9c, metalness: 0.75, roughness: 0.3, emissive: 0x0b6f7a, emissiveIntensity: 0.35 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 3.0, 40), cathMat);
    c.position.set(Math.cos(a) * CATH_R, -0.05, Math.sin(a) * CATH_R);
    cell.add(c);
    electrodes.push(c);
    cathodes.push({ x: c.position.x, z: c.position.z });
  }
  // Busbar joining the cathodes
  const bus = new THREE.Mesh(
    new THREE.TorusGeometry(CATH_R, 0.045, 12, 120),
    new THREE.MeshStandardMaterial({ color: 0x9adfe6, metalness: 0.9, roughness: 0.25, emissive: 0x1a8f99, emissiveIntensity: 0.5 })
  );
  bus.rotation.x = Math.PI / 2;
  bus.position.y = 1.47;
  cell.add(bus);
  electrodes.push(bus);

  electrodes.forEach((m) => { m.userData.y = m.position.y; m.scale.y = 0.001; });

  // ---------- Current pulses spreading from the anode
  const pulses = [];
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(
      new THREE.RingGeometry(0.98, 1, 96),
      new THREE.MeshBasicMaterial({ color: 0x7fe3ec, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = BOTTOM + 0.02;
    cell.add(m);
    pulses.push(m);
  }

  // ---------- Bubbles (H2 : O2 = 2 : 1), then hydrogen gas escaping above the water
  const sphere = new THREE.SphereGeometry(1, 14, 10);
  function makeBubbles(count, color, emissive, op) {
    const mesh = new THREE.InstancedMesh(sphere, new THREE.MeshStandardMaterial({
      color, emissive, emissiveIntensity: 0.4, transparent: true, opacity: op, roughness: 0.05, metalness: 0.05, depthWrite: false,
    }), count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.renderOrder = 2;
    cell.add(mesh);
    return mesh;
  }
  const N_O2 = Math.round(340 * Q), N_H2 = Math.round(660 * Q), N_GAS = Math.round(380 * Q);
  const o2Mesh = makeBubbles(N_O2, 0xffffff, 0xdfeaf0, 0.75);
  o2Mesh.material.emissiveIntensity = 0.75;
  const h2Mesh = makeBubbles(N_H2, 0x4aa3ff, 0x1d63ff, 0.6);
  const gasMesh = makeBubbles(N_GAS, 0x4aa3ff, 0x1d63ff, 0.45);
  gasMesh.renderOrder = 4;

  const rand = (a, b) => a + Math.random() * (b - a);
  function seed(b, isH2, fresh, level) {
    const src = isH2 ? cathodes[(Math.random() * 6) | 0] : { x: 0, z: 0 };
    const er = isH2 ? 0.2 : 0.42;
    b.a = Math.random() * Math.PI * 2;
    b.cx = src.x; b.cz = src.z; b.er = er;
    b.d = rand(0, 0.03);
    b.y = fresh ? rand(BOTTOM, level) : BOTTOM + rand(0.05, 2.6);   // bubbles form all along the electrode
    b.v = rand(0.15, 0.35);                                        // starts slow, accelerates as it rises
    b.s = rand(0.011, 0.025) * (isH2 ? 1 : 1.55);
    b.ph = Math.random() * 10;
    b.gate = Math.random();
    b.cling = fresh ? 0 : rand(0.1, 0.6);                          // sits on the electrode before letting go
  }
  const o2 = Array.from({ length: N_O2 }, () => { const b = {}; seed(b, false, true, LIQUID); return b; });
  const h2 = Array.from({ length: N_H2 }, () => { const b = {}; seed(b, true, true, LIQUID); return b; });
  const gas = Array.from({ length: N_GAS }, () => ({ life: 0 }));
  let gasNext = 0;
  const pops = [];   // recent surface breaks, for ripples

  const dummy = new THREE.Object3D();
  function updateBubbles(list, mesh, isH2, dt, t, power, level) {
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.cling > 0) b.cling -= dt;
      else { b.v = Math.min(b.v + dt * 0.9, 1.4); b.y += b.v * dt; b.d += dt * 0.08; }
      if (b.y > level) {
        const on = b.gate < power;
        if (on && isH2) {
          const g = gas[gasNext]; gasNext = (gasNext + 1) % N_GAS;
          g.x = b.cx + Math.cos(b.a) * (b.er + b.d); g.z = b.cz + Math.sin(b.a) * (b.er + b.d);
          g.y = level; g.v = rand(0.5, 0.9); g.life = 1; g.s = b.s * rand(0.7, 1.1); g.ph = b.ph;
          if (Math.random() < 0.15) pops.push({ x: g.x, z: g.z, t });
        }
        seed(b, isH2, false, level);
      }
      const wob = 0.03 * Math.sin(t * 4 + b.ph) * Math.min(1, b.d * 20);
      const r = b.er + b.d;
      const show = b.gate < power && b.y < level ? 1 : 0;
      const grow = b.cling > 0 ? 0.55 : 0.75 + Math.min(1, (b.y - BOTTOM) / WATER_H) * 0.6;
      dummy.position.set(b.cx + Math.cos(b.a) * r + wob, b.y, b.cz + Math.sin(b.a) * r + wob * 0.6);
      dummy.scale.set(b.s * grow * show, b.s * grow * show * (b.cling > 0 ? 1 : 1.12), b.s * grow * show);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  function updateGas(dt, t) {
    for (let i = 0; i < N_GAS; i++) {
      const g = gas[i];
      if (g.life > 0) {
        g.life -= dt * 0.38;
        g.y += g.v * dt;
        if (g.y > LID_Y - 0.1) { g.y = LID_Y - 0.1; g.life -= dt * 1.5; }
        g.x += Math.sin(t * 1.5 + g.ph) * 0.004; g.z += Math.cos(t * 1.3 + g.ph) * 0.004;
        dummy.position.set(g.x, g.y, g.z);
        dummy.scale.setScalar(Math.max(0, g.s * (0.6 + (1 - g.life) * 0.9) * Math.min(1, g.life * 2)));
      } else dummy.scale.setScalar(0);
      dummy.updateMatrix();
      gasMesh.setMatrixAt(i, dummy.matrix);
    }
    gasMesh.instanceMatrix.needsUpdate = true;
  }

  // ---------- Gas outlet tubes: H2 from the cathode side, O2 from the anode, with bubbles flowing out
  const TUBE_R = 0.11;
  // L-shaped pipe: straight up out of the water, a tight elbow, then straight out sideways
  function lPath(x, z, cornerY, dirX, dirZ, run, bend = 0.22) {
    const d = new THREE.Vector3(dirX, 0, dirZ).normalize();
    const a = new THREE.Vector3(x, LIQUID - 0.1, z);
    const b = new THREE.Vector3(x, cornerY - bend, z);
    const corner = new THREE.Vector3(x, cornerY, z);
    const c = corner.clone().addScaledVector(d, bend);
    const e = corner.clone().addScaledVector(d, run);
    const path = new THREE.CurvePath();
    path.add(new THREE.LineCurve3(a, b));
    path.add(new THREE.QuadraticBezierCurve3(b, corner, c));
    path.add(new THREE.LineCurve3(c, e));
    path.userData = { corner };
    return path;
  }
  function makeTube(curve, tint, glassOp) {
    const geo = new THREE.TubeGeometry(curve, 200, TUBE_R, 24, false);
    const glass = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      color: tint, emissive: tint, emissiveIntensity: 0.15, transparent: true, opacity: glassOp,
      roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
    glass.renderOrder = 5;
    cell.add(glass);
    // bright edge lines along the tube so it reads as glass
    const edge = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, TUBE_R * 1.005, 6, false),
      new THREE.MeshBasicMaterial({ color: tint, wireframe: true, transparent: true, opacity: 0.12 }));
    cell.add(edge);
    const end = curve.getPointAt(1), tan = curve.getTangentAt(1);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(TUBE_R * 1.1, 0.025, 10, 40),
      new THREE.MeshStandardMaterial({ color: 0xd5e2e7, metalness: 0.8, roughness: 0.25, emissive: tint, emissiveIntensity: 0.3 }));
    lip.position.copy(end);
    lip.lookAt(end.clone().add(tan));
    cell.add(lip);
    // metal collar at the elbow, like a pipe fitting
    const collar = new THREE.Mesh(new THREE.SphereGeometry(TUBE_R * 1.35, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xbfd0d8, metalness: 0.85, roughness: 0.25, emissive: tint, emissiveIntensity: 0.15 }));
    collar.position.copy(curve.userData.corner);
    collar.visible = false;   // no ball fitting at the elbow
    lip.userData.collar = collar;
    return { curve, glass, edge, lip, end, tan, collar };
  }
  const h2Tube = makeTube(lPath(1.13, 1.13, 2.75, 1, 1, 2.0), 0x5fd6e0, 0.2);
  const o2Tube = makeTube(lPath(-0.5, -0.25, 2.95, -2, -1, 1.9), 0xdfe9ee, 0.16);
  const tubeParts = [h2Tube, o2Tube];
  tubeParts.forEach((tp) => [tp.glass, tp.edge, tp.lip].forEach((m) => { m.userData.tube = true; }));

  function makeFlow(tube, count, color, emissive, speed, size) {
    const mesh = new THREE.InstancedMesh(sphere, new THREE.MeshStandardMaterial({
      color, emissive, emissiveIntensity: 0.5, transparent: true, opacity: 0.7, roughness: 0.05, depthWrite: false }), count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.renderOrder = 4;
    cell.add(mesh);
    const list = Array.from({ length: count }, (_, i) => ({
      u: i / count * 1.45, v: speed * rand(0.8, 1.25), s: size * rand(0.6, 1.3),
      a: Math.random() * Math.PI * 2, r: rand(0, TUBE_R * 0.55), ph: Math.random() * 10,
      drift: new THREE.Vector3(rand(-0.15, 0.15), rand(0.25, 0.55), rand(-0.15, 0.15)) }));
    return { tube, mesh, list };
  }
  // twice as much hydrogen as oxygen, as in the reaction
  const flows = [makeFlow(h2Tube, Math.round(120 * Q), 0x4aa3ff, 0x1d63ff, 0.24, 0.034), makeFlow(o2Tube, Math.round(64 * Q), 0xffffff, 0xdfeaf0, 0.24, 0.046)];
  const fp = new THREE.Vector3(), fn = new THREE.Vector3(), fb = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  // Some hydrogen bubbles leave the outlet and float across to the word "Hydrogen" in the headline
  let hWord = null, charge = 0, goal = 0;
  const tgt = new THREE.Vector3(), ctl = new THREE.Vector3(), tmpV = new THREE.Vector3();
  let tgtOK = false;
  function updateTarget() {
    if (!hWord) {
      const el = document.querySelector(".hero h1 .w");
      if (el && /^hydrogen$/i.test(el.textContent.trim())) hWord = el;
    }
    tgtOK = false;
    if (!hWord || centred() || !hWord.parentElement.classList.contains("in")) return;
    const cr = canvas.getBoundingClientRect(), r = hWord.getBoundingClientRect();
    const sx = r.left + r.width * 0.82 - cr.left, sy = r.top + r.height * 0.45 - cr.top;
    if (sx < 0 || sy < 0 || sx > cr.width || sy > cr.height) return;   // word not over the canvas (mobile)
    camera.updateMatrixWorld(); cell.updateMatrixWorld();
    tmpV.copy(h2Tube.end).applyMatrix4(cell.matrixWorld).project(camera);
    tgt.set((sx / cr.width) * 2 - 1, -(sy / cr.height) * 2 + 1, tmpV.z).unproject(camera);
    cell.worldToLocal(tgt);
    tgtOK = true;
  }
  function hitWord(t) {
    if (!hWord) return;
    goal = 1;
    hWord.classList.add("h2w");
  }
  function updateFlows(dt, t, power, reveal) {
    updateTarget();
    if (hWord) {
      goal = Math.max(0, goal - dt * 0.55);
      charge += (goal - charge) * Math.min(1, dt * (goal > charge ? 10 : 2.2));   // eases, never jumps
      hWord.style.setProperty("--h2", charge.toFixed(3));
    }
    flows.forEach((f, fi) => {
      const L = f.tube.curve.getLength();
      f.list.forEach((b, i) => {
        b.u += (b.v / L) * dt * (0.3 + power);
        if (b.u > 1.45) { b.u = 0; b.a = Math.random() * Math.PI * 2; }
        let sc = b.s;
        if (b.u <= 1) {
          f.tube.curve.getPointAt(b.u, fp);
          const tan = f.tube.curve.getTangentAt(b.u);
          fn.crossVectors(tan, up).normalize(); if (fn.lengthSq() < 0.01) fn.set(1, 0, 0);
          fb.crossVectors(tan, fn).normalize();
          const ang = b.a + t * 2 + b.ph;
          fp.addScaledVector(fn, Math.cos(ang) * b.r).addScaledVector(fb, Math.sin(ang) * b.r);
        } else if (fi === 0 && i % 20 === 0 && tgtOK && reveal > 0.99) {
          // seeker: arcs from the outlet across to the word, and pops on it
          // straight line from the outlet to the word, with a light natural wobble
          const k = Math.min(1, (b.u - 1) / 0.42);
          fp.copy(f.tube.end).lerp(tgt, k);
          const wob = Math.sin(k * Math.PI);            // no wobble at the start and at the word
          fp.y += Math.sin(t * 4 + b.ph) * 0.045 * wob;
          fp.z += Math.cos(t * 3.3 + b.ph) * 0.045 * wob;
          sc = b.s * 1.5;
          if (k >= 1) { if (!b.hit) { b.hit = true; hitWord(t); } sc = 0; } else b.hit = false;
        } else if (fi === 1) {
          // oxygen: leaves the opening along the pipe, then drifts and lifts a little, spreading out as it fades
          const k = (b.u - 1) / 0.45;
          fp.copy(f.tube.end).addScaledVector(f.tube.tan, k * 0.8);
          fp.y += k * k * 0.45 + b.drift.y * k * 0.3;
          fp.x += b.drift.x * k * 1.2 + Math.sin(t * 2.2 + b.ph) * 0.03 * k;
          fp.z += b.drift.z * k * 1.2 + Math.cos(t * 1.9 + b.ph) * 0.03 * k;
          sc = b.s * (1 - k * 0.85);
        } else {
          // out of the tube: carried on a little, then drifts up and fades on screen
          const k = (b.u - 1) / 0.45;
          fp.copy(f.tube.end).addScaledVector(f.tube.tan, k * 0.9).addScaledVector(b.drift, k * 1.6);
          fp.x += Math.sin(t * 2 + b.ph) * 0.06 * k;
          sc = b.s * (1 + k * 0.8) * (1 - k);
        }
        dummy.position.copy(fp);
        dummy.scale.setScalar(Math.max(0, sc * power * reveal));
        dummy.updateMatrix();
        f.mesh.setMatrixAt(i, dummy.matrix);
      });
      f.mesh.instanceMatrix.needsUpdate = true;
    });
  }

  // ---------- Labels that follow the model
  const tagA = stage.querySelector('[data-anchor="anode"]');
  const tagC = stage.querySelector('[data-anchor="cathode"]');
  const tagH = stage.querySelector('[data-anchor="h2out"]');
  const tagO = stage.querySelector('[data-anchor="o2out"]');
  const pH = new THREE.Vector3(), pO = new THREE.Vector3();
  const pA = new THREE.Vector3(), pC = new THREE.Vector3();
  function placeBelow(tag, v) {
    if (!tag) return;
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    // hang to the right of the outlet; flip to the left if it would run off the stage
    const flip = x - 22 + tag.offsetWidth > w - 12;
    tag.classList.toggle("flip", flip);
    tag.style.transform = flip
      ? `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(calc(-100% + 22px), 0)`
      : `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-22px, 0)`;
  }
  function placeAbove(tag, v) {
    if (!tag) return;
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
  }
  function place(tag, v) {
    if (!tag) return;
    v.project(camera);
    const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
    const flip = x > w - 240;
    tag.classList.toggle("flip", flip);
    tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` + (flip ? " translateX(-100%)" : "");
  }

  // ---------- Sizing (scene sits to the right of the headline on wide screens)
  let w = 1, h = 1, wide = false;
  // offK: 0 = tank centred (opening loader), 1 = tank to the right of the headline
  const DOC = document.documentElement;
  const centred = () => DOC.classList.contains("loading") && !DOC.classList.contains("unloading");
  let offK = centred() ? 0 : 1;
  const GLIDE_MS = 1050;
  let glideStart = -1;
  let shiftX = 0, shiftY = 0;                 // how far the stage's centre sits from the screen's centre
  // During the loader the stage keeps exactly the hero's box (fixed, above the overlay), so nothing
  // jumps when the loader goes; the camera recentres the tank on the screen instead.
  function pinStage() {
    if (!centred()) return;
    const r = hero.getBoundingClientRect();
    stage.style.setProperty("--st-top", r.top + "px");
    stage.style.setProperty("--st-left", r.left + "px");
    stage.style.setProperty("--st-w", r.width + "px");
    stage.style.setProperty("--st-h", r.height + "px");
  }
  pinStage();
  addEventListener("resize", pinStage);
  function applyOffset() {
    const c = 1 - offK;                       // 1 while the loader shows
    if (wide || c > 0) {
      // zoom out a little and lift the tank in the loader, so the logo and progress bar stay clear
      const sc = 1 / (1 + (w < 700 ? 1.0 : 0.45) * c);   // phones need more room for the pipes
      const fw = w * sc, fh = h * sc;
      const ox = (fw - w) / 2 - (wide ? w * 0.21 * offK : 0) + shiftX * c;
      const oy = (fh - h) / 2 + (wide ? h * 0.06 * offK : 0) + h * 0.02 * c + shiftY * c;
      camera.setViewOffset(fw, fh, ox, oy, w, h);
    } else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function resize() {
    const r = stage.getBoundingClientRect();
    w = Math.max(1, r.width); h = Math.max(1, r.height);
    shiftX = r.left + w / 2 - innerWidth / 2;
    shiftY = r.top + h / 2 - innerHeight / 2;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = w > 980;
    camera.fov = wide ? 30 : 36;
    applyOffset();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---------- Interaction
  let mx = 0, my = 0, tx = 0, ty = 0, drag = false, lastX = 0, spin = 0, spinV = 0;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (drag) { spinV = (e.clientX - lastX) * 0.006; spin += spinV; lastX = e.clientX; }
  });
  // the model is stationary: no drag-to-rotate
  const end = () => { drag = false; stage.classList.remove("dragging"); };
  stage.addEventListener("pointerup", end);
  stage.addEventListener("pointercancel", end);

  let scrollK = 0;
  window.addEventListener("scroll", () => {
    scrollK = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight));
  }, { passive: true });

  // ---------- Loop
  let running = true, visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(stage);
  document.addEventListener("visibilitychange", () => { running = !document.hidden; });

  const clock = new THREE.Clock();
  const ease = (k) => 1 - Math.pow(1 - Math.min(Math.max(k, 0), 1), 3);
  let t = reduce ? 10 : (parseFloat(new URLSearchParams(location.search).get("t0")) || 0);  // ?t0=8 skips the intro when previewing

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!running || !visible) { if (!reduce) requestAnimationFrame(frame); return; }
    {
      // glide from the loader's centred view into the hero position: a timed ease-in-out,
      // finishing exactly when the page drops the loader classes (1.1 s)
      const now = performance.now();
      let k = 1;
      if (centred()) { k = 0; glideStart = -1; pinStage(); }
      else if (offK < 1) {
        if (glideStart < 0) glideStart = now;
        const p = Math.min(1, (now - glideStart) / GLIDE_MS);
        k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      }
      if (k !== offK) { offK = k; applyOffset(); }
    }
    t += reduce ? 0 : dt;

    // Build-up: electrodes rise in turn, then the power comes on
    electrodes.forEach((m, i) => {
      const k = ease((t - 0.25 - i * 0.12) / 1.1);
      m.scale.y = Math.max(0.001, k);
      m.position.y = m.userData.y - (1 - k) * 1.2;
    });
    const fill = ease((t - 0.9) / 2.0);                  // tank fills with electrolyte
    const level = BOTTOM + 0.001 + fill * WATER_H;
    water.scale.y = Math.max(0.001, fill);
    water.position.y = BOTTOM + (WATER_H * fill) / 2;
    waterMat.uniforms.uTime.value = t;
    waterRim.position.y = level - LIQUID;
    waterRim.visible = surface.visible = fill > 0.01;
    const power = ease((t - 2.6) / 1.4);                  // then the current comes on
    glow.intensity = 8 + 34 * power + Math.sin(t * 2.2) * 3 * power;
    cathMat.emissiveIntensity = 0.15 + 0.35 * power;

    // Current pulses
    pulses.forEach((p, i) => {
      const k = ((t * 0.32 + i / 3) % 1);
      const s = 0.45 + k * (VESSEL_R - 0.45);
      p.scale.set(s, s, 1);
      p.material.opacity = power * 0.55 * (1 - k);
    });

    // Surface: slow swell + rings spreading out from where bubbles break through
    while (pops.length && t - pops[0].t > 2.5) pops.shift();
    if (pops.length > 40) pops.splice(0, pops.length - 40);
    const filling = 1 - fill;
    for (let i = 0; i < surfPos.count; i++) {
      const x = surfXY[i * 3], y = surfXY[i * 3 + 1];
      const wx = x, wz = -y;
      let z = 0.018 * Math.sin(x * 2.4 + t * 1.3) * Math.cos(y * 2.1 - t * 1.1) + 0.05 * filling * Math.sin(Math.hypot(x, y) * 5 - t * 6);
      for (let c = 0; c < 6; c++) {
        const d = Math.hypot(wx - cathodes[c].x, wz - cathodes[c].z);
        z += power * 0.012 * Math.exp(-d * 2.2) * Math.sin(d * 16 - t * 7 + c);
      }
      const da = Math.hypot(wx, wz);
      z += power * 0.009 * Math.exp(-da * 1.6) * Math.sin(da * 14 - t * 6);
      for (let k = 0; k < pops.length; k++) {
        const p = pops[k], age = t - p.t, d = Math.hypot(wx - p.x, wz - p.z);
        z += 0.02 * Math.exp(-age * 1.6) * Math.exp(-Math.abs(d - age * 0.9) * 10);
      }
      surfPos.setZ(i, z);
    }
    surfPos.needsUpdate = true;
    surfGeo.computeVertexNormals();
    surface.position.y = level;

    updateBubbles(o2, o2Mesh, false, reduce ? 0 : dt, t, power, level);
    updateBubbles(h2, h2Mesh, true, reduce ? 0 : dt, t, power, level);
    updateGas(reduce ? 0 : dt, t);
    const tubesIn = ease((t - 2.2) / 1.2);
    tubeParts.forEach((tp) => { tp.glass.material.opacity = (tp === h2Tube ? 0.2 : 0.16) * tubesIn; tp.edge.material.opacity = 0.12 * tubesIn; tp.lip.scale.setScalar(Math.max(0.001, tubesIn)); tp.collar.scale.setScalar(Math.max(0.001, tubesIn)); });
    updateFlows(reduce ? 0 : dt, t, power, tubesIn);

    // Motion: slow turn + drag momentum + pointer parallax + scroll
    if (!drag) { spinV *= 0.94; spin += spinV; }
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    cell.rotation.y = Math.PI * 1.25;   // stationary, angled so both outlet pipes run sideways
    sep.rotation.y = -t * 0.05;
    camera.position.set(CAM.x, CAM.y + scrollK * 2.2, CAM.z - scrollK * 1.5);
    camera.lookAt(0, 0.1 + scrollK * 0.6, 0);
    const intro = ease((t - 0.2) / 1.6);
    cell.position.y = -0.3 - (1 - intro) * 0.4;

    renderer.render(scene, camera);

    pA.set(0, 2.15, 0).applyMatrix4(cell.matrixWorld); place(tagA, pA);
    const c0 = cathodes[1];
    pC.set(c0.x, 1.5, c0.z).applyMatrix4(cell.matrixWorld); place(tagC, pC);
    // gas labels sit above the outlet, centred, with a leader line down to the pipe
    pH.copy(h2Tube.end).setY(h2Tube.end.y + TUBE_R * 2).applyMatrix4(cell.matrixWorld); placeAbove(tagH, pH);
    pO.copy(o2Tube.end).setY(o2Tube.end.y - TUBE_R * 2).applyMatrix4(cell.matrixWorld); placeBelow(tagO, pO);

    if (!reduce) requestAnimationFrame(frame);
  }
  frame();
  hero.classList.add("has-3d");
  stage.classList.add("ready");
  setTimeout(() => stage.classList.add("live"), reduce ? 0 : 2600);
}
