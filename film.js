/* Stela · des★ela — o zootropo: os quadros dos vídeos giram em espiral e o da frente ganha vida.
   app.js chama Film.update() a cada quadro e usa Film.tint / Film.au para colorir e mover o fundo. */
window.Film = (() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOUCH = matchMedia('(hover: none)').matches;
const SAVE = !!(navigator.connection && navigator.connection.saveData);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const k = (dt, r) => 1 - Math.exp(-dt * r);

/* ------------------------------------------------ data */
const CLIPS = [
  { id: 'vender', verb: 'vender.', font: 'g8', dur: 54.2 },
  { id: 'contar', verb: 'contar.', font: 'fr', dur: 158.99 },
  { id: 'convidar', verb: 'convidar.', font: 'is', dur: 47.7 },
  { id: 'emocionar', verb: 'emocionar.', font: 'br', dur: 58.06 },
];
const COLS = 8, ROWS = 5, F = COLS * ROWS, ALL = F * CLIPS.length;
const ENV = window.__ENV || {}, A64 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
CLIPS.forEach(c => { c.env = [...(ENV[c.id] || '0')].map(ch => A64.indexOf(ch) / 63); c.col = ((window.__COL || {})[c.id] || '').match(/.{6}/g)?.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)); c.tex = null; });

/* ------------------------------------------------ dom */
const root = $('.ch-video'), cv = $('.film'), hit = $('.film__hit'), reel = $('.reel'), rc = $('.reel__cv');
const infos = $$('.film__info'), jumps = $$('.reel__jump'), tcNow = $('.film__tc b'), tcAll = $('.film__tc i');
const bPlay = $('.film__play'), bSound = $('.film__sound'), bClose = $('.film__close');
const verbs = $('.film__verbs');
CLIPS.forEach((c, i) => {
  const v = document.createElement('span'); v.className = 'verb ' + c.font; v.setAttribute('aria-hidden', 'true');
  [...c.verb].forEach((ch, j) => { const s = document.createElement('span'); s.textContent = ch; s.style.setProperty('--d', j * 28 + 'ms'); v.appendChild(s); });
  verbs.appendChild(v); c.vEl = v;
  const el = document.createElement('video');
  el.muted = true; el.playsInline = true; el.setAttribute('playsinline', ''); el.preload = 'none';
  el.addEventListener('ended', () => { if (i === clip) glide((Math.floor(pos / F) + 1) * F + .02, 5); });
  // the long one also exists in AV1 (sharper at the same size); anything that refuses it falls back to H.264
  c.av1 = c.id === 'contar' && el.canPlayType('video/mp4; codecs="av01.0.05M.08"') === 'probably';
  el.addEventListener('error', () => { if (c.av1) { c.av1 = false; c.busy = false; el.removeAttribute('src'); if (i === clip) wake(c); } });
  c.v = el; c.fresh = true;
  if (el.requestVideoFrameCallback) { const tick = () => { c.fresh = true; el.requestVideoFrameCallback(tick); }; el.requestVideoFrameCallback(tick); c.rvfc = true; }
});

/* ------------------------------------------------ state */
let pos = 0, base = 0, lastBase = null, target = null, gRate = 6, vel = 0, moveT = -9;   // pos: frames, unbounded (the ring is endless)
let clip = -1, playing = false, wantPause = RM || SAVE, sound = false, blocked = false;
let mixV = 0, mixA = 0, tp = 1, dirT = 1, cine = 0, cineOn = false, loaded = false, vis = 0, au = 0, intro = 0;
let tiltX = 0, tiltY = 0, mX = 0, mY = 0, W = 0, H = 0, dpr = 1, dragging = false, moved = 0;
const tint = [.98, .69, 0], out = { tint, au: 0, k: 0, update, clips: CLIPS, get cine() { return cineOn; }, get dark() { return cine; } };
let mon = { x: 0, y: 0, w: 100, h: 178 };

/* ------------------------------------------------ webgl */
let gl = null, P1, P2, P3, U1, U2, U3, bufR, bufM, bufH, vTex = [], vi = 0, vReady = -1;
try { const o = { alpha: true, antialias: true, premultipliedAlpha: true }; gl = cv.getContext('webgl2', o) || cv.getContext('webgl', o); } catch (e) { gl = null; }
const GL2 = gl && window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext;

const VS1 = `attribute vec4 p; attribute vec4 u; attribute vec4 m; varying vec4 vU; varying vec4 vM;
void main(){ gl_Position = vec4(p.xy * p.w, 0., p.w); vU = u; vM = m; }`;
// u: local uv + atlas cell · m: clip id, light, alpha, edge softness
const FS1 = `precision highp float; varying vec4 vU; varying vec4 vM; uniform sampler2D t0,t1,t2,t3; uniform vec3 fog;
void main(){
  vec2 uv = clamp(vU.xy, .02, .98), st = (floor(vU.zw + .5) + uv) / vec2(${COLS}., ${ROWS}.);
  vec3 c = vM.x < .5 ? texture2D(t0, st).rgb : vM.x < 1.5 ? texture2D(t1, st).rgb : vM.x < 2.5 ? texture2D(t2, st).rgb : texture2D(t3, st).rgb;
  vec2 q = abs(vU.xy - .5) * vec2(.5625, 1.) - vec2(.28125, .5) + .045;
  float d = length(max(q, 0.)) - .045, a = (1. - smoothstep(-vM.w, vM.w * .2, d)) * vM.z;
  c = mix(fog, c, vM.y);
  gl_FragColor = vec4(c * a, a);
}`;
const VS2 = `attribute vec4 p; attribute vec2 u; varying vec2 vU; void main(){ gl_Position = vec4(p.xy * p.w, 0., p.w); vU = u; }`;
const FS2 = `precision highp float; varying vec2 vU;
uniform sampler2D tA, tB, vA, vB; uniform vec2 cA, b0, b1; uniform float bm, mA, mB, p, kind, vel, t, dir, soft, rad;
vec3 cell(sampler2D s, vec2 c, vec2 uv){ return texture2D(s, (c + clamp(uv, .012, .988)) / vec2(${COLS}., ${ROWS}.)).rgb; }
vec3 A(vec2 uv){ return mix(cell(tA, cA, uv), texture2D(vA, clamp(uv, .002, .998)).rgb, mA); }
vec3 B(vec2 uv){ return mix(mix(cell(tB, b0, uv), cell(tB, b1, uv), bm), texture2D(vB, clamp(uv, .002, .998)).rgb, mB); }
float h1(float n){ return fract(sin(n * 91.7) * 43758.5); }
vec3 scene(vec2 uv){
  if (p >= 1.) return B(uv);
  float e = p * p * (3. - 2. * p), bump = sin(p * 3.14159);
  if (kind < .5) {                                   // chicote: a câmera varre para o próximo plano
    vec3 c = vec3(0.);
    float j = h1(dot(gl_FragCoord.xy, vec2(.0713, .0391)));
    for (int i = 0; i < 14; i++) { float y = uv.y + dir * (e + ((float(i) + j) / 14. - .5) * .34 * bump); c += (dir * (y - uv.y) + (dir > 0. ? uv.y : 1. - uv.y)) < 1. ? A(vec2(uv.x, y)) : B(vec2(uv.x, y - dir)); }
    return c / 14.;
  }
  if (kind < 1.5) {                                  // estrela da des★ela abrindo
    vec2 q = abs(uv - .5) * vec2(.5625, 1.); float s = sqrt(q.x + .0004) + sqrt(q.y + .0004), r = e * 1.45;
    vec3 a = A((uv - .5) * (1. - .12 * e) + .5), b = B((uv - .5) * (1.18 - .18 * e) + .5);
    float w = smoothstep(r + .012, r - .012, s), rim = exp(-abs(s - r) * 16.) * bump;
    return mix(a, b, w) + vec3(1., .72, .12) * rim * 1.1;
  }
  if (kind < 2.5) {                                  // fatias que deslizam e se encaixam
    float n = floor(uv.y * 11.), r = h1(n + 3.), q = clamp(p * 1.7 - r * .7, 0., 1.); q = 1. - pow(1. - q, 3.);
    float sd = mod(n, 2.) < 1. ? 1. : -1., x = uv.x + sd * q;
    return (x > 1. || x < 0.) ? B(vec2(x - sd, uv.y)) : A(vec2(x, uv.y));
  }
  vec3 c = vec3(0.);                                 // vazamento de luz: tudo aquece, desfoca e volta
  for (int i = 0; i < 8; i++) { float g = float(i) * .785; vec2 o = vec2(cos(g), sin(g)) * vec2(1., .5625) * bump * .035; c += mix(A(uv + o), B(uv + o), e); }
  c /= 8.; float leak = smoothstep(.75, 0., length((uv - vec2(1.2 - p * 1.5, .35 + .3 * p)) * vec2(1., .8)));
  return c + (vec3(.85, .46, .16) * leak + vec3(.16, .09, .04)) * bump * bump;
}
void main(){
  vec2 uv = vU; float v = clamp(vel, -1., 1.), av = abs(v);
  uv.x += sin(uv.y * 5. + t * 9.) * av * .012;
  vec2 s = vec2(v * .022, 0.);
  vec3 c = (av < .01 || p < 1.) ? scene(uv) : vec3(scene(uv + s).r, scene(uv).g, scene(uv - s).b);
  vec2 q = abs(vU - .5) * vec2(.5625, 1.) - vec2(.28125, .5) + rad;
  float a = 1. - smoothstep(-soft, soft * .2, length(max(q, 0.)) - rad);
  gl_FragColor = vec4(c * a, a);
}`;
// the light the scene throws into the room
const VS3 = `attribute vec2 p; varying vec2 vP; uniform vec4 box; void main(){ vP = p; gl_Position = vec4(box.xy + p * box.zw, 0., 1.); }`;
const FS3 = `precision highp float; varying vec2 vP; uniform vec3 c; uniform float k;
void main(){ float a = pow(max(0., 1. - length(vP)), 1.7) * k; a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9, 78.2))) * 43758.5) - .5) / 160. * step(.004, a); gl_FragColor = vec4(c * a, a); }`;
function program(vs, fs, names) {
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  const u = {}; names.forEach(n => u[n] = gl.getUniformLocation(p, n)); return [p, u];
}
function blank(px) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(px || [42, 0, 73, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t;
}
function setupGL() {
  [P1, U1] = program(VS1, FS1, ['t0', 't1', 't2', 't3', 'fog']);
  [P2, U2] = program(VS2, FS2, ['tA', 'tB', 'vA', 'vB', 'cA', 'b0', 'b1', 'bm', 'mA', 'mB', 'p', 'kind', 'vel', 't', 'dir', 'soft', 'rad']);
  [P3, U3] = program(VS3, FS3, ['box', 'c', 'k']); bufH = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufH); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  bufR = gl.createBuffer(); bufM = gl.createBuffer(); vTex = [blank(), blank()]; CLIPS.forEach(c => { c.tex = blank(); if (c.img) upload(c); });
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
}
function upload(c) {
  if (!gl) return;
  gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c.img);
  if (GL2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
}
function warm() {
  gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, 1, 1); const z = new Float32Array(72 * 4);
  [[P1, bufR], [P2, bufM], [P3, bufH]].forEach(([p, b], i) => { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (i < 2) gl.bufferData(gl.ARRAY_BUFFER, z, gl.DYNAMIC_DRAW);
    for (let l = 0; l < gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); l++) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); for (let l = 0; l < 3; l++) gl.disableVertexAttribArray(l); });
  gl.disable(gl.SCISSOR_TEST);
}
if (gl) { try { setupGL(); warm(); } catch (e) { console.warn(e); gl = null; } }
if (!gl) root.classList.add('nogl');
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); gl && (cv.__lost = true); });
cv.addEventListener('webglcontextrestored', () => { cv.__lost = false; vReady = -1; mixV = 0; setupGL(); });

/* frame sheets */
function load() {
  if (loaded || !gl) return; loaded = true;
  // one sheet after the other, decoded off the main thread so the journey never stutters
  const next = async i => {
    const c = CLIPS[i]; if (!c) return;
    try {
      const b = await (await fetch(`vid/${c.id}.webp`)).blob();
      c.img = window.createImageBitmap ? await createImageBitmap(b) : await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(b); });
      requestAnimationFrame(() => upload(c));
    } catch (e) { console.warn(e); }
    setTimeout(next, 160, i + 1);
  };
  next(0);
}
function wake(c) { if (!c.v.src) { c.v.src = `vid/${c.id}${c.av1 ? '_av1' : ''}.mp4`; c.v.load(); } }

/* ------------------------------------------------ playback */
function setPlaying(on) {
  if (on === playing) return; playing = on; root.classList.toggle('playing', on);
}
function stop() { CLIPS.forEach(c => { if (!c.v.paused) c.v.pause(); c.busy = false; }); setPlaying(false); }
function begin() {
  const c = CLIPS[clip], v = c.v; if (c.busy || playing) return;
  wake(c); c.busy = true; v.muted = !sound;
  const t0 = clamp(mod(pos, F) / F * c.dur, 0, c.dur - .15);
  const run = () => {
    if (!c.busy) return;
    v.play().then(() => { if (!c.busy) { v.pause(); return; } vReady = -1; blocked = false; setPlaying(true); ui(); })
      .catch(() => { c.busy = false; if (!v.muted) { sound = false; ui(); } else { blocked = true; wantPause = true; ui(); } });
  };
  const seek = () => { if (!c.busy) return; if (Math.abs(v.currentTime - t0) < .08) return run(); v.addEventListener('seeked', run, { once: true }); v.currentTime = t0; };
  v.readyState >= 1 ? seek() : v.addEventListener('loadedmetadata', seek, { once: true });
}
function glide(p, rate = 6) { target = p; gRate = rate; stop(); }
function jump(i) {                                     // always the short way round the ring
  const at = cineOn ? .02 : .5 / CLIPS[i].dur * F;                   // muted: skip a possible fade-in from black
  const d = mod(i * F + at - pos + ALL / 2 - 12, ALL) - ALL / 2 + 12; glide(pos + d, 3.4); if (blocked) blocked = false; wantPause = RM && !cineOn; ui();
}
function skip(s) { glide(pos + s / CLIPS[clip].dur * F, 9); }
function toggle() { if (playing || (!wantPause && CLIPS[clip].busy)) { wantPause = true; stop(); } else { wantPause = false; blocked = false; moveT = -9; } ui(); }
function setSound(on) { sound = on; CLIPS[clip].v.muted = !on; ui(); }
function ui() {
  bPlay.setAttribute('aria-label', wantPause ? 'Tocar vídeo' : 'Pausar vídeo'); bPlay.dataset.tag = wantPause ? 'tocar' : 'pausar'; root.classList.toggle('paused', wantPause);
  bSound.setAttribute('aria-label', sound ? 'Desligar o som' : 'Ligar o som'); bSound.dataset.tag = sound ? 'silenciar' : 'ligar som'; bSound.setAttribute('aria-pressed', sound); root.classList.toggle('sound', sound);
}
function openCine() {
  if (cineOn) return; cineOn = true; sound = true; wantPause = false; blocked = false; moveT = -9;
  CLIPS[clip].v.muted = false; if (!playing) { CLIPS[clip].busy = false; begin(); }
  document.body.classList.add('cine'); document.body.style.overflow = 'hidden'; $$('.top,.rail').forEach(e => e.inert = true);
  bClose.hidden = false; hit.setAttribute('aria-label', 'Pausar ou tocar'); hit.dataset.tag = 'pausar'; ui(); bClose.focus({ preventScroll: true });
}
function closeCine() {
  if (!cineOn) return; cineOn = false; setSound(false);
  document.body.classList.remove('cine'); document.body.style.overflow = ''; $$('.top,.rail').forEach(e => e.inert = false);
  bClose.hidden = true; hit.setAttribute('aria-label', 'Assistir com som, em tela cheia'); hit.dataset.tag = 'assistir com som'; hit.focus({ preventScroll: true });
  if (RM || SAVE) { wantPause = true; stop(); ui(); }
}
out.close = closeCine;

bPlay.addEventListener('click', toggle);
bSound.addEventListener('click', () => { if (!sound && wantPause) { wantPause = false; blocked = false; moveT = -9; } setSound(!sound); });
bClose.addEventListener('click', closeCine);
$('.film__watch').addEventListener('click', openCine);
hit.addEventListener('click', () => { if (Math.abs(moved) > 6) return; cineOn ? toggle() : openCine(); });
jumps.forEach((b, i) => b.addEventListener('click', () => jump(i)));
addEventListener('keydown', e => {
  if (vis < .6 || e.ctrlKey || e.metaKey || e.altKey || !$('.proj').hidden || !$('.pull').hidden) return;
  const key = e.key.toLowerCase(), onReel = document.activeElement === reel;
  if (key === 'k' || (key === ' ' && cineOn && document.activeElement.tagName !== 'BUTTON')) { e.preventDefault(); toggle(); }
  else if (key === 'j' || (e.key === 'ArrowLeft' && (cineOn || onReel))) { e.preventDefault(); skip(-5); }
  else if (key === 'l' || (e.key === 'ArrowRight' && (cineOn || onReel))) { e.preventDefault(); skip(5); }
  else if (key === 'm') setSound(!sound);
  else if (e.key === 'Escape' && cineOn) closeCine();
});

/* drag the ring (anywhere on the stage) or the soundtrack below */
let dx0 = 0, dp0 = 0, dv = 0, dl = 0, dtm = 0, mode = '';
const reelPos = x => { const r = rc.getBoundingClientRect(), n = CLIPS.length, g = gapR(), w = (r.width - g * (n - 1)) / n, u = clamp(x - r.left, 0, r.width - .01), i = Math.min(n - 1, Math.floor(u / (w + g))); return i * F + clamp((u - i * (w + g)) / w, 0, .999) * F; };
root.addEventListener('pointerdown', e => {
  if (e.button || e.target.closest('.film__ctl,.reel__jump,.film__close,.film__watch')) return;
  mode = e.target.closest('.reel') ? 'reel' : 'ring'; if (mode === 'ring' && cineOn && !e.target.closest('.film__hit')) { closeCine(); return; }
  dragging = true; moved = 0; dx0 = dl = e.clientX; dp0 = pos; dv = 0; dtm = performance.now();
  if (mode === 'reel') { const p = reelPos(e.clientX); glide(pos + (mod(p - pos + ALL / 2, ALL) - ALL / 2), 12); }
});
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mX = e.clientX / innerWidth * 2 - 1; mY = e.clientY / innerHeight * 2 - 1; }
  if (!dragging) return; moved = e.clientX - dx0; const n = performance.now(); dv = lerp(dv, (e.clientX - dl) / Math.max(8, n - dtm), .4); dl = e.clientX; dtm = n;
  if (mode === 'reel') { const p = reelPos(e.clientX); target = pos + (mod(p - pos + ALL / 2, ALL) - ALL / 2); }
  else if (Math.abs(moved) > 6) { if (playing || CLIPS[clip].busy) stop(); glide(dp0 - moved / 46, 16); root.classList.add('drag'); }
});
const drop = e => { if (!dragging) return; dragging = false; root.classList.remove('drag'); if (mode === 'ring' && Math.abs(moved) > 6 && e.type !== 'pointercancel') glide(pos - clamp(dv, -3, 3) * 9, 3.2); };
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

/* ------------------------------------------------ layout */
function size() {
  W = innerWidth; H = root.offsetHeight || innerHeight; dpr = Math.min(devicePixelRatio || 1, W < 1000 ? 2 : 1.75);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (gl) gl.viewport(0, 0, cv.width, cv.height);
  rc.width = Math.round(rc.clientWidth * dpr); rc.height = Math.round(rc.clientHeight * dpr);
}
addEventListener('resize', size); size();
const gapR = () => (W < 1000 ? 8 : 14);

/* ------------------------------------------------ one frame */
const quad = [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [-1, 1, 0, 1], [1, -1, 1, 0], [1, 1, 1, 1]];
const MAXC = 96, data = new Float32Array(MAXC * 6 * 12), order = [];
let clipT = 0, shownS = -1;

function setClip(n) {
  const first = clip < 0; dirT = first ? 1 : (mod(n - clip, CLIPS.length) <= 2 ? 1 : -1);
  if (!first) { out.prev = clip; out.prevCell = Math.round(mod(lastPos, F)) % F; CLIPS[clip].busy = false; if (!CLIPS[clip].v.paused) CLIPS[clip].v.pause(); setPlaying(false); vi ^= 1; mixA = mixV; tp = RM ? 1 : 0; }
  mixV = 0; vReady = -1; clip = n;
  CLIPS.forEach((c, i) => { c.vEl.classList.toggle('on', i === n); c.vEl.classList.toggle('was', !first && i === out.prev); });
  infos.forEach((el, i) => { el.classList.toggle('on', i === n); el.setAttribute('aria-hidden', i !== n); });
  jumps.forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-current', i === n); });
  verbs.setAttribute('aria-label', CLIPS[n].verb); tcAll.textContent = tc(CLIPS[n].dur); wake(CLIPS[n]);
}
const tc = s => String(s / 60 | 0).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
let lastPos = 0;

function update(dt, c, v, now) {
  vis = v; if (c > -1.1) load();
  out.k = v; if (v < .01) { if (playing || (clip >= 0 && CLIPS[clip].busy)) stop(); if (sound) { sound = false; ui(); } lastBase = null; intro = 0; out.au = au = 0; return; }
  if (W !== innerWidth || Math.abs(H - root.offsetHeight) > 1) size();

  /* 1 · where the reel is: scroll moves it, playing carries it, dragging spins it */
  base = clamp((c - .12) / .7) * (ALL - .5); lastPos = pos;
  if (lastBase === null) { lastBase = base; pos = base; lastPos = pos; target = null; }
  const d = cineOn ? 0 : base - lastBase; lastBase = base;
  if (Math.abs(d) > (target !== null ? .7 : playing ? .15 : .02)) {                    // the tail of a scroll must not cancel a click on a clip
    moveT = now; target = null; if (playing || CLIPS[clip < 0 ? 0 : clip].busy) stop();
    pos += d; const err = mod(base - pos + ALL / 2, ALL) - ALL / 2; pos += Math.sign(err) * Math.min(Math.abs(err), Math.abs(d) * .6);
  } else if (target !== null) {
    pos += (target - pos) * (RM ? 1 : k(dt, gRate)); moveT = now;
    if (Math.abs(target - pos) < .03 && !dragging) { pos = target; target = null; moveT = now - .25; }
  } else if (playing) {
    const cl = CLIPS[clip]; pos = Math.floor(pos / F) * F + Math.min(cl.v.currentTime / cl.dur, .9999) * F;
  }
  const n = Math.floor(mod(pos, ALL) / F); if (n !== clip) setClip(n);
  const cl = CLIPS[clip], loc = mod(pos, F);
  const rate = (pos - lastPos) / Math.max(dt, .001); vel = lerp(vel, playing || RM ? 0 : clamp(rate / 90, -1, 1), k(dt, 9));
  if (!playing && !wantPause && !dragging && target === null && v > .6 && now - moveT > .32 && !document.hidden) begin();
  if (playing && v < .45) stop();
  if (v > .5 && cl.v.src && loc > F * .7) wake(CLIPS[(clip + 1) % CLIPS.length]);

  /* 2 · light and sound of the scene */
  const col = cl.col ? cl.col[Math.min(F - 1, loc | 0)] : tint; for (let i = 0; i < 3; i++) tint[i] = lerp(tint[i], col[i], k(dt, 2.6));
  const e = loc / F * cl.env.length, e0 = cl.env[e | 0] || 0, e1 = cl.env[(e | 0) + 1] || 0;
  au = lerp(au, playing ? lerp(e0, e1, e % 1) : Math.min(.5, Math.abs(vel)), k(dt, 11)); out.au = au;
  mixV = lerp(mixV, playing && vReady === clip ? 1 : (playing || target === null && Math.abs(vel) < .02 && now - moveT > .3 ? mixV : 0), k(dt, playing ? 9 : 14)); if (mixV < .004) mixV = 0;
  tp = Math.min(1, tp + dt / .85); cine = lerp(cine, cineOn ? 1 : 0, RM ? 1 : k(dt, 5)); if (cine < .001) cine = 0;
  intro = lerp(intro, 1, RM ? 1 : k(dt, 2.2));

  /* 3 · monitor */
  const mob = W < 1000, short = H < 700;
  const h0 = mob ? Math.min(H * (short ? .43 : .455), W * .74 / .5625) : H * .64, cx0 = mob ? W * .5 : W * .655, cy0 = mob ? H * (short ? .47 : .447) : H * .445;
  const h1 = Math.min(mob ? H - 76 - 178 : H * .78, W * .9 / .5625), cy1 = mob ? 76 + (H - 76 - 178) / 2 : H * .43;
  const mh = lerp(h0, h1, cine), mw = mh * .5625, cx = lerp(cx0, W / 2, cine), cy = lerp(cy0, cy1, cine);
  tiltY = lerp(tiltY, TOUCH ? Math.sin(now * .6) * .09 : (mX - (cx / W * 2 - 1)) * .16 * (1 - cine * .8), k(dt, 5)); tiltX = lerp(tiltX, TOUCH ? 0 : -mY * .09 * (1 - cine * .8), k(dt, 5));
  mon = { x: cx - mw / 2, y: cy - mh / 2, w: mw, h: mh };
  hit.style.cssText = `width:${mw.toFixed(1)}px;height:${mh.toFixed(1)}px;transform:translate(${mon.x.toFixed(1)}px,${mon.y.toFixed(1)}px)`;
  if (gl && !cv.__lost) draw(now, cl, loc, mob, cx, cy, mw, mh);
  drawReel(cl, loc, now);
  const s = Math.floor(loc / F * cl.dur); if (s !== shownS) { shownS = s; tcNow.textContent = tc(s); reel.setAttribute('aria-valuenow', Math.round(mod(pos, ALL) / ALL * 100)); reel.setAttribute('aria-valuetext', `${cl.id}, ${tc(s)} de ${tc(cl.dur)}`); }
}

function draw(now, cl, loc, mob, cx, cy, mw, mh) {
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  const X = x => x / W * 2 - 1, Y = y => 1 - y / H * 2;
  const hs = mh * (.98 + au * .1); gl.useProgram(P3); for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
  const l3 = gl.getAttribLocation(P3, 'p'); gl.enableVertexAttribArray(l3); gl.bindBuffer(gl.ARRAY_BUFFER, bufH); gl.vertexAttribPointer(l3, 2, gl.FLOAT, false, 0, 0);
  gl.uniform4f(U3.box, X(cx), Y(cy), hs * 2 / W, hs * 2 / H); gl.uniform3f(U3.c, tint[0], tint[1], tint[2]); gl.uniform1f(U3.k, .42 + au * .3); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  /* ring: a cylinder wound with the real frames */
  const grow = 1 + (1 - intro) * 1.1 + cine * .95 + Math.abs(vel) * .1;
  const R0 = mob ? W * .5 : Math.min(W * .235, H * .44), R = R0 * grow, D = H * 1.75, hh = (mob ? H * .072 : H * .102), hw = hh * .5625;
  const step = (hw * 2 * 1.13) / R0, perTurn = Math.PI * 2 / step, pitch = hh * 2 * 1.1 / perTurn;
  const tz = .1 + tiltY * .25, tx = .2 + tiltX * .7, cz = Math.cos(tz), sz = Math.sin(tz), cxr = Math.cos(tx), sxr = Math.sin(tx);
  const span = Math.min(MAXC / 2 - 1, Math.ceil(perTurn * 2.2)), p0 = Math.floor(pos), xL = mob ? -W : W * (.36 - cine), fogA = 1 - cine * .8;
  order.length = 0;
  for (let i = -span; i <= span; i++) {
    const id = p0 + i, dd = id + .5 - pos, a = dd * step, ca = Math.cos(a), sa = Math.sin(a), x = sa * R, z = (ca - 1) * R, y = dd * pitch * (1 + (grow - 1) * .8);
    order.push({ id, x, y, z, ca, sa });
  }
  order.sort((a, b) => a.z - b.z);
  let o = 0, cnt = 0;
  for (const q of order) {
    const pr = (px, py, pz) => { const x1 = px * cz - py * sz, y1 = px * sz + py * cz, y2 = y1 * cxr + pz * sxr, z2 = -y1 * sxr + pz * cxr, w = (D - z2) / D; return [cx + x1 / w, cy + y2 / w, w]; };
    const m = pr(q.x, q.y, q.z), f = (q.ca + 1) / 2;
    const al = sst(xL, xL + W * .1, m[0]) * (mob ? sst(H * .2, H * .3, m[1]) * sst(H * .68, H * .58, m[1]) : sst(-hh * 1.4, hh * 1.6, m[1]) * sst(H * .86, H * .72, m[1])) * lerp(.8, 1, f) * intro * (1 - cine * .5); if (al < .01) continue;
    const id = mod(q.id, ALL), ci = id / F | 0, fr = id % F, light = lerp(.16, .8, f * f) * fogA, flip = q.ca < 0 ? -1 : 1, sf = 1.6 * m[2] / (hh * 2 * dpr);
    for (const c of quad) {
      const s = c[0] * hw, v = pr(q.x + s * q.ca, q.y + c[1] * hh, q.z - s * q.sa);
      data[o++] = X(v[0]); data[o++] = Y(v[1]); data[o++] = 0; data[o++] = v[2];
      data[o++] = flip > 0 ? c[2] : 1 - c[2]; data[o++] = c[3]; data[o++] = fr % COLS; data[o++] = fr / COLS | 0;
      data[o++] = ci; data[o++] = light; data[o++] = al; data[o++] = sf;
    }
    cnt += 6;
  }
  gl.useProgram(P1); gl.bindBuffer(gl.ARRAY_BUFFER, bufR); gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, o), gl.DYNAMIC_DRAW);
  ['p', 'u', 'm'].forEach((n, i) => { const l = gl.getAttribLocation(P1, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 48, i * 16); });
  CLIPS.forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, c.tex); gl.uniform1i(U1['t' + i], i); });
  gl.uniform3f(U1.fog, .09 + tint[0] * .07, .015 + tint[1] * .06, .16 + tint[2] * .06);
  if (cnt) gl.drawArrays(gl.TRIANGLES, 0, cnt);

  /* monitor: the frame in front, alive */
  const vd = cl.v; gl.activeTexture(gl.TEXTURE3);
  if (playing && vd.readyState >= 2 && !vd.seeking && (cl.fresh || !cl.rvfc || vReady !== clip)) { cl.fresh = false; gl.bindTexture(gl.TEXTURE_2D, vTex[vi]); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vd); vReady = clip; } catch (e) {} }
  const cyv = Math.cos(tiltY), syv = Math.sin(tiltY), cxv = Math.cos(tiltX), sxv = Math.sin(tiltX), M = new Float32Array(36), pop = 1 + au * .012; let j = 0;
  for (const c of quad) {
    const x = c[0] * mw / 2 * pop, y = c[1] * mh / 2 * pop, z1 = -x * syv, y2 = y * cxv - z1 * sxv, z2 = y * sxv + z1 * cxv, w = (D - z2) / D;
    M[j++] = X(cx + x * cyv / w); M[j++] = Y(cy + y2 / w); M[j++] = 0; M[j++] = w; M[j++] = c[2]; M[j++] = c[3];
  }
  gl.useProgram(P2); gl.bindBuffer(gl.ARRAY_BUFFER, bufM); gl.bufferData(gl.ARRAY_BUFFER, M, gl.DYNAMIC_DRAW);
  const lp = gl.getAttribLocation(P2, 'p'), lu = gl.getAttribLocation(P2, 'u');
  for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
  gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, 24, 16);
  const pv = CLIPS[out.prev != null ? out.prev : clip];
  [[pv.tex, 'tA'], [cl.tex, 'tB'], [vTex[vi ^ 1], 'vA'], [vTex[vi], 'vB']].forEach(([t, n], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(U2[n], i); });
  const fl = clamp(loc - .5, 0, F - 1), f0 = Math.floor(fl), f1 = Math.min(F - 1, f0 + 1), pc = out.prevCell || 0;
  gl.uniform2f(U2.cA, pc % COLS, pc / COLS | 0); gl.uniform2f(U2.b0, f0 % COLS, f0 / COLS | 0); gl.uniform2f(U2.b1, f1 % COLS, f1 / COLS | 0);
  gl.uniform1f(U2.bm, sst(.35, .65, fl - f0)); gl.uniform1f(U2.mA, mixA); gl.uniform1f(U2.mB, mixV); gl.uniform1f(U2.p, tp); gl.uniform1f(U2.kind, clip);
  gl.uniform1f(U2.vel, vel); gl.uniform1f(U2.t, now); gl.uniform1f(U2.dir, dirT); gl.uniform1f(U2.soft, 1.6 / (mh * dpr)); gl.uniform1f(U2.rad, 20 / mh);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

/* the soundtrack: real loudness of each video; bars swell around the playhead */
const rx = rc.getContext('2d');
function drawReel(cl, loc, now) {
  const w = rc.width / dpr, h = rc.height / dpr, n = CLIPS.length, g = gapR(), sw = (w - g * (n - 1)) / n, st = 5, bw = 2.6, mid = h * .58, px = clip * (sw + g) + loc / F * sw;
  rx.setTransform(dpr, 0, 0, dpr, 0, 0); rx.clearRect(0, 0, w, h);
  const t = `rgb(${tint.map(x => x * 255 | 0).join(',')})`;
  for (let i = 0; i < n; i++) {
    const env = CLIPS[i].env, nb = Math.floor(sw / st);
    for (let b = 0; b < nb; b++) {
      const x = i * (sw + g) + b * st + (sw - nb * st) / 2, a0 = Math.floor(b / nb * env.length), a1 = Math.max(a0 + 1, Math.floor((b + 1) / nb * env.length)); let s = 0; for (let j = a0; j < a1; j++) s += env[j]; s = Math.min(1, Math.pow(s / (a1 - a0), 1.9) * 1.5);
      const near = Math.exp(-Math.pow((x - px) / 34, 2)), hh = Math.max(bw, h * (.08 + s * .42) * (1 + near * (.55 + au * .9))), past = i === clip && x <= px;
      rx.globalAlpha = past ? .95 : lerp(i === clip ? .42 : .22, .9, near); rx.fillStyle = past ? t : '#F6ECEC';
      rx.beginPath(); rx.roundRect ? rx.roundRect(x, mid - hh / 2, bw, hh, bw / 2) : rx.rect(x, mid - hh / 2, bw, hh); rx.fill();
    }
  }
  // the des★ela star is the playhead
  rx.globalAlpha = 1; rx.fillStyle = '#F9B000'; rx.save(); rx.translate(clamp(px, 12, w - 12), 11); rx.rotate(.31 + pos * .06); const r = 8.5 + au * 3; rx.beginPath();
  for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2, b = a + Math.PI / 2; if (!q) rx.moveTo(Math.cos(a) * r, Math.sin(a) * r); rx.quadraticCurveTo(Math.cos(a + Math.PI / 4) * r * .16, Math.sin(a + Math.PI / 4) * r * .16, Math.cos(b) * r, Math.sin(b) * r); }
  rx.fill(); rx.restore();
}
ui();
if (!SAVE) addEventListener('load', () => setTimeout(() => (window.requestIdleCallback || setTimeout)(load), 2600));
out.debug = () => ({ pos, clip, playing, wantPause, blocked, mixV, tp, cine, au, vel, t: clip >= 0 ? CLIPS[clip].v.currentTime : 0, rs: clip >= 0 ? CLIPS[clip].v.readyState : 0, tint: [...tint] });
out.seek = p => { pos = p; target = null; };
return out;
})();
