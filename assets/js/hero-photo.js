// Luri Energy — home page hero: a still picture of the CAMC cell, brought to life.
// A small WebGL shader moves the water, the sun's glow, the mist and the painted bubbles;
// a 2D layer on top adds rising bubbles, turning turbine blades and the hydrogen leaving its pipe.
// Without WebGL, or with "reduce motion" on, the plain picture stays.
(function () {
  var stage = document.getElementById("hero-stage");
  if (!stage) return;
  var hero = stage.closest(".hero"), media = stage.querySelector(".hero-media"), img = media.querySelector("img");
  var glc = media.querySelector(".hero-gl"), c2 = media.querySelector(".hero-fx"), ctx = c2.getContext("2d");
  var root = document.documentElement;
  hero.classList.add("has-3d");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var LITE = innerWidth < 700 || (navigator.hardwareConcurrency || 8) <= 4;

  // Everything below is in the pixels of the original picture (1086 x 1448).
  // The file has extra background: 900 px on its left, 240 px on its right.
  var EXT = 900, PH = 1448;
  var W = 1, H = 1, s = 1, ox = 0, oy = 0, dpr = 1;
  var X = function (x) { return ox + x * s; }, Y = function (y) { return oy + y * s; };

  // ---------- Shader layer
  var VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  var FS = [
    "precision highp float;",
    "uniform sampler2D tex;uniform vec2 res,off;uniform float sc,t;",
    "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
    "float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}",
    "float box(float a,float b,float e,float x){return smoothstep(a-e,a+e,x)*(1.-smoothstep(b-e,b+e,x));}",
    // past the picture's right and bottom edges (opening screen only) the sky and water carry on, mirrored
    "vec3 pic(vec2 p){if(p.x>1326.)p.x=1180.+abs(mod(p.x-1326.,292.)-146.);if(p.y>1447.)p.y=2894.-p.y;return texture2D(tex,vec2((p.x+900.)/2226.,p.y/1448.)).rgb;}",
    "void main(){",
    "  vec2 p=(vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)-off)/sc;",
    // where the painted bubbles sit: above the electrodes, and down both sides of the glass
    "  float mid=1.-smoothstep(56.,72.,abs(p.x-702.));",
    "  float up=box(474.,936.,8.,p.x)*smoothstep(540.,575.,p.y)*(1.-mix(smoothstep(705.,748.,p.y),smoothstep(612.,648.,p.y),mid));",
    "  float sd=(box(476.,508.,5.,p.x)+box(898.,930.,5.,p.x))*box(575.,1130.,20.,p.y);",
    "  float bub=clamp(max(up,sd),0.,1.);",
    // water: ripples get wider and slower towards the viewer
    "  float d=clamp((p.y-1062.)/386.,0.,1.);",
    "  float vessel=box(431.,968.,7.,p.x)*(1.-smoothstep(1312.,1330.,p.y));",
    "  float wat=smoothstep(1085.,1150.,p.y)*(1.-vessel);",
    "  vec2 s1=(p-vec2(355.,1240.))/vec2(95.,85.),s2=(p-vec2(1020.,1240.))/vec2(75.,85.);",   // the splashes hold still
    "  wat*=1.-.92*clamp(exp(-dot(s1,s1)*.9)*1.5+exp(-dot(s2,s2)*.9)*1.5,0.,1.);",
    "  float fy=mix(.34,.085,d);",
    "  float r1=n(vec2(p.x*.012+t*.25,p.y*fy-t*1.5)),r2=n(vec2(p.x*.03-t*.35,p.y*fy*1.9-t*2.2));",
    "  vec2 q=p+wat*vec2((r1-.5)*mix(5.,22.,d)+(r2-.5)*mix(2.,8.,d),(r2-.5)*mix(1.,5.,d));",
    "  vec3 c=pic(q);",
    "  if(bub>.01){",                       // two passes of the picture sliding upwards, cross-faded
    "    float A=36.*bub,k=t*.62,f1=fract(k),f2=fract(k+.5);",
    "    vec3 a=pic(p+vec2(0.,(f1-.5)*A)),b=pic(p+vec2(0.,(f2-.5)*A));",
    "    c=mix(a,b,abs(f1-.5)*2.);",
    "    float l=smoothstep(.45,.95,c.b);c*=1.+l*.22*sin(t*3.+p.y*.05+p.x*.3)*bub;",
    "  }",
    // sunlight glinting on the water
    "  float lum=dot(c,vec3(.3,.5,.2));float sp=n(vec2(p.x*.05+t*.4,p.y*.22-t*1.9));",
    "  c*=1.+wat*(smoothstep(.25,.75,lum)*(sp-.42)*1.1+(r1-.5)*.16);",
    // sun: slow breathing glow
    "  vec2 u=p-vec2(253.,1013.);float g=.5+.5*sin(t*.8);",
    "  float out1=1.-box(436.,962.,6.,p.x)*step(p.y,1330.);",
    "  c+=vec3(1.,.62,.2)*(exp(-dot(u,u)/16000.)*.16+exp(-dot(u,u)/900.)*.2)*g*out1;",
    // mist drifting along the horizon
    "  float m=n(vec2(p.x*.0045-t*.07,p.y*.014))*.65+n(vec2(p.x*.011-t*.13,p.y*.03+t*.05))*.35;",
    "  c+=vec3(.5,.5,.5)*smoothstep(.42,.85,m)*exp(-pow((p.y-1062.)/46.,2.))*.34*out1;",
    // light moving through the liquid
    "  float ins=box(470.,940.,14.,p.x)*box(560.,1170.,20.,p.y);",
    "  c+=vec3(.05,.3,.36)*ins*smoothstep(.45,.9,n(vec2(p.x*.018+t*.3,p.y*.006-t*.35)))*.28;",
    "  gl_FragColor=vec4(c,1.);",
    "}"].join("\n");
  var gl = null, U = {};
  function initGL() {
    gl = glc.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return;
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) {
      var o = gl.createShader(x[0]); gl.shaderSource(o, x[1]); gl.compileShader(o); gl.attachShader(pr, o);
    });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("hero shader:", gl.getProgramInfoLog(pr)); gl = null; return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
      .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    ["res", "off", "sc", "t"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    if (glc._w) return; glc._w = 1;
    glc.addEventListener("webglcontextlost", function (e) { e.preventDefault(); gl = null; glc.style.display = "none"; media.classList.add("nogl"); });
    glc.addEventListener("webglcontextrestored", function () { initGL(); if (gl) { glc.style.display = ""; media.classList.remove("nogl"); img.style.cssText = ""; resize(); render(0); } });
  }

  // ---------- Sprites
  function sprite(size, draw) { var c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size); return c; }
  function bubble(edge, fill, glow) {
    return sprite(64, function (g, n) {
      var r = n / 2, a = g.createRadialGradient(r, r, 0, r, r, r);
      a.addColorStop(0, fill); a.addColorStop(.52, fill); a.addColorStop(.62, edge); a.addColorStop(.72, glow); a.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = a; g.fillRect(0, 0, n, n);
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.arc(r * .76, r * .74, r * .13, 0, 7); g.fill();
    });
  }
  var SP_H = bubble("rgba(150,225,255,.95)", "rgba(40,150,255,.28)", "rgba(30,130,255,.34)");
  var SP_O = bubble("rgba(255,255,255,.95)", "rgba(235,248,255,.22)", "rgba(210,235,245,.22)");
  function blades(color, w0, blur) {      // three blades, drawn once, softened like the picture's background
    return sprite(256, function (g, n) {
      g.translate(n / 2, n / 2); g.filter = "blur(" + blur + "px)"; g.fillStyle = color;
      for (var i = 0; i < 3; i++) {
        g.beginPath(); g.moveTo(-w0, 0); g.quadraticCurveTo(-w0 * 1.1, -40, -w0 * .25, -112); g.lineTo(w0 * .25, -112); g.quadraticCurveTo(w0 * .8, -40, w0, 0); g.fill();
        g.rotate(Math.PI * 2 / 3);
      }
      g.beginPath(); g.arc(0, 0, w0 * 1.6, 0, 7); g.fill();
    });
  }
  var T1 = { x: 1018.8, y: 897, L: 70, img: blades("rgba(52,82,98,.95)", 8, 2.2), v: .55, a: .23, clip: 958 };
  var T2 = { x: 375.5, y: 960.8, L: 44, img: blades("rgba(112,82,52,.8)", 10, 6), v: .72, a: .26, clip: 0 };

  // ---------- Bubbles: twice as much hydrogen as oxygen
  var rnd = function (a, b) { return a + Math.random() * (b - a); }, Q = LITE ? .6 : 1, list = [], i;
  var CX = [541, 603, 799, 864];
  for (i = 0; i < 96 * Q; i++) list.push({ h: 1, x: CX[i % 4], y0: 752, y1: 552, w: 15 });
  for (i = 0; i < 48 * Q; i++) list.push({ h: 0, x: 702, y0: 655, y1: 545, w: 30 });
  for (i = 0; i < 26 * Q; i++) list.push({ h: 1, x: i % 2 ? 492 : 914, y0: 1150, y1: 560, w: 14 });
  list.forEach(function (b) { b.k = Math.random(); b.reset = function () { b.dx = rnd(-1, 1); b.r = rnd(2.2, 6.2); b.v = rnd(52, 96) * (.75 + b.r / 14); b.p = rnd(0, 6.3); }; b.reset(); });
  var out = [];
  for (i = 0; i < 80 * Q; i++) out.push({ h: i % 8 < 5, k: Math.random(), v: rnd(.14, .26), a: rnd(-1, 1), r: rnd(3, 7.5), p: rnd(0, 6.3) });

  // Some hydrogen drifts over to the word "Hydrogen" in the headline, which glows as it arrives
  var word = null, seek = [], next = 1.2, goal = 0, charge = 0, tgt = null;
  function findTarget() {
    tgt = null;
    if (!word) { var e = document.querySelector(".hero h1 .w"); if (e && /^hydrogen$/i.test(e.textContent.trim())) { word = e; e.classList.add("h2w"); } }
    if (!word || !word.parentElement.classList.contains("in")) return;
    var a = stage.getBoundingClientRect(), r = word.getBoundingClientRect(), x = r.left + r.width * .82 - a.left, y = r.top + r.height * .5 - a.top;
    if (x > 0 && y > 0 && x < W && y < H) tgt = { x: x, y: y };
  }
  var blit = function (im, x, y, r, al) { if (al <= 0 || r <= 0) return; ctx.globalAlpha = Math.min(1, al); ctx.drawImage(im, x - r, y - r, r * 2, r * 2); };

  function fx(t, dt) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    [T1, T2].forEach(function (T) {
      ctx.save(); ctx.globalAlpha = 1;
      if (T.clip) { ctx.beginPath(); ctx.rect(X(T.clip), 0, W, H); ctx.clip(); }
      ctx.translate(X(T.x), Y(T.y)); ctx.rotate(T.a + t * T.v);
      var z = T.L / 112 * 256 * s; ctx.drawImage(T.img, -z / 2, -z / 2, z, z); ctx.restore();
    });
    ctx.globalCompositeOperation = "lighter";
    list.forEach(function (b) {
      b.k += b.v * dt / (b.y0 - b.y1);
      if (b.k >= 1) { b.k -= 1; b.reset(); }
      var y = b.y0 + (b.y1 - b.y0) * b.k, spread = b.w * (.35 + .65 * Math.min(1, b.k * 1.6));
      var x = b.x + b.dx * spread + Math.sin(t * 2.6 + b.p + b.k * 9) * 3;
      blit(b.h ? SP_H : SP_O, X(x), Y(y), b.r * (.7 + .5 * b.k) * s * 1.5, Math.min(1, b.k * 9) * Math.min(1, (1 - b.k) * 8) * .85);
    });
    out.forEach(function (b) {               // hydrogen leaves the pipe on the left, oxygen the pipe on the right
      b.k += b.v * dt; if (b.k > 1) { b.k = 0; b.a = rnd(-1, 1); }
      var d = b.h ? -1 : 1, x = (b.h ? 246 : 1158) + d * b.k * 150 + Math.sin(t * 1.7 + b.p) * 5 * b.k, y = (b.h ? 343 : 312) + b.a * (11 + 34 * b.k) - b.k * b.k * 62;
      blit(b.h ? SP_H : SP_O, X(x), Y(y), b.r * s * (1 + .5 * b.k) * 1.4, Math.min(1, b.k * 8) * (1 - b.k) * .9);
    });
    if (!root.classList.contains("loading")) next -= dt;
    if (next < 0) { findTarget(); next = tgt ? rnd(1.1, 1.9) : .3; if (tgt) seek.push({ k: 0, p: rnd(0, 6), r: rnd(5, 8), y: rnd(-9, 9) }); }
    seek = seek.filter(function (b) {
      if (!tgt) return false;
      b.k += dt * .125;   // about 8 seconds to float across
      if (b.k >= 1) { goal = 1; return false; }
      var e = b.k * (.7 + .3 * b.k * (3 - 2 * b.k)), wob = Math.sin(e * Math.PI);
      var x0 = X(238), y0 = Y(343 + b.y);
      blit(SP_H, x0 + (tgt.x - x0) * e, y0 + (tgt.y - y0) * e + Math.sin(t * 1.3 + b.p) * 9 * wob, b.r * s * 1.9, Math.min(1, b.k * 8));
      return true;
    });
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (word) { goal = Math.max(0, goal - dt * .55); charge += (goal - charge) * Math.min(1, dt * (goal > charge ? 10 : 2.2)); word.style.setProperty("--h2", charge.toFixed(3)); }
  }

  // Opening screen: the whole cell in the middle of the screen, leaving room for the logo and the button.
  // After the click the camera eases from there to the hero position, finishing at a standstill.
  var home = null, t0 = 0;
  function camera() {
    var top = Math.max(84, H * .115), bot = Math.max(156, H * .185), room = H - top - bot;
    var k = t0 ? Math.min(1, (performance.now() - t0) / (window.__luriGlide || 2400)) : 0;
    var e = k * k * k * (k * (k * 6 - 15) + 10);
    var s0 = Math.min(room / 1070, W * .84 / 914), cx = W / 2, cy = top + room / 2;
    s = s0 * Math.pow(home.s / s0, e);
    ox = cx + (home.ox + 702 * home.s - cx) * e - 702 * s;
    oy = cy + (home.oy + 805 * home.s - cy) * e - 805 * s;
    if (!gl) img.style.cssText = "right:auto;bottom:auto;height:" + PH * s + "px;left:" + (ox - EXT * s) + "px;top:" + oy + "px;" +
      ["right", "bottom", "top"].map(function (d) { return "linear-gradient(to " + d + ",#000 " + (72 + 28 * e) + "%,rgba(0,0,0," + e + "))"; }).join().replace(/^/, "mask-image:") + ";mask-composite:intersect";   // soft edges
  }
  addEventListener("luri:enter", function () { t0 = performance.now(); });
  addEventListener("luri:done", function () { img.style.cssText = ""; resize(); render(0); });   // same picture, now in the page itself

  // The style sheet places the picture; the moving layers read its position, so they always line up
  function resize() {
    var intro = root.classList.contains("loading");
    if (intro) {                             // where the picture will sit in the hero, in screen pixels
      img.style.cssText = ""; media.style.position = "absolute";
      var r = stage.getBoundingClientRect(), hs = img.offsetHeight / PH;
      home = { s: hs, ox: r.left + img.offsetLeft + EXT * hs, oy: r.top + img.offsetTop };
      media.style.position = "";
      var bar = document.querySelector(".site-header"); if (bar) hero.style.setProperty("--bar", bar.offsetHeight + "px");
    }
    W = media.offsetWidth; H = media.offsetHeight; if (!W || !H) return;
    if (intro) camera(); else { s = img.offsetHeight / PH; ox = img.offsetLeft + EXT * s; oy = img.offsetTop; }
    dpr = Math.min(devicePixelRatio || 1, LITE ? 1.5 : 2);
    var gd = Math.min(dpr, 1.5); glc._d = gd;
    [[c2, dpr], [glc, gd]].forEach(function (c) {       // resizing clears a canvas, so only when the size really changed
      var w = Math.round(W * c[1]), h = Math.round(H * c[1]); if (c[0].width !== w) c[0].width = w; if (c[0].height !== h) c[0].height = h;
    });
    if (intro) return;
    stage.style.setProperty("--h2x", X(290) + "px"); stage.style.setProperty("--h2y", Y(322) + "px");
    stage.style.setProperty("--capx", X(95) + "px");
    stage.style.setProperty("--o2x", X(1095) + "px"); stage.style.setProperty("--o2y", Y(290) + "px");
  }
  var visible = true, last = 0, time = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var intro = root.classList.contains("loading");
    if (!(visible || intro) || document.hidden || !W) return;
    if (intro) camera();
    render(dt);
  }
  function render(dt) {
    time += dt;
    if (gl) {
      gl.viewport(0, 0, glc.width, glc.height);
      gl.uniform2f(U.res, glc.width, glc.height); gl.uniform2f(U.off, ox * glc._d, oy * glc._d);
      gl.uniform1f(U.sc, s * glc._d); gl.uniform1f(U.t, time); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    fx(time, dt);
  }
  function start() {
    initGL(); if (!gl) media.classList.add("nogl");
    resize();
    var ro = new ResizeObserver(function () { if (media.offsetWidth !== W || media.offsetHeight !== H || root.classList.contains("loading")) { resize(); render(0); } }); ro.observe(stage); ro.observe(media);
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(stage);
    stage.classList.add("ready", "live");
    requestAnimationFrame(frame);
    dispatchEvent(new Event("luri:hero"));
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });
})();
