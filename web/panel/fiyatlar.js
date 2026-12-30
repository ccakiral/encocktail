/* Başlangıç fiyatları, Aralık 2026 internet araştırması. Panelde gri görünür; elle yazılan fiyat (D.mf) bunların yerine geçer.
   [TL, not, tahmin]. Anahtarlar: içki ve hazır ürün = malzemenin adı (içki şişe, sıvı litre), m: = meyve tanesi ya da demeti, asit: = kg, k: = sosun içindeki (g kg'dan, ml litreden).
   tahmin = 1: doğrudan fiyat bulunamadı, kilo ya da başka boy fiyatından hesaplandı. */
const FIYAT_TARIH = 'Aralık 2026';
const HAZIR_FIYAT = {
  /* içki, şişe */
  'votka': [1645, 'Gilbey’s 100 cl'], 'cin': [1695, 'Gilbey’s 100 cl'], 'beyaz rom': [1600, 'Captain Morgan White 70 cl'], 'tekila': [1595, 'Olmeca Silver 70 cl'],
  'viski': [1550, 'Johnnie Walker Red 70 cl'], 'İskoç viskisi': [1550, 'Johnnie Walker Red 70 cl'], 'İrlanda viskisi': [1750, 'Jameson 70 cl'], 'bourbon viski': [2050, 'Jack Daniel’s 70 cl'],
  'portakal likörü': [1120, 'Caiman Triple Sec, 100 cl fiyatından', 1], 'kahve likörü': [1150, 'Kahlúa 70 cl'],
  'Campari': [2340, '70 cl fiyatından', 1], 'Aperol': [2010, '70 cl fiyatından', 1], 'kırmızı tatlı vermut': [1675, 'Martini Rosso', 1], 'sek vermut': [1675, 'Martini, Rosso ile aynı sayıldı', 1], 'köpüklü şarap': [2150, 'Martini Prosecco 75 cl'],
  'konyak': [2455, 'Hennessy VS 70 cl'], 'altın rom': [1450, 'Captain Morgan Gold 70 cl'], 'amaretto': [1650, 'Disaronno 70 cl'],
  /* hazır içecek, litre */
  'soğuk tonik': [91, 'Schweppes 1 L'], 'zencefilli gazoz': [155, 'Beyoğlu 250 ml şişe'], 'ginger beer': [155, 'zencefilli gazozla aynı sayıldı', 1], 'cranberry suyu': [280, 'Ocean Spray 1 L'], 'ananas suyu': [90, 'Cappy 1 L'], 'nar suyu': [105, '%100 nar suyu 1 L'],
  'soğuk kola': [71, 'Coca-Cola 1 L'], 'şeftali suyu': [80, '%100, 1 L'], 'elma suyu': [53, 'Tarım Kredi 1 L'], 'vişne suyu': [127, '%100, 1 L'], 'soğuk sıvı krema': [155, 'en ucuz 1 L'], 'bal': [630, 'kilosu 450 TL’den', 1], 'mango püresi': [1060, 'Andros 1 kg'],
  'vanilya şurubu': [1200, 'Monin 70 cl ortalamasından', 1], 'lavanta şurubu': [1200, 'Monin 70 cl ortalamasından', 1], 'mürver çiçeği şurubu': [1200, 'Monin 70 cl ortalamasından', 1], 'badem şurubu': [1200, 'Monin 70 cl ortalamasından', 1], 'frambuaz şurubu': [1200, 'Monin 70 cl ortalamasından', 1], 'gül şurubu': [1200, 'Monin 70 cl ortalamasından', 1],
  'pastörize yumurta akı': [395, '1 kg kutu'],
  /* meyve ve ot, tanesi ya da demeti */
  'm:lime': [39, 'Migros, 4’lü paket'], 'm:limon': [6, 'kilosu 50 TL’den', 1], 'm:portakal': [8, 'kilosu 40 TL’den', 1], 'm:greyfurt': [12, 'kilosu 35 TL’den', 1], 'm:mandalina': [3, 'kilosu 30 TL’den', 1], 'm:salatalik': [15, 'kilosu 100 TL’den', 1],
  'm:ananas': [190, 'hal fiyatı üst sınırı', 1], 'm:zencefil': [15, 'kilosu 300 TL’den', 1], 'm:nane': [30, 'hal fiyatı üst sınırı', 1], 'm:feslegen': [79, 'Migros, demet'], 'm:biberiye': [40, 'hal kilo fiyatı', 1],
  /* asit, kg */
  'asit:sitrik': [215, '1 kg paket'], 'asit:malik': [370, '1 kg paket'], 'asit:msg': [320, '1 kg paket'],
  /* sosun ve şurubun içindekiler, kg ya da litre */
  'k:toz şeker': [55, 'Türk Şeker 1 kg'], 'k:bal': [450, 'süzme çiçek balı 1 kg'], 'k:nar suyu': [105, '%100 nar suyu 1 L'], 'k:kahve çekirdeği': [1100, 'espresso çekirdek 1 kg'],
  'k:kuzukulağı': [600, 'Migros demeti 60 TL, 100 g sayıldı', 1], 'k:yeşil elma': [70, 'A101, 1 kg'], 'k:orman meyvesi': [725, 'donuk 1 kg'], 'k:mango': [450, 'donuk 1 kg'], 'k:çilek': [300, 'donuk 1 kg'],
  'k:kurutulmuş hibisküs': [600, '1 kg paket'], 'k:mor reyhan': [800, 'fesleğenle aynı sayıldı', 1]
};
