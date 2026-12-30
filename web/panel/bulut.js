/* Giriş ve ortak kayıt. ADRES boşken panel yalnız bu cihazda çalışır, giriş sormaz.
   Sunucu kodu ../../tezgah.gs. Şifre buradan çıkmadan özetlenir, sunucuya kendisi gitmez.
   Eşitleme bilgisi (hal) işlerle aynı kayıtta durur; ayrı dursaydı iki sekme birbirini bozabilirdi.
   Silme yalnız sil() ile gider. Bir kayıt yerelde yoksa silinmiş sayılmaz, sunucudan yeniden alınır. */
const BULUT = (() => {
  const ADRES = window.TEZGAH_ADRES || '';
  const A = 'encocktail-oturum', BOS = () => ({ basladi: 0, sonra: 0, son: {}, sil: {} });
  let o = { jeton: '', ad: '' }, h = BOS(), al, uygula, bosMu, yaz = () => {}, durum = () => {}, kapali = () => {}, mesgul = false, tekrar = false, kurulu = false, say;
  try { o = { ...o, ...JSON.parse(localStorage.getItem(A)) }; } catch { }
  const sakla = () => { try { localStorage.setItem(A, JSON.stringify(o)); } catch { } };
  const HATA = { giris: 'Ad ya da şifre yanlış.', kilit: 'Çok fazla yanlış deneme oldu. 15 dakika sonra yeniden deneyin.', kod: 'Davet kodu yanlış ya da süresi dolmuş.', istek: 'Bilgiler eksik ya da hatalı.', sunucu: 'Google tarafında bir sorun oldu. Birazdan yeniden deneyin.' };
  async function iste(v) {
    const kes = new AbortController(), s = setTimeout(() => kes.abort(), 45000);
    try { const y = await fetch(ADRES, { method: 'POST', body: JSON.stringify(v), signal: kes.signal }); return await y.json(); } finally { clearTimeout(s); }
  }
  async function ozetle(ad, sifre) {
    const m = new TextEncoder(), a = await crypto.subtle.importKey('raw', m.encode(sifre), 'PBKDF2', false, ['deriveBits']);
    const b = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 310000, salt: m.encode('encocktail|' + ad.toLocaleLowerCase('tr').trim().replace(/\s+/g, ' ')) }, a, 256);
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  async function kapi(is, ad, sifre, kod) {
    let y; try { y = await iste({ is, ad, sifre: await ozetle(ad, sifre), kod }); } catch { throw new Error('Bağlanılamadı. İnternetinizi kontrol edin.'); }
    if (!y.jeton) throw new Error(HATA[y.hata] || 'Giriş yapılamadı.');
    o = { jeton: y.jeton, ad: y.ad }; sakla();
  }
  /* yereldeki kayıtları son eşitlenen hâliyle karşılaştırır */
  function fark() {
    const s = al(), l = [];
    for (const k in s) if (h.son[k] ? h.son[k].j !== s[k] : !bosMu(k)) l.push({ k, taban: h.son[k] ? h.son[k].s : 0, veri: s[k] });
    for (const k in h.son) if (!(k in s)) { if (h.sil[k]) l.push({ k, taban: h.son[k].s, veri: h.son[k].j, sil: 1 }); else { delete h.son[k]; h.sonra = 0; } }
    return l;
  }
  function yenidenDene(ms) { clearTimeout(say); say = setTimeout(esitle, ms); }
  async function esitle() {
    if (!ADRES || !o.jeton || !al) return; if (mesgul) { tekrar = true; return; }
    mesgul = true; tekrar = false;
    /* bu cihaz ilk kez bağlanıyorsa önce ortak kaydı al, sonra kendindekini gönder */
    const ilk = !h.basladi, gonder = ilk ? [] : fark().slice(0, 200); if (gonder.length) durum('Kaydediliyor');
    let sonraki = 0;
    try {
      const jeton = o.jeton, y = await iste({ is: 'esitle', jeton, sonra: h.sonra, kayitlar: gonder });
      if (jeton !== o.jeton) return;
      if (y.hata === 'oturum') { o.jeton = ''; sakla(); kapali(); return; }
      if (!y.tamam) throw 0;
      const s = al(), giden = Object.fromEntries(gonder.map(g => [g.k, g])), degis = [];
      y.degisen.forEach(r => {
        const g = giden[r.k], benim = g && g.veri === r.veri && !!g.sil === !!r.sil, var_ = r.k in s, kirli = var_ && (!h.son[r.k] || h.son[r.k].j !== s[r.k]) && s[r.k] !== r.veri;
        delete h.sil[r.k];
        if (r.sil) { delete h.son[r.k]; if (!benim && var_) degis.push({ k: r.k, sil: 1, kirli, kim: r.kim }); return; }
        h.son[r.k] = { s: r.s, j: r.veri }; if (!benim && s[r.k] !== r.veri) degis.push({ k: r.k, veri: r.veri, kirli, ilk, kim: r.kim });
      });
      h.sonra = y.son; h.basladi = 1; uygula(degis);
      /* gelen kayıt panelde düzene sokuldu; bu fark değişiklik sayılmasın */
      const yeni = al(); degis.forEach(x => { if (!x.sil && h.son[x.k] && yeni[x.k]) h.son[x.k].j = yeni[x.k]; }); yaz();
      const kaldi = fark().length; durum(kaldi ? 'Kaydediliyor' : 'Kaydedildi'); if (kaldi || tekrar) sonraki = 600;
    } catch (e) { if (e) console.error(e); durum('Bağlantı yok, bu cihazda duruyor'); sonraki = 20000; }
    finally { mesgul = false; if (sonraki) yenidenDene(sonraki); }
  }
  return {
    acik: !!ADRES, girdi: () => !!o.jeton, ad: () => o.ad, esitle,
    bekleyen: () => ADRES && al ? fark().length : 0,
    hal: () => ADRES ? h : undefined,
    halYukle: v => { h = { ...BOS(), ...v }; },
    sil: k => { if (h.son[k]) h.sil[k] = 1; },
    kur(v) {
      ({ al, uygula, yaz, bosMu, durum, kapali } = v); if (!ADRES) return;
      if (!kurulu) { kurulu = true; addEventListener('online', esitle); addEventListener('focus', esitle); setInterval(() => { if (!document.hidden) esitle(); }, 45000); }
      esitle();
    },
    dokun() { if (ADRES && o.jeton) yenidenDene(1500); },
    giris: (ad, sifre) => kapi('giris', ad, sifre), kaydol: (ad, sifre, kod) => kapi('kaydol', ad, sifre, kod),
    async cikis() { const jeton = o.jeton; o = { jeton: '', ad: '' }; h = BOS(); try { localStorage.removeItem(A); } catch { } try { await iste({ is: 'cikis', jeton }); } catch { } }
  };
})();
