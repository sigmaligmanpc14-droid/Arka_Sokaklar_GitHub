# Arka Sokaklar

**Türkçe** · Tarayıcıda çalışan, Three.js ile geliştirilmiş birinci şahıs korku ve hayatta kalma oyunu. Beş temalı katta ilerleyin, kaynak toplayın ve asansörü bulun. Tek oyunculu ve PeerJS tabanlı çevrimiçi çok oyunculu modları içerir.

**English** · A browser-based first-person horror survival game built with Three.js. Explore five themed floors, collect supplies, and find the elevator. Includes single-player and PeerJS-powered online multiplayer.

## Play / Oyunu çalıştırma

### GitHub Pages

1. Bu klasörün içeriğini bir GitHub deposunun kök dizinine yükleyin.
2. **Settings → Pages → Build and deployment** bölümünde **GitHub Actions** seçin.
3. `main` dalına gönderilen değişikliklerden sonra Actions sekmesindeki Pages dağıtımını kontrol edin.

Oyun, Three.js ve PeerJS dosyalarını CDN üzerinden yükler; sayfayı açarken internet bağlantısı gerekir. Çok oyunculu mod, PeerJS'in kullandığı eşler arası bağlantı hizmetlerine de bağlıdır.

### Local development / Yerel çalıştırma

Python 3 kuruluysa proje klasöründe çalıştırın:

```bash
python -m http.server 8000
```

Sonra `http://localhost:8000` adresini açın. Node.js ile yalnızca bu statik siteyi sunmak için `npx http-server .` da kullanılabilir.

## Controls / Kontroller

| Tuş | İşlev |
| --- | --- |
| W A S D | Hareket |
| Mouse | Bakış ve ateş |
| Shift | Koş |
| Ctrl | Eğil |
| Space | Zıpla |
| E | Etkileşim, eşya alma ve kapı/kat geçişleri |
| 1–6 / Q / mouse wheel | Silah seçimi |
| R | Şarjör doldur |
| F | El fenerini aç/kapat |
| B | Market |
| Tab | Oyuncu listesi |
| T | Sprey kullan |
| Esc | Duraklat |

## Project files / Dosyalar

- `index.html` — oyun arayüzü ve kütüphane yükleyicileri
- `game.js` — oyun, harita üretimi ve çok oyunculu mantığı
- `style.css` — arayüz stilleri ve efektler
- `.github/workflows/pages.yml` — GitHub Pages dağıtımı

## Privacy / Gizlilik

Ayarlar, altın ve sahip olunan görünümler bu tarayıcının `localStorage` alanında tutulur. Çok oyunculu modda oyuncu adı, hareket ve sohbet bilgileri PeerJS aracılığıyla aktarılır. Oyunda hesap sistemi yoktur.

## License / Lisans

Bu depoda henüz bir açık kaynak lisansı seçilmemiştir. Bir lisans eklenene kadar telif hakları saklıdır; yeniden dağıtım ve değiştirme için izin verilmiş sayılmaz.
