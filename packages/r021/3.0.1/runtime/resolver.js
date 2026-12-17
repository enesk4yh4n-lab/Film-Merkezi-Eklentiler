(function (root) {
  'use strict';
  var context = root.FilmPlugins.context(), I = root.InertPlayerData, C = root.CryptoJS;
  var base = 'https://dizipalizm.one', host = 'https://japierdolevid.com';
  var pagePath = /^\/(?:film\/[^/]+|(?:dizi|anime)\/[^/]+\/sezon-[1-9]\d*\/bolum-[1-9]\d*|anime\/.+-drakkar-series-\d+-s[1-9]\d*-b[1-9]\d*)\/?$/;
  function fail(stage, message) { var e = Error('R021: ' + message); e.stage = stage; return e; }
  function url(value, from, origin, pattern) { var u = I.publicUrl(value, from), p = u && new root.URL(u); return p && p.origin === origin && !p.port && !p.hash && pattern.test(p.pathname) ? u : ''; }
  function scalar(body, name) { var m = new RegExp('\\bvar\\s+' + name + '\\s*=\\s*').exec(body); if (!m) throw fail('decode', 'Oynatıcı oturum verisi bulunamadı.'); return I.literal(body, m.index + m[0].length).value; }
  // Decode only the four observed literal formats; never execute the site's scripts.
  function challenge(body) {
    var m = /\bvar (_[a-f0-9]+a)=atob\('([A-Za-z0-9+/=]{4,64})'\);var _[a-f0-9]+b=atob\('([A-Za-z0-9+/=]{4,64})'\)/.exec(body), value;
    if (m) value = root.atob(m[2]) + root.atob(m[3]);
    if (!value) {
      m = /\bvar _[a-f0-9]+a=\[([\d,]{1,100})\];var _[a-f0-9]+r='';[\s\S]{0,180}String.fromCharCode\([^;]+-(\d{1,3})\)/.exec(body);
      if (m) value = m[1].split(',').map(function (n) { return String.fromCharCode(Number(n) - Number(m[2])); }).join('');
    }
    if (!value) {
      m = /\bvar _[a-f0-9]+a=\[([\d,]{1,100})\];var _[a-f0-9]+b=\[([\d,]{1,100})\];/.exec(body);
      if (m) { var a = m[1].split(','), b = m[2].split(','); value = a.map(function (n, i) { return String.fromCharCode(Number(n) ^ Number(b[i % b.length])); }).join(''); }
    }
    if (!value) {
      m = /\bvar _[a-f0-9]+a='([a-f0-9]{8})';var _[a-f0-9]+b='([a-f0-9]{8})';var _[a-f0-9]+f=function\(s\)\{return s.split\(''\).reverse\(\).join\(''\)\}/.exec(body);
      if (m) value = m[1].split('').reverse().join('') + m[2].split('').reverse().join('');
    }
    if (!/^[a-f0-9]{16}$/.test(value || '')) throw fail('decode', 'Oynatıcı oturum biçimi desteklenmiyor.');
    return value;
  }
  function decrypt(data, iv, key) {
    if (typeof data !== 'string' || data.length > 1048576 || !/^[A-Za-z0-9+/=]+$/.test(data) || !/^[a-f0-9]{32}$/i.test(iv || '')) throw fail('decode', 'Oynatıcı yanıtının biçimi geçersiz.');
    try { return C.AES.decrypt(data, key, {iv: C.enc.Hex.parse(iv), padding: C.pad.Pkcs7}).toString(C.enc.Utf8); } catch (ignore) { throw fail('decode', 'Oynatıcı yanıtı çözümlenemedi.'); }
  }
  function json(value) { try { return JSON.parse(value); } catch (ignore) { throw fail('decode', 'Oynatıcı verisi okunamadı.'); } }
  function key(parts) { if (!parts.every(function (p) { return typeof p === 'string' && /^(?:[a-f0-9]{8}|[a-f0-9]{16})$/i.test(p) && p.length === parts[0].length; })) throw fail('decode', 'Oturum anahtarı geçersiz.'); return parts.join(''); }
  function unpack(data, answer) {
    if (!data || !data.s || typeof data.x !== 'string' || data.x.length > 128) throw fail('access', 'Oynatma sunucusu isteği reddetti.');
    var seed = key([data.p1, data.p2, data.p3, data.p4]);
    return root.FilmUpdateVerify.sha(seed + answer + data.x).then(function (hash) {
    var plain = json(decrypt(data.d, data.v, C.enc.Hex.parse(hash))), e = plain.encrypted_player_data;
    var html = e ? decrypt(e.ct, e.iv, C.enc.Hex.parse(key([e.k1, e.k2, e.k3, e.k4]))) : plain.processed_template;
    if (typeof html !== 'string' || html.length > 1048576) throw fail('decode', 'Oynatıcı içeriği eksik.');
    var start = /\bvar\s+EMBED\s*=\s*\{/.exec(html); if (!start) throw fail('unsupported', 'Bu oynatıcı biçimi desteklenmiyor.');
    var config = html.slice(start.index, start.index + 32768), src = /\bvideoSrc\s*:\s*/.exec(config);
    if (!src) throw fail('unavailable', 'Tam içerik kaynağı yok.');
    var asset = I.publicUrl(I.literal(config, src.index + src[0].length).value, host), media = asset && new root.URL(asset);
    if (!media || !/^cdn\d+\.blueflix\.top$/.test(media.hostname) || media.port || media.hash || !/^\/hls\/videos\/\d+\/master\.m3u8$/.test(media.pathname)) asset = '';
    if (!asset) throw fail('policy', 'Medya adresi izinli biçimde değil.');
    var mediaHost = media.origin;
    var subtitles = [], tracks = /\bsubtitles\s*:\s*(\[[^\r\n]{0,20000}\])/.exec(config);
    if (tracks) {
      var list = json(tracks[1]); if (!Array.isArray(list) || list.length > 32) throw fail('decode', 'Altyazı listesi geçersiz.');
      list.forEach(function (t, i) { if (!t) return; var u = url(t.src, asset, mediaHost, /\/subtitles\/[^/]+\.vtt$/); if (u && new root.URL(u).pathname.indexOf(new root.URL(asset).pathname.replace(/master\.m3u8$/, '')) === 0) subtitles.push({id: 'r021-sub-' + i, url: u, label: String(t.label || 'Altyazı').slice(0, 80), language: t.lang === 'tur' ? 'tr' : t.lang === 'eng' ? 'en' : '', format: 'vtt', referer: host + '/', packageKey: context.key}); });
    }
    return {url: asset, subtitles: subtitles};
    });
  }
  function Resolver() { this.client = context.createClient(); this.media = context.createClient({media: true}); this.generation = 0; this.wait = null; }
  Resolver.prototype.cancel = function () { this.generation++; this.client.cancel(); this.media.cancel(); if (this.wait) { clearTimeout(this.wait.timer); this.wait.reject(fail('cancel', 'İptal edildi.')); this.wait = null; } };
  Resolver.prototype.resolve = function (content, deadline, notify) {
    this.cancel(); var self = this, generation = this.generation, page = url(content.pageUrl, base, base, pagePath), options = [], out = [];
    if (!page) return Promise.reject(fail('page', 'Geçersiz film veya bölüm adresi.'));
    deadline = Math.min(deadline || Infinity, Date.now() + 30000);
    function check() { if (generation !== self.generation) { var e = fail('cancel', 'İptal edildi.'); e.cancelled = true; throw e; } if (Date.now() >= deadline) throw fail('timeout', 'Kaynak zaman aşımı.'); }
    function policy() { check(); return {deadline: deadline, timeoutMs: Math.min(7500, Math.max(1, deadline - Date.now())), byteLimit: 2097152}; }
    function get(client, address, ref) { return client.get(address, ref, {}, policy()).then(function (r) { check(); return r.body; }); }
    function publish() { out.options = options; if (notify) notify(out); }
    return get(self.client, page, base + '/').then(function (body) {
      var d = I.doc(body), player = d.querySelector('[data-pal-player]'), source = player && player.getAttribute('data-source');
      var frame = url(source, page, host, /^\/v\/[A-Za-z0-9_-]{6,64}$/);
      if (!frame) throw fail('unavailable', 'Sayfada kullanılabilir tam içerik kaynağı yok.');
      options = [{sourceId: 'r021-drakkar', label: 'Drakkar', status: 'pending', stage: 'embed'}]; publish();
      return get(self.client, frame, page).then(function (body) {
        var answer = challenge(body), ept = scalar(body, '_ept'), ws = scalar(body, '_ws');
        if (!/^[a-f0-9]{16,128}$/.test(ept) || !/^[a-f0-9]{16,128}$/.test(ws)) throw fail('decode', 'Oturum bilgisi geçersiz.');
        var pt = ept.split('').map(function (n, i) { return (parseInt(n, 16) ^ parseInt(answer.charAt(i % answer.length), 16)).toString(16); }).join('');
        // The real player waits at least 1.2 s before its session request. Keep this bounded and cancellable.
        return new Promise(function (resolve, reject) { check(); var wait = {reject: reject}; wait.timer = setTimeout(function () { if (self.wait === wait) self.wait = null; resolve(); }, 1500); self.wait = wait; }).then(function () { check(); return root.FilmUpdateVerify.sha(ws + answer); }).then(function (hash) {
          var nav = root.navigator || {}, screen = root.screen || {};
          var payload = {pt: pt, cr: answer, wc: hash.slice(0, 16), bs: {ts: Date.now(), sw: screen.width || 0, sh: screen.height || 0, plt: root.performance && root.performance.now ? Math.round(root.performance.now()) : 0, tz: new Date().getTimezoneOffset(), lang: nav.language || '', pl: nav.platform || '', ct: nav.hardwareConcurrency || 0, dm: screen.colorDepth || 0, td: nav.maxTouchPoints > 0 ? 1 : 0, cv: 1, wg: 0}};
          return self.client.post(frame + '/stream', JSON.stringify(payload), {'Content-Type': 'application/json', Referer: frame, Origin: host}, policy());
        }).then(function (r) { check(); return unpack(json(r.body), answer); }).then(function (asset) {
          return get(self.media, asset.url, frame).then(function (body) {
            if (!/^\s*#EXTM3U/.test(body)) throw fail('manifest', 'Geçerli HLS listesi alınamadı.');
            if (/SAMPLE-AES|KEYFORMAT="[^"]*(?:widevine|playready)/i.test(body)) throw fail('unsupported', 'Korumalı yayın desteklenmiyor.');
            out.push({id: 'r021-drakkar', label: 'Drakkar', url: asset.url, type: 'hls', referer: frame, packageKey: context.key, preferredEngine: 'html5', subtitles: asset.subtitles});
            options[0].status = 'ready'; options[0].stage = ''; publish(); return out;
          });
        });
      });
    }).catch(function (error) { if (generation !== self.generation) { error.cancelled = true; } if (options.length) { options[0].status = 'error'; options[0].stage = error.stage || 'network'; options[0].detail = root.PlayerCore.safeMessage(error.message); publish(); } error.sourceOptions = options; throw error; });
  };
  context.registerResolver({create: function () { return new Resolver(); }});
})(window);
