# Film Merkezi Eklentiler

Kullanıcının seçerek kurduğu site ve çözümleyici paketleri. Depo eklemek paketleri kendiliğinden kurmaz.

## Son güncelleme

**31 Aralık 2026**: **R002 3.0.1**, **R011/R020 3.0.2**, **L001 3.0.3** yayımlandı. Canlı CDN yönlendirmesi, gereken istek başlıkları ve içerik kullanılamama açıklamaları güncellendi. İmzalı indeks **318**; 17 etkin site ve 22 kaldırma kaydı korunur. Çekirdek **2.4.3**, WGT **3.0.0** ve SDK değişmedi. [Sürüm notları](CHANGELOG.md).

| Site | Sürüm | Çözümleyici | Sürüm |
|---|---|---|---|
| C001 | 3.0.2 | L001 | 3.0.3 |
| C002 | 3.0.0 | L002 | 3.0.0 |
| P002 | 3.0.0 | R002 | 3.0.1 |
| P003 | 3.0.0 | R003 | 3.0.0 |
| P005 | 3.0.0 | R005 | 3.0.0 |
| P006 | 3.0.0 | R006 | 3.0.0 |
| P007 | 3.0.1 | R007 | 3.0.0 |
| P008 | 3.0.1 | R008 | 3.0.2 |
| P009 | 3.0.0 | R009 | 3.0.0 |
| P011 | 3.0.0 | R011 | 3.0.2 |
| P012 | 3.0.0 | R012 | 3.0.0 |
| P014 | 3.0.4 | R014 | 3.0.0 |
| P015 | 3.0.1 | R015 | 3.0.1 |
| P019 | 3.0.2 | R019 | 3.0.0 |
| P020 | 3.0.0 | R020 | 3.0.2 |
| P021 | 3.0.1 | R021 | 3.0.1 |
| P024 | 3.0.0 | R024 | 3.0.0 |

Güncel paketler **WGT 3.0.0** gerektirir. Yeni dublaj kategorileri için çekirdek **2.4.0** gerekir; diğer paketlerin en düşük çekirdek sürümü kendi manifestindedir. Önce çekirdeği, ardından eklentileri güncelleyin. Eski WGT ve çekirdekler için uyumlu önceki paketler indekste korunur.

**Yeni C002/L002 için çekirdek 2.3.3 veya üzeri gereklidir.** Önce uygulama içinden çekirdeği güncelleyin; diğer paketlerin gereksinimleri ve sürümleri değişmedi.

## Kurulum

Film Merkezi'nde **Güncelleme Merkezi → Depo ekle → GitHub'da depo ara** yoluyla **Film-Merkezi-Eklentiler** aratın. Depoyu inceleyip ekleyin; istediğiniz siteyi seçtiğinizde gerekli çözümleyici kurulum planına alınır.

Güncel indeks: [filmmerkezi-repository.json](filmmerkezi-repository.json). Güncel uygulamayı [v3.0.0 Release](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi/releases/tag/v3.0.0) sayfasından kurabilirsiniz.

Erişim koşulları değişebilir. Paketler sitelerle resmî ortaklık veya içerik/erişim hakkı iddia etmez.

[Ekran görüntülü kılavuz](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi/blob/main/docs/DEPO_EKLEME.md) · [Uygulama ve sürüm notları](https://github.com/enesk4yh4n-lab/TizenTV-Film-Merkezi) · [Lisanslar](THIRD_PARTY_NOTICES.md)

<!-- film-merkezi-repository: filmmerkezi-repository.json -->

## SDK 3.0.0

[Geliştirme kılavuzu](SDK/README.md) · [SDK ZIP](Film-Merkezi-SDK-3.0.0.zip) · [SHA-256](SDK-SHA256SUMS.txt)

SDK; WGT 3.0.0 / çekirdek 2.2.0 gereksinimleri, güncel DNS desenleri ve P/R paket üretimiyle uyumludur. [SDK sürüm notları](SDK/CHANGELOG.md). Video CDN gruplarının kullanımı [SDK kılavuzunda](SDK/README.md) açıklanır. Çekirdek güncellemeleri ana uygulama deposundadır.

<!-- film-merkezi-discovery:start -->
## Film Merkezi repository

Repository index: `filmmerkezi-repository.json`. Find this repository in Film Merkezi using its name or GitHub username, or add its HTTPS address.

<!-- film-merkezi-repository: filmmerkezi-repository.json -->
<!-- film-merkezi-discovery:end -->
