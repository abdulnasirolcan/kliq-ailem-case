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

Git kancaları `npm install` ile kurulur (Husky). Commit'te değişen dosyalar ESLint ve Prettier'dan geçer, düzeltilebilenler otomatik düzeltilir. Push'tan önce tip kontrolü ve testler çalışır.

Sahte sunucu bellekte çalışır: uygulama yeniden açılınca veriler JSON'daki ilk hâline döner.

### Senaryoları deneme

| Senaryo                  | Nasıl görülür                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------- |
| Başarılı ekleme          | Kliq Ailem → Kliq Aileme Ekle → Kerem Yılmaz                                           |
| Muvafakatname hatası     | Aynı ekranda Elif Su Yılmaz                                                            |
| Yaş sınırı hatası        | Aynı ekranda Mert Efe Yılmaz                                                           |
| Onay bekleyen işlemler   | Can Yılmaz → Hesap Hareketleri                                                         |
| Boş işlem listesi        | Zeynep Nazlıcan İdil Yılmaz → Hesap Hareketleri                                        |
| Bağımlı izinler          | Can Yılmaz → İzinleri Düzenle → Kart Yetkileri → kartı dondur                          |
| Onay isteyen izin        | Can Yılmaz → İzinleri Düzenle → Para Transferi                                         |
| Kaydedilmemiş değişiklik | Bir izni değiştirip geri dön                                                           |
| Üyelik onayı bekleyen    | `mock-data/children.json` içinde kayıtlı bir çocuğun `status` değerini `PENDING` yapın |
| Çocuk sınırı             | `mock-data/children.json` içinde `maxAllowedChildren` değerini 2 yapın                 |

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

| Teknoloji                 | Neden                                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Expo SDK 58               | Native proje dosyası taşımadan kurulum ve sürüm yükseltme. Gerekirse `expo prebuild` ile native projeye çıkılır.                                                                                             |
| TypeScript (strict)       | `any` lint ile yasak, `noUncheckedIndexedAccess` açık.                                                                                                                                                       |
| TanStack Query            | Sunucu verisi: önbellek, yükleniyor/hata durumları, işlem sonrası güncelleme.                                                                                                                                |
| Zustand                   | İstemci durumu: izin taslağı, toast, tanıtımın görülmesi. Seçicilerle yalnızca değişen satır yeniden çizilir.                                                                                                |
| Axios                     | Adapter ve interceptor desteği. Sahte sunucu ve tek hata tipi bunlara dayanır.                                                                                                                               |
| React Navigation (native) | Platformun kendi geçişleri ve geri hareketi. `usePreventRemove` ile çıkış engellenebilir.                                                                                                                    |
| StyleSheet + tema dosyası | Figma'daki renk, boşluk ve yazı stilleri `shared/theme` içinde tipli sabitlerdir. Tek tema ve sabit bir tasarım olduğu için ek stil kütüphanesinin getireceği bağımlılık ve derleme adımına gerek görülmedi. |
| Reanimated                | Akordeon, switch ve toast animasyonları UI thread'de çalışır.                                                                                                                                                |

Sunucu verisi hiçbir zaman Zustand'a kopyalanmaz; iki kaynağın ayrışması böylece önlenir. Tek istisna izin taslağıdır: kullanıcı kaydedene kadar yerelde durur ve ekran kapanınca silinir.

### Öne çıkan çözümler

- **Bağımlı izinler:** `dependsOn` zinciri (temassız → yurt içi POS → kart) saf fonksiyonlarla çözülür. Üst izin kapanınca alt izinler kapanır ve kilitlenir. Kaydetmeden geri açılırsa önceki seçimler korunur. Bir izni açıp kapatmak "değişiklik" sayılmaz.
- **Geri dönüş:** Başarılı eklemeden sonra navigasyon yığını sıfırlanır. Android geri tuşu ve iOS kaydırması seçim ekranına dönemez.
- **Çift gönderim:** İstek sürerken butonlar kilitlenir. Buton henüz yeniden çizilmeden gelen ikinci dokunuşu da `useExclusiveMutation` durdurur. Ekleme sürerken ekrandan çıkılamaz.
- **Performans:** Liste elemanları `memo`'lu ve geri çağrımları sabit, işlemler `FlatList` ile çizilir. Bir izin değişince yalnızca ilgili satırın yeniden çizildiği testle doğrulanır. İkonlar ve fontlar tek tek içe aktarılır.
- **Erişilebilirlik:** Switch, sekme, akordeon ve dialog'lar rol ve durum bilgisi taşır.

### Testler

Testler iş kurallarına, sahte sunucuya ve ekran akışlarına odaklanır. Ekran testleri gerçek navigasyon yığını ve sahte API ile çalışır. Maestro akışı üç modülü baştan sona gezer; iPhone 11 Pro ve iPhone SE (iOS 18.1) simülatörleri ile Pixel (Android 16) emülatöründe çalıştırıldı. Çok uzun isim ve milyarlık tutarlarla ekranlar iPhone SE ve iPhone 16 Pro Max'te ayrıca kontrol edildi.

## 3. İnisiyatifler ve varsayımlar

### Eksik görüp tamamladıklarım

| Eksik                                                             | Neden önemli                                           | Çözüm                                                                                               |
| ----------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Hareket ve izin ekranlarında hangi çocuğun seçili olduğu yazmıyor | Birden fazla çocukta yanlış çocuğa yetki verilebilir   | Başlığın altında çocuğun adı                                                                        |
| Onay bekleyen işlem, hareketlere girmeden görünmüyor              | Veli bekleyen onayı kaçırır                            | Çocuk kartında "2 onay" rozeti                                                                      |
| Onayın bakiyeye etkisi tanımlı değil                              | Özet ile bakiye birbirini tutmaz                       | JSON'da bakiye = gelen − tamamlanan harcama; onaylanan tutar düşer, bakiye yetmezse onay reddedilir |
| Tek işlem onayı ve ret yok                                        | Veli yalnızca birini onaylamak isteyebilir             | Detay ekranında Onayla / Reddet, `REJECTED` durumu                                                  |
| Onayın izinleri etkileyip etkilemediği belirsiz                   | E-ticaret izni kapalıyken gelen işlem onaylanabiliyor  | Kararın yalnızca o işlem için geçerli olduğu yazılır                                                |
| Kaydetme onayı neyin değiştiğini söylemiyor                       | Değişiklik diğer sekmede ya da bağımlı izinde olabilir | Açılacak ve kapanacak izinlerin listesi                                                             |
| JSON'daki `age` zamanla eskiyor                                   | 18 yaş sınırı bu ürünün temel kuralı                   | Yaş `birthDate`'ten hesaplanır (Kerem bu yüzden 12 değil 13 görünür)                                |
| Kaldırılan çocuğun geri dönüşü yok                                | Yanlışlıkla kaldırma mümkün                            | Hesabıyla yeniden eklenebilir; güvenlik için izinleri kapalı başlar                                 |
| Çocuk sınırı ancak dolunca anlaşılıyor                            | Kullanıcı butonun neden pasif olduğunu bilmez          | "2/4 çocuk" sayacı ve pasif butonda açıklama                                                        |
| Hata kodu verilmiş ama yeri belirsiz                              | Şube ya da destek kodu sorar                           | Hata modalında "Hata kodu: ERR-CHD-409"                                                             |
| Kartı olmayan çocukta kart izinleri                               | Olmayan karta izin verilmiş gibi görünür               | Seçimlerin kart açılınca geçerli olacağı notu                                                       |
| İzinlerin ne zaman değiştiği görünmüyor                           | `lastUpdatedAt` verilmiş, tasarımda yok                | "Son güncelleme" satırı                                                                             |
| Sonucu belirsiz istek (yanıt yolda kaybolursa)                    | Aynı işlem iki kez onaylanabilir                       | Sunucu 409 döner, uygulama gerçek durumu yeniden alır                                               |
| Uygulamaya geri dönünce veri eski kalıyor                         | React Query bunu React Native'de kendiliğinden yapmaz  | Öne gelince, bir dakikadan eski veriler yenilenir                                                   |
| Çevrimdışı durum                                                  | Kullanıcı sorunun kendi bağlantısında olduğunu bilmez  | Üstte "İnternet bağlantınız yok" uyarısı                                                            |
| Beklenmeyen render hatası                                         | Beyaz ekranda kalınır                                  | Ana ekrana dönüş sunan `ErrorBoundary`                                                              |

### Figma ile JSON'un ayrıştığı yerler

Görsel dil (ölçü, renk, tipografi, bileşen) Figma'dan; içerik ve yapı görev dokümanı ile JSON'dan alındı:

| Konu               | Figma                                                        | Uygulama                                                                                                                                               |
| ------------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Çocuk ekleme       | GSM/TCKN formu                                               | `availableToAddChildren` içinden seçim                                                                                                                 |
| Çocuk detayı       | Ayrı sayfa                                                   | Dokümandaki akordeon                                                                                                                                   |
| Üyelik onayı       | Her yeni üye "Onay Bekliyor", ayarları kapalı                | JSON'da başarılı eklenen çocuk hemen yönetilebilir, bu yüzden `ACTIVE` başlar. `status: PENDING` gelirse Figma'daki etiket ve bilgilendirme gösterilir |
| Sözleşme onayı     | Başarı penceresinin arkasında kalan formda bir onay anahtarı | Velinin sözleşmesi zaten var; `hasActiveContract` kontrol edilir                                                                                       |
| Ana sayfa          | Bakiye ve son hareketlerin olduğu pano                       | Verisi JSON'da yok; uygulama, Kliq Ailem'e girilen İşlemler ekranıyla açılır                                                                           |
| Hesap ayarları     | Kart iptali, hesap kapatma, para gönderme                    | Doküman ve JSON kapsamında yok                                                                                                                         |
| İşlem filtresi     | Tarih ve tip seçimi                                          | `filterTabs` sekmeleri                                                                                                                                 |
| İzinler            | 3 sekme, limit alanları                                      | JSON'daki 2 sekme; limit verisi olmadığı için yok                                                                                                      |
| 3. tanıtım görseli | Yok                                                          | Figma'daki bilgi illüstrasyonu kullanıldı                                                                                                              |

### Varsayımlar

- **Yeni eklenen çocuk:** Hesap bilgisi JSON'da yok, bu yüzden "Hesap hazırlanıyor" görünür. İzin kaydı da olmadığından tüm izinler **kapalı** başlar; finansal yetki veli açmadan verilmez. İzin kaydı bulunmayan Zeynep için de aynısı geçerlidir.
- **Bloke tutar:** Hangi işleme ait olduğu verilmediğinden, bekleyen onay tutarını aşmadıkça korunur.
- **Çocuk kaldırma:** Teyit istenir ve hesapta bakiye varsa belirtilir.
- **Tanıtım:** Yalnızca ilk girişte gösterilir ve bu bilgi cihazda saklanır.
- **Yaş sınırı hatası:** Tekrar denemek sonucu değiştirmeyeceği için yalnızca "Anladım" seçeneği vardır.
- **Kapsam dışı öğeler** (Western Union, Hesaplarım vb.) ana ekranda durur ve dokununca bilgi mesajı gösterir.

### Bilinçli olarak yapılmayanlar

Arka uç ya da ürün kararı gerektirdiği için eklenmedi; gerçek ürüne geçerken ilk sıradadır: kimlik doğrulama ve token yenileme, onay ve para transferi için ikinci doğrulama, anlık bildirim, sertifika sabitleme, ekran görüntüsü koruması, hata izleme servisi, çoklu dil.

## 4. Ekran görüntüleri

| Tanıtım                                 | Çocuk seçimi                           | Başarısız ekleme                       | Başarılı ekleme                          |
| --------------------------------------- | -------------------------------------- | -------------------------------------- | ---------------------------------------- |
| ![](docs/screenshots/01-onboarding.png) | ![](docs/screenshots/04-add-child.png) | ![](docs/screenshots/05-add-error.png) | ![](docs/screenshots/06-add-success.png) |

| Çocuklarım                            | Hesap hareketleri                         | İşlem detayı                                    | Boş filtre                              |
| ------------------------------------- | ----------------------------------------- | ----------------------------------------------- | --------------------------------------- |
| ![](docs/screenshots/07-children.png) | ![](docs/screenshots/08-transactions.png) | ![](docs/screenshots/09-transaction-detail.png) | ![](docs/screenshots/12-no-pending.png) |

| Hesap yetkileri                                  | Onay isteyen izin                           | Değişiklik özeti                            | Kaydedildi                         |
| ------------------------------------------------ | ------------------------------------------- | ------------------------------------------- | ---------------------------------- |
| ![](docs/screenshots/13-account-permissions.png) | ![](docs/screenshots/14-confirm-enable.png) | ![](docs/screenshots/18-change-summary.png) | ![](docs/screenshots/19-saved.png) |
