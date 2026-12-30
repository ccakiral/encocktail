(() => {
  'use strict';
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const RENK = { murekkep: '#1A1A1A', lime: '#C2EF60', mercan: '#FF6F4E', hibiskus: '#EE4C83', kopuk: '#F3F5EA' };

  /* ---------- meyve ve buz çizimleri ---------- */
  const cizim = {};
  function sprite(ad, ciz) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const x = c.getContext('2d');
    x.translate(128, 128);
    ciz(x);
    cizim[ad] = c;
  }
  const daire = (x, r, renk, cx = 0, cy = 0) => { x.fillStyle = renk; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  function dilim(kabuk, beyaz, et) {
    return x => {
      daire(x, 122, kabuk); daire(x, 108, beyaz);
      x.fillStyle = et; x.strokeStyle = et; x.lineJoin = 'round'; x.lineWidth = 10;
      for (let i = 0; i < 8; i++) {
        x.save(); x.rotate(i * Math.PI / 4);
        x.beginPath(); x.moveTo(0, -20); x.arc(0, 0, 90, -Math.PI / 2 - .27, -Math.PI / 2 + .27); x.closePath(); x.fill(); x.stroke();
        x.restore();
      }
    };
  }
  sprite('lime', dilim('#2F7D32', '#F3F5EA', '#9BD42F'));
  sprite('portakal', dilim('#FF8A1F', '#FFF1D6', '#FFB02E'));
  sprite('greyfurt', dilim('#FFB13D', '#FFF1D6', '#FF5C6C'));
  sprite('buz', x => {
    const k = (s, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(-s, -s, 2 * s, 2 * s, r); x.fill(); };
    k(104, 30, '#1A1A1A'); k(94, 22, '#DDF3F1');
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.roundRect(-72, -72, 100, 22, 11); x.fill();
    x.beginPath(); x.roundRect(-72, -72, 22, 66, 11); x.fill();
    x.fillStyle = '#B5DEDC'; x.beginPath(); x.roundRect(-20, 52, 92, 20, 10); x.fill();
    x.beginPath(); x.roundRect(52, 0, 20, 72, 10); x.fill();
  });
  sprite('nane', x => {
    x.fillStyle = '#1F8A4C'; x.beginPath(); x.moveTo(-120, 0); x.bezierCurveTo(-60, -92, 60, -84, 122, 0); x.bezierCurveTo(60, 84, -60, 92, -120, 0); x.fill();
    x.fillStyle = '#35AD66'; x.beginPath(); x.moveTo(-120, 0); x.bezierCurveTo(-60, -92, 60, -84, 122, 0); x.closePath(); x.fill();
    x.strokeStyle = '#0F5C31'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(-122, 0); x.lineTo(92, 0);
    for (let i = -60; i < 80; i += 40) { x.moveTo(i, 0); x.lineTo(i + 26, -36); x.moveTo(i, 0); x.lineTo(i + 26, 36); }
    x.stroke();
  });
  sprite('ahududu', x => {
    daire(x, 104, '#A30F3D');
    [[0, 0], [58, 0], [-58, 0], [29, 50], [-29, 50], [29, -50], [-29, -50], [82, 46], [-82, 46], [82, -46], [-82, -46], [0, 92], [0, -92]].forEach(([a, b]) => { daire(x, 31, '#A30F3D', a, b); daire(x, 27, '#D81E5B', a, b); daire(x, 8, '#FF9DBC', a - 9, b - 10); });
  });
  sprite('yaban', x => {
    daire(x, 110, '#2B347F'); daire(x, 92, '#3F4BB0', -10, -10);
    x.fillStyle = '#1B2157'; x.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 46, a = i * Math.PI / 5; x.lineTo(16 + Math.cos(a) * r, -22 + Math.sin(a) * r); }
    x.fill();
  });

  /* ---------- sıvı ---------- */
  const SUTUN = 72;
  class Yuzey {
    constructor() { this.h = new Float32Array(SUTUN + 1); this.v = new Float32Array(SUTUN + 1); this.faz = Math.random() * 6; }
    adim() {
      const { h, v } = this;
      for (let i = 0; i <= SUTUN; i++) {
        const sol = h[Math.max(0, i - 1)], sag = h[Math.min(SUTUN, i + 1)];
        v[i] = (v[i] + (sol + sag - 2 * h[i]) * .19 - h[i] * .012) * .977;
      }
      for (let i = 0; i <= SUTUN; i++) h[i] = sinir(h[i] + v[i], -90, 90);
    }
    vur(x, guc, G, yay = 3) {
      const m = x / G * SUTUN;
      for (let i = Math.max(0, Math.floor(m - yay)); i <= Math.min(SUTUN, m + yay); i++) this.v[i] += guc * (1 - Math.abs(i - m) / (yay + 1));
    }
    y(x, G, t) {
      const m = sinir(x / G, 0, 1) * SUTUN, i = Math.min(SUTUN - 1, Math.floor(m)), k = m - i;
      return this.h[i] * (1 - k) + this.h[i + 1] * k + (azHareket.matches ? 0 : Math.sin(x * .0062 + t * 1.1 + this.faz) * 7 + Math.sin(x * .017 - t * 1.6) * 3);
    }
  }

  const arka = $('#sivi'), on = $('#yuzen'), a2 = arka.getContext('2d'), o2 = on.getContext('2d');
  let G = 0, Y = 0, oran = 1;
  const katlar = [
    { id: 'acilis', renk: RENK.lime },
    { id: 'atolye', renk: RENK.mercan, ince: '#FFA58E', yuzer: ['buz', 'lime', 'buz', 'nane', 'lime'] },
    { id: 'bar', renk: RENK.murekkep, ince: '#3A3B37', yuzer: ['portakal', 'buz', 'buz', 'greyfurt'] },
    { id: 'iletisim', renk: RENK.kopuk, ince: '#FFFFFF', yuzer: ['lime', 'buz', 'greyfurt', 'nane'] }
  ].map(k => ({ ...k, el: document.getElementById(k.id), su: new Yuzey(), yer: 0, top: 0 }));

  let yuzenler = [];
  const boy = ad => (({ buz: 40, lime: 46, portakal: 52, greyfurt: 56, nane: 36, ahududu: 28, yaban: 23 })[ad]) * sinir(G / 1250, .62, 1.3);
  function yuzdur(ad, kat, x, y, vx = 0, vy = 0) {
    yuzenler.push({ ad, kat, x, y, vx, vy, r: boy(ad), a: Math.random() * 6, va: (Math.random() - .5) * .05, islak: y >= -10 });
  }
  function doldur() {
    yuzenler = [];
    katlar.forEach(k => (k.yuzer || []).forEach((ad, i, d) => {
      if (G < 700 && i > 3) return;
      yuzdur(ad, k, G * ((i + .5 + (Math.random() - .5) * .5) / Math.min(d.length, G < 700 ? 4 : 9)), 0);
    }));
  }

  function olc() {
    const eski = G;
    G = document.documentElement.clientWidth; Y = arka.clientHeight || innerHeight;
    oran = Math.min(devicePixelRatio || 1, 2);
    [arka, on].forEach(c => { c.width = G * oran; c.height = Y * oran; c.getContext('2d').setTransform(oran, 0, 0, oran, 0, 0); });
    katlar.forEach(k => { k.yer = k.el.getBoundingClientRect().top + scrollY; });
    if (eski !== G) doldur();
  }

  function sivi(ctx, su, y0, G, Y, renk, ince, t) {
    const yol = kayma => {
      ctx.beginPath(); ctx.moveTo(0, Y + 5);
      for (let i = 0; i <= SUTUN; i++) { const x = i / SUTUN * G; ctx.lineTo(x, y0 + su.y(x, G, t) + (kayma ? -13 + Math.sin(x * .011 + t * .9) * 6 : 0)); }
      ctx.lineTo(G, Y + 5); ctx.closePath(); ctx.fill();
    };
    if (ince) { ctx.fillStyle = ince; yol(true); }
    ctx.fillStyle = renk; yol(false);
  }

  const imlec = { x: -999, y: -999, vx: 0, vy: 0 };
  addEventListener('pointermove', e => {
    imlec.vx = sinir(e.clientX - imlec.x, -60, 60); imlec.vy = sinir(e.clientY - imlec.y, -60, 60);
    if (imlec.x < -900) imlec.vx = imlec.vy = 0;
    imlec.x = e.clientX; imlec.y = e.clientY;
  }, { passive: true });

  function fizik(k) {
    if (Math.abs(imlec.y - k.top) < 55) k.su.vur(imlec.x, imlec.vy * .09 - Math.abs(imlec.vx) * .035, G);
    k.su.adim();
  }
  function yuzenFizik(t) {
    for (const f of yuzenler) {
      if (f.kat.top < -350 || f.kat.top > Y + 500) continue;
      const s = f.kat.su.y(f.x, G, t), derin = (f.y - s) / f.r + 1;
      const egim = (f.kat.su.y(f.x + 14, G, t) - f.kat.su.y(f.x - 14, G, t)) / 28;
      f.vy += .55;
      if (derin > 0) {
        if (!f.islak) { f.islak = true; f.kat.su.vur(f.x, sinir(f.vy * .75, 0, 15), G, 2); }
        f.vy -= .55 * 1.35 * Math.min(derin, 2.4);
        f.vy *= .9; f.vx = (f.vx + egim * .22) * .972; f.va = (f.va + egim * .0022) * .97;
      }
      const ix = f.x - imlec.x, iy = f.kat.top + f.y - imlec.y, u = Math.hypot(ix, iy);
      if (u < f.r + 26) { f.vx += imlec.vx * .07; f.vy += imlec.vy * .06; f.va += imlec.vx * .0022; }
      for (const g of yuzenler) {
        if (g === f || g.kat !== f.kat || !g.islak || !f.islak) continue;
        const dx = f.x - g.x, m = f.r + g.r;
        if (Math.abs(dx) < m) f.vx += (dx < 0 ? -1 : 1) * (1 - Math.abs(dx) / m) * .16;
      }
      f.vx = sinir(f.vx, -16, 16); f.x += f.vx; f.y += f.vy; f.a += f.va;
      if (f.x < f.r) { f.x = f.r; f.vx = Math.abs(f.vx) * .5; }
      if (f.x > G - f.r) { f.x = G - f.r; f.vx = -Math.abs(f.vx) * .5; }
    }
  }

  /* ---------- shaker ---------- */
  const dugme = $('#shaker'), govde = $('.sh', dugme), harfler = $$('.dev i');
  $$('.dev i, .sh').forEach((h, i) => h.style.setProperty('--n', i));
  const sh = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, hx: 0, hy: 0, tut: false, guc: 0, oto: 0, son: 0, sonraki: 0, oynadi: false };
  let bas = null;
  dugme.addEventListener('pointerdown', e => { sh.tut = true; sh.oynadi = false; bas = { x: e.clientX - sh.x, y: e.clientY - sh.y, ox: e.clientX, oy: e.clientY }; dugme.setPointerCapture(e.pointerId); });
  dugme.addEventListener('pointermove', e => {
    if (!sh.tut) return;
    if (Math.hypot(e.clientX - bas.ox, e.clientY - bas.oy) > 8) sh.oynadi = true;
    sh.hx = e.clientX - bas.x; sh.hy = e.clientY - bas.y;
  });
  const birak = () => { sh.tut = false; sh.hx = sh.hy = 0; };
  dugme.addEventListener('pointerup', birak);
  dugme.addEventListener('pointercancel', birak);
  dugme.addEventListener('click', () => { if (sh.oynadi) { sh.oynadi = false; return; } if (azHareket.matches) firlat(); else sh.oto = 62; });

  function firlat() {
    const r = govde.getBoundingClientRect(), k = katlar[1], tur = ['buz', 'lime', 'nane', 'portakal', 'buz', 'ahududu'];
    for (let i = 0; i < 5; i++) yuzdur(tur[Math.floor(Math.random() * tur.length)], k, r.left + r.width / 2, azHareket.matches ? 0 : r.top + 20 - k.top, -2 - Math.random() * 11 + (G < 700 ? 3 : 0), -9 - Math.random() * 8);
    const benim = yuzenler.filter(f => f.kat === k), fazla = benim.length - (G < 700 ? 9 : 17);
    if (fazla > 0) { const at = new Set(benim.slice(0, fazla)); yuzenler = yuzenler.filter(f => !at.has(f)); }
    dugme.classList.add('acik'); setTimeout(() => dugme.classList.remove('acik'), 420);
    if (azHareket.matches) ciz(0);
  }
  function shakerFizik(t) {
    if (sh.oto > 0) { sh.oto--; sh.hx = Math.sin(sh.oto * .62) * 34; sh.hy = Math.cos(sh.oto * .9) * 46; if (!sh.oto) { sh.hx = sh.hy = 0; if (sh.guc > 40) sh.guc = 999; } }
    const k = sh.tut || sh.oto ? .34 : .13, s = sh.tut || sh.oto ? .62 : .84;
    const evx = sh.vx, evy = sh.vy;
    sh.vx = (sh.vx + (sh.hx - sh.x) * k) * s; sh.vy = (sh.vy + (sh.hy - sh.y) * k) * s;
    sh.x += sh.vx; sh.y += sh.vy;
    sh.vr = (sh.vr + (sinir(sh.vx * 1.1, -34, 34) - sh.r) * .14) * .8; sh.r += sh.vr;
    if (sh.tut || sh.oto) sh.guc += Math.hypot(sh.vx - evx, sh.vy - evy) * .35;
    sh.guc *= .985;
    if (sh.guc > 190 && t - sh.son > .9) { sh.son = t; sh.guc = 30; firlat(); }
    const e = sinir(sh.guc / 160, 0, 1);
    govde.style.transform = `translate(${sh.x.toFixed(1)}px,${sh.y.toFixed(1)}px) rotate(${sh.r.toFixed(2)}deg)`;
    if (e > .015 || shakerFizik.acik) {
      harfler.forEach((h, i) => {
        const w = Math.sin(t * 31 + i * 1.9) * e;
        h.style.transform = e > .015 ? `translateY(${(w * 9).toFixed(1)}%) rotate(${(Math.sin(t * 27 + i * 2.7) * e * 7).toFixed(2)}deg) scaleY(${(1 + w * .1).toFixed(3)})` : '';
      });
      shakerFizik.acik = e > .015;
    }
  }

  /* ---------- kaydırmaya bağlı sahneler ---------- */
  const baglar = $$('.ust nav a');
  const bardak = $('.bardak');
  let dolum = 0, sonDolum = -1;
  function sahneler(dt = 0) {
    window.hikayeler(dt, azHareket.matches);
    let simdi = 'acilis';
    katlar.forEach(k => { k.top = k.yer - scrollY; if (k.top < innerHeight * .4) simdi = k.id; });
    if (sahneler.son !== simdi) {
      sahneler.son = simdi;
      baglar.forEach(b => { if (b.getAttribute('href') === '#' + simdi) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }
    /* iletişimdeki logo: yarısı görününce dolmaya başlar, bölüm oturunca dolmuş olur, geri kaydırınca boşalır */
    const r = bardak.getBoundingClientRect(), basla = scrollY + r.top + r.height / 2 - innerHeight;
    const bitir = Math.min(document.documentElement.scrollHeight - innerHeight, katlar[3].yer) - 8;
    const hedef = azHareket.matches ? 4 : 4 * sinir((scrollY - basla) / Math.max(1, bitir - basla), 0, 1);
    dolum = azHareket.matches || Math.abs(hedef - dolum) < .004 ? hedef : dolum + (hedef - dolum) * (1 - Math.exp(-dt * 16));
    if (dolum !== sonDolum) { sonDolum = dolum; for (let i = 0; i < 4; i++) { const k = sinir(dolum - i, 0, 1); bardak.style.setProperty('--b' + (i + 1), (1 - (1 - k) ** 2).toFixed(3)); } }
  }

  function ciz(t) {
    let taban = 0;
    katlar.forEach((k, i) => { if (k.top < -120) taban = i; });
    a2.fillStyle = katlar[taban].renk; a2.fillRect(0, 0, G, Y);
    for (let i = taban + 1; i < katlar.length; i++) { const k = katlar[i]; if (k.top < Y + 130) sivi(a2, k.su, k.top, G, Y, k.renk, k.ince, t); }
    o2.clearRect(0, 0, G, Y);
    for (const f of yuzenler) {
      const y = f.kat.top + f.y; if (y < -90 || y > Y + 90) continue;
      o2.save(); o2.translate(f.x, y); o2.rotate(f.a); o2.drawImage(cizim[f.ad], -f.r, -f.r, 2 * f.r, 2 * f.r); o2.restore();
    }
  }

  let acik = false, sonT = 0, birikim = 0, sonKay = 0, dongu = 0;
  function kare(ms) {
    dongu = requestAnimationFrame(kare);
    const t = ms / 1000, gecen = Math.max(0, t - sonT), dt = Math.min(.05, gecen); sonT = t;
    sahneler(Math.min(.25, gecen));
    const hiz = sinir(scrollY - sonKay, -90, 90); sonKay = scrollY;
    birikim += dt;
    let tur = 0;
    while (birikim >= 1 / 60 && tur++ < 3) {
      birikim -= 1 / 60;
      katlar.forEach((k, i) => {
        if (!i || k.top < -150 || k.top > Y + 150) return;
        if (Math.abs(hiz) > 1) for (let j = 0; j <= SUTUN; j++) k.su.v[j] += Math.sin(j / SUTUN * 9 + t * 2 + i) * hiz * .011;
        fizik(k);
      });
      yuzenFizik(t);
      if (scrollY < Y) shakerFizik(t);
    }
    if (tur > 3) birikim = 0;
    imlec.vx *= .7; imlec.vy *= .7;
    ciz(t);
  }
  function baslat() {
    cancelAnimationFrame(dongu);
    if (!acik) return;
    if (azHareket.matches) { sahneler(); ciz(0); return; }
    if (!document.hidden) { sonT = performance.now() / 1000; dongu = requestAnimationFrame(kare); }
  }
  document.addEventListener('visibilitychange', baslat);
  azHareket.addEventListener('change', baslat);
  addEventListener('scroll', () => { if (acik && azHareket.matches) { sahneler(); ciz(0); } }, { passive: true });
  new ResizeObserver(() => { olc(); if (acik && azHareket.matches) { sahneler(); ciz(0); } }).observe(document.body);
  addEventListener('resize', olc);

  /* ---------- yaş kapısı ---------- */
  const kapi = $('#kapi'), soru = $('#kapi-soru'), kok = document.documentElement, site = $('#site');
  const hatirla = d => { try { return d === undefined ? sessionStorage.getItem('en18-1') : sessionStorage.setItem('en18-1', d); } catch { return null; } };
  function ac(odak) {
    acik = true; kapi.remove(); site.inert = false; kok.classList.remove('kapali');
    $('meta[name=theme-color]').content = RENK.murekkep;
    olc(); sonKay = scrollY; baslat();
    if (odak) { const h = $('.ust-logo'); h.focus({ preventScroll: true }); }
  }
  function kapiCiz(ctx, su, seviye, t, w, h) {
    ctx.fillStyle = RENK.murekkep; ctx.fillRect(0, 0, w, h);
    sivi(ctx, su, seviye, w, h, RENK.lime, '#E4FBA6', t);
  }
  function kapiAc() {
    hatirla('1');
    if (azHareket.matches) return ac(true);
    const c = $('#kapi-sivi'), ctx = c.getContext('2d'), w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2);
    c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const su = new Yuzey(), logo = $('.kapi-logo'), dolu = $('.kapi-dolu'), lr = logo.getBoundingClientRect();
    kapi.classList.add('akiyor');
    const bas = performance.now(), sure = 1500;
    (function adim(ms) {
      const p = sinir((ms - bas) / sure, 0, 1), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2, t = ms / 1000;
      const seviye = (h + 40) - e * (h + 130);
      su.vur(w * (.5 + Math.sin(t * 5) * .4), 2.6 * (1 - p), w, 6); su.adim();
      kapiCiz(ctx, su, seviye, t, w, h);
      dolu.style.clipPath = `inset(${sinir(seviye + su.y(w / 2, w, t) - lr.top, 0, lr.height).toFixed(1)}px 0 0 0)`;
      $('.kapi-bos').style.clipPath = `inset(0 0 ${sinir(lr.bottom - seviye - su.y(w / 2, w, t), 0, lr.height).toFixed(1)}px 0)`;
      if (p < 1) return requestAnimationFrame(adim);
      const hr = $('.ust-logo').getBoundingClientRect();
      logo.animate([{ transform: 'none' }, { transform: `translate(${hr.left - lr.left}px,${hr.top - lr.top}px) scale(${hr.width / lr.width})` }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.then(() => {
        kok.classList.add('acildi'); ac(true); setTimeout(() => kok.classList.remove('acildi'), 1700);
      });
    })(bas);
  }
  $('#evet').addEventListener('click', kapiAc, { once: true });
  $('#hayir').addEventListener('click', () => {
    kapi.dataset.durum = 'hayir'; soru.textContent = 'O zaman sizi 18 olunca bekleriz.';
    $('#geri').hidden = false; $('#geri').focus();
  });
  $('#geri').addEventListener('click', () => {
    kapi.dataset.durum = 'soru'; soru.textContent = '18 yaşınızı doldurdunuz mu?';
    $('#geri').hidden = true; $('#hayir').focus();
  });

  olc();
  if (hatirla() === '1') ac(false); else $('#evet').focus({ preventScroll: true });
  document.fonts?.ready.then(olc);
})();
