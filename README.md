# Kliq Ailem

Velinin çocuk hesabı eklediği, hesap hareketlerini onayladığı ve izinleri yönettiği React Native uygulaması.

<p align="center">
  <img src="docs/demo.gif" width="280" alt="Çocuk ekleme, işlem onayı ve izin düzenleme akışı" />
</p>

## 1. Kurulum ve çalıştırma

Gerekenler: Node 22.13 veya üzeri (`.nvmrc`: 24) ve iOS simülatörü, Android emülatörü ya da Expo Go yüklü bir telefon.

```bash
npm install
npm run ios        # iOS simülatörü
npm run android    # Android emülatörü
npm start          # Expo Go için QR kod
```

| Komut           | Ne yapar                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `npm run check` | Tip kontrolü, lint, biçim ve testler (CI da aynı adımları çalıştırır)                          |
| `npm test`      | Birim ve ekran testleri                                                                        |
| `npm run e2e`   | Uçtan uca akış. [Maestro](https://maestro.dev), Java 17 ve açık bir `npm start` oturumu ister. |

Sahte sunucu bellekte çalışır: uygulama yeniden açılınca veriler JSON'daki ilk hâline döner.

### Senaryoları deneme

| Senaryo                  | Nasıl görülür                                                          |
| ------------------------ | ---------------------------------------------------------------------- |
| Başarılı ekleme          | Kliq Ailem → Kliq Aileme Ekle → Kerem Yılmaz                           |
| Muvafakatname hatası     | Aynı ekranda Elif Su Yılmaz                                            |
| Yaş sınırı hatası        | Aynı ekranda Mert Efe Yılmaz                                           |
| Onay bekleyen işlemler   | Can Yılmaz → Hesap Hareketleri                                         |
| Boş işlem listesi        | Zeynep Nazlıcan İdil Yılmaz → Hesap Hareketleri                        |
| Bağımlı izinler          | Can Yılmaz → İzinleri Düzenle → Kart Yetkileri → kartı dondur          |
| Onay isteyen izin        | Can Yılmaz → İzinleri Düzenle → Para Transferi                         |
| Kaydedilmemiş değişiklik | Bir izni değiştirip geri dön                                           |
| Çocuk sınırı             | `mock-data/children.json` içinde `maxAllowedChildren` değerini 2 yapın |

## 2. Mimari kararlar

### Feature-first modüler yapı

```
src/
  app/            Uygulama kabuğu: sağlayıcılar, navigasyon
  features/
    onboarding/   Her özellik kendi içinde bölünür:
    children/       api/      React Query hook'ları
    transactions/   model/    tipler ve saf iş kuralları
    permissions/    ui/       özelliğe ait bileşenler
    home/           screens/  ekranlar
                    index.ts  dışarıya açılan tek kapı
  shared/         Tema, ortak bileşenler, API istemcisi
  mock-server/    JSON verisini HTTP gibi sunan katman
mock-data/        Verilen 4 JSON (değiştirilmedi)
```

Bağımlılık yönü `app → features → shared` şeklindedir. Özellikler birbirinin iç dosyalarına erişemez. Bu kurallar ESLint'te tanımlıdır, yani ihlal CI'da hata verir.

### Veri akışı

```
Ekran → React Query hook'u → Axios istemcisi → sahte sunucu adapter'ı → JSON
```

Sahte veri ekranlara ya da hook'lara değil, **Axios'un ağ katmanına** bağlandı. Uygulama gerçek istek atıyormuş gibi çalışır: 400–800 ms gecikme, HTTP durum kodları ve hata gövdeleri vardır. Gerçek API'ye geçerken [App.tsx](src/app/App.tsx) içindeki adapter satırını silmek ve `baseURL`'i değiştirmek yeterlidir.

İki tür olumsuz sonuç birbirinden ayrıldı:

- **İş sonucu:** Muvafakatname yokluğu ya da yaş sınırı beklenen sonuçlardır. 200 ile gelir ve `expectedModal` gösterilir.
- **Hata:** Ağ sorunu ya da kural ihlali `ApiError`'a çevrilir. 4xx yanıtları yeniden denenmez, diğerleri en fazla iki kez denenir.

### Teknoloji seçimleri

| Teknoloji                 | Neden                                                                                                            |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Expo SDK 58               | Native proje dosyası taşımadan kurulum ve sürüm yükseltme. Gerekirse `expo prebuild` ile native projeye çıkılır. |
| TypeScript (strict)       | `any` lint ile yasak, `noUncheckedIndexedAccess` açık.                                                           |
| TanStack Query            | Sunucu verisi: önbellek, yükleniyor/hata durumları, işlem sonrası güncelleme.                                    |
| Zustand                   | İstemci durumu: izin taslağı, toast, tanıtımın görülmesi. Seçicilerle yalnızca değişen satır yeniden çizilir.    |
| Axios                     | Adapter ve interceptor desteği. Sahte sunucu ve tek hata tipi bunlara dayanır.                                   |
| React Navigation (native) | Platformun kendi geçişleri ve geri hareketi. `usePreventRemove` ile çıkış engellenebilir.                        |
| Reanimated                | Akordeon, switch ve toast animasyonları UI thread'de çalışır.                                                    |

Sunucu verisi hiçbir zaman Zustand'a kopyalanmaz; iki kaynağın ayrışması böylece önlenir. Tek istisna izin taslağıdır: kullanıcı kaydedene kadar yerelde durur ve ekran kapanınca silinir.

### Öne çıkan çözümler

- **Bağımlı izinler:** `dependsOn` zinciri (temassız → yurt içi POS → kart) saf fonksiyonlarla çözülür. Üst izin kapanınca alt izinler kapanır ve kilitlenir. Kaydetmeden geri açılırsa önceki seçimler korunur. Bir izni açıp kapatmak "değişiklik" sayılmaz.
- **Geri dönüş:** Başarılı eklemeden sonra navigasyon yığını sıfırlanır. Android geri tuşu ve iOS kaydırması seçim ekranına dönemez.
- **Çift gönderim:** İstek sürerken butonlar kilitlenir. Buton henüz yeniden çizilmeden gelen ikinci dokunuşu da `useExclusiveMutation` durdurur. Ekleme sürerken ekrandan çıkılamaz.
- **Performans:** Liste elemanları `memo`'lu ve geri çağrımları sabit, işlemler `FlatList` ile çizilir. İkonlar ve fontlar tek tek içe aktarılır.
- **Erişilebilirlik:** Switch, sekme, akordeon ve dialog'lar rol ve durum bilgisi taşır.

### Testler

Testler iş kurallarına, sahte sunucuya ve ekran akışlarına odaklanır. Ekran testleri gerçek navigasyon yığını ve sahte API ile çalışır. Maestro akışı üç modülü baştan sona gezer; iPhone 11 Pro ve iPhone SE (iOS 18.1) simülatörleri ile Pixel (Android 16) emülatöründe çalıştırıldı.

## 3. İnisiyatifler ve varsayımlar

**Figma ile JSON'un ayrıştığı yerlerde** görsel dil (ölçü, renk, tipografi, bileşen) Figma'dan; içerik ve yapı görev dokümanı ile JSON'dan alındı:

| Konu               | Figma                   | Uygulama                                          |
| ------------------ | ----------------------- | ------------------------------------------------- |
| Çocuk ekleme       | GSM/TCKN formu          | `availableToAddChildren` içinden seçim            |
| Çocuk detayı       | Ayrı sayfa              | Dokümandaki akordeon                              |
| İşlem filtresi     | Tarih ve tip seçimi     | `filterTabs` sekmeleri                            |
| İzinler            | 3 sekme, limit alanları | JSON'daki 2 sekme; limit verisi olmadığı için yok |
| 3. tanıtım görseli | Yok                     | Figma'daki bilgi illüstrasyonu kullanıldı         |

**Dokümanda netleşmeyen noktalar:**

- **Yeni eklenen çocuk:** Hesap bilgisi JSON'da yok, bu yüzden "Hesap hazırlanıyor" görünür. İzin kaydı da olmadığından tüm izinler **kapalı** başlar; finansal yetki veli açmadan verilmez.
- **İşlem onayı:** Tek tek onay/ret için detay ekranı eklendi, toplu onay ayrıca teyit ister. Ret için `REJECTED` durumu tanımlandı. Özet, sahte sunucuda yeniden hesaplanır; bakiye değişmez, çünkü kesinleşme kuralı tanımlı değil.
- **Çocuk kaldırma:** Teyit istenir ve hesapta bakiye varsa belirtilir.
- **Tanıtım:** Yalnızca ilk girişte gösterilir ve bu bilgi cihazda saklanır.
- **Yaş sınırı hatası:** Tekrar denemek sonucu değiştirmeyeceği için yalnızca "Anladım" seçeneği vardır.
- **Kapsam dışı öğeler** (Western Union, Hesaplarım vb.) ana ekranda durur ve dokununca bilgi mesajı gösterir.

**Gerçek ürüne geçerken eklenecekler:** kimlik doğrulama ve token yenileme, sertifika sabitleme, hata izleme, para transferi ve işlem onayı için ikinci doğrulama, çoklu dil.

## 4. Ekran görüntüleri

| Tanıtım                                 | Çocuk seçimi                           | Başarısız ekleme                       | Başarılı ekleme                          |
| --------------------------------------- | -------------------------------------- | -------------------------------------- | ---------------------------------------- |
| ![](docs/screenshots/01-onboarding.png) | ![](docs/screenshots/04-add-child.png) | ![](docs/screenshots/05-add-error.png) | ![](docs/screenshots/06-add-success.png) |

| Çocuklarım                            | Hesap hareketleri                         | İşlem detayı                                    | Boş filtre                              |
| ------------------------------------- | ----------------------------------------- | ----------------------------------------------- | --------------------------------------- |
| ![](docs/screenshots/07-children.png) | ![](docs/screenshots/08-transactions.png) | ![](docs/screenshots/09-transaction-detail.png) | ![](docs/screenshots/12-no-pending.png) |

| Hesap yetkileri                                  | Onay isteyen izin                           | Dondurulmuş kart                         | Kaydedildi                         |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------------- | ---------------------------------- |
| ![](docs/screenshots/13-account-permissions.png) | ![](docs/screenshots/14-confirm-enable.png) | ![](docs/screenshots/17-card-frozen.png) | ![](docs/screenshots/19-saved.png) |
