# belvina-dairy-concept

Kurgusal bir süt ürünleri markası olan Belvina Dairy için Next.js App Router ile hazırlanmış bağımsız konsept çalışması. Ana sayfanın yanı sıra ürünler, ambalaj, katalog, tesis, iletişim, fiyat tahmini ve 28 ülkeye ait ihracat sayfası yer alır. Düzen ve hareket, gerçek bir süt ürünleri üreticisinin sitesinin incelenmesinden esinlenmiştir. Belvina Dairy gerçek bir firma değildir.

## Etkileşimler

- Ana sayfada kaydırmaya bağlı video sahneleri, sayaçlar, bölüm geçişleri ve hareketi duraklatma kontrolü.
- Ürün sekmelerinde video geçişleri, ambalaj bölümünde sürüklenebilir 3B modeller ve ihracat bölümünde etkileşimli küre.
- Katalog filtreleri, açılır ambalaj ve SSS panelleri, mobil menü ve sayfalar arası animasyonlar.
- İletişim ve fiyat tahmini formları demo modunda çalışır. Tahmin tarayıcıda hesaplanır, form verileri gönderilmez. Analitik ve pazarlama etiketleri devre dışıdır.

## Yerelde çalıştırma

Node.js 20.9 veya üzeri, npm ve ilk medya indirmesi için internet bağlantısı gerekir.

```sh
npm ci
npm run dev
```

Terminalde gösterilen yerel adresi açın. Üretim derlemesini çalıştırmak için aşağıdaki komutları kullanın.

```sh
npm run build
npm start
```

## Medya ve sayfa içeriği

`npm run dev` ve `npm run build`, manifestteki görsel, video, yazı tipi, 3B model ve animasyon dosyalarını `public/reference-media/` altında hazırlar. Dosyalar indirilirken [`reference/neutralize.json`](reference/neutralize.json) kuralları uygulanır: dosya adları ve metin içindeki marka izleri temizlenir. Üzerinde gerçek marka, logo, ambalaj ya da tesis görüntüsü bulunan dosyalar hiç indirilmez; yerine [`scripts/neutral-assets/`](scripts/neutral-assets/) altındaki özgün yer tutucu çizimler ve videolar kullanılır (logo, ikonlar, ambalaj çizimleri, arka plan videoları). SHA-256 doğrulamasından geçen yerel dosyalar yeniden indirilmez. İndirme kesilirse `npm run assets:sync` ile eksik dosyaları tamamlayabilirsiniz. [Medya manifesti](reference/assets.json)

| Dizin | İçerik |
| --- | --- |
| [`app/`](app/) | Next.js rotaları ve ortak belge bileşenleri |
| [`reference/pages/`](reference/pages/) | Sayfa içeriği, stiller ve animasyon başlatma ayarları |
| [`scripts/`](scripts/) | Medyayı yerelleştirme ve temizleme betiği, yer tutucu medya dosyaları |
| [`public/concept-forms.js`](public/concept-forms.js) | Form doğrulaması ve yerel demo sonuçları |

## Not

Bu çalışmadaki marka adı, ürünler, rakamlar ve metinler kurgusaldır. Gerçek bir ürün, tesis, sertifika ya da müşteri anlamına gelmez.
