# Kliq Ailem

Velinin çocuk hesabı eklediği, hesap hareketlerini onayladığı ve izinleri yönettiği React Native uygulaması.

<p align="center">
  <img src="docs/demo.gif" width="280" alt="Banner slaytları, çocuk ekleme, arama, dekont, işlem onayı, izin düzenleme, fatura ödeme, kart dondurma ve ayarlardan koyu tema ile İngilizce" />
</p>

## 1. Kurulum ve çalıştırma

Gerekenler: Node 22.13 veya üzeri (`.nvmrc`: 24) ve iOS simülatörü, Android emülatörü ya da Expo Go yüklü bir telefon.

```bash
npm install
npm run ios        # iOS simülatörü
npm run android    # Android emülatörü
npm start          # Expo Go için QR kod
```

Kabloyla bağlı gerçek cihazda:

```bash
npm run ios:device               # iPhone, geliştirme (Metro açık ve aynı Wi-Fi)
npm run ios:device:release       # iPhone, Metro'suz bağımsız sürüm
npm run android:device           # Android, geliştirme (USB hata ayıklama açık)
npm run android:device:release   # Android, Metro'suz bağımsız sürüm
```

iPhone'da ilk kurulumda Xcode'da bir geliştirme ekibi seçilmeli; uygulama ilk açılışta Ayarlar → Genel → VPN ve Aygıt Yönetimi'nden güvenilir yapılmalı.

| Komut           | Ne yapar                                                                                       |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `npm run check` | Tip kontrolü, lint, biçim ve testler (CI da aynı adımları çalıştırır)                          |
| `npm test`      | Birim ve ekran testleri                                                                        |
| `npm run e2e`   | Uçtan uca akış. [Maestro](https://maestro.dev), Java 17 ve açık bir `npm start` oturumu ister. |

Git kancaları `npm install` ile kurulur (Husky). Commit'te değişen dosyalar ESLint ve Prettier'dan geçer, düzeltilebilenler otomatik düzeltilir. Push'tan önce tip kontrolü ve testler çalışır.

### Android APK derleme

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

JDK 17 ve Android SDK gerekir. Çıktı `android/app/build/outputs/apk/release/app-release.apk` dosyasıdır; bilgisayara bağlı olmadan çalışır. Deneme anahtarıyla imzalanır, mağaza için kendi imza anahtarınız gerekir.

### iOS simülatör derlemesi

```bash
npx expo prebuild --platform ios
xcodebuild -workspace ios/KliqAilem.xcworkspace -scheme KliqAilem -configuration Release \
  -sdk iphonesimulator -derivedDataPath build CODE_SIGNING_ALLOWED=NO
xcrun simctl install booted build/Build/Products/Release-iphonesimulator/KliqAilem.app
```

Uygulama simülatöre kendi ikonu ve "Kliq Ailem" adıyla kurulur, Expo Go gerekmez. Expo SDK 58 iOS modülleri Xcode 27 (Swift 6.3) bekler; Xcode 26 ile `expo-modules-jsi` derlenmez. Gerçek iPhone'a kurmak için Xcode'da bir Apple hesabıyla imzalamak gerekir.

### Veriler

Sahte sunucu bellekte çalışır: uygulama yeniden açılınca veriler JSON'daki ilk hâline döner.

Geliştirme sırasında `mock-data/` ya da `src/mock-server/data/` içindeki bir JSON kaydedilince sahte sunucu yeniden yüklenir ve açık ekranlar veriyi kendiliğinden yeniden ister; uygulamayı yeniden başlatmak gerekmez. Örneğin bir hesabın `currency` alanı `USD` yapılınca tutarlar hemen dolarla görünür.

### Senaryoları deneme

| Senaryo                  | Nasıl görülür                                                                                                                                         |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Başarılı ekleme          | Kliq Ailem → Kliq Aileme Ekle → Kerem Yılmaz → telefon ((5XX) XXX XX XX) ve sözleşme onayı                                                            |
| Muvafakatname hatası     | Aynı ekranda Elif Su Yılmaz                                                                                                                           |
| Yaş sınırı hatası        | Aynı ekranda Mert Efe Yılmaz                                                                                                                          |
| Onay bekleyen işlemler   | Can Yılmaz → Hesap Hareketleri                                                                                                                        |
| Tarih filtresi           | Can Yılmaz → Hesap Hareketleri → Başlangıç / Bitiş Tarihi                                                                                             |
| İşlem arama              | Can Yılmaz → Hesap Hareketleri → "harclik" ya da "125,50" yazın                                                                                       |
| Dekont ve PDF            | Can Yılmaz → Hesap Hareketleri → Haftalık Harçlık → Dekont Görüntüle                                                                                  |
| İşlemi tekrarlama        | Aynı işlemde Tekrarla                                                                                                                                 |
| Harçlık gönderme         | Ana sayfa → Gönder ya da çocuk kartı → Harçlık Gönder                                                                                                 |
| Limit değiştirme         | Can Yılmaz → İzinleri Düzenle → açık bir iznin altındaki limit                                                                                        |
| Kart iptali              | Can Yılmaz → Fiziki Kart Kayıp / Çalıntı / İptal ya da Sanal Kart İptal                                                                               |
| Para yükleme, isteme     | Ana sayfa → Yükle veya İste                                                                                                                           |
| Fatura ödeme             | Ana sayfa → Öde; ödenen fatura listeden kalkar                                                                                                        |
| Kart dondurma            | Alt menü → Kartlarım                                                                                                                                  |
| Boş işlem listesi        | Zeynep Nazlıcan İdil Yılmaz → Hesap Hareketleri                                                                                                       |
| Bağımlı izinler          | Can Yılmaz → İzinleri Düzenle → Kart Yetkileri → kartı dondur                                                                                         |
| Onay isteyen izin        | Can Yılmaz → İzinleri Düzenle → Para Transferi                                                                                                        |
| Kaydedilmemiş değişiklik | Bir izni değiştirip geri dön                                                                                                                          |
| Üyelik onayı bekleyen    | `mock-data/children.json` içinde kayıtlı bir çocuğun `status` değerini `PENDING` yapın                                                                |
| Fotoğrafsız çocuk        | `mock-data/children.json` içinde bir çocuğun `avatarUrl` değerini boş bırakın; ad soyadın baş harfleri görünür (fotoğraf yüklenemezse de aynısı olur) |
| Hiç çocuk yokken         | Kliq Ailem → iki çocuğu da Çocuğu Kaldır ile çıkarın; Figma'daki tanıtım kartı ve boş liste görünür                                                   |
| Çocuk sınırı             | `mock-data/children.json` içinde `maxAllowedChildren` değerini 2 yapın                                                                                |
| FAST ile gönderim        | İşlemler → FAST İşlemleri. Örnek IBAN `TR18 0006 2001 1900 0006 6723 15` (Garanti BBVA), örnek TCKN `10000000146`; tutarda kuruş virgülle yazılır     |
| Akıllı pano              | İçinde IBAN geçen bir mesajı kopyalayın, FAST ekranını açın → Yapıştır; IBAN mesajdan ayıklanır                                                       |
| Bakiye gizleme           | Ana sayfa → Toplam Bakiye yanındaki göz; tercih saklanır                                                                                              |
| İnternet yokken          | Telefonun (simülatörde Mac'in) internetini kapatın; üstte uyarı çıkar, para işlemleri gönderilmez, bağlantı gelince veriler kendiliğinden yenilenir   |
| Yavaş / kesintili ağ     | `EXPO_PUBLIC_MOCK_NETWORK=slow npx expo start` (2,5–12 sn gecikme, zaman aşımı) ya da `=flaky` (isteklerin ve yanıtların bir kısmı kaybolur)          |
| QR ile IBAN              | FAST ekranı → QR kod okut. Kamerayla okutun ya da Galeriden Seç ile IBAN içeren QR görseli seçin; IBAN ve (varsa) ad forma dolar                      |
| Onay hatırlatması        | Ana sayfa → zil. İlk seferde bildirim izni sorulur; onay bekleyen işlemler yerel bildirimle gelir, bildirime dokununca çocuğun hareketleri açılır     |
| Karanlık mod             | Ana sayfa → dişli → Görünüm: Sistem / Açık / Koyu. Sistem seçiliyken telefonun temasını izler                                                         |
| İngilizce                | Ana sayfa → dişli → Dil: English (ya da Cihaz dili + telefon İngilizce); arayüz ve sunucu içeriği anında değişir                                      |
| Büyük yazı               | Ayarlar → Erişilebilirlik → Daha Büyük Metin; yazılar 1,3 kata kadar büyür, kartlar ve banner içerikle uzar                                           |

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
    wallet/         screens/  ekranlar
    home/           index.ts  dışarıya açılan tek kapı
  shared/         Tema, ortak bileşenler, API istemcisi
  mock-server/    JSON verisini HTTP gibi sunan katman
    data/         Tasarımda olup JSON'da olmayan ek veriler
mock-data/        Verilen 4 JSON (değiştirilmedi)
```

Bağımlılık yönü `app → features → shared` şeklindedir. Özellikler birbirinin iç dosyalarına erişemez. Bu kurallar ESLint'te tanımlıdır, yani ihlal CI'da hata verir.

### Veri akışı

```
Ekran → React Query hook'u → Axios istemcisi → sahte sunucu adapter'ı → JSON
```

Sahte veri ekranlara ya da hook'lara değil, **Axios'un ağ katmanına** bağlandı. Uygulama gerçek istek atıyormuş gibi çalışır: 400–800 ms gecikme, HTTP durum kodları ve hata gövdeleri vardır. Gerçek API'ye geçerken [App.tsx](src/app/App.tsx) içindeki adapter satırını silmek ve `EXPO_PUBLIC_API_URL` ortam değişkenini vermek yeterlidir. Değişken verilmezse adres `https://api.kliq.invalid/v1` olur: `.invalid` hiçbir zaman çözülmeyen, ayrılmış bir alan adıdır; istek yanlışlıkla ağa çıksa bile bir yere ulaşmaz. Kullanılan tüm değişkenler [.env.example](.env.example) dosyasında listelidir.

İki tür olumsuz sonuç birbirinden ayrıldı:

- **İş sonucu:** Muvafakatname yokluğu ya da yaş sınırı beklenen sonuçlardır. 200 ile gelir ve `expectedModal` gösterilir.
- **Hata:** Ağ sorunu ya da kural ihlali `ApiError`'a çevrilir. 4xx yanıtları yeniden denenmez, diğerleri en fazla iki kez denenir.

### Teknoloji seçimleri

| Teknoloji                                         | Neden                                                                                                                                                                                                                             |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expo SDK 58                                       | Native proje dosyası taşımadan kurulum ve sürüm yükseltme. Gerekirse `expo prebuild` ile native projeye çıkılır.                                                                                                                  |
| TypeScript (strict)                               | `any` lint ile yasak, `noUncheckedIndexedAccess` açık.                                                                                                                                                                            |
| TanStack Query                                    | Sunucu verisi: önbellek, yükleniyor/hata durumları, işlem sonrası güncelleme.                                                                                                                                                     |
| Zustand                                           | İstemci durumu: izin taslağı, toast, tanıtımın görülmesi. Seçicilerle yalnızca değişen satır yeniden çizilir.                                                                                                                     |
| Axios                                             | Adapter ve interceptor desteği. Sahte sunucu ve tek hata tipi bunlara dayanır.                                                                                                                                                    |
| React Navigation (native)                         | Platformun kendi geçişleri ve geri hareketi. `usePreventRemove` ile çıkış engellenebilir.                                                                                                                                         |
| StyleSheet + tema hook'u                          | Figma'daki renk, boşluk ve yazı stilleri `shared/theme` içinde tipli sabitlerdir. Açık ve koyu palet `createStyles` / `useColors` ile seçilir; her palet için stiller bir kez oluşturulur. Ek stil kütüphanesine gerek görülmedi. |
| Reanimated                                        | Akordeon, switch ve toast animasyonları UI thread'de çalışır.                                                                                                                                                                     |
| expo-image                                        | Görseller bellek ve disk önbelleğiyle çizilir; çocuk avatarları bir kez indirildikten sonra çevrimdışıyken de görünür.                                                                                                            |
| lottie-react-native                               | Figma'nın yükleme ekranı için önerdiği Lottie animasyonu; JSON olarak pakette, ağdan indirilmez.                                                                                                                                  |
| React Hook Form + Zod                             | FAST, davet, para yükleme ve para isteme formları. Şema hem formda hem sahte sunucuda kullanılır; alanlar birbirini durdurmadan aynı anda doğrulanır, limitler sunucudan gelen değere göre kurulur.                               |
| i18next + expo-localization                       | Türkçe ve İngilizce arayüz. Türkçe kaynak metin anahtardır, `en.json` çeviridir; eksik çeviri Türkçeye düşer ve test bunu yakalar.                                                                                                |
| expo-camera, image-picker, notifications, haptics | QR'dan IBAN okuma, galeriden QR seçme, onay hatırlatma bildirimi ve dokunsal geri bildirim.                                                                                                                                       |
| FlashList                                         | İşlem listesi kaydırılırken satırları yeniden kullanır. Liste uzadıkça bellek ve çizim maliyeti sabit kalır.                                                                                                                      |

Sunucu verisi hiçbir zaman Zustand'a kopyalanmaz; iki kaynağın ayrışması böylece önlenir. Tek istisna izin taslağıdır: kullanıcı kaydedene kadar yerelde durur ve ekran kapanınca silinir.

### Öne çıkan çözümler

- **Bağımlı izinler:** `dependsOn` zinciri (temassız → yurt içi POS → kart) saf fonksiyonlarla çözülür. Üst izin kapanınca alt izinler kapanır ve kilitlenir. Kaydetmeden geri açılırsa önceki seçimler korunur. Bir izni açıp kapatmak "değişiklik" sayılmaz.
- **Geri dönüş:** Başarılı eklemeden sonra navigasyon yığını sıfırlanır. Android geri tuşu ve iOS kaydırması seçim ekranına dönemez.
- **Çift gönderim ve idempotency:** İstek sürerken butonlar kilitlenir; buton henüz yeniden çizilmeden gelen ikinci dokunuşu da `useExclusiveMutation` durdurur, ekleme sürerken ekrandan çıkılamaz. Para ya da durum değiştiren 13 isteğin hepsi `Idempotency-Key` başlığı taşır. Anahtar kullanıcının niyetine bağlıdır: aynı içerikle yeniden deneme (otomatik ya da "Tekrar Dene") aynı anahtarı kullanır, başarıdan sonra ya da içerik değişince yeni anahtar üretilir. Bu sayede bağlantı kopması ve zaman aşımı gibi hatalarda istek iki kez daha otomatik denenir; sunucu aynı anahtarı görünce işlemi tekrarlamaz, ilk sonucu döner. Aynı anahtar farklı içerikle gelirse 422 `IDEMPOTENCY_KEY_REUSED` döner. İş kuralı hataları (4xx) otomatik denenmez.
- **Zayıf ve kesik bağlantı:** Bağlantı durumu `expo-network` ile TanStack Query'ye bağlıdır. İnternet yokken üstte uyarı çıkar, bağlantı gelince "yeniden kuruldu" yazısı görünür ve açık ekranların verisi kendiliğinden yenilenir. Önbellekteki veri görünmeye devam eder; veri hiç yoksa bekleme iskeleti yerine "İnternet bağlantınız yok" ve Tekrar Dene gösterilir. Para işlemleri çevrimdışıyken hiç gönderilmez ve sıraya alınmaz; kullanıcı haberi olmadan sonradan para çıkmaz. Yavaş bağlantıda 10 sn zaman aşımı vardır, hata mesajları zaman aşımı ile sunucuya ulaşılamamayı ayırır. Bağlantı istek gittikten sonra koparsa sonuç belirsizdir: kullanıcıya "işlemin sonucu doğrulanamadı, tekrar denerseniz ikinci kez yapılmaz" denir, bakiye ve listeler sunucudan yeniden çekilir. Sahte sunucu çevrimdışı, yavaş ve kesintili ağı taklit eder; zaman aşımında işlemi yapmış ama yanıtı ulaştıramamış sunucu da testlerde canlandırılır.
- **Hesap numarası doğrulama:** IBAN, ISO 13616 mod 97 kontrol hanesiyle doğrulanır (Luhn kart numarası içindir, IBAN'da kullanılmaz); TR ve 26 karakter şartı aranır, banka kodundan banka adı gösterilir, kendi IBAN'ınıza gönderim engellenir. TCKN'de 11 hane, ilk hanenin 0 olmaması ve 10. ile 11. hanenin resmî algoritması kontrol edilir. Aynı kurallar sahte sunucuda da işletilir.
- **Tutar girişi:** Kuruş virgülle yazılır, binlik ayraç yazarken eklenir (`1.250,50`). İngilizce klavyedeki nokta da kuruş ayracı sayılır, en fazla iki kuruş hanesi alınır; limit alanları tam sayı kalır. Sunucu ikiden fazla ondalıklı tutarı reddeder.
- **Akıllı pano:** FAST ekranı açıldığında ya da uygulamaya dönüldüğünde panoda metin varsa öneri kartı çıkar. iOS'ta sistemin yapıştır düğmesi (`UIPasteControl`) kullanılır, "yapıştırmaya izin ver" uyarısı çıkmaz; pano içeriği kullanıcı dokunmadan okunmaz. Kopyalanan mesajın tamamından IBAN ayıklanır, kendi IBAN'ınız tanınır.
- **Performans:** Liste elemanları `memo`'lu ve geri çağrımları sabit, işlem listesi `@shopify/flash-list` ile çizilir: kaydırırken satır bileşenleri yeniden kullanılır, böylece işlem sayısı arttıkça bellek ve kare düşüşü büyümez. Onboarding'deki üç sayfalık yatay kaydırma `FlatList` olarak kaldı, çünkü orada sanallaştırmanın bir faydası yok. Bir izin değişince yalnızca ilgili satırın yeniden çizildiği testle doğrulanır. İkonlar ve fontlar tek tek içe aktarılır.
- **Açılış:** Sistem açılış ekranı ile uygulama içindeki geçiş aynı zemin ve logoyu kullanır, aradaki değişim görünmez. Logo yüklenince sistem ekranı kapanır, logo yukarı kayar, "Kliq Ailem" belirir ve katman ana sayfaya açılır (yaklaşık 1 sn). Yapay bekleme yoktur: uygulama alttan hazırlanır, katman dokunuşları engellemez. Telefonda hareketi azalt açıksa animasyon hiç çalışmaz. Expo Go özel açılış ekranını göstermediği için bu geçiş orada da markayı görünür kılar.
- **Klavye:** Expo Go ve bağımsız APK klavyeyi farklı bildirir; alt boşluk sabit tutulup klavye tek yerden yönetilir. Odaklanan alan klavyenin ve alt butonun üstünde kalacak kadar kaydırılır; buton klavyeyle birlikte yükselir.
- **Erişilebilirlik:** Switch, sekme, akordeon ve dialog'lar rol ve durum bilgisi taşır; iskelet ekran okuyucudan gizlenir. Yazılar sistem boyutuyla 1,3 kata kadar büyür; en büyük boyutta tüm akış uçtan uca test edildi, taşan banner ve pano önerisi içerikle büyüyecek şekilde düzeltildi. Uygulama dikey ekrana kilitlidir.
- **Klavye ve otomatik doldurma:** Alanlar türüne göre klavye açar (telefon, rakam, ondalık, e-posta). Telefon alanı sistemin önerisini kullanır; IBAN, TCKN ve tutar alanlarında otomatik doldurma kapalıdır, alıcı adında kullanıcının kendi adı önerilmez. Uygulamada e-posta alanı yok, `kind="email"` hazırdır.
- **Dokunsal geri bildirim:** Seçim değişince hafif titreşim, başarı ve hata toast'larında bildirim titreşimi.
- **İzinler:** Her izin ihtiyaç anında ve gerekçesiyle istenir; kalıcı olarak reddedilmişse Ayarlar'a yönlendirilir. Kamera FAST'te QR'dan IBAN okumak için, bildirim onay bekleyen işlemleri hatırlatmak için kullanılır. Galeriden seçim sistem seçicisiyle yapılır, fotoğraf izni istenmez. Mikrofon, depolama ve konum izinleri Android derlemesinden çıkarıldı.
- **Karanlık mod:** Varsayılan olarak sistem temasını izler; ana sayfadaki dişliden Açık ya da Koyu sabitlenebilir (`Appearance.setColorScheme`, böylece tarih seçici gibi yerel bileşenler de uyar). Lacivert marka alanları ve yeşil butonlar iki temada da aynı kalır; yüzey, yazı ve çizgi renkleri koyu palete geçer. Durum çubuğu, tarih seçici ve navigasyon teması da temaya uyar.
- **Çoklu dil:** Varsayılan Cihaz dili: cihaz İngilizceyse arayüz İngilizce, diğer dillerde Türkçe açılır. Ana sayfadaki dişliden Türkçe ya da English sabitlenebilir; değişiklik uygulamayı yeniden başlatmadan uygulanır, ekranlar yeniden kurulur ve sunucu verisi yeni dilde tekrar istenir. Tema ve dil seçimi telefonda saklanır, uygulama bu ayarlar yüklenmeden çizilmez. Uygulama her isteğe `Accept-Language` ekler; sahte sunucu tanıtım, izin, işlem, sözleşme ve hata metinlerini bu başlığa göre İngilizce döner. Verilen JSON dosyalarına dokunulmaz, çeviriler sunucunun kendi sözlüğündedir; isim ve sayı içeren metinler şablonla, JSON'daki hazır tarihler ay adı çevrilerek dönüştürülür. Kişi, banka ve kurum adları ile TL tutar biçimi değişmez.
- **Para birimi:** Tutarlar sunucunun hazır metninden (`formattedBalance`) değil, sayı ve `currency` alanından biçimlenir. TRY tasarımdaki gibi `255.500,00 TL`, diğerleri kendi simgesiyle yazılır (`$1.250,50`, `€1.250,50`). Çocuğun hesabı USD yapılırsa bakiye, hesap detayı, kart limiti, işlem özeti ve izin limitleri dolarla görünür; her işlem kendi `currency` alanını izler. Dil para birimini değiştirmez, kur çevirisi yapılmaz. Ana hesap TL olduğu için farklı para birimindeki hesaba harçlık gönderilmez (`CURRENCY_MISMATCH`).

### Güvenlik

Ödeme uygulamalarındaki alışılmış önlemler [src/shared/security](src/shared/security) altında toplandı:

| Önlem            | Nasıl çalışır                                                                                                                                                                                                                                                                                                                             |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Root / jailbreak | Açılışta `jail-monkey` ile root, jailbreak ve hook (Frida, Xposed vb.) izleri aranır. İz varsa ya da kontrol çalışamazsa uygulama açılmaz, yalnızca "Cihazınız Güvenli Değil" ekranı görünür. Kurulumu engellemek işletim sisteminin elindedir; gerçek bir bankada buna sunucu tarafında Play Integrity / App Attest doğrulaması eklenir. |
| Biyometrik onay  | İşlem onayı ve reddi, toplu onay, izin kaydetme, harçlık gönderme, fatura ödeme, kart iptali, çocuk ekleme ve kaldırma Face ID / parmak izi (yoksa cihaz şifresi) ister. Cihazda hiç kilit yoksa işlem doğrulama istenmeden yapılır. Geliştirme modunda simülatör ve emülatörde atlanır, gerçek telefonda Expo Go'da da istenir.          |
| Ekran gizliliği  | Release derlemede ekran görüntüsü ve ekran kaydı engellenir; Android'de görev listesinde içerik görünmez (FLAG_SECURE). iOS'ta uygulama arka plana alınınca görev listesinde bulanıklaşır. Geliştirme modunda kapalıdır.                                                                                                                  |
| Bakiye gizleme   | Ana sayfadaki göz ile bakiye gizlenir, ekran okuyucu da tutarı okumaz; tercih cihazda saklanır.                                                                                                                                                                                                                                           |
| Pano             | Kopyalanan IBAN 60 sn sonra panodan silinir. Pano içeriği yalnızca kullanıcı Yapıştır'a dokununca okunur.                                                                                                                                                                                                                                 |
| Güvenli saklama  | Erişim anahtarı `expo-secure-store` ile Keychain / Keystore'da, yalnızca bu cihazda ve kilit açıkken okunabilir biçimde tutulur; Axios her isteğe ekler. Android yedeklemesi kapalıdır. Sahte sunucuda oturum olmadığı için şu an saklanan bir anahtar yoktur; telefonda yalnızca "tanıtım görüldü" bilgisi durur.                        |
| SSL pinning      | `react-native-ssl-public-key-pinning` hazırdır ama istekler sahte sunucuda kaldığı için kapalıdır. Gerçek API'ye geçerken `EXPO_PUBLIC_API_HOST` ve en az iki SPKI özeti (`EXPO_PUBLIC_API_PUBLIC_KEYS`, virgülle; biri yedek anahtar) verilince açılır.                                                                                  |
| Kod karartma     | JS, Hermes ile bytecode'a derlenir; derlemeden önce Terser modül içindeki tüm isimleri kısaltır ve `console` çağrılarını siler. Android'de R8 (ProGuard) Java/Kotlin kodunu küçültüp isimleri karartır, kullanılmayan kaynakları atar. Native modüller için istisna kuralı yazılmadı; root kontrol kodu da karartılır.                    |

Root kontrolü, ekran koruması ve pinning native modül ister; Expo Go'da atlanır, APK'da ve geliştirme derlemesinde çalışır. Emülatörde uçtan uca test için `EXPO_PUBLIC_RELAX_DEVICE_SECURITY=1` ile ayrı bir test derlemesi alınır; dağıtılan APK bu ayar olmadan derlenir.

### Testler

Testler iş kurallarına, sahte sunucuya ve ekran akışlarına odaklanır. Ekran testleri gerçek navigasyon yığını ve sahte API ile çalışır. Maestro akışı üç modülü baştan sona gezer; iPhone 11 Pro ve iPhone SE (iOS 18.1) simülatörleri ile Pixel (Android 16) emülatöründe, Android'de derlenmiş APK, iOS'ta derlenmiş simülatör uygulamasıyla da çalıştırıldı. Çok uzun isim ve milyarlık tutarlarla ekranlar iPhone SE ve iPhone 16 Pro Max'te ayrıca kontrol edildi.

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
| "Sözleşmeyi okudum" onayı var, sözleşme yok                       | Okunamayan metne onay istenir                          | "Sözleşmeyi Oku" bağlantısı; dönünce form korunur                                                   |
| Hesabı henüz açılmayan çocuğa harçlık                             | Para yanlış çocuğa gidebilir                           | Başka çocuk seçilmez, hesabın hazırlandığı yazılır                                                  |
| Velinin kendi hareketlerinin detayı yok                           | Veli kendi ödemesinin dekontunu alamaz                 | Aynı detay ve dekont ekranı; gönderilen harçlık tekrarlanabilir                                     |
| Çevrimdışı durum                                                  | Kullanıcı sorunun kendi bağlantısında olduğunu bilmez  | Üstte "İnternet bağlantınız yok" uyarısı                                                            |
| Beklenmeyen render hatası                                         | Beyaz ekranda kalınır                                  | Ana ekrana dönüş sunan `ErrorBoundary`                                                              |

### Figma ile JSON'un ayrıştığı yerler

Görsel dil (ölçü, renk, tipografi, bileşen) Figma'dan; içerik ve yapı görev dokümanı ile JSON'dan alındı:

| Konu                         | Figma                                         | Uygulama                                                                                                                                                                                                                             |
| ---------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Çocuk ekleme                 | GSM/TCKN formu                                | Önce `availableToAddChildren` içinden seçim, sonra davet formu. TCKN bankada kayıtlı olduğundan maskeli gösterilir, yalnızca telefon istenir                                                                                         |
| Çocuk detayı                 | Ayrı sayfa                                    | Dokümandaki akordeon; sayfadaki işlemler akordeonun içinde                                                                                                                                                                           |
| Üyelik onayı                 | Her yeni üye "Onay Bekliyor", ayarları kapalı | JSON'da başarılı eklenen çocuk hemen yönetilebilir, bu yüzden `ACTIVE` başlar. `status: PENDING` gelirse Figma'daki etiket ve bilgilendirme gösterilir                                                                               |
| Sözleşme onayı               | Formda onay anahtarı                          | Onay verilmeden davet gönderilemez; metin formdan açılıp okunabilir                                                                                                                                                                  |
| Ana sayfa                    | Bakiye, hızlı işlemler, son hareketler        | Aynısı; veriler `wallet.json` içinden gelir                                                                                                                                                                                          |
| Kart iptali                  | Fiziki ve sanal kart için ayrı satırlar       | Aynısı; her satır yalnızca kendi kartını iptal eder ve iptal edilen kartın izinleri kilitlenir                                                                                                                                       |
| Yükle, İste, Öde, Kartlarım  | Yalnızca düğmeleri var, ekranları yok         | Aynı bileşenlerle tamamlandı (aşağıda)                                                                                                                                                                                               |
| Hesabı Kapat                 | Çocuk detayında kırmızı buton                 | "Çocuğu Kaldır" aynı yerde ve aynı görünümde                                                                                                                                                                                         |
| İşlem filtresi               | Arama, tarih ve tip seçimi                    | Tip için `filterTabs` sekmeleri; arama ve tarih alanları sekmelerle birlikte çalışır. Filtreler seçildiği anda uygulandığı için "Listele" butonuna gerek kalmadı; "Bu Ay" gibi hazır aralık yerine başlangıç ve bitiş tarihi seçilir |
| İşlem detayı                 | Her işlemde "Dekont Görüntüle" ve "Tekrarla"  | Dekont yalnızca tamamlanan işlemde, Tekrarla yalnızca gelen harçlıkta görünür; çocuğun harcamasını veli tekrarlayamaz. Onay bekleyen işlemde bu alanda Onayla ve Reddet durur                                                        |
| İzin kaydetme                | Tam ekran yükleme                             | Aynısı; öncesinde JSON'daki onay penceresi açılır. Yükleme göstergesi Figma'da bağlantısı verilen Lottie animasyonu ("Free loading animation", haruka sano, LottieFiles ücretsiz lisansı)                                            |
| İzinler                      | 3 sekme, limit alanları                       | JSON'daki 2 sekmeye "Sanal Kart" eklendi. Limit, ilgili izin açıkken görünür ve 1.000.000 TL ile başlar; kart limiti JSON'daki `dailyLimit` değeridir                                                                                |
| 3. tanıtım görseli           | Yok                                           | Figma'daki bilgi illüstrasyonu kullanıldı                                                                                                                                                                                            |
| Ana sayfa banner'ı           | 3 sayfa noktası, yalnızca ilk slayt çizili    | Kaydırılabilir 3 slayt: ilki Figma'daki gibi, diğer ikisinin başlık, rozet ve metni `onboarding.json`'dan                                                                                                                            |
| Tarih biçimi                 | 16.03.2025 - 12:07                            | JSON'daki `formattedDate` olduğu gibi gösterilir (23 Eki 2026, 13:45)                                                                                                                                                                |
| Kart özeti                   | Kart adının karşısında tutar                  | JSON'da kart için tutar yok; kart adı, maskeli numara ve durum rozeti gösterilir                                                                                                                                                     |
| İzin satırları ve pencereler | Kısa başlıklar, örnek metinler                | Başlık, açıklama ve pencere metinleri JSON'dan gelir; yerleşim ve ölçüler Figma'dan                                                                                                                                                  |

### Tasarımda ekranı olmayan işlemler

Ana sayfadaki bu düğmelerin Figma'da ekranı yok. Akışları harçlık ekranındaki kurallarla tasarladım: para çıkaran ya da taşıyan her işlem onay ister, istek sürerken ekrandan çıkılamaz, tutar sunucuda da doğrulanır.

| İşlem     | Davranış                                                                                                                                                                                     |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Yükle     | Bağlı banka hesabı ve tutar seçilir; bakiye ve hareketler güncellenir. Tek seferde en fazla 100.000 TL                                                                                       |
| İste      | Kişi, tutar ve isteğe bağlı açıklama. Karşı taraf onaylayana kadar bakiye değişmez; bekleyen istek iptal edilebilir                                                                          |
| Öde       | Bekleyen faturalar. Bakiye yetmezse ödenemez, ödenen fatura ikinci kez ödenemez (409)                                                                                                        |
| FAST      | IBAN ya da TCKN (FAST Kolay Adres) ile başkasına gönderim: alıcı adı, kuruşlu tutar, isteğe bağlı açıklama. Tek seferde en fazla 50.000 TL; hareketlerde ve dekontta alıcı IBAN'ıyla görünür |
| Kartlarım | Velinin fiziki ve sanal kartı dondurulup açılır; çocukların kartlarından doğrudan kart yetkilerine geçilir. Dondurulan, iptal edilen ya da henüz açılmayan kart etiketle gösterilir          |

### JSON'da olmayan veriler

Verilen dört dosya değiştirilmedi. Tasarımın gerektirdiği ek veriler `src/mock-server/data` içindedir ve aynı API katmanından gelir:

- `wallet.json`: velinin bakiyesi, IBAN'ı ve son hareketleri
- `contract.json`: örnek sözleşme metni
- `wallet-services.json`: bağlı banka hesapları, kişiler, faturalar ve velinin kartları
- `permissions-extra.json`: limitler ve sanal kart izinleri

### Varsayımlar

- **Harçlık:** Tutar velinin bakiyesinden düşer, çocuğun bakiyesine eklenir ve iki tarafın hareketlerinde görünür.
- **Dönem bilgisi:** Yeni işlem eklenince özet dönemi işlem tarihlerinden hesaplanır ("Ekim – Aralık 2026"). Tarih filtresi listeyi daraltır, özet tüm dönemi gösterir.
- **Limitler:** Kapalı bir iznin limit değişikliği kaydedilmez. Geçersiz limit varken kaydetme butonu pasiftir.
- **Dekont:** Sunucudan ayrı istekle gelir ve PDF olarak paylaşılır. Veride olmayan karşı taraf IBAN'ı "-" görünür, işlem ücreti 0 kabul edilir.
- **Arama:** Türkçe karakter ve büyük-küçük harf ayrımı yapmaz; başlık, kategori, tutar ve tarihte arar.
- **Kart iptali:** Geri alınamaz, bu yüzden neden seçimi ve ikinci onay ister. Geçici çözüm için dondurma önerilir.
- **Üyelik hatırlatması:** `PENDING` durumundaki çocuğa "Hatırlatma Gönder" ile yeniden davet iletilir.
- **Yeni eklenen çocuk:** Hesap bilgisi JSON'da yok, bu yüzden "Hesap hazırlanıyor" görünür. İzin kaydı da olmadığından tüm izinler **kapalı** başlar; finansal yetki veli açmadan verilmez. İzin kaydı bulunmayan Zeynep için de aynısı geçerlidir.
- **Bloke tutar:** Hangi işleme ait olduğu verilmediğinden, bekleyen onay tutarını aşmadıkça korunur.
- **Çocuk kaldırma:** Teyit istenir ve hesapta bakiye varsa belirtilir.
- **Tanıtım:** Yalnızca ilk girişte gösterilir ve bu bilgi cihazda saklanır.
- **Yaş sınırı hatası:** Tekrar denemek sonucu değiştirmeyeceği için yalnızca "Anladım" seçeneği vardır.
- **Kapsam dışı öğeler:** Western Union, QR, Sıkça Sorulan Sorular, Bize Ulaşın ve bildirimler dokununca bilgi mesajı gösterir. Tasarımda ekranları yok; çoğu dış servis ya da içerik ister.

### Bilinçli olarak yapılmayanlar

Arka uç ya da ürün kararı gerektirdiği için eklenmedi; gerçek ürüne geçerken ilk sıradadır: kimlik doğrulama ve token yenileme, sunucudan anlık bildirim (bildirimler şimdilik yerel), hata izleme servisi. Konum izni eklenmedi: uygulamada konuma dayanan bir özellik yok, gerekçesi olmayan izin hem kullanıcı güvenini hem mağaza incelemesini zorlar. Sorgu önbelleği diske yazılmaz: bakiye ve IBAN şifresiz depoda durmasın diye çevrimdışı görünüm bellekteki veriyle sınırlıdır. Çevrimdışıyken para işlemi sıraya alınmaz.

## 4. Ekran görüntüleri

| Ana sayfa                         | Tanıtım                                 | Çocuk seçimi                           | Davet formu                          |
| --------------------------------- | --------------------------------------- | -------------------------------------- | ------------------------------------ |
| ![](docs/screenshots/00-home.png) | ![](docs/screenshots/01-onboarding.png) | ![](docs/screenshots/04-add-child.png) | ![](docs/screenshots/04b-invite.png) |

| Başarısız ekleme                       | Başarılı ekleme                          | Çocuklarım                            | Harçlık gönderme                        |
| -------------------------------------- | ---------------------------------------- | ------------------------------------- | --------------------------------------- |
| ![](docs/screenshots/05-add-error.png) | ![](docs/screenshots/06-add-success.png) | ![](docs/screenshots/07-children.png) | ![](docs/screenshots/07b-allowance.png) |

| Hesap hareketleri                         | Tarih filtresi                            | İşlem detayı                                    | Boş filtre                              |
| ----------------------------------------- | ----------------------------------------- | ----------------------------------------------- | --------------------------------------- |
| ![](docs/screenshots/08-transactions.png) | ![](docs/screenshots/08c-date-filter.png) | ![](docs/screenshots/09-transaction-detail.png) | ![](docs/screenshots/12-no-pending.png) |

| İşlem arama                          | Tamamlanan işlem                               | Dekont                                |
| ------------------------------------ | ---------------------------------------------- | ------------------------------------- |
| ![](docs/screenshots/08d-search.png) | ![](docs/screenshots/09b-completed-detail.png) | ![](docs/screenshots/09c-receipt.png) |

| Hesap yetkileri                                  | Kart yetkileri                                | Sanal kart                                | Kart iptali                              |
| ------------------------------------------------ | --------------------------------------------- | ----------------------------------------- | ---------------------------------------- |
| ![](docs/screenshots/13-account-permissions.png) | ![](docs/screenshots/16-card-permissions.png) | ![](docs/screenshots/20-virtual-card.png) | ![](docs/screenshots/21-cancel-card.png) |

| Kartlarım                          | Para yükleme                        | Para isteme                                | Fatura ödeme                          |
| ---------------------------------- | ----------------------------------- | ------------------------------------------ | ------------------------------------- |
| ![](docs/screenshots/22-cards.png) | ![](docs/screenshots/23-top-up.png) | ![](docs/screenshots/24-request-money.png) | ![](docs/screenshots/25-pay-bill.png) |

| Sözleşme                               | Velinin işlem detayı                       | Hiç çocuk yokken                          | Hiç çocuk yokken, ikinci sekme                    |
| -------------------------------------- | ------------------------------------------ | ----------------------------------------- | ------------------------------------------------- |
| ![](docs/screenshots/04c-contract.png) | ![](docs/screenshots/26-wallet-detail.png) | ![](docs/screenshots/07c-no-children.png) | ![](docs/screenshots/07d-no-children-control.png) |

| Onay isteyen izin                           | Değişiklik özeti                            | Kaydedildi                         |
| ------------------------------------------- | ------------------------------------------- | ---------------------------------- |
| ![](docs/screenshots/14-confirm-enable.png) | ![](docs/screenshots/18-change-summary.png) | ![](docs/screenshots/19-saved.png) |

| Ayarlar                               | Koyu tema                         | İngilizce                            |
| ------------------------------------- | --------------------------------- | ------------------------------------ |
| ![](docs/screenshots/27-settings.png) | ![](docs/screenshots/28-dark.png) | ![](docs/screenshots/29-english.png) |
