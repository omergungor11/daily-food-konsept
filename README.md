# daily-food-konsept

Dairy Food Bulgaria web sitesinin masaüstü ve mobil deneyimini Next.js App Router ile yeniden sunan bağımsız konsept çalışması. Ana sayfanın yanı sıra ürünler, ambalaj, katalog, tesis, iletişim, fiyat tahmini ve 28 ülkeye ait ihracat sayfası yer alır.

## Etkileşimler

- Ana sayfada kaydırmaya bağlı video sahneleri, sayaçlar, bölüm geçişleri ve hareketi duraklatma kontrolü.
- Ürün sekmelerinde video geçişleri, ambalaj bölümünde sürüklenebilir 3B modeller ve ihracat bölümünde etkileşimli küre.
- Katalog filtreleri, açılır ambalaj ve SSS panelleri, mobil menü ve sayfalar arası animasyonlar.
- İletişim ve fiyat tahmini formları demo modunda çalışır. Tahmin tarayıcıda hesaplanır, form verileri gönderilmez. Analitik ve pazarlama etiketleri devre dışıdır.

## Yerelde çalıştırma

Node.js 20.9 veya üzeri, npm ve ilk medya indirmesi için internet bağlantısı gerekir.

```sh
git clone https://github.com/omergungor11/daily-food-konsept.git
cd daily-food-konsept
npm ci
npm run dev
```

Terminalde gösterilen yerel adresi açın. Üretim derlemesini çalıştırmak için aşağıdaki komutları kullanın.

```sh
npm run build
npm start
```

## Medya ve sayfa içeriği

`npm run dev` ve `npm run build`, manifestteki görsel, video, yazı tipi, 3B model ve animasyon dosyalarını `public/reference-media/` altında hazırlar. SHA-256 doğrulamasından geçen yerel dosyalar yeniden indirilmez. İndirme kesilirse `npm run assets:sync` ile eksik dosyaları tamamlayabilirsiniz. [Medya manifesti](reference/assets.json)

| Dizin | İçerik |
| --- | --- |
| [`app/`](app/) | Next.js rotaları ve ortak belge bileşenleri |
| [`reference/pages/`](reference/pages/) | Sayfa içeriği, referans stilleri ve animasyon başlatma ayarları |
| [`scripts/`](scripts/) | Medyayı yerelleştirme, doğrulama ve sayfa şablonlarını hazırlama betikleri |
| [`public/concept-forms.js`](public/concept-forms.js) | Form doğrulaması ve yerel demo sonuçları |

## Kaynak

Referans tasarım, içerik ve medya ilgili hak sahiplerine aittir. [Dairy Food Bulgaria](https://dairyfoodbg.com/)
