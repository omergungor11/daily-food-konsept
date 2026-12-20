# belvina-dairy-concept

Kurgusal bir süt ürünleri markası olan Belvina Dairy için Next.js App Router ile hazırlanmış bağımsız konsept çalışması. Ana sayfanın yanı sıra ürünler, ambalaj, katalog, tesis, iletişim, fiyat tahmini ve 28 ülkeye ait ihracat sayfası yer alır. Düzen ve hareket, gerçek bir süt ürünleri üreticisinin sitesinin incelenmesinden esinlenmiştir. Belvina Dairy gerçek bir firma değildir.

## Etkileşimler

- Ana sayfada kaydırmaya bağlı video sahneleri, sayaçlar, bölüm geçişleri ve hareketi duraklatma kontrolü.
- Ürün sekmelerinde video geçişleri, ambalaj bölümünde sürüklenebilir 3B modeller ve ihracat bölümünde etkileşimli küre.
- Katalog filtreleri, açılır ambalaj ve SSS panelleri, mobil menü ve sayfalar arası animasyonlar.
- İletişim ve fiyat tahmini formları demo modunda çalışır. Tahmin tarayıcıda hesaplanır, form verileri gönderilmez. Analitik ve pazarlama etiketleri devre dışıdır.

## Yerelde çalıştırma

Node.js 20.9 veya üzeri ve npm gerekir.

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

Görsel, video, yazı tipi, 3B model ve animasyon dosyaları [`public/reference-media/`](public/reference-media/) altında depoyla birlikte gelir; derleme sırasında dışarıdan bir şey indirilmez. Logo, ikonlar, ambalaj çizimleri ve arka plan videoları bu çalışma için çizilmiş yer tutucu grafiklerdir.

| Dizin | İçerik |
| --- | --- |
| [`app/`](app/) | Next.js rotaları ve ortak belge bileşenleri |
| [`reference/pages/`](reference/pages/) | Sayfa içeriği, stiller ve animasyon başlatma ayarları |
| [`public/`](public/) | Medya dosyaları ve form doğrulaması (`concept-forms.js`) |

## Not

Bu çalışmadaki marka adı, ürünler, rakamlar ve metinler kurgusaldır. Gerçek bir ürün, tesis, sertifika ya da müşteri anlamına gelmez.
