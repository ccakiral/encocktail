/* Mutfak hesabı: kaç meyve, kaç gram kabuk ve asit, kaç gram şeker.
   Ayrı hesaplayıcı da, işin alım listesi ve fiyatı da buradan hesaplanır.
   Super juice oranları Kevin Kos'un sayfasından, 1 g kabuk başına (kevinkos.com, "How to get 8x as much juice" ve "Grapefruit super juice").
   Meyve ölçüleri bir tanesi içindir; panelden üstüne yazılan değer (D.mutfak) bunların yerine geçer. */
const MUTFAK = (() => {
  const MEYVE = {
    lime: { ad: 'Lime', birim: 'adet', kabuk: 12.5, su: 25, dilim: 8, serit: 4 },
    limon: { ad: 'Limon', birim: 'adet', kabuk: 12.5, su: 40, dilim: 8, serit: 6 },
    portakal: { ad: 'Portakal', birim: 'adet', kabuk: 25, su: 70, dilim: 8, serit: 8 },
    greyfurt: { ad: 'Greyfurt', birim: 'adet', kabuk: 50, su: 130, dilim: 10, serit: 12 },
    mandalina: { ad: 'Mandalina', birim: 'adet', su: 35, serit: 4 },
    ananas: { ad: 'Ananas', birim: 'adet', dilim: 20 },
    salatalik: { ad: 'Salatalık', birim: 'adet', su: 100, dilim: 20 },
    karpuz: { ad: 'Karpuz', birim: 'kg', su: 500 },
    kavun: { ad: 'Kavun', birim: 'kg', su: 400 },
    zencefil: { ad: 'Taze zencefil', birim: 'kök', dilim: 20 },
    nane: { ad: 'Nane', birim: 'demet', dal: 12, yaprak: 120 },
    feslegen: { ad: 'Fesleğen', birim: 'demet', dal: 10, yaprak: 80 },
    biberiye: { ad: 'Biberiye', birim: 'demet', dal: 10 },
    kekik: { ad: 'Kekik', birim: 'demet', dal: 15 }
  };
  const OLCU = { kabuk: 'Kabuk (g)', su: 'Suyu (ml)', dilim: 'Dilim', serit: 'Kabuk şeridi', dal: 'Dal', yaprak: 'Yaprak' };
  const ORAN = { lime: { sitrik: .66, malik: .33, msg: 0, su: 16.66 }, limon: { sitrik: 1, malik: 0, msg: 0, su: 16.66 }, portakal: { sitrik: .9, malik: .1, msg: 0, su: 16.66 }, greyfurt: { sitrik: .8, malik: .2, msg: .033, su: 16.66 } };
  const ASIT = { sitrik: 'Sitrik asit', malik: 'Malik asit', msg: 'MSG' };
  /* 1 litre için. Şeker ve su eşit ağırlıkta, 1 litresi yaklaşık 1.230 g gelir. */
  const KARISIM = [
    { ad: 'şeker şurubu', verim: 1000, icerik: [[615, 'g', 'toz şeker'], [615, 'g', 'su']] },
    { ad: 'esmer şeker şurubu', verim: 1000, icerik: [[615, 'g', 'esmer şeker'], [615, 'g', 'su']] },
    { ad: 'bal şurubu', verim: 1000, icerik: [[590, 'g', 'bal'], [590, 'g', 'su']] },
    { ad: 'nar şurubu', verim: 1000, icerik: [[635, 'g', 'nar suyu'], [635, 'g', 'toz şeker']] },
    { ad: 'taze espresso', verim: 1000, icerik: [[500, 'g', 'kahve çekirdeği']] },
    /* Örnek soslar, ekibin mantığıyla: 1'e 1 şurup ve aynı ölçüde super lime ya da limon, üstüne ana malzeme ve aynı renkten destek. Blender, süzgeç.
       75 ml sosta yaklaşık 22-25 ml ekşi ve 22-25 ml şurup var, tarife ayrıca ekşi eklenmiyor. */
    { ad: 'kuzukulağı sosu', ornek: 1, verim: 1000, icerik: [[330, 'ml', 'şeker şurubu'], [330, 'ml', 'taze lime suyu'], [250, 'g', 'kuzukulağı'], [150, 'g', 'yeşil elma']], yap: 'Şurupla super lime’ı karıştır, kuzukulağı ve elmayı ekle. Blenderdan geçir, ince süz. Rengi kararmadan soğut.' },
    { ad: 'orman meyvesi sosu', ornek: 1, verim: 1000, icerik: [[300, 'ml', 'şeker şurubu'], [300, 'ml', 'taze limon suyu'], [450, 'g', 'orman meyvesi'], [10, 'g', 'mor reyhan']], yap: 'Şurupla super limonu karıştır, meyveyi ve reyhanı ekle. Blenderdan geçir, çekirdekleri kalmayacak şekilde süz. Reyhan yoksa fesleğen olur.' },
    { ad: 'hibisküs sosu', ornek: 1, verim: 1000, icerik: [[300, 'ml', 'şeker şurubu'], [300, 'ml', 'taze lime suyu'], [30, 'g', 'kurutulmuş hibisküs'], [350, 'ml', 'su'], [150, 'g', 'çilek']], yap: 'Hibisküsü sıcak suda 10 dakika demle, süz, soğut. Şurup, super lime ve çilekle blenderdan geçir, süz.' },
    { ad: 'mango sosu', ornek: 1, verim: 1000, icerik: [[300, 'ml', 'şeker şurubu'], [300, 'ml', 'taze lime suyu'], [380, 'g', 'mango'], [100, 'ml', 'taze portakal suyu']], yap: 'Şurup, super lime ve portakal suyunu karıştır, mangoyu ekle. Blenderdan geçir, süz.' },
    { ad: 'mango mule sosu', ornek: 1, verim: 1000, icerik: [[250, 'ml', 'şeker şurubu'], [250, 'ml', 'taze limon suyu'], [400, 'g', 'mango'], [150, 'ml', 'taze mandalina suyu'], [8, 'adet', 'taze zencefil dilimi']], yap: 'Şurup, super limon ve mandalina suyunu karıştır, mango ve zencefili ekle. Blenderdan geçir, süz.' },
    { ad: 'ev yapımı limonata', ornek: 1, verim: 1000, icerik: [[170, 'ml', 'şeker şurubu'], [170, 'ml', 'taze limon suyu'], [660, 'ml', 'su']], yap: 'Şurupla super limonu karıştır, soğuk suyla tamamla.' },
    { ad: 'cool lime suyu', ornek: 1, verim: 1000, icerik: [[170, 'ml', 'şeker şurubu'], [170, 'ml', 'taze lime suyu'], [40, 'adet', 'nane yaprağı'], [100, 'ml', 'salatalık suyu'], [560, 'ml', 'su']], yap: 'Şurup, super lime, nane ve salatalığı kısa süre blenderdan geçir, süz. Soğuk suyla tamamla.' },
    { ad: 'orman meyveli hibisküs suyu', ornek: 1, verim: 1000, icerik: [[150, 'ml', 'şeker şurubu'], [150, 'ml', 'taze limon suyu'], [200, 'g', 'orman meyvesi'], [12, 'g', 'kurutulmuş hibisküs'], [560, 'ml', 'su']], yap: 'Hibisküsü sıcak suda 10 dakika demle, süz, soğut. Şurup, super limon ve meyveyle blenderdan geçir, süz.' }
  ];
  const ESLE = [[/^taze lime suyu$/, 'lime', 'su'], [/^lime dilimi$/, 'lime', 'dilim'], [/^lime$/, 'lime', 'tane'], [/^lime kabuğu$/, 'lime', 'serit'],
    [/^taze limon suyu$/, 'limon', 'su'], [/^limon dilimi$/, 'limon', 'dilim'], [/^limon$/, 'limon', 'tane'], [/^limon kabuğu$/, 'limon', 'serit'],
    [/^(taze )?portakal suyu$/, 'portakal', 'su'], [/^portakal dilimi$/, 'portakal', 'dilim'], [/^portakal$/, 'portakal', 'tane'], [/^portakal kabuğu$/, 'portakal', 'serit'],
    [/^(taze )?greyfurt suyu$/, 'greyfurt', 'su'], [/^greyfurt dilimi$/, 'greyfurt', 'dilim'], [/^greyfurt kabuğu$/, 'greyfurt', 'serit'], [/^(taze )?mandalina suyu$/, 'mandalina', 'su'], [/^mandalina kabuğu$/, 'mandalina', 'serit'],
    [/^ananas dilimi$/, 'ananas', 'dilim'], [/^salatalık suyu$/, 'salatalik', 'su'], [/^salatalık dilimi$/, 'salatalik', 'dilim'], [/karpuz suyu$/, 'karpuz', 'su'], [/kavun suyu$/, 'kavun', 'su'], [/zencefil dilimi$/, 'zencefil', 'dilim'],
    [/^nane dalı$/, 'nane', 'dal'], [/^nane yaprağı$/, 'nane', 'yaprak'], [/^fesleğen dalı$/, 'feslegen', 'dal'], [/^fesleğen yaprağı$/, 'feslegen', 'yaprak'], [/^biberiye dalı$/, 'biberiye', 'dal'], [/^kekik dalı$/, 'kekik', 'dal']];
  const KASIK = { 'çay kaşığı': 5, 'bar kaşığı': 5, 'yemek kaşığı': 15 };

  /* ---- ayarlar ---- */
  const art = v => { v = parseFloat(v); return Number.isFinite(v) && v >= 0 ? v : null; }, metin = (s, n) => String(s ?? '').replace(/[<>"]/g, '').trim().slice(0, n);
  const icerikOku = s => String(s).split('\n').map(x => { const m = x.trim().match(/^(\d+(?:[.,]\d+)?)\s*(kg|gr?|ml|litre|l|adet)?\s+(.+)$/i); if (!m) return null; let q = parseFloat(m[1].replace(',', '.')), b = (m[2] || 'g').toLowerCase(); if (b === 'gr') b = 'g'; if (b === 'kg') { q *= 1000; b = 'g'; } if (b === 'l' || b === 'litre') { q *= 1000; b = 'ml'; } return [q, b, metin(m[3], 50).toLocaleLowerCase('tr')]; }).filter(x => x && x[0] > 0 && x[2]).slice(0, 15);
  function temiz(v) {
    v = v && typeof v === 'object' ? v : {}; const o = { fire: art(v.fire) ?? 10, meyve: {}, oran: {}, karisim: [], kapali: [], sup: { lime: true, limon: true } };
    for (const k in MEYVE) for (const a in OLCU) if (a in MEYVE[k]) { const x = art(v.meyve?.[k]?.[a]); if (x) (o.meyve[k] ??= {})[a] = x; }
    for (const k in ORAN) for (const a in ORAN[k]) { const x = art(v.oran?.[k]?.[a]); if (x !== null) (o.oran[k] ??= {})[a] = x; }
    if (Array.isArray(v.karisim)) o.karisim = v.karisim.filter(k => k && k.ad && art(k.verim)).slice(0, 60).map(k => ({ ad: metin(k.ad, 50).toLocaleLowerCase('tr'), verim: +k.verim, icerik: (Array.isArray(k.icerik) ? k.icerik : []).filter(i => art(i[0])).slice(0, 15).map(i => [+i[0], ['g', 'ml', 'adet'].includes(i[1]) ? i[1] : 'g', metin(i[2], 50)]), yap: metin(k.yap, 300) })).filter(k => k.icerik.length);
    if (Array.isArray(v.kapali)) o.kapali = v.kapali.map(x => metin(x, 50)).slice(0, 60);
    if (v.sup && typeof v.sup === 'object') o.sup = supTemiz(v.sup); return o;
  }
  const supTemiz = s => Object.fromEntries(Object.keys(ORAN).map(k => [k, !!s?.[k]]));
  const meyve = (A, k) => ({ ...MEYVE[k], ...A.meyve[k] }), oran = (A, k) => ({ ...ORAN[k], ...A.oran[k] });
  const karisimlar = A => [...A.karisim, ...KARISIM.filter(k => !A.karisim.some(x => x.ad === k.ad))];

  /* ---- super juice: çıkan = kabuk × su oranı + meyvelerin kendi suyu ---- */
  function superJuice(A, k, bilinen, miktar) {
    const m = meyve(A, k), o = oran(A, k), birim = o.su + m.su / m.kabuk, p = bilinen === 'ml' ? miktar * (1 + A.fire / 100) / birim : bilinen === 'tane' ? miktar * m.kabuk : miktar;
    const tane = p / m.kabuk; return { id: k, ad: m.ad, kabuk: p, tane, sitrik: p * o.sitrik, malik: p * o.malik, msg: p * o.msg, su: p * o.su, meyveSuyu: tane * m.su, cikan: p * birim / (1 + A.fire / 100) };
  }
  /* ---- bir meyveden toplam kaç tane: kabuğu soyulan meyvenin suyu da kullanılır ---- */
  function kacTane(A, k, ist, sup) {
    const m = meyve(A, k), y = x => Math.ceil(x - 1e-9), J = (ist.su || 0) * (1 + A.fire / 100), ks = m.serit ? y((ist.serit || 0) / m.serit) : 0, dl = m.dilim ? y((ist.dilim || 0) / m.dilim) : 0, tane = y(ist.tane || 0), ot = y((m.dal ? (ist.dal || 0) / m.dal : 0) + (m.yaprak ? (ist.yaprak || 0) / m.yaprak : 0));
    let sj = null, sikim = 0; const kg = m.birim === 'kg';
    if (J) { if (sup && ORAN[k]) { const kalan = Math.max(0, J - ks * m.su); if (kalan > 0) { sj = superJuice(A, k, 'ml', kalan / (1 + A.fire / 100)); sikim = y(sj.tane) + ks; } else sikim = ks; } else sikim = kg ? y(J / m.su * 2) / 2 : y(J / m.su); }
    const n = Math.max(sikim, ks) + dl + tane + ot, a = [];
    if (J) a.push(`${sayi(Math.round(ist.su))} ml ${sj ? 'super juice' : 'su'}`); if (ist.dilim) a.push(`${y(ist.dilim)} dilim`); if (ist.serit) a.push(`${y(ist.serit)} kabuk şeridi`); if (ist.dal) a.push(`${y(ist.dal)} dal`); if (ist.yaprak) a.push(`${y(ist.yaprak)} yaprak`);
    return { id: k, ad: m.ad, birim: m.birim, n, not: a.join(', '), sj };
  }
  const sayi = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR');
  const gram = g => g >= 1000 ? sayi(Math.ceil(g / 10) / 100) + ' kg' : g >= 10 ? Math.ceil(g - 1e-9) + ' g' : sayi(Math.ceil(g * 10 - 1e-9) / 10) + ' g';
  const mlYaz = v => v >= 1000 ? sayi(Math.ceil(v / 10 - 1e-9) / 100) + ' L' : Math.ceil(v - 1e-9) + ' ml';
  const miktar = (q, b) => b === 'g' ? gram(q) : b === 'ml' ? mlYaz(q) : Math.ceil(q - 1e-9) + ' ' + b;
  function karistir(A, k, ml) { const o = ml * (1 + A.fire / 100) / k.verim; return { ad: k.ad, ml, yap: k.yap || '', ornek: !!k.ornek, icerik: k.icerik.map(([q, b, ad]) => [q * o, b, ad]) }; }
  /* taze suyu yerine super juice kullanılıyorsa adını öyle yaz */
  const icAd = (ad, sup) => { const e = ESLE.find(m => m[2] === 'su' && m[0].test(ad)); return e && sup?.[e[1]] && ORAN[e[1]] ? `super ${MEYVE[e[1]].ad.toLocaleLowerCase('tr')}` : ad; };

  /* ---- işin tamamı: ih, panel.js hesabındaki malzeme toplamları ---- */
  function hesapla(A, ih, sup) {
    const ist = {}, kr = {}, kalan = [], al = {}, F = 1 + A.fire / 100, tarif = karisimlar(A).filter(k => !A.kapali.includes(k.ad));
    ih.forEach(x => {
      const e = ESLE.find(m => m[0].test(x.ad)); if (e && (e[2] === 'su') === (x.b === 'ml') && x.q) { const o = ist[e[1]] ??= {}; o[e[2]] = (o[e[2]] || 0) + x.q; return; }
      const ml = x.b === 'ml' ? x.q : KASIK[x.b] ? x.q * KASIK[x.b] : 0; if (ml && tarif.some(k => k.ad === x.ad)) { ac(x.ad, ml, []); return; } kalan.push(x);
    });
    /* sosun içindeki şurup, super juice ve ot da kendi yerine sayılır; fire bir kez eklenir */
    function ac(ad, ml, yol) {
      const t = tarif.find(k => k.ad === ad); kr[ad] = (kr[ad] || 0) + ml;
      t.icerik.forEach(([q, b, a]) => {
        if (a === 'su') return; const n = q * ml / t.verim, e = ESLE.find(m => m[0].test(a));
        if (e && b === (e[2] === 'su' ? 'ml' : 'adet')) { const o = ist[e[1]] ??= {}; o[e[2]] = (o[e[2]] || 0) + n * (e[2] === 'su' ? 1 : F); }
        else if (b === 'ml' && a !== ad && !yol.includes(a) && tarif.some(k => k.ad === a)) ac(a, n, [...yol, ad]);
        else { const y = al[a + '|' + b] ??= { ad: a, b, q: 0 }; y.q += n * F; }
      });
    }
    const m = Object.keys(MEYVE).filter(k => ist[k]).map(k => kacTane(A, k, ist[k], sup?.[k])), sj = m.map(x => x.sj).filter(Boolean), asit = {};
    sj.forEach(s => Object.keys(ASIT).forEach(a => { if (s[a] > 0) asit[a] = (asit[a] || 0) + s[a]; }));
    const icinde = k => tarif.some(t => kr[t.ad] && t.ad !== k && t.icerik.some(i => i[2] === k));
    const k = Object.entries(kr).map(([ad, ml]) => karistir(A, tarif.find(t => t.ad === ad), ml)).sort((a, b) => icinde(b.ad) - icinde(a.ad));
    return { meyve: m, sj, asit: Object.entries(asit).map(([id, q]) => ({ id, ad: ASIT[id], q })), karisim: k, al: Object.values(al), kalan, superOlur: Object.keys(ORAN).filter(x => ist[x]?.su) };
  }
  return { MEYVE, OLCU, ORAN, ASIT, temiz, supTemiz, meyve, oran, karisimlar, icerikOku, superJuice, kacTane, karistir, icAd, hesapla, gram, mlYaz, miktar, sayi };
})();
