# Eklenti geliştirme ve yayın kontrolü

1. Site ile çözümleyiciyi ayrı P/R paketleri olarak oluşturun. Mevcut kimliği adres değişikliğinde koruyun. Film Merkezi'nin kendi deposuna katkıda güncel imzalı indeks ve takip listesinden sıradaki boş kodu belirleyin; kaldırılmış kodları başka siteye vermeyin. Bağımsız depolar kendi kimliklerini yönetir.
2. Ana sayfa, katalog, arama, detay, sezon/bölüm, afiş, filtre ve varsa canlı yayın alanlarını gerçek sayfalarla inceleyin. Sitede bulunmayan bilgiyle ayrıştırıcının alamadığı bilgiyi ayırın.
3. Ham başlık, yıl, tür ve özgün başlığı koruyun; doğrulanmış kimlikleri ayrı aktarın. Ortak eser/bölüm birleştirmesini çekirdeğe bırakın. Farklı film ve dizileri karıştırmayın.
4. Liste afişlerinde sitenin küçük görüntüsünü kullanın. Detay için büyük afişi ayrı sağlayın. İptal, istek zaman sınırı, sayfalama ve eşzamanlılık bütçelerine uyun; aynı isteği gereksiz tekrarlamayın.
5. Yetişkin içerik etiketlerini ve açıklamalarını gizlemeden aktarın. Gerçek canlı yayınları `catalogSection: 'live'` / `isLive: true` ile bildirin; film/dizi kataloğuna katmayın.
6. Çözümleyicide güncel medya bağlantısını her oynatma oturumunda alın. Süreli imzalı URL'yi koda sabitlemeyin. CDN gruplarını yalnız ilgili çözümleyicide kullanın; paketleme bu gruplardan bağımsız imzalı ağ politikası üretir. Ortak dosyanın değiştirilmesi yayımlanmış paketi değiştirmez.
7. Runtime ES5 / Chromium 47 uyumlu olmalı. Paket kendi istemcisini/yükleyicisini kullanmalı; global ağ ve oynatıcı işlevlerini değiştirmemeli. TLS, yayıncı imzası ve dosya özeti denetimlerini koruyun.
8. İlgili ayrıştırıcı fixture kontrolleri, katalog/arama/detay ve her farklı kaynağın kısa oynatma kontrolünü Tizen 3'te yapın. Kaynak kaldırılmışsa aynı kaynakta başka örnek seçin. Emülatör ölçümü ile fiziksel TV görüntü/ses/senkron kabulünü ayrı yazın. Değişen alanın diğer Tizen profillerine etkisini kontrol edin.
9. `minAppVersion`, `minCoreVersion`, gereken yetenekler ve yayıncıya bağlı P/R sürüm aralığını doğru belirtin. Yeni projeler WGT 3.0.0 / çekirdek 2.2.0 ile başlar; mevcut eski projelerin uyumluluk bildirimini kanıt olmadan yükseltmeyin. Eski istemcilere uygun önceki sürümleri imzalı indekste saklayın.
10. Yayın onayıyla sürümü belirleyin; yayımlanmış aynı sürümü değiştirmeyin. İmzalı manifest, dosya özetleri ve indeksi doğrulayın. Özel anahtar, hesap, süreli medya URL'si veya ham tanı kaydını yayımlamayın. Depo yüklemesinden sonra gerçek indirilen dosyaları tekrar doğrulayın; proje takip kayıtlarını güncelleyin.

SDK sürümü eklenti sürümünü zorlamaz. Bir çözümleyici düzeltmesi yalnız ilgili P/R paketinin sürümünü artırabilir. WGT ve çekirdek gereksinimleri eklentinin manifestinde ayrıca tutulur.
