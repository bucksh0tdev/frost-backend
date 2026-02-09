# frost-backend

> Telegram WebApp için gerçek zamanlı clicker oyun sunucusu. WebSocket akışı, oyun ekonomisi ve Telegram bot entegrasyonu tek serviste. 🚀

[![stars](https://img.shields.io/github/stars/bucksh0tdev/frost-backend?style=social)](https://github.com/bucksh0tdev/frost-backend)
[![issues](https://img.shields.io/github/issues/bucksh0tdev/frost-backend)](https://github.com/bucksh0tdev/frost-backend/issues)
[![last-commit](https://img.shields.io/github/last-commit/bucksh0tdev/frost-backend)](https://github.com/bucksh0tdev/frost-backend/commits/main)
[![node](https://img.shields.io/badge/node.js-LTS-3c873a)](https://nodejs.org)
[![mongodb](https://img.shields.io/badge/mongodb-ready-47a248)](https://www.mongodb.com)
[![telegram](https://img.shields.io/badge/telegram-bot-2CA5E0)](https://core.telegram.org/bots)

## ✨ Öne Çıkanlar
- WebSocket tabanlı anlık oyun akışı
- Clicker ve AutoClicker yükseltmeleri
- Başarımlar, kuponlar, davet sistemi
- Telegram bot + admin bildirim botu
- MongoDB ile kalıcı kullanıcı verisi

## 🧭 İstek Akışı
- Telegram WebApp `initData` → kullanıcı kimliği
- WebSocket `login` → kullanıcı state oluşturma
- `ping` → fiyat, hız ve başarımlar güncelleme
- `sorting/achievements/coupon` → UI verileri

## ⚙️ Kurulum
1. `.env.example` dosyasını `.env` olarak kopyala.
2. Bağımlılıkları yükle.
```bash
npm install
```
3. Sunucuyu başlat.
```bash
npm start
```

## 🔐 Ortam Değişkenleri
- `MONGODB_URI` MongoDB bağlantı string’i
- `TELEGRAM_BOT_TOKEN` Telegram bot token
- `TELEGRAM_NOTIFY_TOKEN` Admin bildirim bot token
- `PUBLIC_BASE_URL` Avatar URL’leri için base URL
- `TELEGRAM_WEBAPP_URL` Bot üzerindeki WebApp buton URL’i
- `FROST_SHARED_SECRET` WebSocket payload şifreleme anahtarı
- `RENEW_INTERVAL_MS` Liderlik tablosu yenileme süresi (ms)
- `FROST_DEV` `true` veya `false`
- `PORT` Sunucu portu

## 🧠 WebSocket Olayları
- `login` Telegram kullanıcı bilgisi ile giriş
- `ping` kullanıcı state güncellemesi
- `upgrade` clicker/autoClicker yükseltme
- `sorting` liderlik tablosu isteği
- `achievements` başarımlar isteği
- `coupon` kupon kullanımı

## 📁 Proje Yapısı
- `src/modules` HTTP modülleri
- `src/functions` çekirdek yardımcı fonksiyonlar
- `src/databases` Mongoose şemaları
- `src/game` (opsiyonel) client build çıktısı

## 📸 Ekran Görüntüleri
<p align="center">
  <img src="assets/image_1.jpeg" width="360" />
  <img src="assets/image_2.jpeg" width="360" />
</p>
<p align="center">
  <img src="assets/image_3.jpeg" width="360" />
  <img src="assets/image_4.jpeg" width="360" />
</p>
<p align="center">
  <img src="assets/image_5.jpeg" width="360" />
</p>

## 🛡️ Güvenlik Notu
- Secret değerler `.env` içinde tutulur.
- Repo içinde hassas bilgi bulunmaz.

## 🗺️ Yol Haritası
- Anti-fraud katmanı
- Admin paneli
- Yeni etkinlik ve ödül mekanikleri

## 🤝 Katkı
- Issue açarak öneri bırakabilirsin.
- PR’larda mevcut kod stilini koru.

## 🔗 İlgili Repo
- Client: `frost-client`

## 📄 Lisans
- MIT
