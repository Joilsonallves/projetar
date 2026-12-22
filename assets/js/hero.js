/**
 * PROJETAR — hero.js
 * Escultura geométrica abstrata (pilha de placas torcidas) renderizada em WebGL
 * via ray marching. Sem bibliotecas. Se o WebGL não estiver disponível, ou em
 * caso de erro, permanece a ilustração SVG estática (hero-fallback.svg).
 * Respeita prefers-reduced-motion (renderiza um único quadro) e pausa fora da tela.
 */
(function () {
  "use strict";

  var art = document.querySelector(".hero__art");
  var canvas = document.getElementById("hero-canvas");
  if (!art || !canvas) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gl;
  try {
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  } catch (e) { gl = null; }
  if (!gl) return;

  var VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

  var FRAG = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 uRes; uniform float uTime; uniform vec2 uMouse;",
    "const float SP = 0.15;",
    "mat2 rot(float a){ float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }",
    "float sdRBox(vec3 p, vec3 b, float r){ vec3 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r; }",
    "float slab(vec3 p, float id){",
    "  float k = id / 6.0;",
    "  float w = 0.80 * (1.0 - 0.55 * k * k);",
    "  float a = id * 0.30 + sin(uTime * 0.6 + id * 0.55) * 0.22;",
    "  vec3 q = p; q.y -= id * SP;",
    "  q.xz = rot(a) * q.xz;",
    "  return sdRBox(q, vec3(w, 0.028, w), 0.035);",
    "}",
    "float map(vec3 p){",
    "  p.xz = rot(uTime * 0.12 + uMouse.x * 0.9) * p.xz;",
    "  p.yz = rot(0.55 + uMouse.y * 0.35) * p.yz;",
    "  float id = clamp(floor(p.y / SP + 0.5), -6.0, 6.0);",
    "  float d = 1e5;",
    "  for (int i = -1; i <= 1; i++) { d = min(d, slab(p, clamp(id + float(i), -6.0, 6.0))); }",
    "  return d;",
    "}",
    "vec3 calcNormal(vec3 p){",
    "  vec2 e = vec2(1.0, -1.0) * 0.0025;",
    "  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) + e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));",
    "}",
    "vec3 env(vec3 r){",
    "  float h = r.y * 0.5 + 0.5;",
    "  vec3 c = mix(vec3(0.05, 0.03, 0.11), vec3(0.34, 0.24, 0.58), smoothstep(0.1, 1.0, h));",
    "  c += vec3(0.66, 0.55, 0.86) * pow(max(dot(r, normalize(vec3(-0.5, 0.75, 0.45))), 0.0), 18.0) * 1.3;",
    "  c += vec3(0.30, 0.13, 0.55) * pow(max(dot(r, normalize(vec3(0.75, -0.15, -0.35))), 0.0), 6.0);",
    "  c += vec3(0.46, 0.36, 0.70) * pow(max(dot(r, normalize(vec3(0.2, 0.1, 0.95))), 0.0), 14.0) * 0.45;",
    "  return c;",
    "}",
    "void main(){",
    "  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 2.0;",
    "  vec3 ro = vec3(0.0, 0.0, 4.0);",
    "  vec3 rd = normalize(vec3(uv, -2.6));",
    "  float t = 2.6, minD = 1e5, tm = t;",
    "  for (int i = 0; i < 72; i++){",
    "    float d = map(ro + rd * t);",
    "    if (d < minD){ minD = d; tm = t; }",
    "    if (d < 0.0015) break;",
    "    t += d * 0.9;",
    "    if (t > 5.6) break;",
    "  }",
    "  float px = tm * 2.0 / (uRes.y * 2.6);",
    "  float cov = 1.0 - smoothstep(0.0, px * 1.4, minD);",
    "  vec3 col = vec3(0.0);",
    "  if (cov > 0.0){",
    "    vec3 p = ro + rd * tm;",
    "    vec3 n = calcNormal(p);",
    "    vec3 r = reflect(rd, n);",
    "    float fres = pow(1.0 - max(dot(n, -rd), 0.0), 3.0);",
    "    float ao = clamp(map(p + n * 0.1) / 0.1, 0.0, 1.0);",
    "    col = vec3(0.10, 0.045, 0.20) + env(r) * (0.55 + 0.9 * fres);",
    "    col += vec3(0.66, 0.55, 0.86) * fres * 0.5;",
    "    col *= 0.42 + 0.58 * ao;",
    "    col = pow(col, vec3(0.92));",
    "  }",
    "  float vig = smoothstep(1.0, 0.45, length(uv));",
    "  float g = exp(-minD * 4.0) * 0.30 * vig;",
    "  vec3 glowCol = vec3(0.42, 0.24, 0.80);",
    "  vec3 rgb = col * cov + glowCol * g * (1.0 - cov);",
    "  float a = cov + g * (1.0 - cov);",
    "  float dn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 255.0;",
    "  gl_FragColor = vec4(rgb + dn * a, a);",
    "}"
  ].join("\n");

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      if (window.console) console.warn("[PROJETAR] shader:", gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;

  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, "uRes");
  var uTime = gl.getUniformLocation(prog, "uTime");
  var uMouse = gl.getUniformLocation(prog, "uMouse");

  var quality = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.25 : 1.5);
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  var running = false, visible = true, raf = 0, ready = false;
  var t0 = performance.now(), frames = 0, acc = 0, last = 0;

  function resize() {
    var w = Math.max(2, Math.round(canvas.clientWidth * quality));
    var h = Math.max(2, Math.round(canvas.clientHeight * quality));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function draw(time) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, time);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!ready) { ready = true; art.classList.add("is-3d"); }
  }

  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    var dt = now - last; last = now;
    // Qualidade adaptativa: reduz a resolução se o dispositivo estiver lento
    if (dt > 0 && dt < 500) { acc += dt; frames++; }
    if (frames >= 40) {
      if (acc / frames > 26 && quality > 0.65) { quality *= 0.8; resize(); }
      frames = 0; acc = 0;
    }
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    draw((now - t0) / 1000 + 2.0);
  }

  function start() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function sync() { if (visible && !document.hidden) start(); else stop(); }

  resize();
  draw(2.0); // primeiro quadro (também é o único quando há movimento reduzido)

  if ("ResizeObserver" in window) {
    new ResizeObserver(function () { resize(); if (!running) draw(2.0); }).observe(canvas);
  } else {
    window.addEventListener("resize", function () { resize(); if (!running) draw(2.0); });
  }

  if (!reduce) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }, { threshold: 0.01 }).observe(art);
    }
    document.addEventListener("visibilitychange", sync);
    art.addEventListener("pointermove", function (e) {
      var r = art.getBoundingClientRect();
      mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    art.addEventListener("pointerleave", function () { mouse.tx = 0; mouse.ty = 0; });
    sync();
  }

  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault(); stop(); art.classList.remove("is-3d");
  });
})();
