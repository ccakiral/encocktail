/* Ajanda, kasa, maliyet hesabı ve tarif düzenleme. panel.js bunu P ile çağırır:
   P.D bütün kayıtlar, P.is açık iş, P.kaydet() saklar. */
const DEFTER = P => {
  const { $, $$, kacis, sayi, tl, ond, gun, tarihYaz, bugun, duyur, kod } = P;
  const DURUM = { talep: 'Talep geldi', teklif: 'Teklif verildi', onay: 'Kesinleşti', bitti: 'Bitti', iptal: 'İptal' };
  const TIP = { acik: 'Açık atölye', ozel: 'Özel atölye', bar: 'Mobil bar' };

  /* ---- ajanda ---- */
  const alinan = id => P.D.kasa.filter(k => k.is === id).reduce((t, k) => t + (k.yon === 'gider' ? 0 : sayi(k.tutar)), 0);
  function para(i) {
    const h = P.isHesap(i), top = h.eksik ? 0 : i.tip === 'acik' ? h.toplam * h.kisi : h.toplam, al = alinan(i.id);
    return { top, al, kal: Math.max(0, top - al), kapora: h.kapora, eksik: h.eksik || !top };
  }
  function satir(i) {
    const p = para(i), d = i.tarih && gun(i.tarih), bilgi = [TIP[i.tip], d && i.saat ? i.saat.replace(':', '.') : '', i.yer, i.kisi && i.kisi + ' kişi', i.tip !== 'acik' && i.baslik && i.musteri].filter(Boolean).map(kacis).join(', ');
    return `<article class="ajs t-${i.tip} d-${i.durum}" data-id="${i.id}"><div class="gunu">${d ? `<b>${d.getDate()}</b>${tarihYaz(d, { month: 'short' })}<small>${tarihYaz(d, { weekday: 'long' })}</small>` : '<small>Tarih yok</small>'}</div>
      <div class="ne"><button type="button" class="yazi" data-d="ac">${kacis(P.isAdi(i))}</button><p>${bilgi}</p>${i.iletisim ? `<p class="ilet">${P.iletisimHtml(i.iletisim)}</p>` : ''}${i.not ? `<p class="not">${kacis(i.not)}</p>` : ''}</div>
      <div class="tutar">${p.eksik ? 'Fiyat yazılmadı' : `<b>${tl(p.top)}</b>${p.al ? `<span>${tl(p.al)} alındı</span>` : ''}<span>${p.kal ? tl(p.kal) + ' kaldı' : 'Tamamı alındı'}</span>`}</div>
      <label><span class="gizli">Durum</span><select data-d="durum">${Object.entries(DURUM).map(([k, a]) => `<option value="${k}"${k === i.durum ? ' selected' : ''}>${a}</option>`).join('')}</select></label>
      <button type="button" data-d="odeme">Ödeme ekle</button></article>`;
  }
  function ajanda() {
    const b = bugun(), l = P.D.isler.filter(i => !P.bosIs(i)), sir = (x, y) => (x.tarih || '9').localeCompare(y.tarih || '9');
    const talep = l.filter(i => i.durum === 'talep').sort(sir), gecmis = l.filter(i => i.durum !== 'talep' && (i.durum === 'bitti' || i.durum === 'iptal' || (i.tarih && i.tarih < b))).sort((x, y) => sir(y, x)), gelen = l.filter(i => !talep.includes(i) && !gecmis.includes(i)).sort(sir);
    const alacak = l.filter(i => i.durum === 'onay').reduce((t, i) => t + para(i).kal, 0), aylar = {};
    gelen.forEach(i => (aylar[i.tarih ? tarihYaz(gun(i.tarih), { month: 'long', year: 'numeric' }) : 'Tarihi belli değil'] ??= []).push(i));
    const ozet = [gelen.length ? `${gelen.length} iş yaklaşıyor` : 'Yaklaşan iş yok', talep.length && `${talep.length} talep cevap bekliyor`, alacak && `kesinleşen işlerden ${tl(alacak)} alınacak`].filter(Boolean).join(', ') + '.';
    $('#ajanda').innerHTML = `<div class="gor-bas"><h2>Ajanda</h2><p>${ozet}</p><button type="button" class="koyu" data-d="yeni">Yeni iş</button></div>
      ${talep.length ? `<h3>Cevap bekleyenler</h3>${talep.map(satir).join('')}` : ''}${Object.entries(aylar).map(([a, x]) => `<h3>${a}</h3>${x.map(satir).join('')}`).join('')}
      ${l.length ? '' : '<p class="bos-not">İş ekleyince tarihine göre burada sıralanır.</p>'}${gecmis.length ? `<details><summary>Geçmiş işler (${gecmis.length})</summary>${gecmis.map(satir).join('')}</details>` : ''}`;
  }
  $('#ajanda').addEventListener('click', e => {
    const b = e.target.closest('[data-d]'); if (!b || b.tagName === 'SELECT') return; if (b.dataset.d === 'yeni') return P.yeni();
    const i = P.D.isler.find(x => x.id === b.closest('.ajs').dataset.id); if (!i) return;
    if (b.dataset.d === 'ac') return P.ac(i.id);
    const p = para(i); P.gor('kasa'); formAc({ yon: 'gelir', kutu: 'atolye', tur: p.al || !p.kapora || i.tip === 'acik' ? 'Atölye ve bar' : 'Kapora', is: i.id, ad: '', tarih: bugun(), tutar: i.tip === 'acik' || p.eksik ? '' : p.al ? p.kal : p.kapora || p.kal });
  });
  $('#ajanda').addEventListener('change', e => { if (e.target.dataset.d !== 'durum') return; const i = P.D.isler.find(x => x.id === e.target.closest('.ajs').dataset.id); i.durum = e.target.value; P.kaydet(); ajanda(); });

  /* ---- kasa ---- */
  const KUTU = { atolye: 'Atölye ve bar', '20b': '20/B hesabı' };
  const TUR = { gelir: ['Atölye ve bar', 'Kapora', 'Tanıtım, iş birliği', 'Online eğitim', 'Diğer gelir'], gider: ['Malzeme', 'İçki', 'Mekân', 'Yol', 'Baskı', 'Ekipman', 'Reklam', 'Vergi, muhasebe', 'Diğer gider'] };
  const KESINTI = .15, SINIR = { 2025: 4300000, 2026: 5300000 }; /* GİB: bankanın kestiği oran ve yıllık istisna sınırı */
  let ay = bugun().slice(0, 7), yil = false, form = null;
  const yeniKasa = () => ({ id: '', yon: 'gelir', kutu: 'atolye', tur: 'Atölye ve bar', tutar: '', tarih: bugun(), ad: '', is: '' });
  const formAc = v => { form = { ...yeniKasa(), ...v }; if (form.tarih) ay = form.tarih.slice(0, 7); kasa(); $('#kasa [name=tutar]').focus(); };
  const topla = (l, kutu, yon) => l.filter(k => k.kutu === kutu && k.yon === yon).reduce((t, k) => t + sayi(k.tutar), 0);
  const donem = () => P.D.kasa.filter(k => k.tarih.startsWith(yil ? ay.slice(0, 4) : ay)).sort((a, b) => b.tarih.localeCompare(a.tarih));
  function uyari() {
    if (form.kutu !== '20b' || form.yon !== 'gelir') return '';
    return form.is || ['Atölye ve bar', 'Kapora'].includes(form.tur) ? 'Yüz yüze atölye ve bar parasını bu hesaba almadan önce mali müşavirinize sorun. 20/B internetten verilen hizmetler ve paylaşımlar için.' : `Tutarı kesintiden önceki hâliyle yazın. Banka %15 keser${sayi(form.tutar) ? `, hesapta ${tl(sayi(form.tutar) * (1 - KESINTI))} kalır` : ''}.`;
  }
  function kasa() {
    form ??= yeniKasa(); const l = donem(), y4 = ay.slice(0, 4), g = topla(l, 'atolye', 'gelir'), c = topla(l, 'atolye', 'gider'), G = topla(l, '20b', 'gelir'), C = topla(l, '20b', 'gider'), kes = G * KESINTI, net = g - c + G - kes - C;
    const yilG = topla(P.D.kasa.filter(k => k.tarih.startsWith(y4)), '20b', 'gelir'), s = SINIR[y4], isler = P.D.isler.filter(i => !P.bosIs(i));
    const sec = (ad, et, o) => `<label>${et}<select name="${ad}">${o.map(([v, a]) => `<option value="${kacis(v)}"${form[ad] === v ? ' selected' : ''}>${kacis(a)}</option>`).join('')}</select></label>`, kay = (a, v, x = '') => `<div class="${x}"><dt>${a}</dt><dd>${tl(v)}</dd></div>`;
    $('#kasa').innerHTML = `<div class="gor-bas"><h2>Kasa</h2><div class="ayla"><button type="button" data-k="geri" aria-label="Önceki">‹</button><b>${yil ? y4 : tarihYaz(gun(ay + '-01'), { month: 'long', year: 'numeric' })}</b><button type="button" data-k="ileri" aria-label="Sonraki">›</button><button type="button" data-k="yil" aria-pressed="${yil}">Yılın tamamı</button></div><button type="button" class="koyu yalniz-dar" data-k="ekle">Para ekle</button><button type="button" data-k="csv">Tabloyu indir</button></div>
      <div class="kutular2"><section class="k-atolye"><h3>Atölye ve bar</h3><dl>${kay('Gelir', g)}${kay('Gider', c)}${kay('Kalan', g - c, 'son')}</dl></section>
      <section class="k-20b"><h3>20/B hesabı</h3><dl>${kay('Gelir', G)}${kay('Banka kesintisi, %15', kes)}${C ? kay('Gider', C) : ''}${kay('Kalan', G - kes - C, 'son')}</dl>${s ? `<p>${y4} içinde ${tl(yilG)} oldu, yıllık sınır ${tl(s)}.</p>` : yilG ? `<p>${y4} içinde ${tl(yilG)} oldu.</p>` : ''}</section>
      <section class="k-top"><h3>İkisi birden</h3><p class="dv2">${tl(net)}</p><p>Bu ${yil ? 'yıl' : 'ay'} girenden çıkan düşünce kalan. ${g - c > 0 ? 'Atölye ve bar kazancının vergisi henüz düşülmedi.' : ''}</p></section></div>
      <div class="kasa-iki"><form id="kasa-form" autocomplete="off"><h3>${form.id ? 'Kaydı düzelt' : 'Para ekle'}</h3><div class="yon"><label><input type="radio" name="yon" value="gelir"${form.yon === 'gelir' ? ' checked' : ''}><span>Geldi</span></label><label><input type="radio" name="yon" value="gider"${form.yon === 'gider' ? ' checked' : ''}><span>Çıktı</span></label></div>
        <label>Tutar (TL)<input type="number" name="tutar" min="0" step="any" required inputmode="decimal" value="${kacis(form.tutar)}"></label><label>Tarih<input type="date" name="tarih" required value="${kacis(form.tarih)}"></label>
        ${sec('kutu', 'Hangi hesap', Object.entries(KUTU))}${sec('tur', 'Ne için', TUR[form.yon].map(x => [x, x]))}${sec('is', 'Hangi iş', [['', 'Bir işe bağlı değil'], ...isler.map(i => [i.id, P.isAdi(i)])])}<label class="tam">Not<input name="ad" maxlength="140" value="${kacis(form.ad)}" placeholder="Kimden, ne için"></label>
        <p class="uyari" id="kasa-uyari">${uyari()}</p><div class="dugmeler"><button type="submit" class="koyu">${form.id ? 'Düzelt' : 'Ekle'}</button>${form.id ? '<button type="button" data-k="vazgec">Vazgeç</button><button type="button" data-k="sil">Sil</button>' : ''}</div></form>
      <div class="kasa-liste">${l.length ? `<table><thead><tr><th>Tarih</th><th>Ne için</th><th>Hesap</th><th class="sag-y">Tutar</th></tr></thead><tbody>${l.map(k => { const i = P.D.isler.find(x => x.id === k.is); return `<tr class="${k.yon}"><td class="k-tar">${tarihYaz(gun(k.tarih), { day: 'numeric', month: 'short' })}</td><td><button type="button" class="yazi" data-k="duzelt" data-id="${k.id}">${kacis(k.tur)}</button>${k.ad || i ? `<small>${[k.ad, i && P.isAdi(i)].filter(Boolean).map(kacis).join(', ')}</small>` : ''}</td><td class="k-kutu">${KUTU[k.kutu]}</td><td class="sag-y">${k.yon === 'gider' ? '−' : '+'}${tl(sayi(k.tutar))}</td></tr>`; }).join('')}</tbody></table>` : `<p class="bos-not">${yil ? 'Bu yıl' : 'Bu ay'} için kayıt yok.</p>`}</div></div>`;
  }
  const aya = n => { const [y, a] = ay.split('-').map(Number), d = new Date(y, a - 1 + n, 1, 12); ay = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  $('#kasa').addEventListener('input', e => {
    const n = e.target.name; if (!n) return; form[n] = e.target.value;
    if (n === 'yon') { form.tur = TUR[form.yon][0]; kasa(); $(`#kasa [name=yon][value=${form.yon}]`).focus(); } else if (n === 'is' && form.is && form.kutu === '20b') { form.kutu = 'atolye'; $('#kasa [name=kutu]').value = 'atolye'; }
    $('#kasa-uyari').textContent = uyari();
  });
  $('#kasa').addEventListener('submit', e => {
    e.preventDefault(); if (!sayi(form.tutar)) return duyur('Tutarı yazın.');
    const k = { ...form, tutar: sayi(form.tutar) }, yer = P.D.kasa.findIndex(x => x.id === k.id);
    if (yer >= 0) P.D.kasa[yer] = k; else P.D.kasa.push({ ...k, id: kod('k') });
    ay = k.tarih.slice(0, 7); form = { ...yeniKasa(), kutu: k.kutu, yon: k.yon, tur: k.tur, tarih: k.tarih }; P.kaydet(); kasa(); duyur(yer >= 0 ? 'Düzeltildi' : 'Eklendi');
  });
  $('#kasa').addEventListener('click', e => {
    const b = e.target.closest('[data-k]'); if (!b) return;
    switch (b.dataset.k) {
      case 'geri': aya(yil ? -12 : -1); return kasa();
      case 'ileri': aya(yil ? 12 : 1); return kasa();
      case 'yil': yil = !yil; return kasa();
      case 'duzelt': form = { ...P.D.kasa.find(k => k.id === b.dataset.id) }; kasa(); return $('#kasa [name=tutar]').focus();
      case 'ekle': $('#kasa-form').scrollIntoView({ block: 'start' }); return $('#kasa [name=tutar]').focus({ preventScroll: true });
      case 'vazgec': form = null; return kasa();
      case 'sil': if (!confirm('Bu kayıt silinsin mi?')) return; P.D.kasa = P.D.kasa.filter(k => k.id !== form.id); P.sildi('kasa:' + form.id); form = null; P.kaydet(); return kasa();
      case 'csv': {
        const h = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
        const st = [['Tarih', 'Yön', 'Hesap', 'Ne için', 'Not', 'İş', 'Tutar'], ...donem().reverse().map(k => { const i = P.D.isler.find(x => x.id === k.is); return [k.tarih, k.yon === 'gider' ? 'Gider' : 'Gelir', KUTU[k.kutu], k.tur, k.ad, i ? P.isAdi(i) : '', String(sayi(k.tutar)).replace('.', ',')]; })];
        P.indir(new Blob(['\ufeff' + st.map(s => s.map(h).join(';')).join('\r\n')], { type: 'text/csv' }), `encocktail-kasa-${yil ? ay.slice(0, 4) : ay}.csv`);
      }
    }
  });

  /* ---- maliyet ---- */
  const MAS = [['mekan', 'Mekân'], ['yol', 'Yol'], ['baski', 'Baskı'], ['diger', 'Diğer']];
  function maliyet() {
    const is = P.is, h = P.hesap(), m = is.mal, bar = is.tip === 'bar', tam = m.tam !== false, l = [], kucuk = [];
    /* mobil barda içkiyi müşteri alır, meyve ve şurubu biz hazırlarız */
    const K = MUTFAK.hesapla(P.D.mutfak, h.ih, is.sup), hz = an => HAZIR_FIYAT[an]?.[0] || 0, mf = { ...Object.fromEntries(Object.keys(HAZIR_FIYAT).map(k => [k, hz(k)])), ...P.D.mf }, kg = x => x.b === 'adet' ? ['adet', x.q] : x.b === 'ml' ? ['litre', x.q / 1000] : ['kg', x.q / 1000];
    K.meyve.forEach(x => l.push({ ad: x.ad, an: 'm:' + x.id, mik: `${ond(x.n)} ${x.birim}`, not: x.not, bir: x.birim, f: mf['m:' + x.id] || 0, n: x.n }));
    K.asit.forEach(x => l.push({ ad: x.ad, an: 'asit:' + x.id, mik: MUTFAK.gram(x.q), bir: 'kg', f: mf['asit:' + x.id] || 0, n: x.q / 1000 }));
    K.al.forEach(x => { const [bir, n] = kg(x); l.push({ ad: kacis(x.ad), an: 'k:' + x.ad, mik: MUTFAK.miktar(x.q, x.b), bir, f: mf['k:' + x.ad] || 0, n }); });
    K.kalan.forEach(x => {
      if (P.bedava(x.ad) || (bar && (x.grup === 'icki' || (x.grup === 'gazli' && !is.bizAl)))) return;
      if (x.grup === 'icki') { const cl = x.q / 10, o = cl / x.sise; l.push({ ad: x.ad, mik: `${ond(Math.max(.1, Math.round(cl * 10) / 10))} cl`, bir: `${x.sise} cl şişe`, f: x.fiyat, hz: x.hz, n: tam && cl >= 2 ? Math.ceil(o - 1e-9) : o }); }
      else if (x.b === 'ml') l.push({ ad: x.ad, mik: x.q >= 1000 ? ond(x.q / 1000) + ' L' : Math.round(x.q) + ' ml', bir: 'litre', f: x.fiyat, hz: x.hz, n: x.q / 1000 });
      else if (x.b === 'adet' && P.susAdet(x)) { const n = P.susAdet(x); l.push({ ad: x.ad.replace(/ yaprağı$/, ''), an: x.ad, mik: n + (/yaprağı/.test(x.ad) ? ' dal' : ' adet'), bir: /yaprağı/.test(x.ad) ? 'dal' : 'adet', f: x.fiyat || sayi(is.f.sus), hz: x.hz || sayi(is.f.sus), n }); }
      else kucuk.push(x.ad);
    });
    if (!bar || is.bizAl) if (h.buz) l.push({ ad: 'Buz', an: 'buzKg', mik: Math.ceil(h.buz) + ' kg', bir: 'kg', f: sayi(is.f.buzKg), n: Math.ceil(h.buz) });
    l.forEach(x => { const an = x.an || x.ad, z = HAZIR_FIYAT[an]; x.kendi = an === 'buzKg' ? is.f.buzKg : P.D.mf[an]; x.hz ??= z?.[0] || 0; x.kay = x.kendi == null && z ? z[1] + (z[2] ? ', tahmini' : '') : ''; });
    const malz = l.reduce((t, x) => t + x.n * x.f, 0), emek = sayi(m.ekip) * sayi(m.saat) * sayi(m.ucret), masraf = MAS.reduce((t, [k]) => t + sayi(m[k]), 0), sabit = emek + masraf, top = malz + sabit, kisi = h.kisi, kar = sayi(m.kar);
    const say = is.tip === 'ozel' ? Math.max(kisi, sayi(is.f.atMin)) : kisi, yuv = (x, a) => Math.ceil(x / a - 1e-9) * a;
    const oneri = !say ? 0 : bar ? yuv(top + kar, 500) : yuv(Math.max(0, top + kar - (is.tip === 'ozel' ? sayi(is.f.atSabit) : 0)) / say, 50);
    const gelir = h.eksik ? 0 : is.tip === 'acik' ? h.toplam * kisi : h.toplam;
    return { h, l, kucuk, malz, emek, masraf, sabit, top, kisi, say, kar, oneri, gelir, eksik: l.filter(x => !x.f) };
  }
  function sonuc() {
    const is = P.is, M = maliyet(), acik = is.tip === 'acik', bar = is.tip === 'bar', d = (a, v, x = '') => `<div class="${x}"><dt>${a}</dt><dd>${v}</dd></div>`;
    M.l.forEach((x, n) => { const c = $(`#mal-t [data-n="${n}"]`); if (c) c.textContent = x.f ? tl(x.n * x.f) : ''; });
    const bosMu = !M.kisi, p = M.gelir && acik ? M.h.toplam : M.oneri, birim = M.kisi ? M.malz / M.kisi : 0;
    const gel = acik && M.kisi > 2 && p ? [...new Set([.5, .75, 1].map(o => Math.max(1, Math.round(M.kisi * o))))].map(n => { const k = n * p - M.sabit - n * birim; return `<li>${n} kişi gelirse <b class="${k < 0 ? 'eksi' : ''}">${k < 0 ? '−' : ''}${tl(Math.abs(k))}</b> ${k < 0 ? 'cebinizden çıkar' : 'kalır'}</li>`; }).join('') : '';
    const baz = p > birim ? Math.ceil(M.sabit / (p - birim) - 1e-9) : 0;
    $('.mal-ozet').innerHTML = bosMu ? '<span>Kişi sayısı yazılmadı</span>' : `<span>${bar ? 'En az istenecek' : 'Kişi başı en az'}${M.eksik.length || !M.emek ? ', şimdilik' : ''}</span><b>${M.eksik.length && !M.top ? '…' : tl(M.oneri)}</b>`;
    $('#mal-s').innerHTML = bosMu ? '<h3>Kaç kişi?</h3><p>Kişi sayısını yazın, hesap burada çıkar.</p>' : `<h3>${M.eksik.length || !M.emek ? 'Şimdilik, ' : ''}${bar ? (M.eksik.length || !M.emek ? 'en' : 'En') + ' az istemeniz gereken' : (M.eksik.length || !M.emek ? 'kişi' : 'Kişi') + ' başı en az'}</h3><p class="dv2">${M.eksik.length && !M.top ? '…' : tl(M.oneri)}</p>
      ${M.eksik.length ? `<p class="uyari">${M.eksik.length} malzemenin fiyatı boş. Sarı kutuları doldurunca rakam yükselir.</p>` : ''}${!M.emek ? '<p class="uyari">Emeğiniz hesapta yok. Hazırlık ve toplama saatini de katın.</p>' : ''}${M.kar ? '' : '<p>Kâr yazmadınız, bu rakam yalnız masrafı karşılar.</p>'}
      <dl>${d(bar ? 'Karışım ve malzeme' : 'Malzeme', tl(M.malz))}${d('Emek', tl(M.emek))}${d('Diğer masraf', tl(M.masraf))}${d('Toplam masraf', tl(M.top), 'son')}${bar ? '' : d('Kişi başı masraf', tl(M.top / M.kisi))}</dl>
      ${M.gelir ? `<h3>Şimdiki fiyatınızla</h3><dl>${d(acik ? `${M.kisi} kişi × ${tl(M.h.toplam)}` : 'Teklif toplamı', tl(M.gelir))}${d('Masraftan sonra kalan', (M.gelir < M.top ? '−' : '') + tl(Math.abs(M.gelir - M.top)), 'son' + (M.gelir < M.top ? ' eksi' : ''))}</dl>` : ''}
      ${gel ? `<h3>${M.gelir ? '' : 'Bu fiyatla '}${M.gelir ? 'Az' : 'az'} kişi gelirse</h3><ul>${gel}</ul>${baz ? `<p>Masraf ${baz} kişide çıkıyor.</p>` : ''}` : ''}
      ${bar ? '' : `<button type="button" class="koyu" data-m="kullan"${M.oneri && !M.eksik.length ? '' : ' disabled'}>Bu fiyatı kullan</button>`}`;
  }
  function fiyatCiz() {
    const is = P.is, m = is.mal, bar = is.tip === 'bar', M = maliyet(), g = (k, et, ip = '') => `<label>${et}<input type="number" min="0" step="any" inputmode="decimal" data-mal="${k}" value="${kacis(m[k] ?? '')}" placeholder="${ip}"></label>`;
    return `<div class="mal"><section><h2>Malzeme</h2><p>Gri rakamlar ${FIYAT_TARIH} internet fiyatı. Fişinizdeki fiyatı üstüne yazın, bütün işlerde hatırlanır. ${bar ? 'İçkiyi müşteri aldığı için listede yok.' : ''}</p>
      <div class="supler">${P.supKutu()}</div>
      ${M.l.length && M.kisi ? `<table id="mal-t"><thead><tr><th>Malzeme</th><th>Gereken</th><th>Birim fiyat (TL)</th><th class="sag-y">Tutar</th></tr></thead><tbody>${M.l.map((x, n) => `<tr><td>${x.ad}${[x.not, x.kay].filter(Boolean).map(a => `<small>${a}</small>`).join('')}</td><td>${x.mik}</td><td><label><input type="number" min="0" step="any" inputmode="decimal" data-mf="${kacis(x.an || x.ad)}" value="${x.kendi ?? ''}" placeholder="${x.hz || ''}" aria-label="${x.ad}, ${x.bir} fiyatı"><span>/ ${x.bir}</span></label></td><td class="sag-y" data-n="${n}"></td></tr>`).join('')}</tbody></table>` : '<p class="bos-not">Kokteyl seçip kişi sayısını yazınca malzemeler sıralanır.</p>'}
      ${bar ? '' : `<label class="kutucuk"><input type="checkbox" data-mal="tam"${m.tam !== false ? ' checked' : ''}>Şişeleri tam say, artan içki sonraki işe kalır</label>`}${M.kucuk.length ? `<p>Hesaba girmeyenler: ${M.kucuk.join(', ')}.</p>` : ''}</section>
      <section><h2>Emek</h2><div class="dort">${g('ekip', 'Kaç kişi çalışıyor')}${g('saat', 'Kişi başı saat', 'Hazırlık dahil')}${g('ucret', 'Saat ücreti (TL)')}</div><h2>Diğer masraflar</h2><div class="dort">${MAS.map(([k, a]) => g(k, a + ' (TL)')).join('')}</div><h2>Kâr</h2><div class="dort">${g('kar', 'Bu işten kalsın (TL)')}</div></section><button type="button" class="mal-ozet" data-m="ozet"></button></div><aside class="mal-s" id="mal-s" aria-live="polite"></aside>`;
  }
  $('#masa').addEventListener('input', e => {
    const d = e.target.dataset, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value === '' ? '' : Math.max(0, +e.target.value);
    if (d.mal) P.is.mal[d.mal] = v; else if (d.mf === 'buzKg') P.is.f.buzKg = P.D.f.buzKg = v; else if (d.mf) { if (v === '') delete P.D.mf[d.mf]; else P.D.mf[d.mf] = v; } else return;
    e.target.closest('td')?.classList.toggle('bos-f', !v && !e.target.placeholder); sonuc(); P.sonra();
  });
  $('#masa').addEventListener('click', e => {
    if (e.target.closest('.mal-ozet')) return $('#mal-s').scrollIntoView({ block: 'start', behavior: 'smooth' }); if (e.target.dataset.m !== 'kullan') return; const M = maliyet(), k = P.is.tip === 'acik' ? 'bilet' : 'atKisi';
    P.is.f[k] = P.D.f[k] = M.oneri; P.kaydet(); sonuc(); duyur(`Kişi başı ${tl(M.oneri)} teklife yazıldı`);
  });
  const fiyat = () => { sonuc(); $$('#mal-t [data-mf]').forEach(i => i.closest('td').classList.toggle('bos-f', !i.value && !i.placeholder)); };

  /* ---- kendi tarifimiz ---- */
  const dlg = $('#tarif-d'), BAZ = ['Alkolsüz', 'Votka', 'Cin', 'Rom', 'Tekila', 'Viski', 'Konyak', 'Köpüklü şarap', 'Vermut', 'Campari', 'Likör', 'Mezcal', 'Pisco', 'Cachaça', 'Karışık'];
  const SUS = { lime: 'Lime', limon: 'Limon', portakal: 'Portakal', greyfurt: 'Greyfurt', nane: 'Nane', feslegen: 'Fesleğen', biberiye: 'Biberiye', salatalik: 'Salatalık', ananas: 'Ananas', cilek: 'Çilek', frambuaz: 'Frambuaz', carkifelek: 'Çarkıfelek', kiraz: 'Kiraz', zeytin: 'Zeytin', biber: 'Biber', tarcin: 'Tarçın', limonkabuk: 'Limon kabuğu', portakalkabuk: 'Portakal kabuğu', tuz: 'Tuzlu kenar', seker: 'Şekerli kenar', pipet: 'Pipet' };
  let td = null;
  const sade = (s, n) => String(s ?? '').replace(/[<>"]/g, '').slice(0, n).trim(), satirlar = s => sade(s, 1500).split('\n').map(x => x.trim()).filter(Boolean);
  const renk = (s, y) => /^#[0-9a-f]{6}$/i.test(s) ? s : y;
  /* dışarıdan gelen tarifi de aynı elekten geçirir */
  function temiz(t) {
    if (!t || !t.ad) return null; const B = CIZIM.BARDAK, say = v => Math.min(9999, Math.max(0, +v || 0));
    return { id: sade(t.id, 50).replace(/[^\w-]/g, '') || kod('t'), ad: sade(t.ad, 40), grup: 'Bizim', baz: BAZ.includes(t.baz) ? t.baz : 'Karışık', zemin: P.ZEMIN[t.zemin] ? t.zemin : 'lime', bardak: B[t.bardak] ? t.bardak : 'kisa', sus: (Array.isArray(t.sus) ? t.sus : []).filter(s => SUS[s] || TARIFLER.some(x => x.sus.includes(s))).slice(0, 4), soz: sade(t.soz, 90), kaynak: '',
      sivi: (Array.isArray(t.sivi) ? t.sivi : []).slice(0, 4).map(s => [renk(s[0], '#F7EBD0'), Math.min(1, Math.max(.05, +s[1] || 1))]), olcu: (Array.isArray(t.olcu) ? t.olcu : []).slice(0, 14).map(o => [say(o[0]), sade(o[1], 50), ...(o[2] === undefined ? [] : [sade(o[2], 15)])]).filter(o => o[1]), yap: (Array.isArray(t.yap) ? t.yap : []).slice(0, 8).map(y => sade(y, 160)).filter(Boolean),
      ...(['kup', 'kirik', 'buyuk'].includes(t.buz) ? { buz: t.buz } : {}), ...(t.kopuk ? { kopuk: 1 } : {}), ...(t.kabarcik ? { kabarcik: 1 } : {}) };
  }
  const olcuYaz = o => ([o[0] ? String(o[0]).replace('.', ',') : '', o[2] || '', o[1]].filter(Boolean).join(' '));
  function tarifCiz() {
    const s = (k, et, l) => `<label>${et}<select name="${k}">${l.map(([v, a]) => `<option value="${v}"${(td[k] || '') === v ? ' selected' : ''}>${a}</option>`).join('')}</select></label>`, k = (n, et) => `<label class="kutucuk"><input type="checkbox" name="${n}"${td[n] ? ' checked' : ''}>${et}</label>`;
    const iki = td.sivi.length > 1, alt = td.sivi[0]?.[0] || '#F7EBD0', ust = td.sivi[td.sivi.length - 1]?.[0] || alt;
    dlg.innerHTML = `<form method="dialog" autocomplete="off"><div class="t-sol"><h2>${P.D.tarif.some(t => t.id === td.id) ? 'Tarifi düzenle' : 'Kendi tarifiniz'}</h2>
      <label class="tam">Bir tariften başla<select name="baslangic"><option value="">Boş</option>${P.tum().map(t => `<option value="${t.id}">${t.ad}</option>`).join('')}</select></label>
      <label class="tam">Adı<input name="ad" required maxlength="40" value="${kacis(td.ad)}"></label>
      <label class="tam">Malzemeler, her satıra bir tane<textarea name="olcu" rows="6" placeholder="50 cin&#10;20 taze lime suyu&#10;2 dash Angostura bitter&#10;1 adet lime dilimi">${kacis(td.olcu.map(olcuYaz).join('\n'))}</textarea><small>Yalnız sayı yazarsanız ml sayılır.</small></label>
      <label class="tam">Yapılışı, her satıra bir adım<textarea name="yap" rows="4">${kacis(td.yap.join('\n'))}</textarea></label><label class="tam">Kartta bir cümle<input name="soz" maxlength="90" value="${kacis(td.soz)}"></label></div>
      <div class="t-sag"><div id="t-ciz"></div><div class="iki">${s('baz', 'Ana içki', BAZ.map(b => [b, b]))}${s('bardak', 'Bardak', Object.keys(CIZIM.BARDAK).map(b => [b, P.BARDAK_AD[b] || b]))}${s('zemin', 'Zemin', Object.entries(P.ZEMIN).map(([a, v]) => [a, v[2]]))}${s('buz', 'Buz', [['', 'Yok'], ['kup', 'Küp'], ['kirik', 'Kırık'], ['buyuk', 'Tek büyük']])}
      <label>Rengi<input type="color" name="r1" value="${alt}"></label><label>Üst rengi<input type="color" name="r2" value="${iki ? ust : alt}"></label></div><div class="kutucuklar">${k('kopuk', 'Köpüklü')}${k('kabarcik', 'Gazlı')}</div>
      <fieldset class="kutucuklar"><legend>Süs</legend>${Object.entries(SUS).map(([a, b]) => `<label class="kutucuk"><input type="checkbox" name="sus" value="${a}"${td.sus.includes(a) ? ' checked' : ''}>${b}</label>`).join('')}</fieldset></div>
      <div class="dugmeler"><button type="button" class="koyu" data-t="kaydet">Kaydet</button><button type="button" data-t="kapat">Vazgeç</button>${P.D.tarif.some(t => t.id === td.id) ? '<button type="button" data-t="sil">Sil</button>' : ''}</div></form>`;
    canli();
  }
  function canli() { $('#t-ciz').innerHTML = CIZIM.tek(temiz({ ...td, ad: td.ad || 'x' })); $('#t-ciz').style.background = P.ZEMIN[td.zemin][0]; }
  function tarifAc(id) {
    const t = P.D.tarif.find(x => x.id === id);
    td = t ? structuredClone(t) : { id: kod('t'), ad: '', baz: 'Votka', zemin: 'lime', bardak: 'coupe', sivi: [['#F2C14E', 1]], sus: [], olcu: [], yap: [], soz: '' };
    tarifCiz(); dlg.showModal(); if (matchMedia('(pointer:coarse)').matches) dlg.focus(); else $('[name=ad]', dlg).focus(); dlg.scrollTop = 0;
  }
  dlg.addEventListener('input', e => {
    const f = e.target.form, n = e.target.name, v = e.target.value;
    if (n === 'baslangic') { const t = P.tum().find(x => x.id === v); if (t) { td = { ...structuredClone(t), id: td.id, ad: t.ad + ' (bizim)' }; tarifCiz(); } return; }
    if (n === 'olcu') td.olcu = satirlar(v).map(malzemeOku); else if (n === 'yap') td.yap = satirlar(v); else if (n === 'sus') td.sus = $$('[name=sus]:checked', f).map(x => x.value).slice(0, 4);
    else if (n === 'r1' || n === 'r2') { if (n === 'r1' && td.sivi.length < 2) f.r2.value = v; td.sivi = f.r1.value === f.r2.value ? [[f.r1.value, 1]] : [[f.r1.value, .55], [f.r2.value, 1]]; }
    else if (e.target.type === 'checkbox') td[n] = e.target.checked ? 1 : 0; else td[n] = v;
    canli();
  });
  dlg.addEventListener('submit', e => e.preventDefault());
  dlg.addEventListener('click', e => {
    const x = e.target.dataset.t; if (!x) return; if (x === 'kapat') return dlg.close();
    if (x === 'sil') { const n = P.D.isler.filter(i => i.kok.includes(td.id)).length; if (!confirm(`“${td.ad}” silinsin mi?${n ? ` ${n} işte seçili, onlardan da çıkar.` : ''}`)) return; P.D.tarif = P.D.tarif.filter(t => t.id !== td.id); P.sildi('tarif:' + td.id); }
    else { const t = temiz(td); if (!t || !t.ad) return duyur('Tarife bir ad yazın.'); if (!t.olcu.length) return duyur('En az bir malzeme yazın.'); if (!t.olcu.some(o => o[2] === undefined && o[0])) return duyur('En az bir malzemenin ml ölçüsü olsun.'); const y = P.D.tarif.findIndex(a => a.id === t.id); if (y >= 0) P.D.tarif[y] = t; else { P.D.tarif.unshift(t); P.is.kok.push(t.id); } }
    dlg.close(); P.tarifDegisti(); P.kaydet();
  });

  return { ajanda, kasa, fiyatCiz, fiyat, tarifAc, temiz, DURUM, TUR, KUTU };
};
