/* Ayrı hesaplayıcılar: super juice, meyve ve ot, şurup; altında ölçü ayarları. Formüller mutfak.js içinde. */
const HESAPLAYICI = P => {
  const { $, $$, kacis, tl, duyur } = P, M = MUTFAK, kok = $('#hesapla');
  let s = { mey: 'limon', bil: 'ml', mik: 500, m2: 'portakal', ist: { serit: 10 }, kar: 'şeker şurubu', kml: 500 };
  const A = () => P.D.mutfak, sec = (ad, l, v) => `<select data-h="${ad}">${l.map(([k, a]) => `<option value="${kacis(k)}"${k === v ? ' selected' : ''}>${kacis(a)}</option>`).join('')}</select>`;
  const dl = l => `<dl>${l.filter(Boolean).map(([a, b, c]) => `<div${c ? ' class="son"' : ''}><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
  const HZ = an => HAZIR_FIYAT[an]?.[0] ?? '';
  const adYaz = (n, b, ad) => `${M.sayi(n)} ${b === 'adet' ? '' : b + ' '}${ad.toLocaleLowerCase('tr')}`;

  function superSonuc() {
    const q = +s.mik || 0, r = M.superJuice(A(), s.mey, s.bil, q), m = M.meyve(A(), s.mey), n = Math.ceil(r.tane - 1e-9), ad = m.ad.toLocaleLowerCase('tr'); if (!q) return '<p>Miktarı yazın.</p>';
    return `<p class="dv2">${s.bil === 'ml' ? `${n} ${ad}` : M.mlYaz(r.cikan)}</p><p>${s.bil === 'ml' ? `${M.mlYaz(q)} super juice için.` : 'super juice çıkar.'} Taze sıkımda ${Math.ceil(r.cikan / m.su - 1e-9)} ${ad} gerekirdi.</p>
      ${dl([['Kabuk', M.gram(r.kabuk)], ['Sitrik asit', M.gram(r.sitrik)], r.malik > 0 && ['Malik asit', M.gram(r.malik)], r.msg > 0 && ['MSG', M.gram(r.msg)], ['Su', M.mlYaz(r.su)], [`Meyvenin kendi suyu`, M.mlYaz(r.meyveSuyu)]])}
      <ol><li>Kabukları soy, asitle karıştır, 2 saate kadar beklet.</li><li>Suyla birlikte blenderdan geçir, meyvenin suyunu ekle.</li><li>Süz, şişele. Dolapta 1 hafta dayanır.</li></ol>`;
  }
  function meyveSonuc() {
    const r = M.kacTane(A(), s.m2, s.ist, false), f = P.D.mf['m:' + s.m2] ?? HZ('m:' + s.m2); return r.n ? `<p class="dv2">${M.sayi(r.n)} ${r.birim === 'adet' ? r.ad.toLocaleLowerCase('tr') : r.birim}</p><p>${r.not} için.${f ? ` Yaklaşık ${tl(r.n * f)}.` : ''}</p>${s.ist.serit && s.ist.su ? '<p>Kabuğu soyulan meyvenin suyu da sayıldı.</p>' : ''}` : '<p>İhtiyacınızı yazın.</p>';
  }
  function karSonuc() {
    const k = M.karisimlar(A()).find(x => x.ad === s.kar); if (!k || !+s.kml) return '<p>Miktarı yazın.</p>';
    return `${dl(M.karistir(A(), k, +s.kml).icerik.map(([q, b, ad]) => [kacis(M.icAd(ad, A().sup)), M.miktar(q, b)]))}${k.yap ? `<p>${kacis(k.yap)}</p>` : ''}<p>${k.ornek ? 'Örnek ölçü, tadına bakıp değiştirin. ' : ''}${M.mlYaz(+s.kml)} için, %${M.sayi(A().fire)} fire dahil.</p>`;
  }
  const ALAN = { su: 'Suyu (ml)', serit: 'Kabuk şeridi', dilim: 'Dilim', dal: 'Dal', yaprak: 'Yaprak' };
  const meyveAlan = () => Object.keys(ALAN).filter(k => M.MEYVE[s.m2][k]).map(k => `<label>${ALAN[k]}<input type="number" min="0" step="any" inputmode="decimal" data-ist="${k}" value="${s.ist[k] ?? ''}"></label>`).join('');
  const sonuc = () => { $('#h-super').innerHTML = superSonuc(); $('#h-meyve').innerHTML = meyveSonuc(); $('#h-kar').innerHTML = karSonuc(); };

  function ayarlar() {
    const a = A(), kar = M.karisimlar(a), g = (d, v, y, et) => `<input type="number" min="0" step="any" inputmode="decimal" ${d} value="${v ?? ''}" placeholder="${y}" aria-label="${et}">`;
    return `<h3>Ölçülerimiz</h3><p>Gri sayılar başlangıç değeri. Bir meyveyi tartıp sıkınca kendi sayınızı üstüne yazın, bütün hesaplar ona göre değişir.</p><div class="kaydir"><table class="olculer"><thead><tr><th>Bir tanesi</th>${Object.values(M.OLCU).map(x => `<th>${x}</th>`).join('')}<th>Fiyatı (TL)</th></tr></thead><tbody>
      ${Object.entries(M.MEYVE).map(([k, m]) => `<tr><td>${m.ad}${m.birim === 'adet' ? '' : `, 1 ${m.birim}`}</td>${Object.keys(M.OLCU).map(o => `<td>${m[o] ? g(`data-om="${k}|${o}"`, a.meyve[k]?.[o], String(m[o]).replace('.', ','), m.ad + ' ' + M.OLCU[o]) : ''}</td>`).join('')}<td>${g(`data-of="m:${k}"`, P.D.mf['m:' + k], HZ('m:' + k), m.ad + ' fiyatı')}</td></tr>`).join('')}</tbody></table></div>
      <h3>Super juice oranları</h3><p>1 g kabuk için gram. Başlangıç değerleri Kevin Kos’un yayımladığı oranlar.</p><div class="kaydir"><table class="olculer"><thead><tr><th>Meyve</th><th>Sitrik</th><th>Malik</th><th>MSG</th><th>Su</th></tr></thead><tbody>${Object.entries(M.ORAN).map(([k, o]) => `<tr><td>${M.MEYVE[k].ad}</td>${Object.keys(o).map(x => `<td>${g(`data-oo="${k}|${x}"`, a.oran[k]?.[x], String(o[x]).replace('.', ','), M.MEYVE[k].ad + ' ' + x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="dort"><label>Fire payı (%)${g('data-fire="1"', a.fire, 10, 'Fire')}</label>${Object.entries(M.ASIT).map(([k, x]) => `<label>${x} (TL/kg)${g(`data-of="asit:${k}"`, P.D.mf['asit:' + k], HZ('asit:' + k), x)}</label>`).join('')}</div>
      <h3>Evde yaptıklarımız</h3><p>Sosların ölçüsü örnek. Kendi ölçünüzü üstüne yazıp kaydedin, ya da yeni karışım ekleyin. Adı tarifteki malzemeyle aynı olursa alım listesinde içindekilere ayrılır. “taze lime suyu” yazarsanız super lime olarak hesaplanır.</p>
      <div class="kar-duz"><label>Karışım${sec('kd', [...kar.map(k => [k.ad, k.ad]), ['', 'Yeni karışım']], s.kd ?? kar[0].ad)}</label>${karForm()}</div>`;
  }
  function karForm() {
    const a = A(), ad = s.kd ?? M.karisimlar(a)[0].ad, k = M.karisimlar(a).find(x => x.ad === ad), kendi = a.karisim.some(x => x.ad === ad), adlar = [...new Set(P.tum().flatMap(t => t.olcu.map(o => o[1])))].filter(x => /(suyu|sosu|şurubu|püresi|limonata|kahve|çay|çayı|şerbeti)$/.test(x)).sort((x, y) => x.localeCompare(y, 'tr'));
    return `<label>Adı<input data-kd="ad" list="kar-ad" maxlength="50" value="${kacis(k?.ad || '')}"${k ? ' readonly' : ''}><datalist id="kar-ad">${adlar.map(x => `<option value="${kacis(x)}">`).join('')}</datalist></label><label>Kaç ml çıkıyor<input type="number" min="1" data-kd="verim" value="${k?.verim || 1000}"></label>
      <label class="tam">İçindekiler, her satıra bir tane<textarea rows="4" data-kd="icerik" placeholder="300 g kuzukulağı&#10;200 g toz şeker&#10;500 ml su">${kacis((k?.icerik || []).map(([q, b, x]) => `${String(q).replace('.', ',')} ${b} ${x}`).join('\n'))}</textarea></label>
      <label class="tam">Yapılışı<textarea rows="2" data-kd="yap" maxlength="300" placeholder="Ekle, blenderdan geçir, süz.">${kacis(k?.yap || '')}</textarea></label>
      ${k ? `<label class="kutucuk tam"><input type="checkbox" data-kapali="${kacis(k.ad)}"${a.kapali.includes(k.ad) ? ' checked' : ''}>Bunu hazır alıyoruz, içindekilere ayırma</label>` : ''}<div class="dugmeler tam"><button type="button" class="koyu" data-hb="kaydet">Karışımı kaydet</button>${kendi ? `<button type="button" data-hb="sil">${M.karisimlar({ karisim: [] }).some(x => x.ad === ad) ? 'Başlangıç ölçüsüne dön' : 'Sil'}</button>` : ''}</div>`;
  }
  function ciz(acik = $('#h-ayar')?.open) {
    const kar = M.karisimlar(A()); if (!kar.some(k => k.ad === s.kar)) s.kar = kar[0].ad;
    kok.innerHTML = `<div class="gor-bas"><h2>Hesaplayıcı</h2><p>Bir işe bağlı olmadan hızlı hesap. İşin kendi listesi Hazırlık listesi sekmesinde kendiliğinden çıkar.</p></div>
      <div class="hesaplar"><section class="h-lime"><h3>Super juice</h3><div class="iki"><label>Meyve${sec('mey', Object.keys(M.ORAN).map(k => [k, M.MEYVE[k].ad]), s.mey)}</label><label>Bildiğim${sec('bil', [['ml', 'Kaç ml istiyorum'], ['tane', 'Kaç meyvem var'], ['g', 'Kaç gram kabuk']], s.bil)}</label><label class="tam"><span id="h-et">${ET[s.bil]}</span><input type="number" min="0" step="any" inputmode="decimal" data-h="mik" value="${s.mik}"></label></div><div id="h-super" aria-live="polite"></div></section>
      <section class="h-mercan"><h3>Kaç meyve alayım</h3><label>Meyve ya da ot${sec('m2', Object.entries(M.MEYVE).map(([k, m]) => [k, m.ad]), s.m2)}</label><div class="iki" id="h-alan">${meyveAlan()}</div><div id="h-meyve" aria-live="polite"></div></section>
      <section class="h-buz"><h3>Şurup ve karışım</h3><div class="iki"><label>Karışım${sec('kar', kar.map(k => [k.ad, k.ad]), s.kar)}</label><label>Kaç ml<input type="number" min="0" step="any" inputmode="decimal" data-h="kml" value="${s.kml}"></label></div><div id="h-kar" aria-live="polite"></div></section></div>
      <details id="h-ayar"${acik ? ' open' : ''}><summary>Ölçüler, oranlar, meyve ve asit fiyatları, kendi karışımlarımız</summary>${ayarlar()}</details>`;
    sonuc();
  }
  const ET = { ml: 'Kaç ml', tane: 'Kaç meyve', g: 'Kaç gram kabuk' }, sayi = v => v === '' ? null : Math.max(0, +v);
  kok.addEventListener('input', e => {
    const d = e.target.dataset, v = e.target.value, a = A();
    if (d.h === 'kd') { s.kd = v; return ciz(); }
    if (d.h) { s[d.h] = v; if (d.h === 'm2') { s.ist = {}; $('#h-alan').innerHTML = meyveAlan(); } if (d.h === 'bil') { $('#h-et').textContent = ET[v]; s.mik = { ml: 500, tane: 6, g: 100 }[v]; $('[data-h=mik]', kok).value = s.mik; } return sonuc(); }
    if (d.ist) { s.ist[d.ist] = sayi(v) || 0; return sonuc(); }
    const koy = (o, k, n) => { if (n === null) { if (o[k]) delete o[k]; } else o[k] = n; };
    if (d.om) { const [k, o] = d.om.split('|'); koy(a.meyve[k] ??= {}, o, sayi(v) || null); } else if (d.oo) { const [k, o] = d.oo.split('|'); const y = a.oran[k] ??= {}; if (v === '') delete y[o]; else y[o] = sayi(v); }
    else if (d.fire) a.fire = sayi(v) ?? 10; else if (d.of) { if (v === '') delete P.D.mf[d.of]; else P.D.mf[d.of] = sayi(v); }
    else if (d.kapali) a.kapali = e.target.checked ? [...a.kapali, d.kapali] : a.kapali.filter(x => x !== d.kapali); else return;
    P.kaydet(); sonuc();
  });
  kok.addEventListener('click', e => {
    const b = e.target.dataset.hb; if (!b) return; const a = A();
    if (b === 'sil') { a.karisim = a.karisim.filter(k => k.ad !== s.kd); s.kd = undefined; }
    else {
      const al = k => $(`[data-kd=${k}]`, kok).value, k = { ad: al('ad').trim().toLocaleLowerCase('tr'), verim: +al('verim'), icerik: M.icerikOku(al('icerik')), yap: al('yap').trim() };
      if (!k.ad) return duyur('Karışıma bir ad yazın.'); if (!(k.verim > 0)) return duyur('Kaç ml çıktığını yazın.'); if (!k.icerik.length) return duyur('İçindekileri “200 g toz şeker” gibi yazın.');
      a.karisim = [...a.karisim.filter(x => x.ad !== k.ad), k]; s.kd = k.ad; s.kar = k.ad; P.D.mutfak = M.temiz(a);
    }
    P.kaydet(); ciz(); duyur(b === 'sil' ? 'Kaldırıldı' : 'Kaydedildi');
  });
  return { ciz };
};
