/* Stela · des★ela — one continuous journey */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* ------------------------------------------------ data */
const P = 'img/p/';
const PROJECTS = [
  { id:'cica', name:'Cica', font:'g8', cat:'Identidade visual', c:'#9BE22B', bg:'#F7EEDC', ink:'#3A1E12',
    kicker:'Releitura de marca · 2026 · Illustrator e Photoshop', title:'Cica <em>volta ao campo.</em>',
    desc:'O elefante ganhou carisma de mascote, a tipografia ficou gorducha e o verde passou a ser ouvido. Um sistema completo, com selos de proteína, padronagem ilustrada e linha de embalagens, pronto para gôndola e outdoor.',
    tags:['Logo','Mascote','Paleta','Embalagem','OOH'], imgs:['cica_003','cica_013','cica_009','cica_015','cica_000','cica_005','cica_008','cica_011','cica_014'] },
  { id:'varejo', name:'Varejo óptico', font:'fr', cat:'Hype Mídia', c:'#F9B000', bg:'#14001F', ink:'#F6ECEC',
    kicker:'Hype Mídia · designer pleno · 2025—2026 · 280+ óticas', title:'Uma oferta, <em>seis vozes.</em>',
    desc:'Cada ótica ganha uma família de peças (exame, visão simples, multifocal, Black Friday) com a mesma linguagem e variações de foto, cor e oferta. Regionalizar, mostrar gente real usando, fazer o preço gritar e o botão parecer botão.',
    tags:['Social media','Varejo','Performance'], imgs:['ot_carol_02','ot_milenar_01','ot_milenar_02','ot_milenar_03','ot_milenar_04','ot_milenar_05','ot_milenar_06'] },
  { id:'cromni', name:'CROMNI', font:'g8 cond', cat:'SaaS para óticas', c:'#FF6A1A', bg:'#0D0604', ink:'#FBF1DE',
    kicker:'Hype Mídia · lançamento · 2026', title:'Tecnologia com <em>temperatura.</em>',
    desc:'Conteúdo de lançamento do Cromni, CRM feito para óticas: 3D, luz de painel em laranja e uma narrativa que mostra o caos do comercial antes de apresentar a solução.',
    tags:['Lançamento','3D','Carrossel','Anúncios'], imgs:['crom_04','crom_00','crom_03','crom_06','crom_02','crom_07','crom_08','crom_09'] },
  { id:'asti', name:'ASTI·EDIT', font:'is', cat:'Italian eyewear', c:'#8E8E88', bg:'#ECECEA', ink:'#121212',
    kicker:'Hype Mídia · social media premium · 2026', title:'Silêncio, branco e <em>tipografia.</em>',
    desc:'O outro lado do óculos. Para um cliente premium, o design abaixa o volume: post manifesto e carrossel editorial em que a armação é a protagonista e o texto respira.',
    tags:['Editorial','Carrossel','Luxo'], imgs:['asti_0','asti_1','asti_3','asti_2','asti_4'] },
  { id:'senai', name:'SENAI / FIESC', font:'g8', cat:'Mídia paga', c:'#A98BFF', bg:'#100630', ink:'#F6ECEC',
    kicker:'Via HEVO · feed e stories · 30+ variações', title:'Roxo elétrico, <em>luz de fábrica.</em>',
    desc:'Cursos técnicos e de IA para a indústria: gente real no centro, tecnologia como cenário e um sistema modular que se desdobra em dezenas de cursos, cidades e formatos.',
    tags:['Mídia paga','Sistema modular','Stories'], imgs:['senaiHD_02','senaiHD_00','senaiHD_05','senaiHD_06','senaiHD_07','senaiHD_08','senaiHD_09'] },
  { id:'calmo', name:'Calmô', font:'fr', cat:'Faculdade', c:'#E2611A', bg:'#EDE4DA', ink:'#1F3A4D',
    kicker:'Projeto da faculdade · 2026', title:'Uma marca que <em>desacelera.</em>',
    desc:'Identidade, papelaria, sinalização e social media com laranja de fim de tarde e azul de água parada: uma marca que dá respiro.',
    tags:['Identidade','Papelaria','Sinalização','Social'], imgs:['calmoHD_17','calmoHD_15','calmoHD_18','calmoHD_11','calmoHD_23'] },
  { id:'lab', name:'Laboratório', font:'br', cat:'Estúdio de criação', c:'#B8410E', bg:'#EDE3D3', ink:'#2A0049',
    kicker:'Faculdade · Estúdio de Criação Publicitária', title:'Onde eu testo <em>limites.</em>',
    desc:'A marca de café Aurora, a capa “Taça de Vinho”, um guia de contraste tipográfico, colagem e a revista O Poeta do Invisível, sobre Cruz e Sousa.',
    tags:['Editorial','Colagem','Tipografia'], imgs:['facul_06','cruz_00','facul_08','facul_05','facul_03','cruz_02','facul_07','bea_00'] },
];
const WALL = [];
for (let i = 0; i < 42; i++) WALL.push('hype_' + String(i).padStart(2, '0'));
['ot_carol_01','ot_carol_03','ot_carol_04','ot_diniz_01','ot_diniz_02','ot_giumbelli_02','ot_vision_01','ot_vision_02','ot_mercadao','ot_001'].forEach(n => WALL.push(n));

/* ------------------------------------------------ build dynamic parts */
// split title letters
$$('[data-split]').forEach(el => {
  const txt = el.textContent; el.textContent = ''; el.setAttribute('aria-label', txt);
  [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'c'; s.setAttribute('aria-hidden', 'true');
    s.textContent = ch === ' ' ? ' ' : ch; s.style.transitionDelay = (.2 + i * .035) + 's'; el.appendChild(s); });
});
// words that light up while scrolling
const wordsEl = $('.words'); const W8 = [];
(function wrap(node) {
  [...node.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); W8.push(s); }
      });
      n.replaceWith(frag);
    } else wrap(n);
  });
})(wordsEl);
// works track
const track = $('.track');
track.innerHTML = PROJECTS.map((p, i) => `<div role="listitem"><button type="button" class="work" style="--c:${p.c}" data-i="${i}" data-tag="entrar">
  <span class="work__img"><img src="${P + p.imgs[0]}.jpg" alt="${p.name}: ${p.cat}" loading="lazy"></span>
  <span class="work__meta"><span class="work__name ${p.font}">${p.name}</span><span class="work__cat">${p.cat}</span></span></button></div>`).join('');
// mural wall
const wall = $('.wall'); const cols = innerWidth < 700 ? 3 : 5;
for (let c = 0; c < cols; c++) {
  const col = document.createElement('div'); col.className = 'mcol' + (c % 2 ? ' down' : ''); col.style.setProperty('--t', (50 + c * 9) + 's');
  const items = []; for (let k = 0; k < 8; k++) items.push(WALL[(c * 11 + k * 3) % WALL.length]);
  const html = items.map(n => `<button type="button" data-tag="ampliar" aria-label="Ampliar arte de varejo óptico"><img src="img/w/${n}.jpg" alt=""></button>`).join('');
  col.innerHTML = html + html.replace(/<button /g, '<button tabindex="-1" aria-hidden="true" ');
  wall.appendChild(col);
}

/* ------------------------------------------------ chapters & runway */
const CH = [
  { el: $('.ch-oi'), len: 90, name: 'Oi' },
  { el: $('.ch-quem'), len: 150, name: 'Quem sou' },
  { el: $('.ch-faco'), len: 160, name: 'O que faço' },
  { el: $('.ch-trab'), len: 240, name: 'Trabalhos' },
  { el: $('.ch-video'), len: 380, name: 'Vídeo' },
  { el: $('.ch-mural'), len: 150, name: 'Mural' },
  { el: $('.ch-claude'), len: 130, name: 'Claude' },
  { el: $('.ch-contato'), len: 100, name: 'Contato' },
];
let acc = 0; CH.forEach(c => { c.start = acc; acc += c.len; });
const TOTAL = acc - CH[CH.length - 1].len * .55; // the last chapter ends parked, fully visible
// a stable viewport height: phone address bars grow/shrink while scrolling, which must not shake the journey
let VH = innerHeight, VW = innerWidth;
const TOUCH = matchMedia('(hover: none)').matches;
function setRunway() { $('.runway').style.height = ((TOTAL + 100) / 100 * VH) + 'px'; }
setRunway();
addEventListener('resize', () => { if (innerWidth !== VW || Math.abs(innerHeight - VH) > 160 || !TOUCH) { VW = innerWidth; VH = innerHeight; setRunway(); } });

/* ------------------------------------------------ intro */
let started = false;
function start() {
  if (started) return; started = true;
  $('.veil').classList.add('done'); document.body.classList.remove('is-loading');
  setTimeout(() => document.body.classList.add('ready'), 250);
  setTimeout(() => $('.veil').remove(), 1400);
}
Promise.all([
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1400))]),
  new Promise(r => { const im = $('.me img'); im.complete ? r() : (im.onload = im.onerror = r); }),
  new Promise(r => setTimeout(r, RM ? 0 : 900)),
]).then(start);
setTimeout(start, 3500);

/* ------------------------------------------------ dotted wave mesh (WebGL) */
const cv = $('.mesh');
let gl = null, prog, uni = {}, count = 0;
const DPR = Math.min(devicePixelRatio || 1, 1.75);
const mouse = { x: 6, y: 6, tx: 6, ty: 6 };
try { gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: false }); } catch (e) { gl = null; }
if (!gl) cv.classList.add('flat');
else {
  const VS = `
attribute vec2 a;
uniform float t, pr, asp, dpr, sc;
uniform vec2 mo;
uniform vec3 cLow, cMid, cHigh, cDeep, cGlint;
uniform vec4 calm; uniform float calmK, au, vk;
varying vec4 vC;
void main(){
  // a sheet of dots facing the camera, folding in depth like fabric
  vec2 w = vec2(a.x * 4.6, a.y * 3.1);
  float sh = pr * 3.0;
  vec2 q = w + vec2(sin(w.y * .7 + t * .09 + sh) * .7, cos(w.x * .55 - t * .07 - sh * .5) * .6);
  float d = sin(q.x * .9 + t * .16 + sh * .7) * .6 + sin(q.y * 1.25 - t * .12 + q.x * .45) * .42 + sin((q.x - q.y) * 2. + t * .2) * .12;
  // big forms lean to one side, the other side breathes as negative space
  float side = smoothstep(-1.3, .9, a.x * .9 - a.y * .35 + .3 * sin(t * .035 + pr * 2.2));
  d *= (.35 + .9 * side) * (1. + au * .3);
  d += au * .1 * sin(length(w) * 5. - t * 5.);
  vec3 P = vec3(w.x, w.y, d * 1.15);
  float rx = .42, ry = -.28;
  vec3 R1 = vec3(P.x, P.y * cos(rx) - P.z * sin(rx), P.y * sin(rx) + P.z * cos(rx));
  vec3 R = vec3(R1.x * cos(ry) + R1.z * sin(ry), R1.y, -R1.x * sin(ry) + R1.z * cos(ry));
  R.z += 4.6;
  vec2 clip = vec2(R.x * 1.6 / asp, R.y * 1.6) / R.z;
  clip.x *= max(1., 1.3 / asp);
  gl_Position = vec4(clip, 0., 1.);
  float hn = clamp(d * .78 + .5, 0., 1.) * (.4 + .6 * side);
  float md = distance(clip * vec2(asp, 1.), mo * vec2(asp, 1.));
  float near = smoothstep(.2, 0., md);
  // calm zone: dots soften and shrink behind the text so it always reads
  float ce = length((clip - calm.xy) / calm.zw);
  float quiet = max(calmK * smoothstep(1.05, .3, ce), vk * smoothstep(-.3, -.62, clip.y));
  gl_PointSize = (1.1 + hn * 4.4) * (4.6 / R.z) * dpr * sc * (1. + near * .5 + au * .28) * (1. - quiet * .45);
  // palette comes from the chapter: light (lilac → plum) or night (purple ground, gold waves)
  vec3 col = mix(cLow, cMid, smoothstep(.12, .42, hn));
  col = mix(col, cHigh, smoothstep(.4, .78, hn));
  col = mix(col, cDeep, smoothstep(.85, 1., hn) * .45);
  float band = smoothstep(.62, 1., sin(q.x * 1.1 - q.y * .7 + t * .22 + pr * 5.) * .5 + .5) * smoothstep(.5, .9, hn);
  col = mix(col, cGlint, band * .3 * (1. - smoothstep(.6, .9, hn)) + near * .3);
  float al = smoothstep(.04, .5, hn) * .85 + .12;
  col = mix(col, cLow, quiet * .55);
  vC = vec4(col, (al * .85 + near * .15) * (1. - quiet * .82));
}`;
  const FS = `precision mediump float; varying vec4 vC;
void main(){ float r = length(gl_PointCoord - .5); float m = smoothstep(.5, .32, r); if (m <= 0.) discard; gl_FragColor = vec4(vC.rgb, vC.a * m); }`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; };
  try {
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); gl.useProgram(prog);
    const NX = innerWidth < 700 ? 170 : 250, NY = innerWidth < 700 ? 120 : 170, pts = new Float32Array(NX * NY * 2);
    let k = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { pts[k++] = i / (NX - 1) * 2 - 1; pts[k++] = j / (NY - 1) * 2 - 1; }
    count = NX * NY;
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['t', 'pr', 'asp', 'dpr', 'mo', 'sc', 'cLow', 'cMid', 'cHigh', 'cDeep', 'cGlint', 'calm', 'calmK', 'au', 'vk'].forEach(n => uni[n] = gl.getUniformLocation(prog, n));
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  } catch (e) { console.warn(e); gl = null; cv.classList.add('flat'); }
}
function sizeGL() { cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; if (gl) gl.viewport(0, 0, cv.width, cv.height); }
sizeGL(); addEventListener('resize', sizeGL);
/* two moods, blended continuously by the journey (0 = light, 1 = night) */
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const MOOD = {
  light: { bg: hex('#F4ECF1'), ink: hex('#2A0049'), low: hex('#EDDBE6'), mid: hex('#CDB9FF'), high: hex('#4B1C7E'), deep: hex('#2A0049'), glint: hex('#F9B000') },
  night: { bg: hex('#1C0533'), ink: hex('#F6ECEC'), low: hex('#3A1563'), mid: hex('#B07A12'), high: hex('#F9B000'), deep: hex('#FFE7A3'), glint: hex('#CDB9FF') },
};
const mixc = (a, b, m) => a.map((v, i) => v + (b[i] - v) * m);
// in the video chapter the room takes the colour of the scene that is playing
function room() {
  const N = MOOD.night, k = Film.k; if (k < .01) return N;
  const T = Film.tint, o = 1 - Film.dark * .62, dim = f => T.map(v => v * f), off = c => c.map(v => v * o);   // o: house lights, down in cinema mode
  return { bg: off(mixc(N.bg, dim(.16), k * .55)), ink: N.ink, low: off(mixc(N.low, dim(.32), k * .7)), mid: off(mixc(N.mid, dim(.62), k * .9)), high: off(mixc(N.high, T, k * .92)), deep: mixc(N.deep, mixc(T, [1, 1, 1], .55), k * .9), glint: N.glint };
}
function drawMesh(t, pr, m, cz, N) {
  if (!gl) return;
  const L = MOOD.light, bg = mixc(L.bg, N.bg, m);
  gl.clearColor(bg[0], bg[1], bg[2], 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  [['cLow', 'low'], ['cMid', 'mid'], ['cHigh', 'high'], ['cDeep', 'deep'], ['cGlint', 'glint']].forEach(([u, k]) => gl.uniform3fv(uni[u], mixc(L[k], N[k], m)));
  gl.uniform4f(uni.calm, cz[0], cz[1], cz[2], cz[3]); gl.uniform1f(uni.calmK, cz[4]); gl.uniform1f(uni.au, Film.au * Film.k); gl.uniform1f(uni.vk, Film.k * .92);
  gl.uniform1f(uni.t, t); gl.uniform1f(uni.pr, pr); gl.uniform1f(uni.asp, innerWidth / innerHeight); gl.uniform1f(uni.dpr, DPR); gl.uniform1f(uni.sc, innerWidth < 700 ? .62 : 1);
  gl.uniform2f(uni.mo, mouse.x, mouse.y);
  gl.drawArrays(gl.POINTS, 0, count);
}

/* ------------------------------------------------ cursor: inverting lens + label */
const lens = $('.lens'), tag = $('.tag');
let mx = innerWidth / 2, my = innerHeight / 2, lx = mx, ly = my;
addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  if (e.pointerType === 'mouse') { document.body.classList.add('moved'); mouse.tx = mx / innerWidth * 2 - 1; mouse.ty = -(my / innerHeight * 2 - 1); }
}, { passive: true });
addEventListener('pointerdown', () => lens.classList.add('down'));
addEventListener('pointerup', () => lens.classList.remove('down'));
document.addEventListener('pointerover', e => {
  const t = e.target.closest('[data-tag]'), l = e.target.closest('a,button');
  const art = e.target.closest('.wall button, .work__img, .card, .proj__gallery figure, .pull__img');
  lens.classList.toggle('soft', !!art);
  lens.classList.toggle('big', !art && !!(t || l));
  tag.classList.toggle('on', !!t); if (t) tag.textContent = t.dataset.tag;
});

/* ------------------------------------------------ the journey (scroll engine) */
const me = $('.me'), hello = $('.hello'), nums = $('.nums'), ways = $$('.ways li'), wcount = $('.ways__count b');
const topBar = $('.top'), win = $('.window'), deck = $('.deck'), flow = $$('.flow li'), rail = $('.rail'), railB = $$('.rail button'), where = $('.top__where');
let sv = scrollY, lit = -1, numsDone = false, active = -1, lastFlow = -1;

function counters(root) {
  $$('[data-to]', root).forEach(el => {
    const end = +el.dataset.to, sep = el.hasAttribute('data-sep'), t0 = performance.now(), dur = RM ? 1 : 1600;
    (function step(t) { const k = clamp((t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 4)));
      el.textContent = sep ? v.toLocaleString('pt-BR') : v; if (k < 1) requestAnimationFrame(step); })(t0);
  });
}
let wallCounted = false;

// which mood each chapter lives in: 0 light (white ground, purple waves) · 1 night (purple ground, gold waves)
const THEME = [0, 1, 1, 0, 1, 1, 0, 1];
// where each chapter keeps its text (clip space: x,y centre, x,y radius, strength) — the mesh goes quiet there
const CALM = [
  [-.5, -.02, .6, .85, .82], [.42, -.02, .62, .78, .86], [0, .06, .8, .5, .8], [-.55, .55, .55, .38, .75],
  [-.72, .1, .72, .95, .9],
  [0, 0, .5, .5, 0], [-.5, 0, .6, .85, .82], [-.42, .05, .7, .8, .84],
];
const CALM_M = [
  [0, .35, 1.3, .65, .78], [0, -.35, 1.3, .75, .84], [0, .05, 1.3, .55, .8], [0, .62, 1.3, .38, .75],
  [0, .72, 1.3, .34, .8],
  [0, 0, .5, .5, 0], [0, .2, 1.3, .8, .82], [0, .05, 1.3, .9, .84],
];
let calm = CALM[0].slice();
const rootS = document.documentElement.style;
let mood = 0, lastT = 0, nightOn = false, lastAvb = 0;
const sm = x => x * x * x * (x * (x * 6 - 15) + 10); // smootherstep
const rgb = (a, al = 1) => `rgba(${a.map(v => Math.round(v * 255)).join(',')},${al})`;

function frame(now) {
  const t = now / 1000, dt = Math.min(.05, (now - lastT) / 1000 || .016); lastT = now;
  // frame-rate independent inertia: a long, soft glide
  sv = (RM || window.__snap) ? scrollY : sv + (scrollY - sv) * (1 - Math.exp(-dt * (TOUCH ? 9 : 5.2)));
  if (Math.abs(sv - scrollY) < .3) sv = scrollY;
  const H = VH, W = innerWidth, S = window.__S != null ? window.__S : sv / H * 100, mobile = W < 1000;
  const c = CH.map(ch => (S - ch.start) / ch.len);

  // visibility & crossfades: chapters rise in from below and drift up as they leave
  CH.forEach((ch, i) => {
    const fin = i === 0 ? 1 : sm(clamp((c[i] + .03) / .2));
    const fout = i === CH.length - 1 ? 1 : 1 - sm(clamp((c[i] - .8) / .19));
    const v = ch.v = fin * fout;
    const dy = (1 - fin) * 46 - (1 - fout) * 46, sc = 1 - (1 - v) * .025;
    ch.el.style.setProperty('--v', v.toFixed(3));
    ch.el.style.transform = v > .999 ? '' : `translate3d(0,${dy.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
    ch.el.classList.toggle('live', v > .005);
    ch.el.style.pointerEvents = v > .5 ? '' : 'none';
  });

  // mood: blend between this chapter's and the next one's as we cross the gap
  const ci = c.reduce((best, x, i) => (x >= 0 ? i : best), 0);
  const nextT = THEME[Math.min(ci + 1, THEME.length - 1)];
  const target = lerp(THEME[ci], nextT, sm(clamp((c[ci] - .72) / .34)));
  mood = RM || window.__snap ? target : mood + (target - mood) * (1 - Math.exp(-dt * 3.2));
  // the CSS keeps the plain night colours: changing them every frame would repaint every text; only the WebGL room is tinted
  const L = MOOD.light, N = room(), bg = mixc(L.bg, MOOD.night.bg, mood), ink = mixc(L.ink, N.ink, mood);
  rootS.setProperty('--bg', rgb(bg)); rootS.setProperty('--ink', rgb(ink));
  rootS.setProperty('--line', rgb(ink, .16)); rootS.setProperty('--glass', rgb(bg, .6)); rootS.setProperty('--halo', rgb(bg, .85));
  me.style.setProperty('--mood', mood.toFixed(3));
  if ((mood > .5) !== nightOn) { nightOn = mood > .5; document.body.classList.toggle('night', nightOn); }
  // calm zone follows the text from chapter to chapter
  const CZ = mobile ? CALM_M : CALM, ni = Math.min(ci + 1, CZ.length - 1), kk = sm(clamp((c[ci] - .72) / .34));
  for (let j = 0; j < 5; j++) { const tgt = lerp(CZ[ci][j], CZ[ni][j], kk); calm[j] = (RM || window.__snap) ? tgt : calm[j] + (tgt - calm[j]) * (1 - Math.exp(-dt * 3.4)); }
  const cur = c.reduce((best, x, i) => (x >= -.05 ? i : best), 0);
  if (cur !== active) {
    active = cur;
    where.innerHTML = `<svg aria-hidden="true"><use href="#s"/></svg><em>${String(cur + 1).padStart(2, "0")}</em><small>/ ${String(CH.length).padStart(2, "0")}</small><b>${CH[cur].name}</b>`;
    railB.forEach((b, i) => b.classList.toggle('on', i === cur));
  }

  // portrait travelling through Oi → Quem sou
  const mv = ease(clamp((c[0] - .2) / .85)), gone = sstep(.68, 1, c[1]);
  if (mobile) {
    // on phones the portrait closes into a round avatar at the top of "Quem sou"
    const p = sm(clamp((c[1] + .04) / .34)), out = sm(clamp((c[1] - .82) / .16));
    const bw = me.offsetWidth, bh = me.offsetHeight, ref = Math.sqrt((bw * bw + bh * bh) / 2);
    const rp = lerp(110, 25, p), s = lerp(1, .8, p), R = ref * .25 * s;
    const faceX = W / 2, faceY = innerHeight - bh + bh * .27;
    const tx = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--padpx')) || 20) + R, ty = 92 + R;
    me.style.transformOrigin = '50% 27%';
    me.style.clipPath = p > .001 ? `circle(${rp.toFixed(2)}% at 50% 27%)` : '';
    me.style.transform = `translate(${((tx - faceX) * p).toFixed(1)}px,${((ty - faceY) * p).toFixed(1)}px) scale(${s.toFixed(4)})`;
    me.style.opacity = (1 - out).toFixed(3);
    me.classList.toggle('avatar', p > .5);
    const avb = Math.round(92 + 2 * ref * .25 * .8);
    if (avb !== lastAvb) { lastAvb = avb; rootS.setProperty('--avb', avb + 'px'); }
  } else {
    me.style.clipPath = ''; me.style.transformOrigin = '';
    me.style.opacity = 1 - gone;
    me.style.transform = `translate(${(-W * .46 * mv).toFixed(1)}px,${(gone * H * .12).toFixed(1)}px) scale(${(1 - .08 * mv - .06 * gone).toFixed(3)})`;
  }
  hello.style.transform = `translateY(${(-clamp(c[0]) * 70).toFixed(1)}px)`;

  // Quem sou: words light up, numbers count
  const n = Math.round(W8.length * clamp((c[1] - .02) / .58));
  if (n !== lit) { W8.forEach((w, i) => w.classList.toggle('on', i < n)); lit = n; }
  if (!numsDone && c[1] > .6) { numsDone = true; nums.classList.add('on'); counters(nums); }

  // O que faço: one word at a time
  const idx = clamp(c[2] * 6.4 - .4, 0, 5);
  ways.forEach((li, k) => {
    const d = idx - k, o = sm(clamp(1 - Math.abs(d) * 1.85));
    li.style.opacity = o.toFixed(3);
    li.style.transform = `translate3d(0,${(-d * 64).toFixed(1)}px,0) scale(${(1 - Math.min(1, Math.abs(d)) * .06).toFixed(4)})`;
    li.style.visibility = o > .01 ? 'visible' : 'hidden';
  });
  wcount.textContent = String(Math.round(idx) + 1).padStart(2, '0');

  // Trabalhos: the track glides sideways
  const tw = track.scrollWidth, x0 = mobile ? W * .06 : W * .42, x1 = -(tw - W + (mobile ? W * .06 : W * .1));
  track.style.transform = `translateX(${lerp(x0, x1, clamp((c[3] - .06) / .86)).toFixed(1)}px)`;

  // Vídeo: the zoetrope
  Film.update(dt, c[4], CH[4].v, t);

  // Mural: the window opens to full screen, then closes
  const open = ease(clamp(c[5] / .3)), close = ease(clamp((c[5] - .78) / .22));
  const wi = 30 * (1 - open) + 22 * close;
  win.style.setProperty('--wi', wi.toFixed(2) + '%'); win.style.setProperty('--wr', (40 * (1 - open) + 40 * close).toFixed(1) + 'px');
  const dk = wi < 6 && c[5] > 0 && c[5] < 1; rail.classList.toggle('dark', dk); topBar.classList.toggle('dark', dk);
  if (!wallCounted && c[5] > .3) { wallCounted = true; counters(win); }

  // Claude: the deck fans out (scroll), cards answer the mouse (springs), the process lights up
  if (CH[6].el.classList.contains('live')) springDeck(ease(clamp((c[6] + .05) / .5)), dt);
  const fl = Math.floor(clamp((c[6] - .05) / .55) * 5) - 1;
  if (fl !== lastFlow) { flow.forEach((li, i) => li.classList.toggle('on', i <= fl)); lastFlow = fl; }

  // background
  mouse.x = lerp(mouse.x, mouse.tx, .06); mouse.y = lerp(mouse.y, mouse.ty, .06);
  drawMesh(RM ? 12 : t, S / TOTAL, mood, calm, N);

  // cursor
  lx = lerp(lx, mx, .22); ly = lerp(ly, my, .22);
  lens.style.transform = `translate(${lx}px,${ly}px)`;
  tag.style.transform = `translate(${mx + 24}px,${my + 18}px)`;

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// jump to a chapter
const OFF = [0, .55, .4, .12, .14, .45, .6, .44];
function go(i) { window.scrollTo({ top: (CH[i].start + CH[i].len * OFF[i]) / 100 * VH, behavior: 'auto' }); }
$$('[data-go]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); go(+b.dataset.go); }));
$('.skip').addEventListener('click', e => { e.preventDefault(); go(7); setTimeout(() => $('.copy').focus({ preventScroll: true }), 600); });

/* ------------------------------------------------ project overlay */
const O = $('.proj'), G = $('.proj__gallery'), bar = $('.proj__bar');
let pi = -1, lastFocus = null;
function fill(i) {
  const p = PROJECTS[i]; pi = i;
  O.style.setProperty('--pb', p.bg); O.style.setProperty('--pi', p.ink); O.style.setProperty('--pc', p.c);
  $('.proj__n').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(PROJECTS.length).padStart(2, '0') + ' · ' + p.cat;
  $('.proj__kicker').textContent = p.kicker;
  $('.proj__title').innerHTML = p.title;
  $('.proj__desc').textContent = p.desc;
  $('.proj__tags').innerHTML = p.tags.map(t => `<li>${t}</li>`).join('');
  $('.proj__next b').textContent = PROJECTS[(i + 1) % PROJECTS.length].name;
  $('.proj__prev b').textContent = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length].name;
  G.innerHTML = p.imgs.map((n, k) => `<figure style="transition-delay:${.25 + k * .07}s"><img src="${P + n}.jpg" alt="${p.name}, peça ${k + 1}" draggable="false"></figure>`).join('');
  G.scrollLeft = 0; gTarget = 0; bar.style.setProperty('--p', '0%'); setTimeout(gUpdate, 60);
  $$('img', G).forEach(im => im.addEventListener('load', gUpdate, { once: true }));
}
function openProject(i, x, y) {
  lastFocus = document.activeElement; fill(i); tag.classList.remove('on'); lens.classList.remove('big');
  O.style.setProperty('--cx', x + 'px'); O.style.setProperty('--cy', y + 'px');
  O.hidden = false; document.body.style.overflow = 'hidden';
  void O.offsetWidth; O.classList.add('open'); setTimeout(() => O.classList.add('show'), RM ? 0 : 450);
  history.replaceState(null, '', '#' + PROJECTS[i].id);
  setTimeout(() => $('.proj__close').focus({ preventScroll: true }), 500);
}
function closeProject() {
  if (O.hidden) return;
  O.classList.remove('show', 'open');
  setTimeout(() => { O.hidden = true; document.body.style.overflow = ''; }, RM ? 0 : 1000);
  history.replaceState(null, '', location.pathname);
  if (lastFocus) lastFocus.focus({ preventScroll: true });
}
track.addEventListener('click', e => { const b = e.target.closest('.work'); if (b) openProject(+b.dataset.i, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); });
$('.proj__close').addEventListener('click', closeProject);
// switch project without leaving the overlay (dir: +1 next, -1 previous)
function swapProject(dir) {
  const ni = (pi + dir + PROJECTS.length) % PROJECTS.length;
  O.classList.remove('show');
  setTimeout(() => { fill(ni); void O.offsetWidth; O.classList.add('show'); history.replaceState(null, '', '#' + PROJECTS[ni].id); }, RM ? 0 : 420);
}
$('.proj__next').addEventListener('click', () => swapProject(1));
$('.proj__prev').addEventListener('click', () => swapProject(-1));

// gallery: mouse wheel, drag, touch swipe (native), arrows, keyboard — eased, never jumpy
const gaPrev = $('.ga--prev'), gaNext = $('.ga--next');
let gTarget = 0, gAnim = 0;
function gMax() { return Math.max(0, G.scrollWidth - G.clientWidth); }
function glideTo(x) {
  gTarget = clamp(x, 0, gMax());
  if (RM) { G.scrollLeft = gTarget; return; }
  cancelAnimationFrame(gAnim);
  const step = () => { const d = gTarget - G.scrollLeft; if (Math.abs(d) < .5) { G.scrollLeft = gTarget; return; } G.scrollLeft += d * .16; gAnim = requestAnimationFrame(step); };
  gAnim = requestAnimationFrame(step);
}
function gStep(dir) {
  const figs = $$('figure', G), o0 = figs.length ? figs[0].offsetLeft : 0, x = G.scrollLeft + 2, pos = f => f.offsetLeft - o0;
  if (dir > 0) { const f = figs.find(f => pos(f) > x + 4); glideTo(f ? pos(f) : gMax()); }
  else { const f = [...figs].reverse().find(f => pos(f) < x - 4); glideTo(f ? pos(f) : 0); }
}
function gUpdate() {
  const m = gMax(); bar.style.setProperty('--p', (m > 0 ? G.scrollLeft / m * 100 : 0) + '%');
  gaPrev.disabled = G.scrollLeft < 4; gaNext.disabled = G.scrollLeft > m - 4;
}
G.addEventListener('wheel', e => {
  const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  if (!gMax()) return;
  e.preventDefault();
  const base = Math.abs(gTarget - G.scrollLeft) > 1 ? gTarget : G.scrollLeft;
  glideTo(base + d * 1.1);
}, { passive: false });
G.addEventListener('scroll', gUpdate); addEventListener('resize', () => { if (!O.hidden) gUpdate(); });
gaPrev.addEventListener('click', () => gStep(-1)); gaNext.addEventListener('click', () => gStep(1));
let dragging = false, sx = 0, sl = 0, moved = 0, lastX = 0, vel = 0;
G.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0) return;
  cancelAnimationFrame(gAnim); dragging = true; moved = 0; sx = lastX = e.clientX; sl = G.scrollLeft; vel = 0; G.classList.add('drag');
});
addEventListener('pointermove', e => { if (!dragging) return; moved = e.clientX - sx; vel = e.clientX - lastX; lastX = e.clientX; G.scrollLeft = sl - moved; });
addEventListener('pointerup', () => { if (!dragging) return; dragging = false; G.classList.remove('drag'); if (Math.abs(moved) > 6) glideTo(G.scrollLeft - vel * 12); });
G.addEventListener('click', e => { const f = e.target.closest('figure'); if (f && Math.abs(moved) < 6) openPull(f, $('img', f).src); });
addEventListener('keydown', e => {
  if (O.hidden || pullSrc) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); gStep(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); gStep(-1); }
});

/* ------------------------------------------------ pull-out viewer: the art flies out of its card */
const PL = $('.pull'), PB = $('.pull__img'), PI = $('.pull__img img');
let pullSrc = null, pullRot = 0, pullTimer = 0, pullFocus = null;
function rectTransform(r, box, rot) {
  const b = { l: parseFloat(box.style.left), t: parseFloat(box.style.top), w: parseFloat(box.style.width), h: parseFloat(box.style.height) };
  return `translate(${(r.left + r.width / 2 - (b.l + b.w / 2)).toFixed(1)}px,${(r.top + r.height / 2 - (b.t + b.h / 2)).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(r.width / b.w).toFixed(4)},${(r.height / b.h).toFixed(4)})`;
}
function openPull(el, src, rot = 0) {
  if (pullSrc) return;
  clearTimeout(pullTimer); pullSrc = el; pullRot = rot; pullFocus = document.activeElement;
  tag.classList.remove('on');
  const r = el.getBoundingClientRect();
  const place = () => {
    const ar = (PI.naturalWidth && PI.naturalHeight) ? PI.naturalWidth / PI.naturalHeight : r.width / r.height;
    const W = innerWidth, H = innerHeight, h = Math.min(H * .86, W * .88 / ar), w = h * ar;
    Object.assign(PB.style, { left: (W - w) / 2 + 'px', top: (H - h) / 2 + 'px', width: w + 'px', height: h + 'px', transition: 'none' });
    PB.style.transform = rectTransform(r, PB, rot);
    el.style.visibility = 'hidden'; if (O.hidden) document.body.style.overflow = 'hidden';
    PL.hidden = false; PL.classList.remove('shine'); void PB.offsetWidth;
    PB.style.transition = RM ? 'none' : 'transform .9s cubic-bezier(.16,1.18,.3,1)';
    PB.style.transform = 'none'; PL.classList.add('on', 'shine');
    $('.pull__close').focus({ preventScroll: true });
  };
  PI.onload = null; PI.src = src;
  if (PI.complete && PI.naturalWidth) place(); else PI.onload = place;
}
function closePull() {
  if (!pullSrc) return;
  const el = pullSrc, r = el.getBoundingClientRect();
  PB.style.transition = RM ? 'none' : 'transform .65s cubic-bezier(.6,0,.22,1)';
  PB.style.transform = rectTransform(r, PB, pullRot);
  PL.classList.remove('on');
  pullTimer = setTimeout(() => { el.style.visibility = ''; if (O.hidden) document.body.style.overflow = ''; PL.hidden = true; PL.classList.remove('shine'); pullSrc = null; if (pullFocus) pullFocus.focus({ preventScroll: true }); }, RM ? 0 : 640);
}
PL.addEventListener('click', closePull);
wall.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openPull(b, $('img', b).src, -9); });
function openLB(src, el) { openPull(el || $('.proj__gallery figure'), src); }

/* ------------------------------------------------ Claude deck: springs */
const cards = $$('.card');
const ST = cards.map(() => ({ x: 0, y: 0, r: 0, s: 1, rx: 0, ry: 0, v: [0, 0, 0, 0, 0, 0] }));
let hov = -1, tiltX = 0, tiltY = 0;
cards.forEach((card, i) => {
  card.addEventListener('pointerenter', () => { hov = i; });
  card.addEventListener('pointerleave', () => { if (hov === i) hov = -1; tiltX = tiltY = 0; });
  card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); tiltX = (e.clientY - r.top) / r.height - .5; tiltY = (e.clientX - r.left) / r.width - .5; });
  card.addEventListener('focus', () => { hov = i; }); card.addEventListener('blur', () => { if (hov === i) hov = -1; });
  card.addEventListener('click', () => { hov = -1; openPull(card, card.dataset.full, ST[i].r); });
});
function springDeck(f, dt) {
  const cw = cards[0].offsetWidth, k = 190, damp = 17, step = Math.min(dt, 1 / 30);
  cards.forEach((card, i) => {
    const o = i - 1.5, s = ST[i];
    let T = [o * cw * .54 * f, o * o * 12 * f, o * (2 + 5 * f), 1, 0, 0];
    const hv = hov >= 0 ? hov : (TOUCH && f > .9 && !pullSrc ? Math.floor(performance.now() / 2600) % cards.length : -1);
    if (hv >= 0 && pullSrc !== card) {
      const d = i - hv;
      if (d === 0) T = [T[0], T[1] - cw * .16, 0, 1.1, -tiltX * 14, tiltY * 16];
      else T = [T[0] + Math.sign(d) * cw * .3 / Math.abs(d), T[1] + 10, T[2] + Math.sign(d) * 4, .95, 0, 0];
    }
    const cur = [s.x, s.y, s.r, s.s, s.rx, s.ry];
    for (let j = 0; j < 6; j++) {
      if (RM) { cur[j] = T[j]; continue; }
      const a = k * (T[j] - cur[j]) - damp * s.v[j]; s.v[j] += a * step; cur[j] += s.v[j] * step;
    }
    [s.x, s.y, s.r, s.s, s.rx, s.ry] = cur;
    card.style.transform = `translate(-50%,-50%) translate3d(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px,0) rotate(${s.r.toFixed(2)}deg) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${s.s.toFixed(4)})`;
    card.style.zIndex = hv === i ? 30 : 10 - Math.abs(i - (hv < 0 ? 1.5 : hv)) * 2 | 0;
  });
}

addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (pullSrc) closePull(); else if (!O.hidden) closeProject(); });

const toast = $('.toast'); let tt;
function say(t) { toast.textContent = t; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); }
$('.copy').addEventListener('click', async e => {
  const v = e.currentTarget.dataset.copy;
  try { await navigator.clipboard.writeText(v); say('E-mail copiado'); } catch { say(v); }
});

// test hook: ?at=N parks the journey in chapter N (used for screenshots)
const AT = new URLSearchParams(location.search).get('at');
if (AT !== null) { window.__snap = true; window.__S = CH[+AT].start + CH[+AT].len * OFF[+AT]; }

// deep link #cica etc.
const di = PROJECTS.findIndex(p => p.id === location.hash.slice(1));
if (di >= 0) setTimeout(() => { go(3); setTimeout(() => openProject(di, innerWidth / 2, innerHeight / 2), 600); }, 1500);
}
