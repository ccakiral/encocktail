/* Davet fişi. ADRES boşken ziyaretçinin e-posta programını doldurulmuş olarak açar.
   Google betiği (../davet-formu.gs) yayınlanınca çıkan /exec adresi buraya yazılır, form o zaman doğrudan gönderir. */
(() => {
  'use strict';
  const ADRES = 'https://script.google.com/macros/s/AKfycbx_0BB43m-wkJqyG7RfBPuw3Lr3l55wJr7s6zNlxO1c2hhSvkiz319wSuUi0qwo7icXpA/exec';
  const POSTA = 'encocktail@gmail.com';
  const $ = s => document.querySelector(s);
  const form = $('#fis'), durum = $('#fis-durum'), dugme = $('#gonder'), tamam = $('#fis-tamam'), a = form.elements;
  let mesgul = false;

  const bugun = new Date();
  a.tarih.min = [bugun.getFullYear(), bugun.getMonth() + 1, bugun.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const gun = v => v ? new Date(v + 'T00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  /* e-posta ve tablo için güvenli metin */
  const sade = v => String(v || '').replace(/[<>]/g, '').replace(/^[\s=+\-@]+/, '').trim();
  const epostaMi = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function hata(kutu, yazi) {
    const eski = kutu.querySelector('.hata'); if (eski) eski.remove();
    kutu.classList.toggle('hatali', !!yazi);
    kutu.querySelectorAll('input').forEach(g => yazi ? g.setAttribute('aria-invalid', 'true') : g.removeAttribute('aria-invalid'));
    if (yazi) { const s = document.createElement('span'); s.className = 'hata'; s.textContent = yazi; kutu.append(s); }
  }
  const kutusu = g => g.closest('fieldset') || g.closest('label');
  function denetle() {
    const ulas = a.ulas.value.trim(), liste = [
      [a.tur[0], a.tur.value ? '' : 'Birini seçin.'],
      [a.tarih, a.tarih.validity.badInput ? 'Tarihi tam yazın.' : a.tarih.value && a.tarih.value < a.tarih.min ? 'Bu tarih geçmiş.' : ''],
      [a.kisi, a.kisi.validity.valid ? '' : 'Kişi sayısını rakamla yazın.'],
      [a.ad, a.ad.value.trim() ? '' : 'Adınızı yazın.'],
      [a.ulas, !ulas ? 'Size nereden ulaşalım?' : epostaMi(ulas) || (/^[\d\s()+.\-]+$/.test(ulas) && ulas.replace(/\D/g, '').length >= 10) ? '' : 'Telefonu ya da e-postayı eksiksiz yazın.']
    ];
    liste.forEach(([g, y]) => hata(kutusu(g), y));
    return liste.find(([, y]) => y);
  }
  form.addEventListener('input', e => { const k = kutusu(e.target); if (k && k.classList.contains('hatali')) hata(k, ''); });

  function postaBagi() {
    const satir = [['Ne', a.tur.value], ['Tarih', gun(a.tarih.value)], ['Kişi', a.kisi.value], ['Yer', a.yer.value], ['Ad', a.ad.value], ['Ulaşım', a.ulas.value], ['Not', a.not.value]].filter(([, v]) => v.trim()).map(([k, v]) => k + ': ' + v.trim()).join('\r\n');
    return 'mailto:' + POSTA + '?subject=' + encodeURIComponent(a.tur.value + ' için yazıyorum') + '&body=' + encodeURIComponent(satir);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (mesgul) return;
    durum.textContent = '';
    const yanlis = denetle();
    if (yanlis) { yanlis[0].focus({ preventScroll: true }); kutusu(yanlis[0]).scrollIntoView({ block: 'center' }); return; }
    if (a.site.value) return;
    if (!ADRES) {
      location.href = postaBagi();
      durum.textContent = 'E-posta programınız açılıyor, bilgiler içinde hazır. Oradan gönderin. Açılmazsa ' + POSTA + ' adresine yazın.';
      return;
    }
    const ulas = a.ulas.value.trim(), posta = epostaMi(ulas), tarih = gun(a.tarih.value);
    const veri = new URLSearchParams({
      Ad_Soyad_Firma: sade(a.ad.value),
      Telefon: posta ? '' : ulas, Email: posta ? ulas : '',
      Etkinlik_Tarihi: tarih || 'Belli değil', Katilimci_Sayisi: a.kisi.value || 'Belli değil', Mekan: sade(a.yer.value) || 'Yazılmadı',
      Konsept_ve_Istekler: sade(a.not.value) || 'Yazılmadı', Atolye_Tipi: a.tur.value
    });
    mesgul = true; dugme.setAttribute('aria-disabled', 'true'); dugme.textContent = 'Gönderiliyor';
    const kes = new AbortController(), sure = setTimeout(() => kes.abort(), 20000);
    try {
      const y = await fetch(ADRES, { method: 'POST', body: veri, signal: kes.signal });
      if (!y.ok || (await y.json()).result !== 'success') throw new Error('yanıt');
      $('#fis-ozet').textContent = (tarih ? tarih + ' için ' : '') + (tarih ? a.tur.value.toLocaleLowerCase('tr') : a.tur.value) + ' isteğiniz bize ulaştı. Size ' + (posta ? 'e\u2011postayla' : 'telefonla') + ' döneceğiz.';
      form.hidden = true; tamam.hidden = false; salla = true; pencere.scrollTop = 0; tamam.focus({ preventScroll: true });
    } catch {
      durum.textContent = 'Gönderildiğinden emin olamadık. Yazdıklarınız duruyor, ';
      const l = document.createElement('a'); l.href = postaBagi(); l.textContent = 'aynı bilgileri e\u2011postayla gönderin'; durum.append(l, '.');
    } finally {
      clearTimeout(sure); mesgul = false; dugme.removeAttribute('aria-disabled'); dugme.textContent = 'Gönder';
    }
  });
  const pencere = $('#fis-pencere');
  let salla = false;
  $('#fis-ac').addEventListener('click', () => pencere.showModal());
  document.querySelectorAll('.kapat').forEach(b => b.addEventListener('click', () => pencere.close()));
  pencere.addEventListener('click', e => { if (e.target === pencere) pencere.close(); });
  /* yarım kalan fiş durur, gönderilen fiş kapanınca temizlenir */
  pencere.addEventListener('close', () => {
    if (!salla) return;
    salla = false; form.reset(); tamam.hidden = true; form.hidden = false;
    const b = $('.bardak'); b.classList.add('salla'); setTimeout(() => b.classList.remove('salla'), 1000);
  });
})();
