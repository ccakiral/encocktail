/* ENcocktail tezgâh: iş seçilir, kartlar, menü, post, teklif ve alım listesi aynı bilgiden çıkar.
   Bilgiler bu tarayıcıda durur (localStorage), giriş kuruluysa bulut.js ortak tabloyla eşitler. */
(() => {
  const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const kacis = s => String(s ?? '').replace(/[&<>"]/g, h => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[h]));
  let TARIF = {}; const tum = () => [...(D?.tarif || []), ...TARIFLER];
  const tarifKur = () => { TARIF = Object.fromEntries(tum().map(t => [t.id, t])); };
  const K = '#1A1A1A', KOPUK = '#F3F5EA';
  const ZEMIN = { lime: ['#C2EF60', K, 'Lime'], mercan: ['#FF6F4E', K, 'Mercan'], hibiskus: ['#EE4C83', K, 'Hibiskus'], buz: ['#9ED8DB', K, 'Buz mavisi'], gece: [K, KOPUK, 'Gece'] };
  const TIP = { acik: 'Açık atölye', ozel: 'Özel atölye', bar: 'Mobil bar' };
  const ANAHTAR = 'encocktail-tezgah';

  /* Kasım 2025 hesaplama sayfasındaki rakamlar. Atölye fiyatları boş, panelden girilir. */
  const FIYAT = { bar: 25000, barSaat: 3, ekSaat: 7500, barCesit: 3, ekCesit: 5000, icim: 1.5, atSabit: '', atKisi: '', atMin: '', bilet: '',
    menuKart: 15, kuruBuz: 5000, cam: 25, etiket: 5, tezgah: 5000, ozel: 1000, sus: 5, buzKg: 35,
    kapora: 50, kalanGun: 7, tamGun: 30, yarimGun: 15, gecerli: 10, acikGun: 7 };
  const EKLER = [['menuKart', 'Masalara menü', 'kisi'], ['tezgah', 'Mobil bar tezgâhı', 'is'], ['cam', 'Cam bardak', 'kisi'], ['kuruBuz', 'Kuru buzlu sunum', 'is'], ['etiket', 'Bardak etiketi', 'icecek'], ['ozel', 'Size özel kokteyl', 'is']];

  /* Malzeme bilgisi: [desen, grup, litre fiyatı, şişe cl, çubuk rengi]. İçkide ve 0 yazanda fiyat bilinmiyor, Fiyat hesabından girilir. */
  const MALZEME = [
    [/^(soğuk )?su$/, 'karisim', 0, 0, '#DDF3F1'], [/yeşil Chartreuse/, 'icki', 0, 70, '#A9C93A'], [/sarı Chartreuse/, 'icki', 0, 70, '#F2D544'], [/Bénédictine/, 'icki', 0, 70, '#C98A2B'], [/Lillet/, 'icki', 0, 75, '#F4E6A2'],
    [/Fernet/, 'icki', 0, 70, '#3B2A1A'], [/^Amaro/, 'icki', 0, 70, '#A8562A'], [/absent/, 'icki', 0, 70, '#BFD98A'], [/amaretto/, 'icki', 0, 70, '#B5652A'], [/limoncello/, 'icki', 0, 70, '#FFE34D'],
    [/mezcal|pisco|cachaça/, 'icki', 0, 70, '#EEEAD0'], [/altın rom/, 'icki', 0, 70, '#D9A441'], [/koyu rom/, 'icki', 0, 70, '#7A3E1D'], [/bitter/, 'icki', 0, 20, '#7A2E1E'],
    [/yeşil nane likörü/, 'icki', 0, 70, '#2FA36B'], [/koyu kakao likörü/, 'icki', 0, 70, '#5A3320'], [/beyaz (nane|kakao) likörü|maraschino/, 'icki', 0, 70, '#F1EFE4'], [/(vişne|frenk üzümü|böğürtlen|frambuaz) likörü/, 'icki', 0, 70, '#8E1F4B'],
    [/menekşe likörü/, 'icki', 0, 70, '#7B5EA7'], [/(kayısı|çarkıfelek|şeftali) likörü/, 'icki', 0, 70, '#FFA646'],
    [/^greyfurtlu gazoz/, 'gazli', 100, 0, '#FFC9B8'], [/greyfurt suyu/, 'karisim', 0, 0, '#FF9A8A'], [/portakal suyu/, 'karisim', 0, 0, '#FFA726'], [/ananas suyu/, 'karisim', 0, 0, '#FFE066'], [/elma suyu/, 'karisim', 0, 0, '#E6C255'], [/karpuz/, 'karisim', 0, 0, '#F2556B'],
    [/kavun/, 'karisim', 0, 0, '#F9C77A'], [/salatalık suyu/, 'karisim', 0, 0, '#A8D58A'], [/vişne (suyu|şurubu)/, 'karisim', 0, 0, '#A3142F'], [/şalgam/, 'karisim', 0, 0, '#7D1B45'], [/demirhindi/, 'karisim', 0, 0, '#6B3A1E'], [/hibisküs çayı/, 'karisim', 0, 0, '#C2185B'], [/demlenmiş çay/, 'karisim', 0, 0, '#B5622A'],
    [/çarkıfelek püresi/, 'karisim', 0, 0, '#FFC02E'], [/çilek püresi/, 'karisim', 0, 0, '#E4203B'], [/yaban mersini|mürdüm/, 'karisim', 0, 0, '#5B3A78'],
    [/nar şurubu/, 'karisim', 0, 0, '#C81E55'], [/gül şurubu/, 'karisim', 0, 0, '#F29BB2'], [/lavanta şurubu/, 'karisim', 0, 0, '#B9A7D8'], [/incir şurubu/, 'karisim', 0, 0, '#8A5A44'], [/(agave|ayva|badem|vanilya|zencefil) şurubu/, 'karisim', 0, 0, '#F3DDA6'], [/^bal$/, 'karisim', 0, 0, '#EFAE2C'], [/^hindistan cevizi/, 'karisim', 0, 0, '#FFFDF4'],
    [/köpüklü şarap|şampanya/, 'icki', 0, 75, '#F6E3A1'], [/kırmızı şarap/, 'icki', 0, 75, '#8E1836'], [/kırmızı tatlı vermut/, 'icki', 0, 100, '#A8322A'],
    [/sek vermut/, 'icki', 0, 100, '#EDF0C8'], [/^Campari/, 'icki', 0, 100, '#D8332A'], [/^Aperol/, 'icki', 0, 100, '#FF7A33'],
    [/^cin$/, 'icki', 0, 100, '#CFE9E6'], [/votka/, 'icki', 0, 100, '#DCE8EE'], [/rom$/, 'icki', 0, 70, '#E9E2C4'], [/tekila/, 'icki', 0, 70, '#E7DC9A'],
    [/viski|konyak/, 'icki', 0, 70, '#D98A2B'], [/portakal likörü/, 'icki', 0, 70, '#FF9F2E'], [/kahve likörü/, 'icki', 0, 70, '#5A3320'],
    [/Angostura/, 'icki', 0, 20, '#7A2E1E'], [/^soda|gazoz|ginger|tonik|kola/, 'gazli', 100, 0, '#BFE3EA'],
    [/lime suyu/, 'karisim', 500, 0, '#A6DD3A'], [/limon suyu|limonata/, 'karisim', 500, 0, '#FFDF4D'], [/cranberry/, 'karisim', 500, 0, '#D9244E'],
    [/hibisküs suyu/, 'karisim', 750, 0, '#C2185B'], [/kahve$|espresso/, 'karisim', 750, 0, '#5A3320'], [/şeker şurubu/, 'karisim', 250, 0, '#F7EBD0'],
    [/frambuaz|orman meyvesi sosu|hibisküs sosu|nar suyu/, 'karisim', 1000, 0, '#C81E55'], [/mango/, 'karisim', 1000, 0, '#FFB01F'], [/kuzukulağı/, 'karisim', 1000, 0, '#5DA13B'],
    [/bal şurubu/, 'karisim', 1000, 0, '#EFAE2C'], [/mürver/, 'karisim', 1000, 0, '#EEF0B8'], [/mandalina|şeftali/, 'karisim', 1000, 0, '#FF9A3C'],
    [/domates/, 'karisim', 500, 0, '#D93A26'], [/krema|yumurta/, 'karisim', 1000, 0, '#FFF9E8']
  ];
  const malzeme = ad => { const m = MALZEME.find(x => x[0].test(ad)), f = D?.mf[ad], hz = HAZIR_FIYAT[ad]?.[0] ?? (ad === 'soda' ? 50 : m?.[2] || 0); return m ? { grup: m[1], fiyat: f ?? hz, hz, sise: m[3], renk: m[4] } : { grup: 'taze', fiyat: f ?? hz, hz, sise: 0, renk: '#DDD' }; };
  const bedava = ad => /^(soğuk )?su$/.test(ad);
  const susAdet = x => /çekirdeği|küp/.test(x.ad) ? 0 : Math.ceil((/yaprağı/.test(x.ad) ? x.q / 10 : x.q) - 1e-9);
  const DAMLA = { dash: .9, damla: .05, 'bar kaşığı': 5, 'çay kaşığı': 5, 'yemek kaşığı': 15 };

  /* ---- kayıt ---- */
  const kod = o => o + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const yeniIs = () => ({ id: kod('i'), durum: 'teklif', iletisim: '', not: '', tip: 'ozel', baslik: '', musteri: '', tarih: '', saat: '', kisi: '', sure: '', yer: '', kok: ['margarita', 'negroni', 'mojito'], tema: 'lime', kartBoy: 'a5', kartYuz: '1', pay: false, menuBoy: 'a5', postBoy: 'kare', postAd: false, ekler: {}, bizAl: false, kdv: 'yok', f: { ...(D?.f || FIYAT) }, mal: {}, sup: { ...(D?.mutfak?.sup || { lime: true, limon: true }) }, kalemAd: '', kalemTutar: '', indirim: '', sart: null, sozlesme: false });
  const bosIs = i => !['baslik', 'musteri', 'tarih', 'kisi', 'yer', 'not', 'iletisim'].some(k => i[k]);
  const varsayilan = () => { const i = yeniIs(); return { isler: [i], kasa: [], tarif: [], acik: i.id, sekme: 'kart', gor: 'is', f: { ...FIYAT }, mf: {}, mutfak: MUTFAK.temiz(), sahip: 'Cenk Çakıral' }; };
  /* kayıtlar yedekten, ortak tablodan ve site formundan da gelebilir; hepsi bu elekten geçer */
  const nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, para = v => v === '' || v === null || !Number.isFinite(+v) ? '' : Math.max(0, +v), tarihMi = t => /^\d{4}-\d\d-\d\d$/.test(t) && !isNaN(new Date(t)) ? t : '';
  const fiyatlar = (v, y) => Object.fromEntries(Object.keys(FIYAT).map(k => [k, k in nesne(v) ? para(v[k]) : y[k]]));
  function duzeltIs(i, f) {
    const y = yeniIs(), t = { ...y, ...nesne(i) };
    for (const k in y) if (typeof y[k] === 'string' && k !== 'tip') t[k] = String(t[k] ?? '');
    t.id = t.id.replace(/[^\w-]/g, '').slice(0, 60) || y.id; t.kok = (Array.isArray(t.kok) ? t.kok : []).map(String); if (!TIP[t.tip]) t.tip = 'ozel'; if (!ZEMIN[t.tema]) t.tema = 'lime';
    t.tarih = tarihMi(t.tarih); if (!/^\d\d:\d\d$/.test(t.saat)) t.saat = ''; if (!['talep', 'teklif', 'onay', 'bitti', 'iptal'].includes(t.durum)) t.durum = 'teklif'; if (!['yok', 'haric', 'dahil'].includes(t.kdv)) t.kdv = 'yok';
    if (!['a5', 'a6'].includes(t.kartBoy)) t.kartBoy = 'a5'; if (!['a4', 'a5', 'a6'].includes(t.menuBoy)) t.menuBoy = 'a5';
    t.f = fiyatlar(t.f === y.f ? f : t.f, f); t.mal = Object.fromEntries(Object.entries(nesne(t.mal)).map(([k, v]) => [k, k === 'tam' ? !!v : para(v)])); t.ekler = { ...nesne(t.ekler) }; t.sup = MUTFAK.supTemiz(t.sup); t.sart = t.sart === null ? null : String(t.sart); return t;
  }
  const duzeltKasa = k => ({ yon: k.yon === 'gider' ? 'gider' : 'gelir', kutu: k.kutu === '20b' ? '20b' : 'atolye', tur: String(k.tur || ''), tutar: para(k.tutar) || 0, tarih: tarihMi(k.tarih) || bugun(), ad: String(k.ad || ''), is: String(k.is || ''), id: String(k.id).replace(/[^\w-]/g, '') });
  const mfTemiz = v => Object.fromEntries(Object.entries(nesne(v)).map(([k, x]) => [k, para(x)]).filter(x => x[1] !== ''));
  const duzelt = v => {
    if (!v || !Array.isArray(v.isler)) return null; const d = varsayilan(), dizi = x => (Array.isArray(x) ? x : []).filter(i => i && typeof i === 'object');
    v = { ...d, ...v, f: fiyatlar(v.f, FIYAT), mf: mfTemiz(v.mf), mutfak: MUTFAK.temiz(v.mutfak), kasa: dizi(v.kasa).map(duzeltKasa), tarif: dizi(v.tarif).map(DEF.temiz).filter(Boolean), sahip: String(v.sahip ?? d.sahip) };
    v.isler = dizi(v.isler).map(i => duzeltIs(i, v.f)); if (!v.isler.length) v.isler = d.isler;
    if (!v.isler.some(i => i.id === v.acik)) v.acik = v.isler[0].id; if (!SEKME[v.sekme]) v.sekme = 'kart'; if (!['ajanda', 'is', 'kasa', 'hesapla'].includes(v.gor)) v.gor = 'is'; return v;
  };
  let D, is;
  /* DAR: tek pano (telefon, dik tablet). BIRLIK: dik tablette bilgiler ve kokteyller yan yana değil, aynı sayfada. panel.css ile aynı ölçüler */
  const DAR = matchMedia('(max-width:899px),(max-width:1000px) and (max-height:500px)'), ORTA = matchMedia('(max-width:1279px)'), BIRLIK = matchMedia('(min-width:600px) and (max-width:899px) and (min-height:501px)'), DOKUNMA = matchMedia('(pointer:coarse)');
  const yaz = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify({ ...D, _b: BULUT.hal() })); } catch { duyur('Tarayıcı kaydetmeye izin vermedi. Yedek indirin.'); } };
  const kaydet = () => { yaz(); BULUT.dokun(); };
  let duyurSay; const duyur = m => { const d = $('#durum'); d.textContent = m; d.classList.add('gor'); clearTimeout(duyurSay); duyurSay = setTimeout(() => d.classList.remove('gor'), 3200); };

  /* ---- yardımcılar ---- */
  const sayi = v => { const n = parseFloat(v); return Number.isFinite(n) && n > 0 ? n : 0; };
  const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
  const ond = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR');
  const gun = (t, ek = 0) => { const d = new Date(t + 'T12:00'); d.setDate(d.getDate() + ek); return d; };
  const tarihYaz = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => d.toLocaleDateString('tr-TR', o);
  const bugun = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const saatYaz = () => is.saat.replace(':', '.');
  const kokler = () => is.kok.map(k => TARIF[k]).filter(Boolean);
  const zemin = z => `--z:${ZEMIN[z][0]};--y:${ZEMIN[z][1]};`;
  const logo = r => `<i>${CIZIM.logo(r)}</i>`;
  const bos = m => `<span class="bos">${m}</span>`;
  const etkinlikSatiri = () => [is.baslik, is.tarih && tarihYaz(gun(is.tarih))].filter(Boolean).map(kacis).join(', ');

  const A6 = '--b:.7045mm;--en:105mm;--boy:147.9mm;';

  /* ---- tarif kartı ---- */
  const adet = ([q, ad, b]) => (q ? ond(q) + ' ' : '') + (b && b !== 'adet' ? b + ' ' : '') + ad;
  const olcuHtml = t => {
    const ml = t.olcu.filter(o => o[2] === undefined && o[0]), diger = t.olcu.filter(o => !(o[2] === undefined && o[0])), en = Math.max(...ml.map(o => o[0]));
    return `<div><ul class="olcu${ml.length > 5 ? ' sik' : ''}">${ml.map(([q, ad]) => `<li><div class="ad"><b>${ond(q)} ml</b><span>${ad}</span></div><div class="cubuk" style="--o:${(q / en).toFixed(3)};--n:${(q / 10).toFixed(2)};--c:${malzeme(ad).renk}"></div></li>`).join('')}</ul>${diger.length ? `<p class="yanina">Ayrıca ${diger.map(adet).join(', ')}.</p>` : ''}</div>`;
  };
  const yapHtml = t => `<ol class="yap">${t.yap.map(y => `<li>${y}</li>`).join('')}</ol>`;
  const serit = () => `<div class="serit">${logo('#C2EF60')}<span>${etkinlikSatiri()}</span><span>@encocktail</span></div>`;
  function kartlar() {
    const a6 = is.kartBoy === 'a6', st = z => zemin(z) + (a6 ? A6 : '') + (is.pay ? '--p:3mm;' : '');
    return kokler().flatMap(t => {
      const r = ZEMIN[t.zemin][1], ad = `<div class="dv" data-sig="${is.kartYuz === '2' ? 27 : 21}" data-satir="2">${t.ad}</div>`;
      if (is.kartYuz === '2') return [
        `<article class="sayfa kart on" data-ad="${t.id}-on" style="${st(t.zemin)}"><div class="kart-ust">${ad}<div class="ciz">${CIZIM.levha(t, r)}</div></div>${serit()}</article>`,
        `<article class="sayfa kart arka" data-ad="${t.id}-arka" style="${st(t.zemin)}"><div class="kart-ust"><div class="dv" data-sig="14" data-satir="1">${t.ad}</div></div><div class="kart-alt">${olcuHtml(t)}<div>${yapHtml(t)}<p class="yanina"><b>${t.soz}</b></p></div></div>${serit()}</article>`];
      return [`<article class="sayfa kart" data-ad="${t.id}" style="${st(t.zemin)}"><div class="kart-ust">${ad}<p class="soz">${t.soz}</p><div class="ciz">${CIZIM.levha(t, r)}</div></div><div class="kart-alt">${olcuHtml(t)}${yapHtml(t)}</div>${serit()}</article>`];
    });
  }

  /* ---- menü ---- */
  function menu() {
    const l = kokler(), n = l.length, iki = n > 6, sat = iki ? Math.ceil(n / 2) : n;
    const g = iki ? 17 : n <= 3 ? 31 : n === 4 ? 26 : n === 5 ? 22 : 19, h = iki ? 5.6 : n <= 3 ? 11 : n === 4 ? 9.5 : 8;
    const alt = [is.tarih && tarihYaz(gun(is.tarih)), is.yer].filter(Boolean).map(kacis).join(', ');
    const st = zemin(is.tema) + `--g:${g};--h:${h};` + (is.menuBoy === 'a4' ? '--b:1.414mm;--en:210mm;--boy:296.9mm;' : is.menuBoy === 'a6' ? A6 : '') + (is.pay ? '--p:3mm;' : '');
    return [`<article class="sayfa menu ${is.tema}" data-ad="menu" style="${st}"><div class="dv" data-sig="${n > 4 ? 15 : 20}" data-satir="${n > 4 ? 1 : 2}">${kacis(is.baslik) || (is.tip === 'bar' ? 'Bu akşam barda' : 'Bugün yapıyoruz')}</div>${alt ? `<p class="altbas">${alt}</p>` : ''}<div class="cetvel"></div>
      <ul class="${iki ? 'iki' : ''}" style="grid-template-rows:repeat(${sat},minmax(0,1fr))">${l.map(t => `<li>${CIZIM.tek(t)}<div><h4>${t.ad}</h4><p>${[...new Set(t.olcu.filter(o => o[2] !== 'adet' || /nane|fesleğen|biberiye|biber|frambuaz|orman/.test(o[1])).map(o => o[1].replace(/^(taze|soğuk|sıcak|pastörize) /, '').replace(/ (dalı|yaprağı|dilimi)$/, '')))].join(', ')}</p></div></li>`).join('')}</ul>
      <footer>${logo(ZEMIN[is.tema][1])}<span>@encocktail</span><span>18 yaş ve üzeri</span></footer></article>`];
  }

  /* ---- post ---- */
  function post() {
    const bar = is.tip === 'bar', hik = is.postBoy === 'hikaye', n = kokler().length, y = ZEMIN[is.tema][1];
    const su = { lime: '#FF6F4E', mercan: '#C2EF60', hibiskus: '#C2EF60', buz: '#EE4C83', gece: '#C2EF60' }[is.tema];
    const sag = { lime: ['#EE4C83', '#9ED8DB'], mercan: ['#9ED8DB', '#F3F5EA'], hibiskus: ['#FFD84D', '#9ED8DB'], buz: ['#FF6F4E', '#C2EF60'], gece: ['#FF6F4E', '#C2EF60'] }[is.tema];
    const d = is.tarih && gun(is.tarih), ay = d ? tarihYaz(d, { month: 'long' }) : '';
    const sat = [d && [tarihYaz(d, { weekday: 'long' }), saatYaz()].filter(Boolean).join(' '), is.yer, [n && `${n} kokteyl`, sayi(is.sure) && `${ond(is.sure)} saat`].filter(Boolean).join(', ')].filter(Boolean).map(kacis);
    const dalga = `<svg class="su" viewBox="0 0 1080 260" aria-hidden="true"><path d="M-20 70C120 20 220 20 360 66S640 116 780 66 990 24 1100 60V280H-20Z" fill="${su}" stroke="${K}" stroke-width="9"/></svg>`;
    return [`<article class="sayfa post${hik ? ' uzun' : ''}" data-ad="${hik ? 'hikaye' : 'post'}" style="${zemin(is.tema)}--yuk:${hik ? 1920 : 1350}px;--ara:${hik ? 250 : 66}px;--tf:${ay.length > 6 ? 92 : 112}px"><header>${logo('#C2EF60')}<span>@encocktail</span></header>
      <p class="kim">${bar ? 'Mobil' : 'Kokteyl'}</p><div class="dv">${bar ? 'BAR' : 'ATÖLYE'}</div>
      ${dalga}<div class="shk"><svg viewBox="-300 -570 600 640" aria-hidden="true"><g transform="translate(0 -240)">${CIZIM.kilavuz(y)}</g><g transform="rotate(7) scale(1.14)">${CIZIM.shaker(sag[0], sag[1])}</g></svg></div>
      <div class="bilgi">${d ? `<div class="tar">${d.getDate()}<br>${ay.toLocaleUpperCase('tr-TR')}</div>` : ''}<p>${sat.join('<br>')}</p>${is.postAd ? `<ul>${kokler().map(t => `<li>${t.ad}</li>`).join('')}</ul>` : ''}</div>
      <div class="kayit"><b>${bar ? 'Etkinliğiniz için yazın' : is.tip === 'ozel' ? 'Kendi grubunuz için yazın' : 'Kayıt için yazın'}</b><span>18 yaş ve üzeri</span></div></article>`];
  }

  /* ---- hesap ---- */
  function hesap() {
    const f = is.f, kisi = sayi(is.kisi), n = kokler().length, bar = is.tip === 'bar', sure = sayi(is.sure) || (bar ? sayi(f.barSaat) : 0);
    const icecek = bar ? kisi * sure * sayi(f.icim) : kisi * n, her = n ? icecek / n : 0, ihtiyac = {};
    let buz = 0; const bardak = {};
    kokler().forEach(t => {
      t.olcu.forEach(([q, ad, b]) => { if (DAMLA[b] && malzeme(ad).grup === 'icki') { q *= DAMLA[b]; b = undefined; } const k = ad + '|' + (b ?? 'ml'); (ihtiyac[k] ??= { ad, b: b ?? 'ml', q: 0 }).q += q * her; });
      buz += her * (t.bardak === 'irish' ? 0 : t.buz ? (['uzun', 'kupa', 'julep', 'lale'].includes(t.bardak) ? 250 : t.bardak === 'kadeh' ? 200 : 150) : 100) / 1000 * 1.1;
      bardak[t.bardak] = (bardak[t.bardak] || 0) + (bar ? Math.ceil(kisi * 1.5 / n) : kisi);
    });
    const ih = Object.values(ihtiyac).map(x => { const m = malzeme(x.ad); return { ...x, ...m, grup: x.b !== 'ml' && m.grup !== 'icki' ? 'taze' : m.grup }; }), yuvar = ml => Math.ceil(ml / 500 - 1e-9) / 2;
    const kalem = [];
    if (bar) {
      kalem.push([`Mobil bar hizmeti`, `${ond(Math.max(sure, sayi(f.barSaat)))} saat servis, ${n} kokteyl`, sayi(f.bar)]);
      if (sure > sayi(f.barSaat)) kalem.push(['Ek servis süresi', `${ond(sure - f.barSaat)} saat`, (sure - f.barSaat) * f.ekSaat]);
      if (n > sayi(f.barCesit)) kalem.push(['Ek kokteyl çeşidi', `${n - f.barCesit} çeşit`, (n - f.barCesit) * f.ekCesit]);
      const mix = ih.filter(x => x.grup === 'karisim' && x.b === 'ml').reduce((t, x) => t + yuvar(x.q) * x.fiyat, 0), sus = ih.filter(x => x.grup === 'taze' && x.b === 'adet').reduce((t, x) => t + susAdet(x) * f.sus, 0);
      if (mix + sus) kalem.push(['Karışımlar, şuruplar ve süsler', `yaklaşık ${Math.round(icecek)} kokteyllik`, mix + sus]);
      if (is.bizAl) kalem.push(['Buz ve gazlı içecekler', `${Math.ceil(buz)} kg buz`, Math.ceil(buz) * f.buzKg + ih.filter(x => x.grup === 'gazli').reduce((t, x) => t + yuvar(x.q) * x.fiyat, 0)]);
    } else if (is.tip === 'ozel') {
      const say = Math.max(kisi, sayi(f.atMin));
      if (sayi(f.atSabit)) kalem.push(['Atölye kurulumu ve anlatım', sure ? `${ond(sure)} saat` : '', sayi(f.atSabit)]);
      if (sayi(f.atKisi) && say) kalem.push(['Katılım ve malzeme', `${say} kişi × ${tl(f.atKisi)}${say > kisi ? ' (en az kişi sayısı)' : ''}`, say * f.atKisi]);
    } else if (sayi(f.bilet)) kalem.push(['Atölye katılımı', 'kişi başı', sayi(f.bilet)]);
    if (is.tip !== 'acik') EKLER.forEach(([k, ad, b]) => { if (is.ekler[k] && !(k === 'tezgah' && !bar)) { const a = b === 'kisi' ? kisi : b === 'icecek' ? Math.ceil(icecek) : 1; kalem.push([ad, b === 'is' ? '' : `${a} adet`, a * sayi(f[k])]); } });
    if (is.tip !== 'acik' && sayi(is.kalemTutar)) kalem.push([is.kalemAd || 'Diğer', '', sayi(is.kalemTutar)]);
    if (is.tip !== 'acik' && sayi(is.indirim)) kalem.push(['İndirim', '', -sayi(is.indirim)]);
    const eksik = !kalem.length || (is.tip === 'ozel' && !sayi(f.atSabit) && !sayi(f.atKisi)) || (bar && !kisi) || (is.tip === 'ozel' && sayi(f.atKisi) && !kisi);
    const toplam = Math.max(0, kalem.reduce((t, k) => t + k[2], 0)), kapora = Math.min(toplam, Math.round(toplam * sayi(f.kapora) / 10000) * 100);
    return { kisi, sure, icecek, ih, buz, bardak, kalem, toplam, kapora, eksik };
  }
  const siseler = h => h.ih.filter(x => x.grup === 'icki').map(x => { const cl = x.b === 'ml' ? x.q / 10 : 0; return [x.ad, Math.max(1, Math.ceil(cl / x.sise - 1e-9)), x.sise, cl]; });

  /* ---- teklif ---- */
  function sartlar() {
    const f = is.f;
    if (is.tip === 'acik') return [`Kayıt, ücretin tamamı ödenince kesinleşir.`, `Atölyeye ${f.acikGun} gün kalana kadar iptalde ücretin tamamı geri ödenir.`, `Sonrasında yerinizi bir arkadaşınıza verebilir ya da bir sonraki atölyeye geçebilirsiniz.`, `Atölyeyi biz iptal edersek ödemenin tamamını geri veririz.`, `Malzeme, ekipman ve basılı tarif kartları ücrete dahildir.`, `Katılım 18 yaş ve üzeri içindir.`];
    const s = [`Tarih, imzalı onay ve kapora ile ayrılır.`, `Kesin kişi sayısı etkinliğe ${f.kalanGun} gün kala bildirilir.`, `${f.tamGun} gün ve öncesinde iptalde ödenen tutarın tamamı geri verilir.`, `${f.yarimGun}–${f.tamGun - 1} gün arasında iptalde kaporanın yarısı geri verilir.`, `${f.yarimGun} günden az kala iptalde kapora geri verilmez, kalan ödeme alındıysa geri verilir.`, `Tarih, ${f.yarimGun} gün kalana kadar bir kez ücretsiz değiştirilebilir.`, `Etkinliği biz iptal edersek ödenen tutarın tamamını geri veririz.`];
    if (is.tip === 'bar') s.push(is.bizAl ? 'Alkollü içkileri müşteri alır, listeyi biz veririz.' : 'Alkollü içkileri, buzu ve gazlı içecekleri müşteri alır, listeyi biz veririz.', 'Alana su, elektrik ve araçla yaklaşma imkânı gerekir.');
    else s.push('Malzeme, ekipman ve basılı tarif kartları fiyata dahildir.');
    s.push('18 yaşından küçüklere alkollü içki servis edilmez.'); return s;
  }
  const sartListe = () => is.sart === null ? sartlar() : is.sart.split('\n').map(x => x.trim()).filter(Boolean);
  function teklif() {
    const h = hesap(), f = is.f, acik = is.tip === 'acik', bar = is.tip === 'bar';
    const kun = [!acik && ['Müşteri', kacis(is.musteri) || bos('yazılmadı')], ['Etkinlik', kacis(is.baslik) || TIP[is.tip]], ['Tarih', is.tarih ? tarihYaz(gun(is.tarih)) + (is.saat ? ' ' + saatYaz() : '') : bos('yazılmadı')], ['Yer', kacis(is.yer) || bos('yazılmadı')], !acik && ['Kişi', h.kisi || bos('yazılmadı')]].filter(Boolean);
    const kdv = { haric: 'Fiyata KDV dahil değildir.', dahil: 'Fiyata KDV dahildir.' }[is.kdv];
    const kalanTarih = is.tarih ? tarihYaz(gun(is.tarih, -f.kalanGun)) : `etkinlikten ${f.kalanGun} gün önce`;
    const icki = bar && h.kisi ? siseler(h) : [];
    const sayfa = [`<article class="sayfa teklif" data-ad="${acik ? 'katilim' : 'teklif'}"><div class="bas">${logo('#C2EF60')}<div class="dv">${acik ? 'Katılım' : 'Teklif'}</div><p>${tarihYaz(gun(bugun()))}${acik ? '' : `<br>${tarihYaz(gun(bugun(), sayi(f.gecerli)))} tarihine kadar geçerli`}</p></div>
      <dl class="kunye">${kun.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      <div class="icki" style="grid-template-columns:repeat(${Math.min(6, Math.max(3, kokler().length))},1fr)">${kokler().map(t => `<div style="--zz:${t.zemin === 'gece' ? '#FFD84D' : ZEMIN[t.zemin][0]}">${CIZIM.tek(t)}${t.ad}</div>`).join('')}</div>
      <h3>${acik ? 'Ücret' : 'Fiyat'}</h3><table>${h.kalem.map(([a, b, c]) => `<tr><td>${kacis(a)}${b ? `<small>${b}</small>` : ''}</td><td>${tl(c)}</td></tr>`).join('')}<tr class="top"><td>${acik ? 'Kişi başı' : 'Toplam'}</td><td>${h.eksik ? bos('fiyat ya da kişi eksik') : tl(h.toplam)}</td></tr></table>${kdv ? `<p>${kdv}</p>` : ''}
      ${acik ? '' : `<h3>Ödeme</h3><div class="odeme"><div>Kapora (%${ond(sayi(f.kapora))})<b>${h.eksik ? bos('…') : tl(h.kapora)}</b>onay günü</div><div>Kalan ödeme<b>${h.eksik ? bos('…') : tl(h.toplam - h.kapora)}</b>${kalanTarih}</div></div>`}
      ${icki.length ? `<h3>Sizin alacaklarınız</h3><p>${icki.map(([a, s, cl]) => `${s} şişe ${a} (${cl} cl)`).join(', ')}${is.bizAl ? '' : `, ${Math.ceil(h.buz)} kg buz${h.ih.filter(x => x.grup === 'gazli').map(x => `, ${ond(Math.ceil(x.q / 500) / 2)} L ${x.ad.replace('soğuk ', '')}`).join('')}`}.</p>` : ''}
      <h3>Koşullar</h3><ul class="sart">${sartListe().map(s => `<li>${kacis(s)}</li>`).join('')}</ul><div class="ayak"><span>encocktail.vercel.app</span><span>@encocktail</span></div></article>`];
    if (is.sozlesme && !acik) sayfa.push(sozlesme(h));
    return sayfa;
  }
  function sozlesme(h) {
    const c = '…………………………………', m = kacis(is.musteri) || c, f = is.f;
    const md = [['Taraflar', `Hizmet veren: ${kacis(D.sahip) || c} (ENcocktail). Müşteri: ${m}. Tarafların adres ve kimlik ya da vergi numaraları: ${c}${c}.`],
      ['Konu', `${is.tip === 'bar' ? 'Mobil bar ve kokteyl servisi' : 'Gruba özel kokteyl atölyesi'}${is.baslik ? ` (${kacis(is.baslik)})` : ''}. Tarih: ${is.tarih ? tarihYaz(gun(is.tarih)) : c}. Saat: ${saatYaz() || '………'}. Yer: ${kacis(is.yer) || c}. Kişi: ${h.kisi || '………'}. Süre: ${h.sure ? ond(h.sure) + ' saat' : '………'}.`],
      ['Kapsam', `Kokteyller: ${kokler().map(t => t.ad).join(', ')}. Ekli tekliftekiler dışında kalan işler ayrıca yazılı olarak kararlaştırılır.`],
      ['Ücret', `Toplam ${h.eksik ? '………' : tl(h.toplam)}. İmza günü ${h.eksik ? '………' : tl(h.kapora)} kapora, ${is.tarih ? tarihYaz(gun(is.tarih, -f.kalanGun)) + ' tarihine' : `etkinlikten ${f.kalanGun} gün öncesine`} kadar ${h.eksik ? '………' : tl(h.toplam - h.kapora)} ödenir. Kapora toplam ücretten düşülür.`],
      ['İptal ve değişiklik', 'Ekli teklifteki koşullar bu sözleşmenin parçasıdır. İptal ve tarih değişikliği yazılı bildirilir.'],
      ['Elde olmayan nedenler', 'Doğal afet, resmî yasak veya benzeri bir nedenle etkinlik yapılamazsa taraflar önce yeni tarih arar. Anlaşamazlarsa ödenen tutar, belgelenen malzeme gideri düşülerek geri verilir.'],
      ['Alan ve güvenlik', 'Mekân izni müşteriye aittir. 18 yaşından küçüklere ve aşırı alkollü kişilere servis yapılmaz. Müşterinin ya da misafirlerinin ekipmana verdiği hasar belgelenen bedeliyle karşılanır.'],
      ['Fotoğraf', 'Etkinlikte çekilen fotoğrafların ENcocktail hesaplarında kullanılmasına:  ☐ izin veriyorum   ☐ izin vermiyorum'],
      ['Uyuşmazlık', 'Tüketici işlemlerinde tüketici hakem heyeti ve tüketici mahkemesi, diğer işlerde ………………… mahkemeleri yetkilidir.']];
    return `<article class="sayfa teklif" data-ad="sozlesme"><div class="bas">${logo('#C2EF60')}<div class="dv">Sözleşme</div><p>${tarihYaz(gun(bugun()))}</p></div>${md.map(([a, b], i) => `<h3>${i + 1}. ${a}</h3><p>${b}</p>`).join('')}<div class="ayak"><span>${kacis(D.sahip) || 'ENcocktail'}<br><br>İmza</span><span>${m}<br><br>İmza</span></div></article>`;
  }

  /* ---- hazırlık listesi ---- */
  const BARDAK_AD = { margarita: 'Margarita kadehi', uzun: 'Uzun bardak', kisa: 'Kısa bardak', martini: 'Martini kadehi', coupe: 'Coupe kadeh', flut: 'Flüt kadeh', kupa: 'Bakır kupa', julep: 'Julep bardağı', irish: 'Kulplu cam bardak', kadeh: 'Şarap kadehi', lale: 'Lale kadeh' };
  function liste() {
    const h = hesap(); if (!h.kisi) return [];
    const mk = x => x.b === 'ml' ? (x.q >= 1000 ? ond(Math.ceil(x.q / 100) / 10) + ' L' : Math.ceil(x.q / 10) * 10 + ' ml') : x.q ? Math.ceil(x.q - 1e-9) + (x.b === 'adet' || !x.b ? ' adet' : ' ' + x.b) : 'yeterince';
    const M = MUTFAK.hesapla(D.mutfak, h.ih, is.sup), kucuk = a => a.toLocaleLowerCase('tr');
    const manav = [['Meyve ve ot', M.meyve.map(x => [x.ad, `${ond(x.n)} ${x.birim}`, x.not])], ['Asit', M.asit.map(x => [x.ad, MUTFAK.gram(x.q), ''])], ['Karışımlar için', M.al.map(x => [kacis(x.ad), MUTFAK.miktar(x.q, x.b), ''])]];
    const gr = [['İçki', siseler(h).map(([a, s, cl, t]) => [a, `${s} şişe`, t < 1 ? 'birkaç damla gerekiyor' : `${ond(Math.round(t))} cl gerekiyor, şişe ${cl} cl`])], ...manav,
      ['Meyve suyu, şurup, sos', M.kalan.filter(x => x.grup === 'karisim').map(x => [x.ad, mk(x), ''])], ['Gazlı içecek', M.kalan.filter(x => x.grup === 'gazli').map(x => [x.ad, mk(x), ''])],
      ['Süs ve baharat', M.kalan.filter(x => x.grup === 'taze').map(x => [x.ad, mk(x), ''])], ['Buz', [['Buz', Math.ceil(h.buz) + ' kg', '%10 erime payı eklendi']]],
      ['Bardak', Object.entries(h.bardak).map(([b, a]) => [BARDAK_AD[b] || b, a + ' adet', ''])],
      ['Baskı', is.tip === 'bar' ? [['Menü', 'masa sayısı kadar', '']] : kokler().map(t => [t.ad + ' kartı', h.kisi + ' adet', ''])]].filter(g => g[1].length);
    const sat = l => `<ul>${l.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>`;
    const mutfak = [...M.sj.map(x => [`${x.ad} super juice, ${MUTFAK.mlYaz(x.cikan)}`, sat([[kucuk(x.ad) + ' kabuğu', MUTFAK.gram(x.kabuk)], ...Object.keys(MUTFAK.ASIT).filter(a => x[a] > 0).map(a => [kucuk(MUTFAK.ASIT[a]), MUTFAK.gram(x[a])]), ['su', MUTFAK.mlYaz(x.su)], [kucuk(x.ad) + ' suyu', MUTFAK.mlYaz(x.meyveSuyu)]])]), ...M.karisim.map(x => [`${kacis(x.ad[0].toLocaleUpperCase('tr') + x.ad.slice(1))}, ${MUTFAK.mlYaz(x.ml)}`, sat(x.icerik.map(([q, b, a]) => [kacis(MUTFAK.icAd(a, is.sup)), MUTFAK.miktar(q, b)])) + (x.yap ? `<p class="yapilis">${kacis(x.yap)}${x.ornek ? ' Örnek ölçü, tadına bakın.' : ''}</p>` : '')])];
    const ek = mutfak.length ? [`<article class="sayfa teklif liste" data-ad="mutfak"><div class="bas">${logo('#C2EF60')}<div class="dv">Mutfak</div><p>${etkinlikSatiri() || TIP[is.tip]}<br>bizim hazırladıklarımız</p></div><div class="kutular" style="padding-top:7mm">${mutfak.map(([a, b]) => `<section class="grup"><h3>${a}</h3>${b}</section>`).join('')}</div>${M.sj.length ? '<h3 style="margin-top:8mm">Super juice nasıl yapılır</h3><p>1. Kabukları soy, asitle karıştır, 2 saate kadar beklet.<br>2. Suyla birlikte blenderdan geçir, meyvenin suyunu ekle.<br>3. Süz, şişele, tarihini yaz. Dolapta 1 hafta dayanır.</p>' : ''}<p style="margin-top:5mm">Miktarların içinde %${ond(D.mutfak.fire)} fire payı var.</p></article>`] : [];
    return [`<article class="sayfa teklif liste" data-ad="hazirlik"><div class="bas">${logo('#C2EF60')}<div class="dv">Hazırlık</div><p>${etkinlikSatiri() || TIP[is.tip]}<br>${h.kisi} kişi, yaklaşık ${Math.ceil(h.icecek)} kokteyl</p></div><div class="kutular" style="padding-top:7mm">${gr.map(([a, l]) => `<section class="grup"><h3>${a}</h3><ul>${l.map(([x, y, n]) => `<li><span>${x}${n ? `<small>${n}</small>` : ''}</span><b>${y}</b></li>`).join('')}</ul></section>`).join('')}</div></article>`, ...ek];
  }
  const supKutu = () => { const l = MUTFAK.hesapla(D.mutfak, hesap().ih, is.sup).superOlur; return l.map(k => `<label class="kutucuk"><input type="checkbox" data-sup="${k}"${is.sup[k] ? ' checked' : ''}>${MUTFAK.MEYVE[k].ad} super juice olsun</label>`).join(''); };

  /* ---- ekran ---- */
  const SEKME = { kart: kartlar, menu, post, teklif, liste, fiyat: () => [] };
  const secim = (ad, et, l) => `<label class="al">${et}<select data-is="${ad}">${l.map(([v, a]) => `<option value="${v}"${is[ad] === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label>`;
  const kutucuk = (ad, et) => `<label class="kutucuk"><input type="checkbox" data-is="${ad}"${is[ad] ? ' checked' : ''}>${et}</label>`;
  const temaSec = () => secim('tema', 'Zemin', Object.entries(ZEMIN).map(([k, v]) => [k, v[2]]));
  const PAYLASIR = (() => { try { return DOKUNMA.matches && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }); } catch { return false; } })();
  function aracCiz() {
    const s = D.sekme, ana = (yaz, png, gos) => `<div class="ana">${PAYLASIR ? '<button type="button" data-et="paylas">Paylaş</button>' : ''}${yaz ? '<button type="button" data-et="yazdir"><span class="uz">Yazdır /&nbsp;</span>PDF</button>' : ''}${png ? '<button type="button" data-et="png">PNG<span class="uz">&nbsp;indir</span></button>' : ''}${gos ? '<button type="button" data-et="goster">Tam ekran</button>' : ''}</div>`;
    $('#arac').innerHTML = { kart: () => secim('kartBoy', 'Boy', [['a5', 'A5'], ['a6', 'A6']]) + secim('kartYuz', 'Baskı', [['1', 'Tek yüz'], ['2', 'Ön ve arka']]) + kutucuk('pay', 'Matbaa için 3 mm taşma') + ana(1, 1, 1),
      menu: () => secim('menuBoy', 'Boy', [['a5', 'A5'], ['a4', 'A4'], ['a6', 'A6']]) + temaSec() + kutucuk('pay', 'Matbaa için 3 mm taşma') + ana(1, 1, 1),
      post: () => secim('postBoy', 'Boy', [['kare', 'Gönderi 4:5'], ['hikaye', 'Hikâye 9:16']]) + temaSec() + kutucuk('postAd', 'Kokteyl adlarını yaz') + ana(0, 1, 1),
      teklif: () => (is.tip === 'acik' ? '' : kutucuk('sozlesme', 'Sözleşme taslağını ekle')) + (DOKUNMA.matches ? '<button type="button" data-et="wa">WhatsApp’tan yaz</button>' : '') + '<button type="button" data-et="mesaj"><span class="uz">WhatsApp metnini kopyala</span><span class="kisa-ad">Metni kopyala</span></button>' + ana(1, 0, 0), liste: () => supKutu() + (tik()[is.id]?.length ? '<button type="button" data-et="tiksil">İşaretleri temizle</button>' : '') + ana(1, 0, 0), fiyat: () => '' }[s]();
  }
  const eksikFiyat = () => hesap().ih.filter(x => x.b === 'ml' && !x.fiyat && !bedava(x.ad) && (x.grup === 'karisim' || (x.grup === 'gazli' && is.bizAl))).map(x => x.ad);
  let ayarAcik;
  function ayarCiz() {
    const f = is.f, say = (k, et) => `<label>${et}<input type="number" min="0" step="any" inputmode="decimal" data-f="${k}" value="${kacis(f[k])}"></label>`, acik = is.tip === 'acik', bar = is.tip === 'bar';
    return `<details class="ayar" id="ayar"${!ORTA.matches || (ayarAcik ?? hesap().eksik) ? ' open' : ''}><summary>Fiyat, ek ve koşulları düzenle</summary><h2 class="ilk">${acik ? 'Bilet' : 'Fiyat'}</h2><div class="iki">${acik ? say('bilet', 'Kişi başı (TL)') : bar ? say('bar', 'Taban ücret') + say('barSaat', 'Tabana dahil saat') + say('ekSaat', 'Ek saat') + say('barCesit', 'Dahil kokteyl') + say('ekCesit', 'Ek kokteyl') + say('icim', 'Kişi başı saatte içki') : say('atSabit', 'Sabit ücret') + say('atKisi', 'Kişi başı') + say('atMin', 'En az kişi')}
      <label class="${acik ? '' : 'tum'}">KDV<select data-is="kdv">${[['yok', 'Yazılmasın'], ['haric', 'Hariç'], ['dahil', 'Dahil']].map(([v, a]) => `<option value="${v}"${is.kdv === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label></div><p class="bilgi" id="kdv-not"${is.kdv === 'yok' ? ' hidden' : ''}>KDV yazmak için KDV mükellefi olmak gerekir. Değilseniz “Yazılmasın” seçin.</p>
      ${bar && eksikFiyat().length ? `<p class="bilgi uyari">Fiyatı boş olan: ${eksikFiyat().join(', ')}. Fiyat hesabı sekmesinden yazın, yoksa teklif eksik çıkar.</p>` : ''}${bar ? '<p class="bilgi">Bu rakamlar eski hesaplama sayfasından, Kasım 2025. Güncelleyince sonraki işlerde de kalır.</p>' : ''}
      ${acik ? '' : `<h2>Ekler</h2>${bar ? `<label class="ek"><input type="checkbox" data-is="bizAl"${is.bizAl ? ' checked' : ''}>Buzu ve gazlı içeceği biz alalım</label>` : ''}${EKLER.filter(e => bar || e[0] !== 'tezgah').map(([k, ad, b]) => `<div class="ek"><label class="kutucuk"><input type="checkbox" data-ek="${k}"${is.ekler[k] ? ' checked' : ''}> ${ad}</label><input type="number" min="0" inputmode="decimal" data-f="${k}" value="${kacis(f[k])}" aria-label="${ad} fiyatı${b === 'kisi' ? ', kişi başı' : ''}"></div>`).join('')}
      <div class="iki" style="margin-top:12px"><label>Başka kalem<input data-is="kalemAd" value="${kacis(is.kalemAd)}" placeholder="Yol, konaklama"></label><label>Tutar<input type="number" min="0" inputmode="decimal" data-is="kalemTutar" value="${kacis(is.kalemTutar)}"></label><label class="tum">İndirim (TL)<input type="number" min="0" inputmode="decimal" data-is="indirim" value="${kacis(is.indirim)}"></label></div>`}
      <h2>Ödeme ve iptal</h2><div class="iki">${acik ? say('acikGun', 'Tam iade, kaç gün kala') : say('kapora', 'Kapora (%)') + say('kalanGun', 'Kalan, kaç gün kala') + say('tamGun', 'Tam iade günü') + say('yarimGun', 'Yarım iade günü') + say('gecerli', 'Teklif kaç gün geçerli')}</div>
      ${acik ? '' : `<label style="margin-top:10px">Sözleşmede adınız<input data-sahip="1" value="${kacis(D.sahip)}"></label>`}
      <h2>Koşullar</h2><label><span class="gizli">Koşullar, her satır bir madde</span><textarea id="sart">${kacis(sartListe().join('\n'))}</textarea></label><button type="button" data-et="sart" style="margin-top:8px">Hazır metne dön</button></details>`;
  }

  /* büyük adları alana sığdır */
  function sigdir(kok) {
    $$('[data-sig]', kok).forEach(e => { let x = +e.dataset.sig; const sat = +e.dataset.satir; for (; x > 6; x -= .5) { e.style.fontSize = `calc(var(--b)*${x})`; const lh = parseFloat(getComputedStyle(e).lineHeight); if (e.scrollWidth <= e.clientWidth + 1 && e.offsetHeight <= lh * sat + 2) break; } });
    /* bardak ya da süsü adın üstüne biniyorsa çizim küçülür */
    $$('.kart-ust', kok).forEach(u => {
      const c = $('.ciz', u); if (!c) return;
      const en = c.offsetWidth, aralik = document.createRange(); aralik.selectNodeContents($('.dv', u));
      const parca = $$('path,circle,ellipse', $('svg > g:last-of-type', c)).filter(e => !e.closest('[clip-path],defs'));
      const biner = () => { const y = [...aralik.getClientRects()]; return parca.some(e => { const b = e.getBoundingClientRect(); return y.some(t => b.left < t.right && b.right > t.left && b.top < t.bottom - 3 && b.bottom > t.top); }); };
      for (let k = .96; k > .58 && biner(); k -= .04) c.style.width = (en * k).toFixed(1) + 'px';
    });
    $$('.teklif', kok).forEach(t => { for (const s of ['sik', 'cizimsiz']) if (t.offsetHeight > 297 * 96 / 25.4) t.classList.add(s); });
    /* menüde bardaklar aynı ölçekte kalıp satırı doldursun */
    const sv = $$('.menu li svg', kok); if (sv.length) { const u = Math.min(...sv.map(x => x.firstElementChild.getBBox().y)); sv.forEach(x => x.setAttribute('viewBox', `-100 ${u - 6} 200 ${14 - u}`)); }
    /* kısa tarifte yazı büyür, uzun tarifte küçülür */
    $$('.kart-alt', kok).forEach(a => { for (let x = 1.5; x > .6; x -= .05) { [...a.children].forEach(c => { c.style.zoom = x.toFixed(2); }); if (a.scrollHeight <= a.clientHeight && a.scrollWidth <= a.clientWidth + 1) break; } });
  }
  const HEDEF = { kart: 640, menu: 780, post: 740, teklif: 1123, liste: 1123 };
  function olcekle() {
    if (D.gor !== 'is') return;
    const m = $('#masa'), dokunTam = m.classList.contains('tam'), tam = document.fullscreenElement === m || dokunTam; if (!m.clientWidth) return; const st = getComputedStyle(m), gen = m.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight), ay = $('#ayar');
    /* teklif ve liste telefonda A4 küçültülmez, metin ekrana göre akar (panel.css --akis) */
    const kisa = innerHeight <= 500 && DAR.matches ? .78 : 1;
    const l = $$('.sayfa', m); l.forEach(s => { s.style.zoom = 1; if (getComputedStyle(s).getPropertyValue('--akis')) return; const w = s.offsetWidth, h = s.offsetHeight, bos = ay && gen > 860 ? gen - ay.offsetWidth - 26 : gen; s.style.zoom = Math.min(tam ? innerHeight * (dokunTam ? .86 : .92) / h : HEDEF[D.sekme] * kisa / h * (D.sekme === 'teklif' ? h / 1123 : 1), bos * (dokunTam && l.length > 1 ? .93 : 1) / w).toFixed(4); });
  }
  function sayfaCiz() {
    if (D.gor !== 'is' || !$('#masa').offsetWidth) return;
    if (D.sekme === 'fiyat') { const m = $('#masa'); if (!m.contains(document.activeElement)) m.innerHTML = DEF.fiyatCiz(); DEF.fiyat(); return; }
    const m = $('#masa'), l = kokler().length || D.sekme === 'liste' ? SEKME[D.sekme]() : [];
    if (D.sekme === 'liste' && !$('#arac').contains(document.activeElement)) aracCiz();
    $$('.sayfa,.bos-masa', m).forEach(e => e.remove());
    m.insertAdjacentHTML('beforeend', l.length ? l.join('') : `<p class="bos-masa"><b>${kokler().length ? 'Kaç kişi?' : 'Kokteyl seçin'}</b>${kokler().length ? 'Kişi sayısını yazınca alım listesi burada çıkar.' : 'Seçtikleriniz burada kart, menü ve teklif olur.'}</p>`);
    $$('.sayfa', m).forEach(s => { s.style.zoom = 1; }); m.classList.add('olc'); sigdir(m); m.classList.remove('olc'); olcekle(); if (D.sekme === 'liste') tikCiz();
  }
  function sekmeCiz() {
    $$('#sekmeler button').forEach(b => b.dataset.s === D.sekme ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    $('[data-s=teklif]').textContent = is.tip === 'acik' ? 'Katılım bilgisi' : 'Teklif';
    aracCiz(); $('#masa').innerHTML = D.sekme === 'teklif' ? ayarCiz() : D.sekme === 'fiyat' ? DEF.fiyatCiz() : ''; $('#masa').scrollTop = 0; sayfaCiz();
    const n = $('#sekmeler'), b = $('[aria-current]', n); if (b && n.scrollWidth > n.clientWidth) n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2;
  }
  /* alım listesinde alınanın üstü çizilir. Yalnız bu cihazda durur, baskıya geçmez */
  const tik = () => { try { return JSON.parse(localStorage.getItem('encocktail-tik')) || {}; } catch { return {}; } };
  const tikAd = li => (li.closest('.grup')?.firstElementChild.textContent || '').split(',')[0] + '|' + (li.firstElementChild.firstChild?.textContent || '');
  function tikCiz() { const l = tik()[is.id] || []; $$('#masa .liste li').forEach(li => { const v = l.includes(tikAd(li)); li.classList.toggle('alindi', v); li.setAttribute('role', 'checkbox'); li.setAttribute('aria-checked', v); li.tabIndex = 0; }); }
  function tikle(li) { const t = tik(), a = tikAd(li), l = t[is.id] || []; t[is.id] = l.includes(a) ? l.filter(x => x !== a) : [...l, a]; if (!t[is.id].length) delete t[is.id]; try { localStorage.setItem('encocktail-tik', JSON.stringify(t)); } catch { } tikCiz(); aracCiz(); }
  const isAdi = i => i.baslik || i.musteri || TIP[i.tip] + (i.tarih ? ', ' + tarihYaz(gun(i.tarih), { day: 'numeric', month: 'short' }) : ' (adsız)');
  const isListe = () => { $('#is-sec').innerHTML = D.isler.map(i => `<option value="${i.id}"${i.id === is.id ? ' selected' : ''}>${kacis(isAdi(i))}</option>`).join(''); };
  function kokIsaret() {
    $$('#kokteyller .kok').forEach(k => { const s = is.kok.indexOf(k.dataset.id); $('input', k).checked = s >= 0; $('b', k)?.remove(); if (s >= 0) k.insertAdjacentHTML('beforeend', `<b aria-hidden="true">${s + 1}</b>`); });
    const n = kokler(), o = n.filter(t => t.kaynak === 'oneri').map(t => t.ad);
    $('#kac').textContent = n.length ? n.length + ' seçili' : 'seçilmedi'; $('#adim-say').textContent = n.length || ''; $('#tadim').textContent = o.length ? `${o.join(', ')}: tarif bizim önerimiz, menüye koymadan önce tadına bakın.` : ''; if (suz.g === 'Seçilen') suzgec();
  }
  function isAc(sakla = true) {
    hazir = null;
    is = D.isler.find(i => i.id === D.acik); const f = $('#form');
    ['baslik', 'musteri', 'iletisim', 'tarih', 'saat', 'kisi', 'sure', 'yer', 'not', 'durum'].forEach(k => { f.elements[k].value = is[k]; });
    f.elements.tip.value = is.tip; f.classList.toggle('tip-acik', is.tip === 'acik'); isListe(); kokIsaret(); sekmeCiz(); if (sakla) kaydet();
  }

  /* ---- baskı, PNG ---- */
  const dosyaAd = s => (['encocktail', is.tarih, s].filter(Boolean).join('-')).toLowerCase();
  const indir = (blob, ad) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  function baskiHazirla() {
    const b = $('#baski'); b.innerHTML = $$('#masa .sayfa').map(s => { const k = s.cloneNode(true); k.style.zoom = ''; return k.outerHTML.replace(/\bid="([^"]+)"/g, 'id="b$1"').replace(/url\((?:&quot;|")?#([^)"&]+)(?:&quot;|")?\)/g, 'url(#b$1)'); }).join('');
    const p = is.pay ? 6 : 0, boy = { a4: [210, 297], a5: [148, 210], a6: [105, 148] }[D.sekme === 'kart' ? is.kartBoy : D.sekme === 'menu' ? is.menuBoy : 'a4'], ek = D.sekme === 'kart' || D.sekme === 'menu' ? p : 0;
    let s = $('#baski-boy'); if (!s) { s = document.createElement('style'); s.id = 'baski-boy'; document.head.append(s); } s.textContent = `@page{size:${boy[0] + ek}mm ${boy[1] + ek}mm;margin:0}`;
  }
  let yaziStil;
  async function yazilar() {
    if (yaziStil) return yaziStil;
    const css = await (await fetch($('link[href*="fonts.googleapis.com/css2"]').href)).text();
    const parca = css.split('@font-face').slice(1).map(p => '@font-face' + p.slice(0, p.indexOf('}') + 1)).filter(p => /U\+0000-00FF|U\+0100-/.test(p));
    return yaziStil = (await Promise.all(parca.map(async p => { const u = p.match(/url\(([^)]+)\)/)[1], bl = await (await fetch(u)).blob(); const v = await new Promise((t, r) => { const o = new FileReader(); o.onload = () => t(o.result); o.onerror = r; o.readAsDataURL(bl); }); return p.replace(u, v); }))).join('');
  }
  async function pngYap(s) {
    const k = s.cloneNode(true); k.style.zoom = ''; const eski = s.style.zoom; s.style.zoom = 1; const w = Math.round(s.offsetWidth), h = Math.round(s.offsetHeight); s.style.zoom = eski;
    const o = s.classList.contains('post') ? 1 : 3.125, stil = $('#belge-stil').textContent, sv = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * o}" height="${h * o}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml"><style>${kacis(await yazilar() + stil)}</style>${new XMLSerializer().serializeToString(k)}</div></foreignObject></svg>`;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv); await im.decode(); await new Promise(r => setTimeout(r, 250));
    const c = document.createElement('canvas'); c.width = w * o; c.height = h * o; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return new Promise(r => c.toBlob(r, 'image/png'));
  }
  async function pngIndir(d) {
    d.disabled = true; duyur('Hazırlanıyor');
    try { const l = $$('#masa .sayfa'); for (const s of l) { indir(await pngYap(s), dosyaAd(s.dataset.ad) + '.png'); await new Promise(r => setTimeout(r, 350)); } duyur(l.length > 1 ? l.length + ' görsel indirildi' : 'Görsel indirildi'); }
    catch (e) { console.error(e); duyur('Görsel hazırlanamadı. İnternet bağlantısına bakın, yazı tipi oradan geliyor.'); }
    d.disabled = false;
  }
  /* telefonun paylaş ekranı. Hazırlık uzun sürerse tarayıcı ikinci bir dokunuş ister, görseller o ana kadar bekler */
  let hazir = null;
  async function paylas(d) {
    try {
      if (!hazir) {
        d.disabled = true; duyur('Hazırlanıyor'); const m = $('#masa'), l = [];
        for (const s of $$('.sayfa', m)) { m.classList.add('olc'); const g = pngYap(s); m.classList.remove('olc'); l.push(new File([await g], dosyaAd(s.dataset.ad) + '.png', { type: 'image/png' })); }
        hazir = l;
      }
      d.disabled = false; await navigator.share({ files: hazir }); hazir = null; d.textContent = 'Paylaş';
    } catch (e) {
      d.disabled = false; if (e.name === 'AbortError') { hazir = null; d.textContent = 'Paylaş'; return; }
      if (e.name === 'NotAllowedError' && hazir) { d.textContent = 'Hazır, gönder'; return duyur('Görsel hazır. Bir kez daha dokunun.'); }
      console.error(e); hazir = null; duyur('Paylaşılamadı. PNG indir ya da Yazdır ile deneyin.');
    }
  }
  /* 0532 111 22 33 gibi yazılmış numarayı 905321112233 yapar */
  const telNo = s => { let n = (String(s ?? '').match(/\+?\d[\d\s().-]{8,}\d/)?.[0] || '').replace(/\D/g, '').replace(/^00/, ''); if (/^0\d{10}$/.test(n)) n = '9' + n; else if (/^5\d{9}$/.test(n)) n = '90' + n; return n.length >= 11 && n.length <= 15 ? n : ''; };
  const iletisimHtml = s => { const n = telNo(s), e = String(s).match(/[^\s,;<>"]+@[^\s,;<>"]+\.[a-z]{2,}/i)?.[0], t = kacis(s); return n ? `<a href="tel:+${n}">${t}</a>` : e ? `<a href="mailto:${kacis(e)}">${t}</a>` : t; };
  function mesaj() {
    const h = hesap(), t = [is.musteri && is.tip !== 'acik' ? `Merhaba ${is.musteri},` : 'Merhaba,', '', `${TIP[is.tip]}: ${[is.baslik, is.tarih && tarihYaz(gun(is.tarih)) + (is.saat ? ' ' + saatYaz() : ''), is.yer, h.kisi && is.tip !== 'acik' && h.kisi + ' kişi'].filter(Boolean).join(', ')}`, `Kokteyller: ${kokler().map(k => k.ad).join(', ')}`];
    const kdv = { haric: ' + KDV', dahil: ' (KDV dahil)' }[is.kdv] || '';
    if (!h.eksik) t.push(is.tip === 'acik' ? `Kişi başı ${tl(h.toplam)}${kdv}` : `Toplam ${tl(h.toplam)}${kdv}`, ...(is.tip === 'acik' ? [] : [`Tarihi ayırmak için kapora ${tl(h.kapora)}, kalan etkinlikten ${is.f.kalanGun} gün önce.`]));
    t.push('', ...sartListe().map(s => '- ' + s)); return t.join('\n');
  }

  /* ---- olaylar ---- */
  /* kokteyl seçici */
  const suz = { g: 'Hepsi', ara: '', baz: '' };
  function kokListe() {
    tarifKur(); const g = ['Hepsi', 'Seçilen', ...new Set(['Klasik', ...tum().map(t => t.grup)])]; if (!g.includes(suz.g)) suz.g = 'Hepsi';
    $('#suz').innerHTML = g.map(x => `<button type="button" aria-pressed="${x === suz.g}" data-g="${x}">${x}</button>`).join('');
    $('#baz').innerHTML = '<option value="">Bütün içkiler</option>' + [...new Set(tum().map(t => t.baz))].filter(b => b !== 'Alkolsüz').sort((a, b) => a.localeCompare(b, 'tr')).map(b => `<option${b === suz.baz ? ' selected' : ''}>${b}</option>`).join('');
    $('#kokteyller').innerHTML = tum().map(t => `<label class="kok" data-id="${t.id}"><input type="checkbox"><span>${CIZIM.tek(t)}${t.ad}${t.kaynak === 'oneri' ? '<em>öneri</em>' : ''}</span>${t.grup === 'Bizim' ? '<button type="button" class="duz" data-duz>Düzenle</button>' : ''}</label>`).join('');
    suzgec();
  }
  const uyar = t => (suz.g === 'Hepsi' || (suz.g === 'Seçilen' ? is?.kok.includes(t.id) : t.grup === suz.g)) && (!suz.baz || t.baz === suz.baz) && (!suz.ara || suz.ara.split('-').every(p => ('-' + kimlik([t.ad, t.baz, ...t.olcu.map(o => o[1])].join(' '))).includes('-' + p)));
  function suzgec() { let n = 0; $$('#kokteyller .kok').forEach(k => { const g = uyar(TARIF[k.dataset.id]); k.hidden = !g; n += g; }); $('#kok-yok').hidden = n > 0; $('#oner').disabled = n < 1; }
  /* üç kokteyl: ana içkisi, bardağı ve rengi birbirinden farklı olsun */
  function oner() {
    const h = tum().filter(uyar); let en, ep = -99;
    for (let d = 0; d < 300; d++) {
      const l = [...h].sort(() => Math.random() - .5).slice(0, 3), fark = k => new Set(l.map(t => t[k])).size;
      const p = fark('baz') * 3 + fark('bardak') * 2 + fark('zemin') - l.filter(t => t.kaynak === 'oneri').length * 1.5 - l.filter(t => t.olcu.length > 6).length + Math.random() * 2; if (p > ep) { ep = p; en = l; }
    }
    oncekiKok = [...is.kok]; is.kok = en.map(t => t.id); $('#oner-geri').hidden = !oncekiKok.length; kokIsaret(); sonra(); duyur(en.map(t => t.ad).join(', '));
  }
  let oncekiKok = [];
  $('#suz').addEventListener('click', e => { const g = e.target.dataset.g; if (!g) return; suz.g = g; $$('#suz button').forEach(b => b.setAttribute('aria-pressed', b === e.target)); suzgec(); });
  $('#ara').addEventListener('input', e => { suz.ara = kimlik(e.target.value); suzgec(); e.stopPropagation(); });
  $('#baz').addEventListener('input', e => { suz.baz = e.target.value; suzgec(); e.stopPropagation(); });
  $('#oner').addEventListener('click', oner);
  $('#oner-geri').addEventListener('click', e => { is.kok = oncekiKok; e.target.hidden = true; kokIsaret(); sonra(); });
  $('#tarif-ekle').addEventListener('click', () => DEF.tarifAc());
  $('#kokteyller').addEventListener('click', e => { if (e.target.dataset.duz !== undefined) { e.preventDefault(); DEF.tarifAc(e.target.closest('.kok').dataset.id); } });
  $('#ust-logo').innerHTML = CIZIM.logo('#C2EF60');
  let bekle; const sonra = () => { hazir = null; clearTimeout(bekle); bekle = setTimeout(() => { sayfaCiz(); kaydet(); }, 140); };
  const sartYenile = () => { const t = $('#sart'); if (t && is.sart === null) t.value = sartlar().join('\n'); };
  $('#form').addEventListener('submit', e => e.preventDefault());
  $('#form').addEventListener('input', e => {
    const kok = e.target.closest('.kok');
    if (kok) { const id = kok.dataset.id; if (e.target.checked) is.kok.push(id); else is.kok = is.kok.filter(k => k !== id); kokIsaret(); return sonra(); }
    if (!e.target.name) return; is[e.target.name] = e.target.value;
    if (e.target.name === 'tip') { is.sart = null; $('#form').classList.toggle('tip-acik', is.tip === 'acik'); isListe(); sekmeCiz(); return kaydet(); }
    isListe(); sonra();
  });
  const degis = e => {
    const el = e.target, d = el.dataset, v = el.type === 'checkbox' ? el.checked : el.value;
    if (d.is) is[d.is] = v; else if (d.f) is.f[d.f] = D.f[d.f] = v === '' ? '' : Math.max(0, +v); else if (d.sahip) D.sahip = v; else if (d.sup) { is.sup[d.sup] = v; D.mutfak.sup = { ...is.sup }; if (D.sekme === 'fiyat') { $('#masa').innerHTML = DEF.fiyatCiz(); $(`#masa [data-sup=${d.sup}]`)?.focus(); DEF.fiyat(); } } else if (d.ek) is.ekler[d.ek] = v; else if (el.id === 'sart') is.sart = v; else return;
    if (d.is === 'kdv') $('#kdv-not').hidden = v === 'yok'; if (el.id !== 'sart') sartYenile(); sonra();
  };
  $('#arac').addEventListener('input', degis); $('#masa').addEventListener('input', degis);
  $('#sekmeler').addEventListener('click', e => { if (e.target.dataset.s) { D.sekme = e.target.dataset.s; hazir = null; sekmeCiz(); $('.sag').scrollTop = 0; kaydet(); } });
  $('#masa').addEventListener('toggle', e => { if (e.target.id === 'ayar' && ORTA.matches) ayarAcik = e.target.open; }, true);
  $('#masa').addEventListener('click', e => {
    const li = e.target.closest('.liste li'); if (li) return tikle(li);
    const s = e.target.closest('.kart,.menu,.post'); if (s && (DAR.matches || DOKUNMA.matches) && !$('#masa').classList.contains('tam')) tamAc(s);
  });
  $('#masa').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && e.target.matches('.liste li')) { e.preventDefault(); const n = $$('#masa .liste li').indexOf(e.target); tikle(e.target); $$('#masa .liste li')[n]?.focus(); } });
  /* dokunmatik ekranda tam ekran: kartlar yana kaydırılır, ekran kararmaz */
  let kilit = null;
  const uyanik = async v => { try { if (v) kilit = await navigator.wakeLock?.request('screen'); else { await kilit?.release(); kilit = null; } } catch { } };
  function tamAc(s) {
    const m = $('#masa'), l = $$('.sayfa', m); if (!l.length) return duyur('Önce kokteyl seçin.');
    m.classList.add('tam'); document.body.classList.add('tam-acik'); $('#tam-kapat').hidden = false; olcekle(); (s || l[0]).scrollIntoView({ inline: 'center', block: 'center' }); history.pushState({ ...yer(), tam: 1 }, ''); uyanik(1);
  }
  function tamKapat() { const m = $('#masa'); if (!m.classList.contains('tam')) return; m.classList.remove('tam'); document.body.classList.remove('tam-acik'); $('#tam-kapat').hidden = true; m.scrollLeft = 0; olcekle(); uyanik(0); }
  $('#tam-kapat').addEventListener('click', () => history.back());
  document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('tam-acik')) uyanik(1); });
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-et]'); if (!b) return; clearTimeout(bekle); if (b.dataset.et !== 'paylas') hazir = null; if (b.dataset.et !== 'sart') { sayfaCiz(); kaydet(); }
    switch (b.dataset.et) {
      case 'yazdir': if (!$('#masa .sayfa')) return duyur('Önce kokteyl seçin.'); await document.fonts.ready; print(); break;
      case 'png': if (!$('#masa .sayfa')) return duyur('Önce kokteyl seçin.'); pngIndir(b); break;
      case 'paylas': if (!$('#masa .sayfa')) return duyur('Önce kokteyl seçin.'); paylas($('[data-et=paylas]')); break;
      case 'goster': if (DOKUNMA.matches || !$('#masa').requestFullscreen) tamAc(); else $('#masa').requestFullscreen(); break;
      case 'wa': open(`https://wa.me/${telNo(is.iletisim)}?text=${encodeURIComponent(mesaj())}`, '_blank', 'noopener'); break;
      case 'tiksil': { const t = tik(); delete t[is.id]; localStorage.setItem('encocktail-tik', JSON.stringify(t)); tikCiz(); aracCiz(); } break;
      case 'mesaj': try { await navigator.clipboard.writeText(mesaj()); duyur('Metin kopyalandı'); } catch { duyur('Kopyalanamadı'); } break;
      case 'sart': is.sart = null; sartYenile(); sayfaCiz(); kaydet();
    }
  });
  addEventListener('beforeprint', baskiHazirla); addEventListener('afterprint', () => { $('#baski').innerHTML = ''; });
  document.addEventListener('fullscreenchange', olcekle); addEventListener('resize', () => { if (D) { pano(); olcekle(); } });
  /* döndürünce ya da pencere daralınca sayfalar yeni düzende baştan çizilir */
  [DAR, ORTA, BIRLIK].forEach(q => q.addEventListener('change', () => { if (!is || document.body.classList.contains('kilitli')) return; pano(); if (D.gor === 'is' && !$('#masa').contains(document.activeElement)) sekmeCiz(); }));
  /* iPhone klavye kapanınca sayfayı yukarıda bırakabiliyor */
  addEventListener('focusout', () => setTimeout(() => { if (scrollY && !document.activeElement?.matches('input,textarea,select')) scrollTo(0, 0); }, 80));
  $('#is-sec').addEventListener('change', e => { D.acik = e.target.value; isAc(); });
  const ekle = i => { D.isler.unshift(i); D.acik = i.id; D.pano = 'bilgi'; gor('is'); isAc(); $('#form').scrollTop = 0; yolla(); };
  const yeni = () => { ekle(yeniIs()); if (!DAR.matches) $('#form').elements.baslik.focus(); };
  $('#yeni').addEventListener('click', yeni);
  $('#kopyala').addEventListener('click', () => { ekle({ ...structuredClone(is), id: kod('i'), durum: 'teklif', baslik: (is.baslik || 'Adsız iş') + ' (kopya)' }); duyur('Kopyası açıldı'); });
  $('#sil').addEventListener('click', () => { if (!confirm(`“${isAdi(is)}” silinsin mi? Geri alınamaz.`)) return; BULUT.sil('is:' + is.id); D.isler = D.isler.filter(i => i !== is); if (!D.isler.length) D.isler.push(yeniIs()); D.acik = D.isler[0].id; isAc(); });
  $('#yedek').addEventListener('click', () => indir(new Blob([JSON.stringify(D, null, 1)], { type: 'application/json' }), `encocktail-yedek-${bugun()}.json`));
  /* yedek eldekilerin üstüne eklenir, aynı kayıt varsa yedekteki geçer */
  $('#yukle').addEventListener('change', async e => {
    const d = e.target.files[0]; e.target.value = ''; if (!d) return;
    try {
      const v = duzelt(JSON.parse(await d.text())); if (!v) throw 0; if (!confirm(`Yedekte ${v.isler.length} iş ve ${v.kasa.length} kasa kaydı var. Buradakilere eklensin mi? Aynı kayıt varsa yedekteki geçer.`)) return;
      for (const k of ['isler', 'kasa', 'tarif']) { const y = new Set(v[k].map(x => x.id)); D[k] = [...v[k], ...D[k].filter(x => !y.has(x.id) && !(k === 'isler' && bosIs(x)))]; }
      D.f = v.f; D.mf = { ...D.mf, ...v.mf }; D.sahip = v.sahip; D.mutfak = v.mutfak; D.acik = v.acik; kokListe(); isAc(); gor(D.gor); duyur('Yedek yüklendi');
    } catch { duyur('Bu dosya yedek dosyası değil.'); }
  });

  /* ---- bölümler, giriş, ortak kayıt ---- */
  function gor(g) {
    D.gor = g; document.body.dataset.gor = g; $$('#bolum button').forEach(b => b.dataset.b === g ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    if (g === 'ajanda') DEF.ajanda(); else if (g === 'kasa') DEF.kasa(); else if (g === 'hesapla') HES.ciz(); else if (is) { pano(); sekmeCiz(); }
  }
  /* dar ekranda işin üç adımı: bilgi, kok, cikti */
  let kokKay = 0;
  function pano(p) {
    const f = $('#form'); if (p) { if (D.pano === 'kok') kokKay = f.scrollTop; D.pano = p; }
    const g = BIRLIK.matches && D.pano === 'kok' ? 'bilgi' : D.pano; document.body.dataset.pano = g;
    $$('#adim button').forEach(b => b.dataset.p === g ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    if (!p) return; f.scrollTop = p === 'kok' ? kokKay : 0; if (p === 'cikti') { sekmeCiz(); $('.sag').scrollTop = 0; }
  }
  /* telefonun geri tuşu önceki ekrana döner */
  const yer = () => ({ g: D.gor, p: D.pano }), yolla = () => { if (DAR.matches || DOKUNMA.matches) history.pushState(yer(), ''); };
  addEventListener('popstate', e => {
    if (!is || document.body.classList.contains('kilitli')) return; menuAc(false); $$('dialog[open]').forEach(d => d.close()); if (!e.state?.tam) tamKapat();
    const s = e.state; if (!s?.g || (s.g === D.gor && s.p === D.pano)) return; if (s.p !== D.pano) pano(s.p); if (s.g !== D.gor) gor(s.g); yaz();
  });
  $('#bolum').addEventListener('click', e => { const g = e.target.closest('[data-b]')?.dataset.b; if (!g) return; const ayni = g === D.gor; gor(g); if (ayni) $$('#' + g + ',.sol,.sag').forEach(x => x.scrollTo({ top: 0, behavior: 'smooth' })); else yolla(); kaydet(); });
  document.addEventListener('click', e => { const p = e.target.closest('[data-p]')?.dataset.p; if (!p || p === D.pano) return; pano(p); yolla(); yaz(); });
  /* üstteki üç nokta */
  const menuAc = v => { $('#ust-menu').classList.toggle('acik', v); $('#ust-ac').setAttribute('aria-expanded', v); };
  $('#ust-ac').addEventListener('click', () => menuAc(!$('#ust-menu').classList.contains('acik')));
  document.addEventListener('click', e => { if (!e.target.closest('#ust-ac')) menuAc(false); });
  addEventListener('keydown', e => { if (e.key !== 'Escape') return; if ($('#ust-menu').classList.contains('acik')) { menuAc(false); $('#ust-ac').focus(); } else if (document.body.classList.contains('tam-acik')) history.back(); });
  const kayitlar = () => { const s = { 'ayar:genel': JSON.stringify({ f: D.f, mf: D.mf, sahip: D.sahip, mutfak: D.mutfak }) }; D.isler.forEach(i => { s['is:' + i.id] = JSON.stringify(i); }); D.kasa.forEach(k => { s['kasa:' + k.id] = JSON.stringify(k); }); D.tarif.forEach(t => { s['tarif:' + t.id] = JSON.stringify(t); }); return s; };
  function uygula(l) {
    let kopya = 0, tarif = false;
    l.forEach(x => {
      const [tur, id] = x.k.split(':'); let v = null; if (!x.sil) try { v = JSON.parse(x.veri); } catch { return; }
      if (tur === 'ayar') { if (v) { D.f = fiyatlar(v.f, D.f); D.mf = mfTemiz(v.mf); D.mutfak = MUTFAK.temiz(v.mutfak); D.sahip = String(v.sahip ?? D.sahip); } return; }
      const ad = { is: 'isler', kasa: 'kasa', tarif: 'tarif' }[tur]; if (!ad) return; const L = D[ad], n = L.findIndex(y => y.id === id); if (tur === 'tarif') tarif = true;
      /* siz de değiştirdiyseniz sizdeki hâli kaybolmasın */
      if (x.kirli && n >= 0 && tur === 'is') { L.push({ ...structuredClone(L[n]), id: kod('i'), baslik: isAdi(L[n]) + ' (sizdeki hâli)' }); kopya++; }
      if (x.sil) { if (n >= 0) L.splice(n, 1); return; }
      v = tur === 'is' ? duzeltIs(v, D.f) : tur === 'kasa' ? duzeltKasa(v) : DEF.temiz(v); if (!v) return; v.id = id;
      if (n >= 0) L[n] = v; else if (tur === 'is') L.unshift(v); else L.push(v);
    });
    if (l.length) {
      if (D.isler.length > 1) { const b = D.isler.find(i => bosIs(i) && i.id === D.acik && l.some(x => x.ilk)); if (b) D.isler = D.isler.filter(i => i !== b); }
      if (!D.isler.length) D.isler.push(yeniIs()); if (!D.isler.some(i => i.id === D.acik)) D.acik = D.isler[0].id;
      const odak = document.activeElement; if (tarif) kokListe();
      const eski = is && JSON.stringify(is); is = D.isler.find(i => i.id === D.acik); if (tarif || eski !== JSON.stringify(is)) isAc(false); else isListe();
      if (D.gor !== 'is' && !(odak && odak.closest('#kasa form, #hesapla'))) gor(D.gor); if (kopya) duyur('Aynı işi başkası da değiştirmiş. Sizdeki hâli ayrı iş olarak duruyor.');
    }
  }
  function kapi(m = '') { document.body.classList.add('kilitli'); $('#giris-hata').textContent = m; $('#giris').elements.ad.value = BULUT.ad(); $('#giris').elements[BULUT.ad() ? 'sifre' : 'ad'].focus(); }
  function basla() {
    document.body.classList.remove('kilitli'); $('#cikis').hidden = !BULUT.acik; $('#cikis').textContent = `Çıkış (${BULUT.ad()})`; if (!['bilgi', 'kok', 'cikti'].includes(D.pano)) D.pano = 'bilgi';
    kokListe(); isAc(false); gor(D.gor); document.fonts.ready.then(sayfaCiz); history.replaceState(yer(), '');
    BULUT.kur({ al: kayitlar, uygula, yaz, bosMu: k => k.startsWith('is:') && bosIs(D.isler.find(i => 'is:' + i.id === k)), durum: m => { $('#bulut').textContent = m; document.body.dataset.bag = m.startsWith('Bağlantı yok') ? 'yok' : ''; }, kapali: () => kapi('Oturumunuz kapandı. Yeniden girin, yazdıklarınız duruyor.') });
  }
  $('#giris').addEventListener('change', e => { if (e.target.name === 'davetli') $('#giris').classList.toggle('yeni', e.target.checked); });
  $('#giris').addEventListener('submit', async e => {
    e.preventDefault(); const f = e.target.elements, y = f.davetli.checked, h = $('#giris-hata'), d = $('button', e.target), ad = f.ad.value.trim(); h.textContent = '';
    if (y && f.sifre.value.length < 8) { h.textContent = 'Şifre en az 8 karakter olsun.'; return; } if (y && f.sifre.value !== f.sifre2.value) { h.textContent = 'İki şifre aynı değil.'; return; }
    d.disabled = true; d.textContent = 'Bakılıyor';
    try { if (y) await BULUT.kaydol(ad, f.sifre.value, f.kod.value); else await BULUT.giris(ad, f.sifre.value); e.target.reset(); e.target.classList.remove('yeni'); basla(); } catch (x) { h.textContent = x.message; }
    d.disabled = false; d.textContent = 'Gir';
  });
  $('#cikis').addEventListener('click', async () => {
    const n = BULUT.bekleyen(); if (!confirm(n ? 'Henüz ortak tabloya gitmeyen değişiklik var. Çıkarsanız silinir. Yine de çıkılsın mı?' : 'Çıkınca işler bu cihazdan silinir, ortak tabloda durur. Çıkılsın mı?')) return;
    await BULUT.cikis(); localStorage.removeItem(ANAHTAR); localStorage.removeItem('encocktail-tik'); location.reload();
  });
  /* aynı panel başka sekmede de açıksa oradaki değişikliği al */
  addEventListener('storage', e => {
    if (e.key !== ANAHTAR || document.body.classList.contains('kilitli')) return; if (!e.newValue) return location.reload();
    try { const h = JSON.parse(e.newValue), v = duzelt(h); if (!v) return; const { acik, sekme, gor: g, pano: pn } = D; BULUT.halYukle(h._b); delete v._b; D = v; if (D.isler.some(i => i.id === acik)) D.acik = acik; D.sekme = sekme; D.gor = g; D.pano = pn; kokListe(); isAc(false); gor(g); } catch { }
  });

  const DEF = DEFTER({
    $, $$, kacis, sayi, tl, ond, gun, tarihYaz, bugun, duyur, kod, ZEMIN, BARDAK_AD, tum, supKutu, bedava, susAdet, bosIs, kaydet, indir, iletisimHtml, gor: g => { gor(g); yolla(); }, hesap, yeni, isAdi: i => isAdi(i), sonra: () => sonra(),
    get D() { return D; }, get is() { return is; }, isHesap: i => { const e = is; is = i; try { return hesap(); } finally { is = e; } },
    ac: id => { D.acik = id; D.pano = 'bilgi'; gor('is'); isAc(); $('#form').scrollTop = 0; yolla(); }, sildi: k => BULUT.sil(k), tarifDegisti: () => { kokListe(); kokIsaret(); sayfaCiz(); }
  });
  const HES = HESAPLAYICI({ $, $$, kacis, tl, duyur, tum, kaydet, get D() { return D; } });
  D = null; try { const h = JSON.parse(localStorage.getItem(ANAHTAR)); BULUT.halYukle(h?._b); D = duzelt(h); } catch (e) { console.error(e); } D = D || varsayilan(); delete D._b;
  if (BULUT.acik && !BULUT.girdi()) { tarifKur(); kapi(); } else basla();
  /* ana ekrana ekleme ve internetsiz açılma. Android kendi sorar, iPhone'da elle eklenir */
  const KURULU = matchMedia('(display-mode:standalone)').matches || navigator.standalone, APPLE = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let kurIste = null; const kurD = $('#kur');
  addEventListener('beforeinstallprompt', e => { if (!DOKUNMA.matches) return; e.preventDefault(); kurIste = e; kurD.hidden = false; });
  addEventListener('appinstalled', () => { kurD.hidden = true; duyur('Ana ekrana eklendi'); });
  if (APPLE && !KURULU) kurD.hidden = false;
  kurD.addEventListener('click', async () => {
    if (kurIste) { kurIste.prompt(); await kurIste.userChoice; kurIste = null; kurD.hidden = true; return; }
    $('#kur-yazi').innerHTML = '<ol><li>Bu sayfayı Safari’de açın.</li><li>Paylaş düğmesine dokunun: içinden yukarı ok çıkan kare. Görünmüyorsa üç noktanın içindedir.</li><li>Listeden “Ana Ekrana Ekle”yi seçin.</li></ol><p>Ana ekrandan ilk açışınızda bir kez daha giriş yaparsınız. Sonra hep açık kalır.</p>'; $('#kur-d').showModal();
  });
  if ('serviceWorker' in navigator && isSecureContext && location.pathname !== '/panel') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
  if (DOKUNMA.matches) navigator.storage?.persist?.().catch(() => { });
  window.TEZGAH = { hesap, pngYap, mesaj, baskiHazirla };
})();
