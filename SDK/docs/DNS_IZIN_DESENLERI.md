# Yeni WGT için DNS izin desenleri

Desen altyapısı WGT **3.0.0** ile yayımlandı. Etkin eklentiler 3.0.0 yayınıyla bu desenlere geçirildi; ortak CDN listesinin bağımsız güncellenmesi askıdadır. Bu desenler paketlerin imzalı `network-policy.txt` belgelerinde kullanılır.

| Sözdizimi | Anlam |
| --- | --- |
| `{n}` | Eski kuralla aynı: 1–6 rakam |
| `{n:2-4}` | 2–4 rakam |
| `{hex:14-14}` | Tam 14 küçük onaltılık karakter |
| `{a:1-32}` | 1–32 küçük harf veya rakam |
| `{label:1-32}` | 1–32 küçük harf, rakam veya tire; gerçek DNS etiketi tireyle başlayamaz/bitemez |
| `{com|net|org}` | Açıkça sayılmış seçeneklerden biri |
| `*.example.com` | Mevcut alt alan kuralı; kök alanı kapsamaz |

Örnekler: `ok{n}-{n}.vkuser.net`, `delta.{hex:14-14}.click`, `cdn.{a:2-8}.video.{label:1-8}.edge.{com|net|org}`. Birden fazla etiketin içinde veya ortasında değişken kullanılabilir. Desen başına en fazla sekiz değişken, seçenek grubunda en fazla 16 seçenek vardır. Her değişken en fazla 63 karakterle sınırlıdır; gerçek host 253 karakteri ve etiket 63 karakteri aşamaz.

Son uzantıda sınırsız değişken/joker kullanılmaz; uzantılar açıkça sayılır. Ham düzenli ifade çalıştırılmaz. Eşleştirme konum kümeleriyle adım adım yapılır; değişken uzunlukları düzenli ifade geri izleme zinciri oluşturmaz. Alan adı sınırı, yönlendirme hedefi, HTTPS sertifika/hostname ve paket sahipliği kontrolleri korunur.

Seçenek grubunun her öğesi harfle başlamalıdır. Örneğin `1071{media|play}` geçerlidir; `{1071media|1071play}` geçersizdir. `s1q2105.com` ve `97bf1.com` gibi ana alanlar tek rakamla başlayan seçenek grubu yerine iki ayrı desende tutulur.

SDK yeni desen kullanan pakete `dns-patterns-v2` yetenek gereksinimini otomatik ekler. Eski WGT, desteklemediği paketi çalıştırmadan uyumluluk mesajıyla ayırır. Eski tek `{n}` ve sabit alan kuralları aynı kalır. Yetenek WGT 3.0.0 yapılandırmasında mevcuttur.

