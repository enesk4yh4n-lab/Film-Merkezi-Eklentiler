## R002, R011, R020 ve L001 bakımı / 31 Aralık 2026

- R002 3.0.1: canlı CDN yönlendirmesi ve son HLS adresi düzeltildi.
- R011 3.0.2: yalnız fragman sunulan sayfalar açıkça belirtilir.
- R020 3.0.2: sitenin telif nedeniyle kaldırılma uyarısı gerçek video sayılmaz; çalışan alternatifler korunur.
- L001 3.0.3: gereken Referer başlığı bildirilir ve uygun HTML5 motoru seçilir.
- Tizen 3: R002 ve L001 için sekiz saniyelik 1080p oynatma; 42 hedefli regresyon ve 14 C001/L001 test kaydı geçti. Fiziksel TV ses/senkron kabulü yapılmadı.
- Bazı canlı yayınlardaki MP2 ses ve kaynak sunucusunun süresi dolmuş CDN bağlantıları bu güncellemeyle çözülmüş sayılmaz.
- Çekirdek 2.4.3, WGT 3.0.0, SDK, site paketleri, 22 kaldırma kaydı ve eski uyumlu alternatifler değişmedi.

## P014 arama ve C001 sabit giriş / 27 Aralık 2026

- P014 3.0.4: site araması, sitenin kendi katalog arama formunu kullanır.
- C001 3.0.2: ardaspor.live üzerindeki Canlı Maç Girişi bağlantısından güncel yayın adresini okur; eski kanal kimlikleri korunur.
- L001 3.0.2: her oynatmada güncel kökü keşfeder; yalnız Tizen 3 için AVPlay önceliklidir. Yeni C001 bu L001 sürümünü gerektirir.
- Tizen 3: Matrix 5 / Yenilmezler 4 arama sonucu; C001 listesi/arama/detay ve AVPlay 8,136 sn süre/durum kabulü. Fiziksel TV ses/senkron onayı bu turda yapılmadı.
- Çekirdek, WGT, diğer paketler ve 22 kaldırma kaydı değişmedi. Eski uyumlu paket alternatifleri korunur.

## Yayıncı paket durumları · 26 Aralık 2026

- İmzalı indeks 311, daha önce kaldırılmış 11 P/R çiftinin 22 pasifleştirme kaydını taşır.
- Çekirdek 2.4.2 ve üzeri, kurulu eski kopyaları dosyalarını silmeden pasifleştirir.
- Yeniden yayımlama açık active kaydı ve uyumlu kurulu/hazır sürüm gerektirir; kullanıcının kapalı tercihi korunur.
- Eklenti paketleri, sürümleri ve eski uyumlu alternatifler değiştirilmedi. Eski çekirdekler yeni durum alanını yok sayar.

## Kaynak düzeltmeleri / 26 Aralık 2026

- R008 3.0.2: ertelenmiş template içindeki etkin oynatıcı bilgisi okunur.
- R011 3.0.1: gözlenen numaralı CDN ailesi eklendi.
- R020 3.0.1: yerel YouTube ara sayfası desteklenir; çekirdek 2.4.1 gerekir.
- P004/R004 ve P023/R023 yayından kaldırılmış olarak kalır; kimlikler yeniden kullanılmaz.
- Kısa oynatma kabulü Tizen 3 ve ilgili Tizen 10 örneklerinde tamamlandı; fiziksel TV sesi/senkronu bu turda test edilmedi.

## P004/R004 ve P023/R023 dağıtımdan kaldırıldı · 26.12.2026

- Kullanıcı kararıyla P004/R004 ve P023/R023, eski sürüm alternatifleriyle birlikte yayından kaldırıldı.
- Diğer paketlerin sürümleri değişmedi. Cihazdaki mevcut kurulumlar otomatik silinmez.

## Eklenti güncellemesi · 21 Aralık 2026

- P004/R004 ve P023/R023 site adresleri güncellendi; eski kayıtların içerik yolları korunur.
- P007/P014/P015/P019 gerçek dublaj kategorileriyle Türkçe Dublaj filtresini destekler; çekirdek 2.4.0 gerekir.
- R008 yeni oynatıcı iframe biçimini okuyarak kaynakların bulunamaması sorununu düzeltir.
- Eski uyumlu paketler korunur. WGT ve SDK API sürümü değişmedi.

## R015/R021 3.0.1 · 17.12.2026

- R015: oynatıcı bağlantısı yenilendiğinde kaynakların yanlış kimlik hatasıyla açılmaması düzeltildi.
- R021: video farklı bir numaralı medya sunucusundan geldiğinde oluşan açılış hatası düzeltildi.
- Tizen 3 emülatöründe iki düzeltme için kısa 1080p oynatma doğrulandı. Bu tur fiziksel TV sesi/senkronu doğrulanmadı.
- Site paketleri, WGT, çekirdek ve SDK değişmedi. Eski uyumlu paketler korunur.

## C002/L002 3.0.0 · 17.12.2026

- CANLI bölümüne yeni kanal listesi ve spor takvimi eklendi.
- Güncel site ve oynatıcı adresleri otomatik bulunur; reklam bağlantıları kanal listesine alınmaz.
- Farklı canlı video parçası biçimleri desteklenir; çözümleme arayüzü engellemeden yapılır.
- WGT 3.0.0 ve **çekirdek 2.3.3 veya üzeri** gerekir. Diğer paketlerin sürümleri ve eski uyumlu alternatifler korunur.
- Tizen 3 emülatöründe kısa görüntülü oynatma kabulü yapıldı. Bu tur fiziksel TV sesi/senkronu doğrulanmadı.

## P017/R017 dağıtımdan kaldırıldı · 17.12.2026

- Tekrarlanan yanıt alınamaması nedeniyle P017 ve R017, eski sürüm alternatifleriyle birlikte yayından kaldırıldı.
- Diğer paketlerin sürümleri değişmedi. Cihazdaki mevcut kurulumlar otomatik silinmez.

## Eklenti bakımı · 16.12.2026

- P004 3.0.2: filtre bilgisi boş geldiğinde oluşan hata düzeltildi.
- P014 3.0.2: yerli/yabancı katalog sınıflandırması düzeltildi.
- P023 3.0.2 / R023 3.0.1: adres ve ilgili izinler güncellendi.
- C001/L001 3.0.1: P026/R026 yerine canlı yayın paketi kimlikleri ve adresi güncellendi. Önce çekirdek 2.3.1 kurulmalıdır. Mevcut P026/R026 kurulumu otomatik yeniden adlandırılmaz; yeni paket C001 olarak eklenir.
- P013, P016, P018, P022 ve P025 ile bağlı R paketleri tüm sürüm alternatifleriyle yayından kaldırıldı. Cihazdaki eski kurulumlar kendiliğinden silinmez.

## P026/R026 3.0.1 · 14 Aralık 2026

- Site adresi, oynatıcı bağlantıları ve paket ağ izinleri güncellendi.
- Önceki kanal kayıtları aynı kimlikle yeni adrese taşınır.
- Tizen 3 WSL emülatöründe katalog, detay ve 8 saniye 1080p oynatma doğrulandı; fiziksel TV ses/senkron kabulü değildir.

WGT 3.0.0 / çekirdek 2.2.0 ve üzeriyle uyumludur. WGT ve çekirdek bu güncellemede değişmedi.

## Katalog güncellemesi · 14 Aralık 2026

P004, P008, P013, P014, P016, P018, P019, P021, P023, P025 paketleri **3.0.1**: Koleksiyonlar desteği ve sunulan katalog/ülke bilgilerinin okunması geliştirildi. **WGT 3.0.0 / çekirdek 2.3.0** gerekir. Çözümleyiciler 3.0.0 olarak kaldı; oynatma kodu değiştirilmedi. Önceki uyumlu paketler korunur. Tizen 3 emülatöründe katalog kabulü yapıldı.

## SDK 3.0.0 · 14 Aralık 2026

Yeni örnekler WGT 3.0.0 / çekirdek 2.2.0 gerektirir. Doğrulama şeması, DNS desen kılavuzu ve eklenti kabul/yayın listesi güncellendi. P/R paket düzeni ve imza akışı korunur. Bu SDK yayını uygulama, çekirdek ve mevcut eklenti sürümlerini değiştirmez. [Ayrıntılar](SDK/CHANGELOG.md).

## Tüm etkin P/R paketleri 3.0.0 · 13 Aralık 2026

- **Uyumluluk:** WGT 3.0.0 / çekirdek 2.2.0. Site ve çözümleyici bağımlılıkları birlikte güncellenir.
- **CDN erişimi:** yinelenen izinler yeni DNS desenleriyle sadeleştirildi; doğrulanan yeni medya adresleri eklendi.
- **CANLI:** P002, P004, P008 ve P013 için canlı yayın listesi ve oynatma desteği eklendi. P003, P005 ve P026 mevcut desteklerini koruyor.
- **Katalog ve arama:** P003, P009 ve P014 veri/erişim sorunları düzeltildi. P022/R022 güncel adrese taşındı.
- **Oynatma:** R019 medya kontrolü, R020 yeni yerel oynatıcı ve çok kaliteli MP4 okuması, R022 çözümleme/medya istek tutarlılığı düzeltildi. R018, sitenin ilan ettiği bölüm yedeğine geçebiliyor; bölüm kaynağı için erişim sorunu sürüyor.

24 site kataloğu kontrol edildi. Tizen 3 emülatöründe 53 kaynak örneği ve dört yeni canlı destek için temsilî yayınlar en az 8 saniye oynatıldı. Kaldırılmış/değişmiş örnekler başarı sayılmadı. Fiziksel TV sesi ve senkronu bu turda doğrulanmadı. WGT, çekirdek ve SDK bu eklenti yayınıyla değiştirilmedi.

## P026 / R026 1.0.1 · 11 Aralık 2026

- **P026 1.0.1:** CANLI ekranında kanal ve maç ayrımının korunması sağlandı.
- **R026 1.0.1:** Değişen video parçası adresi için eksik CDN izni eklendi; yayının hazırlanıp açılmaması düzeltildi.

Tizen 3 emülatöründe üç kanal kısa oynatma ile doğrulandı. WGT değişmedi; yeni CANLI/IPTV ekranı için **çekirdek 2.1.25** önerilir. Fiziksel TV sesi/senkronu bu turda doğrulanmadı.

## Canlı yayın ve adres uyumu · 11 Aralık 2026

- **P003 1.0.3 / R003 1.0.3; P005 1.0.2 / R005 1.0.3:** CANLI bölümüne yayın desteği eklendi; mevcut dizi/bölüm akışları korundu.
- **P026 1.0.0 / R026 1.0.0:** Canlı kanal ve spor yayını eklentisi eklendi.
- **P004 1.0.4 / R004 1.0.4; P022 1.0.2 / R022 1.0.3:** Yeni site adresleri ve izinleri uygulandı; eski içerik bağlantıları ve kimlikleri korundu.

CANLI paketleri **çekirdek 2.1.24** gerektirir. WGT değişmedi. Canlı oynatma Tizen 3 emülatöründe seçili örneklerle sınandı; yeni fiziksel TV sesi/senkronu kabulü yapılmadı.

## Eklenti ve ağ uyumu · 7 Aralık 2026

- **P009 1.0.2:** Değişen arama oturumu nedeniyle sonuçların gelmemesi düzeltildi.
- **P022 1.0.1 / R022 1.0.2:** Yeni site adresine geçildi; eski kayıtlı içerik adresleri yeni adrese yönlendirilir.
- **R004 1.0.3:** Tizen 8’de uygun alt HLS listesi doğrulandığında AVPlay önceliği eklendi. Tizen 9’un HTML5 yolu ve diğer profiller korundu.
- **P003 1.0.2; R002 1.0.8, R005 1.0.2, R006 1.0.5, R008 1.0.5, R009 1.0.3, R012 1.0.4, R013 1.0.5, R015 1.0.2, R016 1.0.2, R019 1.0.2, R020 1.0.3, R021 1.0.1:** Doğrulanmış CDN ailelerinin izinleri uyumlu hâle getirildi; yinelenen adresler desteklenen kalıplarla sadeleştirildi.

WGT, çekirdek ve SDK değişmedi. P022’nin yeni adresinde katalog/arama/detay HTTPS yanıtları doğrulandı; yeni adresle emülatör oynatma kabulü tamamlanamadı. R004 için Tizen 8 AVPlay ve Tizen 9 HTML5 görüntü onayı alındı. Yeni fiziksel TV sesi/senkronu kabulü yapılmadı.

## Kaynak ve Tizen uyumu · 6 Aralık 2026

- **P014 1.0.3 / R014 1.0.4:** Tizen 5 katalog ve oynatma istekleri düzeltildi; Tizen 3/4 yolları korundu.
- **R018 1.0.3:** Değişen bölüm oynatıcı biçimi ve gerekli istek başlıkları desteklendi.
- **R022 1.0.1:** Tizen 7’de iki kaynak için uygun motor seçimi düzenlendi.
- **R024 1.0.1:** Tizen 7’de doğrulanan CDN bağlantısından AVPlay ile oynatma sağlandı; diğer sürümlerin yolu korundu.
- **R013 1.0.4, R015 1.0.1, R016 1.0.1, R020 1.0.2:** Doğrulanan yeni medya sunucusu izinleri eklendi. Bu dört paketin çözümleme kodları değişmedi.

Önce **çekirdek 2.1.23**, ardından eklentileri güncelleyin. P paketleri P014 dışında değişmedi. WGT ve SDK değişmedi. İlgili Tizen 3–7 emülatör kontrolleri yapıldı; AVPlay sonuçları süre/durum ölçümüdür. Yeni fiziksel TV sesi/senkronu kabulü yapılmadı.

## Tizen 4 uyumu ve kaynak düzeltmeleri · 5 Aralık 2026

- **P014 1.0.2 / R014 1.0.3:** Tizen 4’te katalogların gelmemesi ve oynatma isteğinin zaman aşımına uğraması giderildi. Tizen 3’ün mevcut ağ yolu korundu.
- **R018 1.0.2:** Tizen 4’te bölüm oynatıcısının erişim reddi düzeltildi; film kaynağı ve Tizen 3 taşıma tercihi korundu.
- **R019 1.0.1:** Değişen medya sunucusu ve oynatıcıdan farklı dosya kimliği nedeniyle açılmayan iki kaynak seçeneği düzeltildi.

Tizen 3 ve 4 emülatörlerinde ilgili beş kaynak ayrı ayrı 10 saniye görüntülü oynatıldı. Her iki sürümde katalog, liste, arama ve detay kontrolleri geçti. Yeni fiziksel TV sesi/senkronu kabulü yapılmadı. WGT, çekirdek, SDK ve diğer paketler değişmedi.

## Eklenti düzeltmeleri · 5 Aralık 2026

- **P009 1.0.1 / R009 1.0.2:** Katalog ve kaynak isteklerinde erişim reddine yol açan istemci başlıkları düzeltildi.
- **R012 1.0.3:** Bölüm sayfalarındaki doğrudan video kaynaklarının algılanması ve oynatılması düzeltildi.
- **R018 1.0.1:** Bölüm oynatıcısının API istekleri ve değişen medya sunucularına erişim düzeltildi; film çözümleme yolu korundu.
- **R020 1.0.1:** Bölüm sayfalarının yönlendirdiği doğrudan video bağlantıları desteklendi.

Tizen 3 emülatöründe değişen kaynaklar kısa oynatma testlerini geçti. Genel tekrar turunda 23 eklentide 48 kaynak denemesi yapıldı; AVPlay sonuçları süre/durum ölçümüdür, fiziksel TV sesi/senkronu kabulü değildir. WGT, çekirdek, SDK ve diğer paketler değişmedi.

## P023–P025 / R023–R025 1.0.0 · 5 Aralık 2026

- **P023 / R023:** Film, dizi ve animasyon katalogları, arama ve sezon/bölüm listeleri eklendi. Yönlendirmeli video bağlantıları ve eski TV’lerde farklı yanıt türüyle gelen medya parçaları için uyumlu oynatma sağlandı.
- **P024 / R024:** Dizi kataloğu ve gerçek bölüm arşivi eklendi. Kaynak hazırlığında erişim hatasına yol açan medya listesi isteği düzeltildi; fragman ve uyarı klipleri tam bölüm olarak alınmaz.
- **P025 / R025:** Film/dizi kataloğu, arama, tür/dil filtreleri ve bölüm listeleri eklendi. Eski Tizen’de katalog sorgusu uyumu sağlandı; küçük afişler ve içeriğe bağlı IMDb bilgileri okunur.
- Üç çiftin örnek videolarında Tizen 3 emülatöründe oynatma, duraklatma/devam ve iki yönlü sarma sınandı. Yeni fiziksel TV sesi/senkronu kabulü yapılmadı.

Minimum WGT **2.0.3**, çekirdek **2.1.15**. Güncelleme Merkezi’nde site seçilince kendi çözümleyicisi birlikte kurulur. Diğer paketler, WGT, çekirdek ve SDK değişmedi.

## P013, P014, P019 ve P021 · 4 Aralık 2026

- **P013 1.0.3 ve P014 1.0.1** · Aramada başlık ve tür kontrol edilirken gereksiz detay istekleri azaltıldı. Dizi detayını açtığınızda sezonlar ve bölümler yine yüklenir.
- **P019 1.0.2** · İçerik adı sayfanın ana başlığından alınır. Tanıtım metninin film adına karışması düzeltildi.
- **P021 1.0.1** · Filmin özgün adı kendi detayından okunur. Benzer içerik önerilerindeki adların yanlış filme yazılması önlenir.

## P022 / R022 1.0.0 · 4 Aralık 2026

- **P022:** Film, dizi ve animasyon katalogları; arama, sayfalama, tür filtreleri ve sıralı sezon/bölüm listeleri eklendi. Küçük afişler ve mevcut yetişkin içerik filtresine metadata aktarımı desteklenir.
- **R022:** İki kaynak ailesi, alternatif kaynak denemesi, ses ve altyazı bağlantıları eklendi. Ağ izinleri imzalı paket politikasından alınır; site betikleri çalıştırılmaz.
- Tizen 3 emülatöründe film ve bölüm oynatma, duraklatma/devam ve iki yönlü sarma sınandı. Fiziksel TV sesi/senkronu bu turda doğrulanmadı.

Minimum WGT **2.0.3**, çekirdek **2.1.15**. Diğer paketler, WGT, çekirdek ve SDK değişmedi. Güncelleme Merkezi üzerinden P022 seçildiğinde R022 bağımlılığı birlikte kurulur.

## Eklenti güncellemeleri · 3 Aralık 2026

- **P016 1.0.1:** Eski Tizen cihazlarında görünmeyen afişler için uyumlu görsel biçimi kullanılır.
- **P017, P018, P019 1.0.1:** Boş içerik ekranı ve görünmeyen İzle düğmesi düzeltildi.
- **P020 / R020 1.0.0:** Film ve dizi kataloğu, arama, sezon/bölüm listeleri ve altı kaynak ailesi eklendi.
- **P021 / R021 1.0.0:** Film, dizi ve anime kataloğu, arama, bölüm listeleri ve Drakkar HLS desteği eklendi.
- P017–P021 tek site gezinmesindeki eksik dil sorgusu sözleşmesi tamamlandı. Bilinmeyen dil tahmin edilmez.

İlgili Tizen 3 emülatör kontrolleri tamamlandı. Yeni fiziksel TV/ses/senkron kabulü yapılmadı. WGT ve çekirdek değişmedi; yalnız eklenti deposundan güncelleyin.

## P008 1.0.1 / R008 1.0.4 · 2 Aralık 2026

- Yeni alan adı katalog ve oynatma çözümleyicisine eklendi. Eski kayıt bağlantıları içerik kimliği korunarak yeni adrese yönlendirilir.
- Canlı katalog, arama, dizi ayrıntısı ve bölüm oynatıcı alanı denetlendi. HLS çözümleme kontrollü test verisiyle sınandı.

## P018 / R018 1.0.0 · 26 Kasım 2026

- Film ve dizi kataloğu, arama, sezon ve bölüm listeleri eklendi.
- Film HLS kaynağı Tizen 3 emülatöründe oynatıldı. Dizi kaynağı, Tizen 3’te yayın adresi dönmeden reddediliyor. Dizi oynatma kabulü açık.
- Oynatıcıdan gelen geçersiz yanıtlar ve erişim retleri ayrı bildirilir.

## Eklenti güncellemeleri · 26 Kasım 2026

- **P015 / R015 1.0.0:** Film kataloğu, arama ve Moly, OK.ru, Mail.ru kaynakları.
- **P016 / R016 1.0.0:** Film kataloğu, arama ve Tizen 3’te doğrulanan OK.ru, Vidmoly ve Dzen kaynakları.
- **P017 / R017 1.0.0:** Film ve dizi kataloğu, sezon ve bölüm listeleri. YouTube üzerinden bir film ve bir bölüm Tizen 3’te sınandı.

## Eklenti güncellemeleri · 26 Kasım 2026

- **P013 1.0.2:** Eserin kategori bilgisi, çekirdeğin yetişkin içerik filtresine aktarılır. Filtre için çekirdek 2.1.18 gerekir.
- **P019 / R019 1.0.0:** Film ve dizi kataloğu, arama ve sezon/bölüm listeleri eklendi. VIP ve Moly kaynakları Tizen 3 emülatöründe denendi. Liste ilk sayfayı gösterir.

## P013 1.0.1 / R013 1.0.3 — 25 Kasım 2026

- P013 yeni adresiyle yeniden yayında. Eski içerik bağlantıları aynı kayıt kimliğiyle yeni adrese yönlendiriliyor.

## 25 Kasım 2026 · Depo revizyonu 158

- P001 ve P010 ile çözümleyicileri R001 ve R010 yayından kaldırıldı. Bu değişiklik cihazda kurulu paketleri otomatik olarak kaldırmaz.

## Eklenti güncellemeleri — 24 Kasım 2026

- **R002 1.0.7:** Bazı bölümlerin yeni yayın sunucusu imzalı izin listesine eklendi.
- **R007 1.0.6:** Tizen 6.0’da büyük video parçaları aynı oynatma oturumunda yeniden kullanılıyor. Geri sarma için gereksiz yeniden indirme azaltıldı.
- **P012 1.0.1:** Sağlayıcının geçerli boş arama yanıtı, katalog hatası yerine boş sonuç olarak işleniyor.

## R007 1.0.4 — 20 Kasım 2026

- Tizen 8.0’da bazı yayınların başladıktan kısa süre sonra takılması giderildi. Uygulama bu yayınlar için oynatma motorunu otomatik seçer.

Güncellemeyi **WGT 2.0.3 / çekirdek 2.1.15** ile Güncelleme Merkezi’nden alabilirsiniz.

## R006 1.0.4 — 20 Kasım 2026

- Tizen 3.0’da bazı altyazılı MP4 videoların oynatılması iyileştirildi.
- Tizen 3.0’da ayrı ses izi olan ilgili yayınlar otomatik olarak en fazla 720p ile başlıyor. Elle kalite seçimi kullanılabilir.

Güncellemeyi **WGT 2.0.3 / çekirdek 2.1.15** ile Güncelleme Merkezi’nden alabilirsiniz.

## Eklenti güncellemeleri — 20 Kasım 2026

| Paketler | Değişiklik |
|---|---|
| P001 2.0.8, R001 1.0.5 | Tizen 7’de iki bölüm kaynağının AVPlay ile açılması iyileştirildi. |
| R002 1.0.6, R003 1.0.2, R004 1.0.2 | Tizen 7’de bazı yayınların açılışı düzeltildi. R003’e eksik medya sunucusu izni eklendi. |
| R005 1.0.1, R009 1.0.1, R011 1.0.2, R014 1.0.2 | Kaynağa ve Tizen sürümüne göre motor seçimi iyileştirildi. R009’da geri sarma, R011’de sunucu izni düzeltildi. |
| R006 1.0.3, R007 1.0.3, R008 1.0.3, R012 1.0.2 | Kaynağa göre video parçalarının yüklenmesi, motor seçimi ve ayrı ses izi desteği iyileştirildi. |
| R013 1.0.2 | Kaynak tarama bildirimi düzeltildi. Erişimi kapanan bir kaynak kaldırıldı. |

Güncellemeler için **WGT 2.0.3 / çekirdek 2.1.15** kullanabilirsiniz. Uygulama, kurulu sürüme uygun paketleri seçer.

## Eklenti güncellemeleri — 18 Kasım 2026

| Paketler | Değişiklik |
|---|---|
| P010 1.0.1, P011 1.0.1 | Katalog isteklerinin TV tarayıcısıyla uyumluluğu iyileştirildi. |
| R001 1.0.4, R010 1.0.1, R011 1.0.1, R012 1.0.1 | Bazı içerikler açılırken kullanılan bağlantı ve kaynak okuma yolları güncellendi. R010’da eski bir oynatıcı yanıtı biçimi de düzeltildi. |
| R003 1.0.1, R004 1.0.1, R007 1.0.2, R008 1.0.2 | Yeni Tizen sürümlerinde video listelerini alma uyumluluğu iyileştirildi. R007’de büyük parçalı bir kaynak için özel boyut izni eklendi. |
| R006 1.0.2 | Bir kaynak zaman aşımına uğradığında önceden bulunan seçenekler korunuyor. Eksik medya sunucusu izni eklendi. |
| R013 1.0.1 | Değişen medya sunucularının izinleri güncellendi, yedek sunucuya geçiş iyileştirildi ve kapanan kaynaklar listeden çıkarıldı. |
| R014 1.0.1 | Kaynak tarama durumunun ekrana doğru iletilmesi düzeltildi. |

Güncel depo adresi **filmmerkezi-repository.json**. Uygulama eklentilerin WGT ve çekirdek gereksinimlerini denetler.

**SDK 2.0.2:** Video CDN izinleri tek dosyada tutuluyor. Yeni çözümleyiciler kullandıkları kaynak grubunu seçebiliyor.

## R001 1.0.3 / R008 1.0.1 — 16 Kasım 2026

- **R001 1.0.3:** Close kaynaklarında HTML verisine bağlı anahtar biçimleri ve Rapidrame'in kaynak alanındaki yeni literal çağrı biçimi desteklendi. Site betikleri çalıştırılmaz; ilgisiz/yanıltıcı veriler kaynak sayılmaz.
- **R008 1.0.1:** Gerçek oynatıcı kökenine ait eksik ağ izni eklendi. Çalıştırılabilir çözümleyici kodu değişmedi.
- İlgili kısa Tizen 3 emülatör oynatma, duraklatma/devam ve eski yanıt kontrolleri geçti. Bu tur fiziksel TV sesi/senkronu kabulü değildir.

**P001/P008 site paketleri ve diğer 26 depo girdisi değişmedi.** WGT ve SDK güncellemesi gerekmez; mevcut minimum WGT 2.0.1 / çekirdek 2.1.8 koşulları korunur. Ayrı çekirdek 2.1.9 güncellemesi uygulama deposundan sunulur. TLS, imzalar ve izin sınırları açık kalır.

## P008–P014 1.0.0 / R007 1.0.1 — 15 Kasım 2026

- **P008–P014 ve R008–R014 1.0.0:** yedi yeni site ve bunların bağımsız çözümleyici paketleri eklendi. Katalog, arama ve sitenin sunduğu gerçek içerik/bölüm bilgileri desteklenir.
- **R007 1.0.1:** KSD kaynağının izinli büyük medya parçaları mevcut 24 MiB WGT tavanına uygun yüklenir; diğer kaynakların varsayılan sınırı korunur.
- **P010/P011:** katalog metni taşıma uyumu; **R011:** gerçek medya sunucusu izinleri düzenlendi.
- **R012:** ek HLS ve MP4 kaynakları, oturumluk MP4 Range yükleyicisi ve çoklu kalite desteği eklendi.
- **P013/R013:** native metin taşıması, aktif kaynakların ayrıştırılması, video kimliği ve altyazı doğrulaması; resmî fragmanın tam bölüm gibi sunulmaması düzenlendi. **R014:** Referer uyumu düzeltildi.
- İlgili kısa Tizen 3 TV oynatma ve kontrol turları yapıldı. Bu, her içerik ve kaynak için kesintisiz oynatma garantisi değildir. TLS ve paket imzaları korunur.

Yeni paketler yalnız **WGT 2.0.1 / çekirdek 2.1.8** ile çalışan `filmmerkezi201-repository.json` listesinde sunulur. Önceki WGT 2.0.0 listesi ve paketleri korunur. Toplam izin bütçesi WGT kapasitesine tabidir. WGT, çekirdek, SDK ve Apps2Samsung kaydı bu yayında değişmez.

## WGT 2.0.1 / Çekirdek 2.1.8 — 14 Kasım 2026

- Ana menüye **ÇizgiFilm/Anime** ve **Drama/Short** eklendi; Keşfet kaldırıldı. Drama/Short, Kore/Asya ve kısa bölümlü diziler içindir.
- Yeni bölümleri destekleyen P001 **2.0.7**, P004 **1.0.3**, P007 **1.0.2** hazırlandı. R paketleri değişmedi.
- Kumanda odağı, menü geçişleri ve kaydırılmış listeden araçlara dönüş düzenlendi.
- İlk kurulum öncesi çekirdek denetimi WGT'ye bağlandı; güncelleme yoksa kurulum normal devam eder.
- Native taşımanın tavanı **24 MiB** oldu. Varsayılan 8 MiB ve daha küçük istek sınırları korunur; kullanılacak miktarı çekirdek belirler.
- Paket temizliği bitmeden yeni iş başlamasına izin veren işlem kilidi hatası düzeltildi.
- Yeni çekirdek kanalı **github-eklenti/201/update.json**, yeni eklenti listesi **filmmerkezi201-repository.json**. Eski WGT 2.0.0'ın kanalı, imzalı listeleri ve uyumlu paketleri korunur.
- SDK **2.0.1**, yeni listeyi üretir; mevcut yayıncı anahtarını ve eski listeyi korur.

**Kurulum:** Yeni çekirdek ve kategori özellikleri için WGT 2.0.1 kurulmalıdır. Eski WGT'ye uyumsuz paket sunulmaz. Hazır depo veya site eklenmez; TLS ve imza doğrulaması açık kalır.

Tizen 3 emülatörü ve gerçek TV'de ilgili kısa kurulum/güncelleme/menü kontrolleri yapıldı. Bu yayın için yeni kapsamlı oynatma/ses testi yapılmadı.


# Eklenti sürüm notları

## P001 2.0.6 — 14 Kasım 2026

- Yeni eklenenler, En Çok İzlenenler ve 16 tür için hazır katalog filtreleri eklendi. Tür değerleri sitenin güncel seçeneklerinden okunur.
- Tür, sıralama ve sayfalama sorguları doğru filtre API'sine gönderilir. Önceki yerel adayın genel liste döndürme hatası giderildi.
- Emülatörde Aksiyon, Komedi ve Bilim Kurgu farklı listeler döndürdü; altı örnek filmin detay türü seçilen türle eşleşti. Ortak katalog filtresi de sınandı.
- Minimum çekirdek **2.1.5** gerekir. **R001 değişmedi.** Bu yayında diğer P/R paketleri korunur.

## P002 2.0.2 — 13 Kasım 2026

- P002'nin kendi CDN'sinden liste için küçük, detay/vitrin için daha büyük afiş indirilir; yüksek çözünürlüklü orijinal TV'de küçültülmez.
- Örnek afişte liste dosyası **336.353 → 40.594 bayt**, ham RGBA görüntü hesabı **9,84 → 0,71 MiB**. Gerçek TV toplam bellek kazancı olarak yorumlanmamalıdır.
- Minimum çekirdek **2.1.4** gerekir; önce çekirdeği güncelleyin. **R002 1.0.5 değişmedi.**
- P002'nin iki depodaki sürümü, imzası ve dosya özetleri aynıdır.

Bu yayında güncellenen eklenti yalnız P002'dir. Diğer P/R paketleri değişmedi. SDK belgesine isteğe bağlı posterLarge alanı eklendi; SDK araç sürümü korunur.

## Site güncellemeleri — 13 Kasım 2026

Güncellemeleri uygulamadaki **Güncelleme Merkezi → Kontrol et** üzerinden yükleyebilirsiniz. Önce çekirdeği **2.1.3** sürümüne güncellemeniz önerilir.

| Paket | Yeni sürüm | Değişiklik |
| --- | --- | --- |
| **P001** | **2.0.5** | Sitenin kendi arama önerileri eklendi. Birleşik başlıklı öneriler için uygun arama metni hazırlanıyor; eski önbellekten gelen önerilerde de aynı düzeltme uygulanıyor. |
| **P002** | **2.0.1** | Ortak aramadaki eser doğrulamasında tam bölüm listesi yerine hafif kimlik bilgileri kullanılarak gereksiz işlem yükü azaltıldı. |
| **P003** | **1.0.1** | Arama, sitenin kendi arama yanıtındaki dizi sonuçlarını kullanacak şekilde düzenlendi. Türkçe sorgu uyumu ve eser bilgisi doğrulaması iyileştirildi; gereksiz arşiv/bölüm taraması azaltıldı. |
| **P004** | **1.0.2** | Eser kimliği, yıl ve tür bilgilerinin okunması geliştirildi. Gerçek sezon/bölüm yapısı bulunan içeriklerde yanlış Film etiketi düzeltilebiliyor. |
| **P005** | **1.0.1** | Ortak aramadaki eser doğrulaması hafifletildi; kimlik bilgisi almak için gereksiz bölüm listesi toplanması azaltıldı. |
| **P007** | **1.0.1** | Ortak aramadaki eser doğrulaması hafifletildi; kimlik bilgisi almak için gereksiz bölüm listesi toplanması azaltıldı. |

P002 güncellemesi, ana uygulama deposunda ve eklenti deposunda aynı paket olarak sunulur. Bu yayında **R çözümleyici paketleri ve SDK değişmemiştir**.

Site bilgilerinin eksik olduğu kayıtlar kesin eşleşme olarak kabul edilmez. Bu güncellemeler bütün içeriklerin birleşeceği veya her kaynağın her zaman erişilebilir olacağı anlamına gelmez.
