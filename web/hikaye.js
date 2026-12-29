/* Adım adım çizim hikâyeleri: atölye ve mobil bar.
   Kaydırma yalnız hangi adımda olduğumuzu söyler. Adımın çizimi video gibi kendi hızında oynar ve bitmiş hâlinde durur. */
(() => {
  'use strict';
  const sinir = (v, a, b) => Math.max(a, Math.min(b, v));
  const ara = (v, a, b) => sinir((v - a) / (b - a), 0, 1);
  const kar = (a, b, k) => a + (b - a) * k;
  const yum = k => k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2;
  const cik = k => 1 - (1 - k) ** 3;
  const dus = k => k * k;
  const yay = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
  const RAD = Math.PI / 180;

  const kutu = new Map();
  const el = id => { let e = kutu.get(id); if (!e) { e = { d: document.getElementById(id), tr: '', op: '', y: '', m: '' }; kutu.set(id, e); } return e; };
  const yaz = (id, s) => { const e = el(id); if (e.tr !== s) { e.tr = s; e.d.setAttribute('transform', s); } };
  const n1 = v => Math.round(v * 100) / 100;
  /* yer, açı, ölçek, dönme noktasının tabandan yüksekliği */
  const koy = (id, x, y, r = 0, sx = 1, sy = sx, m = 0) => yaz(id, `translate(${n1(x)} ${n1(y - m)}) rotate(${n1(r)}) scale(${n1(sx)} ${n1(sy)})${m ? ` translate(0 ${n1(m / sy)})` : ''}`);
  const gor = (id, v) => { const e = el(id), s = n1(v) + ''; if (e.op !== s) { e.op = s; e.d.style.opacity = s; e.d.style.visibility = v > .004 ? 'visible' : 'hidden'; } };
  const yol = (id, d) => { const e = el(id); if (e.y !== d) { e.y = d; e.d.setAttribute('d', d); } };
  const metin = (id, s) => { const e = el(id); if (e.m !== s) { e.m = s; e.d.textContent = s; } };
  /* akan sıvı: on ucu iner, sonra arka ucu iner */
  const akit = (id, x, y1, y2, bas, son) => {
    const var_ = bas > 0 && son < 1;
    gor(id, var_ ? 1 : 0);
    if (var_) yol(id, `M${n1(x)} ${n1(kar(y1, y2, son))}V${n1(kar(y1, y2, bas))}`);
  };

  const YER = 740;

  /* ---------- atölye ---------- */
  function atolye(T, w) {
    const r = (a, b) => ara(T, a, b);

    /* 1. ölç */
    const sik = T > .3 && T < 2 ? Math.abs(Math.sin((T - .3) * 3.7)) : 0;
    koy('a-limon', 165, 335 - 60 * dus(r(2.1, 2.5)), 0, 1 + .09 * sik, 1 - .16 * sik);
    gor('a-limon', 1 - r(2.2, 2.5));
    const dolu = r(.6, 2), seviye = kar(-4, -112, dolu);
    akit('a-akis1', 165, 345, 640 + seviye, r(.42, .62), r(1.9, 2.05));
    const g = yum(r(2.25, 2.85)), d = yum(r(3.75, 4.35)), aci = 110 * yum(r(2.7, 3.5)) * (1 - d);
    const jx = kar(kar(165, 443, g), 165, d), jy = kar(kar(640, 235, g), 640, d);
    const jcik = r(9.6, 9.95);
    koy('a-olcu', jx, jy + 30 * jcik, aci); gor('a-olcu', 1 - jcik);
    const s = Math.sin(aci * RAD), c = Math.cos(aci * RAD), dudakX = 70 * c + 150 * s, dudakY = 70 * s - 150 * c;
    const yuzey = T > 3.6 ? 400 : Math.max(seviye, dudakY);
    yaz('a-olcu-sivi', `rotate(${n1(-aci)}) translate(0 ${n1(yuzey)})`);
    const dok = dudakY > -112 && T > 2.6 && T < 3.75;
    akit('a-akis2', jx + dudakX - 3, jy + dudakY - 4, 430, dok ? ara(T, 2.95, 3.15) : 0, ara(T, 3.5, 3.72));
    metin('a-ml', Math.round(30 * dolu) + ' ml');
    gor('a-olcu-yazi', 1 - r(2.2, 2.45));

    /* 2. çalkala */
    let sars = 0;
    [[532, .1], [590, .42], [560, .74]].forEach(([x, b], i) => {
      const k = ara(T, 4.4 + b, 4.4 + b + .5);
      koy('a-buz' + i, x, kar(-60, 480, dus(k)), 25 + k * (i % 2 ? 160 : -140)); gor('a-buz' + i, k > 0 && k < 1 ? 1 : 0);
      const v = T - 4.4 - b - .5; if (v > 0 && v < .3) sars += Math.sin(v * 42) * (1 - v / .3) * 2.4;
    });
    const kap = r(5.75, 6.2), bask = T > 6.15 && T < 6.45 ? Math.sin((T - 6.15) / .3 * Math.PI) : 0;
    koy('a-yaka', 0, kar(-260, 0, dus(kap))); gor('a-yaka', r(5.65, 5.8));
    const A = yum(r(6.4, 6.8)) * (1 - yum(r(8.8, 9.3))), f = Math.sin((T - 6.4) * 20);
    gor('a-yay', A > .5 ? .35 + .65 * Math.abs(f) : 0);
    gor('a-buzlu', r(7, 8.7));
    metin('a-sn', Math.round(12 * r(6.6, 8.9)) + ' sn');
    gor('a-sure', r(6.4, 6.6) * (1 - r(9.6, 9.8)));

    /* 3. süz */
    const q = yum(r(10.5, 11.3)), u = yum(r(13.3, 14.1)), uz = r(14.2, 14.7);
    let sx = 560 - 110 * A + f * 78 * A, sy = YER - 70 * A - Math.abs(f) * 34 * A, sr = sars + f * 25 * A;
    if (q > 0) { sx = kar(kar(560, 481, q), 650, u); sy = kar(kar(YER, 415, q), YER, u); sr = -115 * q * (1 - u) + (q === 1 && u === 0 ? Math.sin(T * 26) * 1.6 : 0); }
    for (const id of ['a-shaker', 'a-shaker-on']) { koy(id, sx + 260 * dus(uz), sy, sr, 1 + bask * .03, 1 - bask * .04, 200); gor(id, 1 - r(14.35, 14.7)); }
    /* tepe kapağı açılıp yere konur */
    const t3 = yum(r(10, 10.5));
    koy('a-tepe', 0, kar(-260, 0, dus(kap))); gor('a-tepe', T < 10 ? r(5.65, 5.8) : 0);
    koy('a-tepe2', kar(560, 800, t3), kar(YER - 397, YER, dus(t3)) - 90 * Math.sin(Math.PI * t3), 360 * t3); gor('a-tepe2', T >= 10 ? 1 - uz : 0);
    const bg = yay(r(9.85, 10.35));
    koy('a-bardak', 300, YER, 0, Math.max(.01, bg)); gor('a-bardak', bg > 0 ? 1 : 0);
    const sev = kar(-14, -188, r(11.25, 13.1));
    yaz('a-sivi', `translate(${n1(T > 11 ? -((T * 60) % 80) : 0)} ${n1(sev)})`); gor('a-sivi', r(11.2, 11.3));
    akit('a-akis3', 300, 300, YER + sev + 4, r(11.15, 11.32), r(13.05, 13.2));
    [[-38, -34, 8], [34, -32, -11], [-6, -92, 20]].forEach(([x, y, a], i) => {
      const yy = Math.min(y, sev + 26 + (i === 2 ? 0 : 22 + i * 14));
      koy('a-bb' + i, x, yy + (yy < y ? Math.sin(w * 1.8 + i * 2) * 2.5 : 0), a + (yy < y ? Math.sin(w * 1.3 + i) * 3 : 0), .82);
    });

    /* 4. süsle: bardağa yaklaşırız */
    const y4 = yum(r(14.4, 15.3)), z = kar(1, 1.4, y4);
    yaz('a-kamera', `translate(${n1(30 * y4)} ${n1(YER - YER * z)}) scale(${n1(z)})`);
    const l = cik(r(15.1, 15.8));
    koy('a-dilim', kar(640, 392, l), kar(330, 484, l) - 60 * Math.sin(Math.PI * l), kar(400, 14, l)); gor('a-dilim', r(15.1, 15.25));
    const na = r(15.7, 16.2), ns = T > 16.2 ? Math.exp(-(T - 16.2) * 5) * Math.sin((T - 16.2) * 16) * 10 : 0;
    koy('a-nane', 252, kar(200, 516, dus(na)), kar(-70, -8, na) + ns); gor('a-nane', r(15.7, 15.8));
    const p = yay(r(16.4, 16.9)), sk = Math.sin(Math.PI * r(17.1, 17.7)), pc = r(18, 18.4);
    koy('a-kabuk', 330 + 40 * (1 - p), 352 - 50 * dus(pc), -12, .95 - .24 * sk, .95 + .22 * sk); gor('a-kabuk', r(16.4, 16.55) * (1 - pc));
    for (let i = 0; i < 9; i++) {
      const bk = 17.2 + (i * 4 % 9) * .045, k = ara(T, bk, bk + .5), yon = (i - 4) / 4;
      koy('a-pus' + i, 330 + yon * 62 * k + 4 * yon, 376 + 104 * dus(k) + 20 * k, 0, 1 - .3 * k); gor('a-pus' + i, k > 0 && k < 1 ? 1 : 0);
    }
    for (let i = 0; i < 3; i++) { const k = yay(ara(T, 18.2 + i * .15, 18.7 + i * .15)); koy('a-isik' + i, [170, 448, 420][i], [470, 400, 640][i], 0, Math.max(.01, k * (1 + .14 * Math.sin(w * 3 + i * 2)))); gor('a-isik' + i, k > 0 ? 1 : 0); }
  }

  /* ---------- mobil bar ---------- */
  const KUTU = [[640, 0, 0], [790, 0, 0], [640, -112, 0]];
  function bar(T, w) {
    const r = (a, b) => ara(T, a, b);
    /* araç: gelir, geri çekilir, sonda dönüp yükler ve gider */
    const v1 = cik(r(0, 1.5)), v2 = dus(r(4.1, 4.9)), v3 = cik(r(15.6, 16.6)), v4 = yum(r(18.3, 19.4));
    let vx = kar(kar(-560, 290, v1), -560, v2); if (T > 15) vx = kar(kar(-560, 240, v3), 450, v4);
    const son = r(18.9, 19.6), dur = T > 1.3 && T < 1.9 ? Math.sin((T - 1.3) * 16) * (1.9 - T) * 4 : 0;
    koy('b-arac', vx, YER - 4 + dur + Math.sin(w * 17) * 1.2 * son); gor('b-arac', vx > -540 ? 1 : 0);
    const don = vx * 1.36 + w * 420 * son;
    koy('b-teker1', -130, -40, don); koy('b-teker2', 132, -40, don);
    koy('b-far', 216, -98); gor('b-far', Math.max((1 - r(1.6, 2)) * (T < 4 ? 1 : 0), r(18, 18.5)) );
    const kapi = Math.max(yum(r(1.6, 2)) * (T < 4.05 ? 1 : 0) * (1 - r(3.75, 4)), yum(r(16.4, 16.8)) * (1 - yum(r(17.95, 18.25))));
    koy('b-kapi', -112 * kapi, 0);
    yaz('b-yol', `translate(${n1(-((w * 330 * son) % 90))} 0)`); gor('b-yol', son);
    koy('b-ay', 735, kar(300, 190, cik(r(17.4, 18.6)))); gor('b-ay', r(17.4, 18.2));

    /* kasalar */
    KUTU.forEach(([x, y], i) => {
      const a = ara(T, 2.1 + i * .42, 2.65 + i * .42), b = yum(ara(T, 4.75 + i * .06, 5.3 + i * .06)), yuk = 16.8 + [.3, .6, 0][i], c = ara(T, yuk, yuk + .5), sira = [560, 710, 560][i];
      let kx = kar(290, x, cik(a)), ky = kar(-60, y, a) - 130 * Math.sin(Math.PI * a), ol = kar(.5, 1, cik(a)), gr = a > 0 ? 1 : 0;
      if (T > 4.7) { kx = kar(x, [350, 550, 450][i], b); ky = kar(y, 0, b); gr = 1 - r(6.1, 6.15); }
      if (T > 14) { kx = kar(sira, 238, yum(c)); ky = kar(i === 2 ? -112 : 0, -60, c) - 130 * Math.sin(Math.PI * c); ol = kar(1, .5, c); gr = r(15.2, 15.45) * (c < 1 ? 1 : 0); }
      koy('b-kasa' + i, kx, YER - 4 + ky, 0, ol); gor('b-kasa' + i, gr);
    });

    /* tezgâh */
    for (let i = 0; i < 6; i++) {
      const k = yay(ara(T, 5.3 + i * .09, 5.75 + i * .09)) * (1 - dus(r(15, 15.4)));
      koy('b-tahta' + i, 150 + i * 100, YER - 4, 0, 1, Math.max(.001, k)); gor('b-tahta' + i, k > .001 ? 1 : 0);
    }
    const ust = dus(r(6.1, 6.45)), alt = dus(r(15, 15.4));
    koy('b-ust', 450, kar(kar(250, YER - 204, ust), YER - 4, alt)); gor('b-ust', r(6.05, 6.2) * (1 - r(15.35, 15.42)));
    const tb = yay(r(6.6, 7.05)) * (1 - r(14.6, 14.9)); koy('b-tabela', 450, YER - 106, 0, Math.max(.01, tb)); gor('b-tabela', tb > 0 ? 1 : 0);

    /* direkler, tel, lambalar */
    const di = cik(r(6.8, 7.3)) * (1 - dus(r(14.9, 15.2)));
    koy('b-direk1', 118, YER - 4, 0, 1, Math.max(.001, di)); koy('b-direk2', 782, YER - 4, 0, 1, Math.max(.001, di)); gor('b-direk1', di > .001 ? 1 : 0); gor('b-direk2', di > .001 ? 1 : 0);
    const tel = yum(r(7.2, 7.8)) * (1 - r(14.6, 14.9)); el('b-tel').d.style.strokeDashoffset = n1(1 - tel); gor('b-tel', tel > 0 ? 1 : 0);
    for (let i = 0; i < 5; i++) {
      const k = yay(ara(T, 7.35 + i * .1, 7.7 + i * .1)) * (1 - ara(T, 14.5, 14.75));
      const ix = 206 + i * 122, sal = Math.sin(w * 1.1 + i) * 2.5;
      koy('b-lamba' + i, ix, 173 + 62 * (1 - ((ix - 450) / 332) ** 2), sal, Math.max(.01, k)); gor('b-lamba' + i, k > 0 ? 1 : 0);
      gor('b-yanik' + i, ara(T, 8.2 + i * .16, 8.3 + i * .16) * (1 - ara(T, 14.05 + i * .06, 14.12 + i * .06)));
    }

    /* servis */
    const a = r(9.4, 9.9) * (1 - r(13.9, 14.2)), koyu = yay(r(7.8, 8.3)) * (1 - r(14.35, 14.6));
    [[232, 0], [352, 1.7]].forEach(([x, faz], i) => {
      const f = Math.sin(w * 19 + faz), g = a * (.5 + .5 * Math.sin(w * 1.6 + i * Math.PI)) ** .6;
      koy('b-sh' + i, x + f * 17 * g, YER - 224 - 34 * g - Math.abs(f) * 12 * g, f * 21 * g, Math.max(.01, .42 * koyu), Math.max(.01, .42 * koyu), 80); gor('b-sh' + i, koyu > 0 ? 1 : 0);
    });
    for (let i = 0; i < 4; i++) {
      const dz = ara(T, 9.5 + i * .25, 9.9 + i * .25) * (1 - r(14.2, 14.5)), k = (w * .13 + i / 4 + .06) % 1;
      const ucus = ara(k, .8, 1), x = kar(438, 700, Math.min(1, k / .8)) + ucus * 150, h = Math.sin(Math.PI * ucus * .75) * 60;
      koy('b-br' + i, x, YER - 224 - h, 9 * ucus, .36 * yay(ara(k, 0, .09))); gor('b-br' + i, dz * (1 - ara(k, .93, 1)));
    }
  }

  const HIKAYE = { atolye: { ciz: atolye, bit: [4.4, 9.6, 14.2, 19] }, bar: { ciz: bar, bit: [4, 9.4, 14, 19.6] } };
  const liste = [...document.querySelectorAll('[data-hikaye]')].map(e => {
    const h = { e, ...HIKAYE[e.dataset.hikaye], T: 0, son: -1, sonIl: '', basladi: false, cizim: e.querySelector('.cizim'), cetvel: e.querySelector('.cetvel'), dugme: [...e.querySelectorAll('.cetvel button')], adim: [...e.querySelectorAll('.adim')] };
    h.dugme.forEach((b, i) => b.addEventListener('click', () => {
      const r = e.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .4) / h.bit.length });
    }));
    return h;
  });

  function yaziyi(h, i) {
    if (h.son === i) return; h.son = i;
    h.adim.forEach((a, j) => a.classList.toggle('acik', j === i));
    h.dugme.forEach((b, j) => { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }

  const ustSerit = document.querySelector('.ust');
  let sonKay = -1, bekleme = 0;
  window.hikayeler = (w, dt, durgun) => {
    const ust = ustSerit.offsetHeight;
    bekleme = Math.abs(scrollY - sonKay) < 1 ? bekleme + dt : 0; sonKay = scrollY;
    for (const h of liste) {
      const r = h.e.getBoundingClientRect(), vh = innerHeight, n = h.bit.length;
      if (r.top >= vh) { h.T = 0; if (h.son === -1) { h.ciz(0, 0); yaziyi(h, 0); } continue; }
      if (r.bottom <= 0) { h.T = h.bit[n - 1]; continue; }
      const i = sinir(Math.floor(-r.top / (r.height - vh) * n), 0, n - 1);
      /* sahne ekrana tam oturmadan başlamaz. Kişi çizim bütünüyle görünürken az yukarıda durduysa kısa bir beklemeden sonra başlar */
      if (r.top <= ust + vh * .02) h.basladi = true;
      else if (r.top > ust + vh * .3) h.basladi = false;
      else if (bekleme > .8 && h.cizim.getBoundingClientRect().bottom <= vh) h.basladi = true;
      const hedef = h.basladi ? h.bit[i] : 0;
      if (durgun) h.T = h.bit[i];
      else if (h.T < hedef) { const geri = h.bit.findIndex(b => h.T < b); h.T = Math.min(hedef, h.T + dt * (1 + (i - geri) * 1.6)); }
      else h.T = Math.max(hedef, h.T - dt * (4 + (h.T - hedef) * 1.5));
      let j = h.bit.findIndex(b => h.T <= b + 1e-6); if (j < 0) j = n - 1;
      yaziyi(h, j);
      const bas = j ? h.bit[j - 1] : 0, il = ((j + (h.T - bas) / (h.bit[j] - bas)) / n * 100).toFixed(2) + '%';
      if (il !== h.sonIl) { h.sonIl = il; h.cetvel.style.setProperty('--il', il); }
      h.ciz(h.T, durgun ? 0 : w);
    }
  };
})();
