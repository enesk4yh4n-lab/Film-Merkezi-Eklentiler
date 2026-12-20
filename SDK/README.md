# Film Merkezi SDK 3.0.0

Tizen 3 / Chromium 47 için bağımsız **site** ve **çözümleyici** paketleri üretir. Yeni projeler WGT 3.0.0 / çekirdek 2.2.0 gerektirir. SDK sürümü, WGT ve eklenti sürümlerinden bağımsızdır; yeni örnek eklenti 1.0.0 ile başlar. Eski paket API'si desteklenmez.

## Başlangıç

Geliştirme bilgisayarında Node.js 20+ kullanın. ZIP'i açıp içindeki `SDK` klasörüne geçin; `npm ci` çalıştırın. Aşağıdaki komutlar SDK klasöründe çalıştırılır. TV'nin bilgisayara veya ek çalışma sunucusuna ihtiyacı yoktur.

```text
node cli.cjs init --project examples/r101 --id r101 --name R101 --type resolver
node cli.cjs init --project examples/p101 --id p101 --name P101 --type site --resolver-id r101
node cli.cjs pack --project examples/r101 --out my-repository --publisher "Independent publisher" --repository-id independent
node cli.cjs pack --project examples/p101 --out my-repository --publisher "Independent publisher" --repository-id independent
```

Örnek site kamuya açık test akışını sağlayan R101'e bağlıdır. `addon.json`, katalog verileri ve kodu kendi sitenize göre değiştirin. `PUBLISHER_FINGERPRINT` bağımlılık değeri paketlemede sizin yayıncı parmak izinize çevrilir. Başka yayıncıya bağımlılık için onun açık anahtar parmak izini yazın. Film Merkezi geliştiricisinin onayı veya özel anahtarı gerekmez.

RSA-2048 anahtarı ilk üretimde proje/depo dışında kullanıcı hesabının `.film-merkezi-sdk/` klasöründe oluşturulur; sonraki üretimlerde korunur. Kaybetmeyin, paylaşmayın. `keygen` ve `--key` komutları kullanılabilir. Mevcut deponun anahtarı yoksa yeni anahtarla üzerine yazılmaz.

## Paketler ve arayüzler

Bu projeye site eklerken [veri, performans ve kabul kontrol listesini](docs/EKLENTI_KABUL.md) uygulayın. Ham başlık/yıl/tür ile doğrulanmış kimlikleri ayırın; sitede bulunmayan bilgiyi tahmin etmeyin. Ortak eşleştirme kararını site paketinde tekrar yazmayın. Listeye eklenmiş alanların doğru doldurulduğu, gerçek sayfa ve fixture çıktısı karşılaştırılarak doğrulanır.

Tür, yıl, ülke, özgün ad, IMDb kimliği, açıklama ve afiş **her sitede araştırılır**. Bilginin başlıkta, kategori bağlantısında veya yapılandırılmış veride sunulması atlanma gerekçesi değildir. Siteye uygun ayrıştırmayla ortak alanlara aktarın; `sitede yok` ile `eklenti okuyamıyor` durumlarını ayırın. Alan envanteri ve kabul ayrıntıları [bilgi çıkarma kurallarındadır](docs/EKLENTI_KABUL.md#her-site-için-bilgi-çıkarma-kabulü).

Manifest ve depo biçimi v2'dir. Site `home/list/search/detail`, `cards/next` ve gerçek bölüm verilerini sunar. Çözümleyici `resolve/cancel` sunar. Bağımlılık yayıncı parmak izi, kimlik, minimum dahil/maksimum hariç sürümle belirtilir. Çözümleyicinin tek etkin sürümü bulunur; uyumsuz bağımlılık kurulumu durdurur.

`FilmPlugins.context()` modül yüklenirken alınır. Paket `context.createClient()` ile kendi istemcisini oluşturur. Site `context.createResolver('r101')` ile bildirilen bağımlılığı çağırır. Çözümleyici `context.registerResolver({create: function(context, log, now) { return {resolve: ..., cancel: ...}; }})` ile kaydolur. Medya kaynağının paket sahipliği korunur.

Özel HLS yükleyicisi gerekiyorsa `template/media-loader.js` örneğini resolver paketinin dosya/modül listesine ekleyin. `registerLoader` oturuma bağlı yükleyici kaydeder; kaynak `loaderId`, `loaderConfig` ve `playbackRequirements.customLoader` taşır. Global player/ağ işlevleri değiştirilmemelidir. Yeni codec, DRM veya native cihaz yetkisi eklenmez.

## Afiş boyutları

Çekirdek 2.1.4 ve sonrasında karttaki `poster` liste afişidir. İsteğe bağlı `posterLarge`, detay ve vitrinde kullanılır; bulunmazsa `poster` kullanılır. İki alanı da doğrudan indirilebilir, izinli HTTPS görsel adresi olarak sağlayın. Sitenin gerçekten sunduğu küçük görseli seçin; TV'de büyük resmi indirip küçültmek gereksiz indirme ve decode belleğini azaltmaz. P002 örneği liste için 360×540, büyük görünüm için 720×1080 sınırlarına oranı korunarak sığan CDN resimlerini kullanır. Bu alanı isteyen paket minimum çekirdek sürümünü 2.1.4 bildirmelidir. SDK araç sürümü değişmez.

## İsteğe bağlı canlı yayın kataloğu

Site kaydında `catalogSections: ['live']` bildiren sağlayıcı, `list({type: null, section: 'live'})` çağrısında kanal kartlarını döndürür. Her kartta kararlı `contentId`, `providerId`, `pageUrl`, kanal adı, `catalogSection: 'live'` ve `isLive: true` bulunur. Mevcut veri biçimi için `type: 'movie'` korunur; çekirdek canlı kanalları film/dizi kategorilerinden ayırır ve bir filmle birleştirmez. Kanal seçimi doğrudan oynatmayı açar. Çözümleyici güncel yayın bağlantısını oturumda edinir; HLS kaynağında `live: true` bildirir ve kendi imzalı ağ izinlerini kullanır. Canlı kanal için eski izleme konumu sorulmaz; mevcut ilk kapsamda sarma kapalıdır.

Gelişmiş CANLI tarayıcısında `liveKind: 'channel' | 'event'` isteğe bağlıdır. Yalnız site açıkça bir maç/etkinlik kaydı sunuyorsa `event` bildirin; başlıktan tahmin etmeyin. `liveCategory` gerçek kanal grubu/spor kategorisi, `liveSource` görünen kaynak adı ve `poster` ilgili kanal logosu için kullanılabilir. Bu alanlar yoksa eski eklentiler Kanallar sekmesinde görünmeye devam eder. Kanal üzerinde OK önizlemeyi, tekrar OK tam ekranı açar. Program rehberi yoksa program adı/saat üretilmez.

## İsteğe bağlı hazır katalog filtreleri

Çekirdek 2.1.5 ile site tanımı `supportsQuickFilters: true` bildirebilir. `options()` çıktısındaki `quickFilters` en fazla 32 kayıt içerir. Her kayıt `{id, label, types, query}` biçimindedir: örneğin `{id:'genre:action', label:'Aksiyon', types:['movie','series'], query:{filters:{genre:'action'}}}`. `query` sitenin gerçekten desteklediği `list(query, next, force)` sorgusudur; sunulmayan filtreyi bildirmeyin. Ortak listede yalnız o filtreyi destekleyen siteler sorgulanır. Destek bildirmeyen eski paketler için ek `options()` isteği yapılmaz.

Ortak kimlikler: `new`, `most-viewed`, `genre:action`, `genre:science-fiction`, `genre:comedy`, `genre:romance`. Diğer kimliklerde paket etiketi gösterilir. Bu kabiliyeti kullanan paketin minimum çekirdek sürümü 2.1.5 olmalıdır. Bu çalışma mevcut site paketlerini güncellemez.

GitHub keşfi için README'de `film-merkezi` ve `filmmerkezi-repository.json` bulunmalıdır. Keşif yayıncıya özel değildir; sonuç güven onayı veya otomatik kurulum sayılmaz. İşaret kullanmayan depo HTTPS adresiyle eklenebilir.

## Yayın ve güven

### Özel katalog bölümleri (çekirdek 2.1.8)

Site kaydı isteğe bağlı `catalogSections: ['animation', 'drama-short']` kabiliyetini bildirebilir. Yalnız gerçekten sunduğu bölümleri yazmalıdır. Çekirdek bu bölümlerde `list({section: 'animation'}, next)` veya `list({section: 'drama-short'}, next)` çağırır; mevcut `cards/next`, iptal ve sayfalama sözleşmesi değişmez. Animasyon bölümü film ve dizi döndürebilir.

Kart/detail üzerinde doğrulanmış `catalogSection`, `genres`, `identityCategories`, `catalogCategories` veya dizi için `productionCountries` kullanılabilir. Bölüm seçimi `type`, içerik kimliği ve bölüm sırasını değiştirmez. `drama-short` Kore/Asya ve kısa bölümlü dizilerdir; genel Dram türü değildir. Kategorisi öğrenilen kayıt normal Film/Dizi görünümünden ayrılır. Başlıktan veya kısa toplam süreden kategori tahmini yapılmaz. Ayrı liste sunmayan bir sitede önceden öğrenilmiş kayıtlar ek ağ isteği olmadan gösterilebilir.

Paketleme `filmmerkezi-repository.json`, `.sig`, imzalı manifestler ve dosya özetlerini üretir. README'ye keşif işareti eklenir; alt klasöre yayın için `--github-root <depo-kökü>` kullanın. Komut GitHub'a yükleme yapmaz.

Kullanıcı **Güncelleme Merkezi → Eklenti depoları** üzerinden HTTPS adresini ekler veya GitHub'da arar. Hazır/resmî depo yoktur. Site seçildiğinde çözümleyiciler kurulum özetinde gösterilir. Kullanıcı eklemedikçe başka depo aranmaz/eklenmez.

Yalnız gereken HTTPS kökenlerini `origins` alanında bildirin. TLS, imza ve ağ izinleri korunur. Paket 4 MiB, dosya 1 MiB ve paket izin belgesi 128 kökenle sınırlıdır. WGT 3.0.0 depo indeksi 1 MiB ve 512 güncel paket kaydına kadar okunur; önceki uyumlu sürümler için en fazla 128 alternatif saklanır. Etkin depolama ve ağ bütçelerini çekirdek belirler. Runtime ES5 olmalıdır. Yayımlanan sürümler değişmezdir; değişiklik için sürüm artırın.

Video CDN izinleri, tek çözümleyicinin kullandığı gruplar dahil, ortak bir JSON dosyasında tutulabilir. Çözümleyicinin `addon.json` dosyasında `cdnRegistry` bu dosyanın göreli yolunu, `origins` içindeki `@cdn/rapidrame` gibi bir değer de gereken grubu belirtir. Grup, HTTPS kökenlerinden oluşan bir dizidir. SDK paketleme sırasında yalnız seçilen grupları diğer izinlerle birleştirip paketin `network-policy.txt` dosyasını imzalar. Site ve katalog kökenleri normal `origins` girdileri olarak kalır. Bir grubun izinleri değişirse onu kullanan yayımlanmış paketler yeni sürüm numarasıyla üretilir.

Eklentiler JavaScript sandbox'ı değildir; uygulama yetkileriyle çalışırlar. İmza içerik lisansı veya zararsızlık garantisi değildir. Platform metin taşımalarında yönlendirme görünürlüğü native TLS yolundan daha sınırlıdır. Ayrıntılı sözleşme [kabul ve yayın kılavuzunda](docs/EKLENTI_KABUL.md) belirtilir.

Grafik geliştirme aracı planlanmaktadır, henüz yayımlanmamıştır. `npm test` bağımsız yayıncı, anahtarın korunması, paketleme ve bozuk imza kontrollerini çalıştırır.

### WGT 3.0.0 DNS desenleri

Yayımlanmış WGT 3.0.0 çoklu `{n}`, `{n:2-4}`, `{hex:14-14}`, `{a:1-32}`, `{label:1-32}` ve `{com|net|org}` desenlerini destekler. Değişkenler farklı alt alanlarda veya etiket içinde kullanılabilir. Son uzantı açıkça sayılır; sınırsız uzantı jokeri yoktur. SDK bu desenleri kullanan pakete otomatik `dns-patterns-v2` gereksinimi ekler; eski WGT paketi çalıştırmadan ayırır. Yeni desen kullanan paketler desteklemeyen WGT için seçilmez; eski istemciler için uyumlu önceki paketleri indekste koruyun. Tam sözleşme: [DNS izin desenleri](docs/DNS_IZIN_DESENLERI.md).

Ortak CDN dosyasını paketlerden bağımsız güncelleme işi askıdadır. Buradaki desen desteği, mevcut imzalı P/R paket düzenini değiştirmez. Kullanıcı IPTV ağ bağlamı da eklenti izinlerini genişletmez.
