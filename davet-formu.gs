/* ENcocktail davet fişi
   Sitedeki formu e-posta olarak gönderir.
   Kurulum: script.google.com > Yeni proje > bu kodu yapıştır > Dağıt > Yeni dağıtım > Web uygulaması
   "Şu kullanıcı olarak çalıştır: Ben", "Erişimi olanlar: Herkes".
   Çıkan /exec adresi web/form.js içindeki ADRES satırına yazılır. */
const ALICI = 'encocktail@gmail.com';
const ALANLAR = [
  ['Atolye_Tipi', 'Ne istiyor'], ['Etkinlik_Tarihi', 'Tarih'], ['Katilimci_Sayisi', 'Kişi'], ['Mekan', 'Yer'],
  ['Ad_Soyad_Firma', 'Ad'], ['Telefon', 'Telefon'], ['Email', 'E-posta'], ['Konsept_ve_Istekler', 'Not']
];

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    const al = k => String(p[k] || '').slice(0, 1000).trim();
    if (!al('Ad_Soyad_Firma') || !(al('Telefon') || al('Email'))) return yanit({ result: 'error', message: 'eksik' });

    const posta = {
      to: ALICI,
      name: 'ENcocktail sitesi',
      subject: (al('Atolye_Tipi') || 'Davet') + ': ' + al('Ad_Soyad_Firma').replace(/\s+/g, ' ') + ', ' + (al('Etkinlik_Tarihi') || 'tarih yok'),
      body: ALANLAR.map(([k, ad]) => ad + ': ' + (al(k) || '-')).join('\n')
    };
    if (/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(al('Email'))) posta.replyTo = al('Email');
    MailApp.sendEmail(posta);
    return yanit({ result: 'success' });
  } catch (hata) {
    console.error(hata);
    return yanit({ result: 'error' });
  }
}

function yanit(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
