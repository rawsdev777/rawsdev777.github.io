# raws — Samet

Selam, ben Samet. Sanal adım **raws**, bilinen adım **bidflysametm**.
Bu site benim küçük vitrinim: koyu tema, siyah cam menü, Liquid Glass yüzeyler ve iOS tarzı tipografi.

## Özellikler

- **Liquid Glass arayüz** — prizmatik kenarlıklar, cam yüzeyler, imleci takip eden ışık
- **Siyah cam menü** — kaydırmada aktif bölümü gösteren kayan gösterge, mobilde cam açılır menü
- **3B kimlik kartı** — fareyle eğilen, ışığı takip eden cam kart + yüzen rozetler
- **Bento vitrin** — Google Bug Tester, Minecraft Sunucuları, Web Siteleri, Java & C++
- **Yetenekler** — Java, C++, Web, Minecraft, Bug Testing
- **Sürpriz terminal** — `yardim`, `kimsin`, `yetenekler`, `neler`, `bug`, `iletisim`, `raws`, `temizle`
  (yukarı/aşağı oklarla komut geçmişi, `sudo` denerseniz ne olacağını görürsünüz)
- **Tek tıkla kopyalama** — `@bidflysametm` kullanıcı adını panoya kopyalar
- **Özel 404 sayfası**, OG görseli, JSON-LD, erişilebilirlik ve `prefers-reduced-motion` desteği
- **Sıfır bağımlılık** — saf HTML, CSS ve JavaScript. Build adımı yok, framework yok.

## Yerelde çalıştırma

`index.html` dosyasına çift tıklamak yeterli. İsterseniz basit bir sunucuyla:

```bash
npx serve .
# veya
python -m http.server 8080
```

## Dosyalar

```
index.html      ana sayfa
style.css       tüm stiller (tema, cam yüzeyler, responsive)
script.js       menü, kaydırma animasyonları, 3B kart, terminal, kopyalama
404.html        kendi kendine yeten 404 sayfası
favicon.svg     site ikonu
og-image.png    paylaşım görseli (1200×630)
robots.txt      arama motorları
sitemap.xml     site haritası
.nojekyll       Jekyll işlemesini kapatır
```

## Yayın

- **Canlı adres:** https://rawsdev777.github.io/ (GitHub Pages, ücretsiz, 7/24)
- **Özel alan adı:** `devraws.is-a.dev` — başvuru: [is-a-dev/register#67349](https://github.com/is-a-dev/register/pull/67349)
- DNS kaydı: `devraws.is-a.dev` → `CNAME` → `rawsdev777.github.io`

Alan adı başvurusu onaylandığında GitHub Pages "Custom domain" ayarı `devraws.is-a.dev` yapılır,
kök dizine `CNAME` dosyası eklenir ve HTTPS zorlanır. Ardından canonical/OG adresleri de
`https://devraws.is-a.dev/` olarak güncellenir.

## Not

Elle kodlandı. Hazır şablon değil.
