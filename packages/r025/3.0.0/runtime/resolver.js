/* R025: package-local inert catalog data; remote scripts are never executed. */
(function (shared) {
  'use strict';
  var context = shared.FilmPlugins.context(), window = {};
  ['URL','CatalogUtils','CatalogClient','CatalogSearch','SitePayload','ContentIdentity','PlayerCore','InertPlayerData','SourceProgress','SiteRegistry'].forEach(function (key) { window[key] = shared[key]; });
  // Chromium 47 exposes URL without URLSearchParams. Keep this adapter private.
  window.URL = function (value, base) {
    var u = base === undefined ? new shared.URL(value) : new shared.URL(value, base);
    if (!u.searchParams) {
      function pairs() { return u.search.slice(1).split('&').filter(function (s) { return !!s; }).map(function (s) { var at = s.indexOf('='); return [decodeURIComponent((at < 0 ? s : s.slice(0, at)).replace(/\+/g, ' ')), decodeURIComponent((at < 0 ? '' : s.slice(at + 1)).replace(/\+/g, ' '))]; }); }
      u.searchParams = {
        get: function (key) { var p = pairs(); for (var i = 0; i < p.length; i++) if (p[i][0] === key) return p[i][1]; return null; },
        has: function (key) { return this.get(key) !== null; },
        set: function (key, value) { var p = pairs().filter(function (x) { return x[0] !== key; }); p.push([String(key), String(value)]); u.search = '?' + p.map(function (x) { return encodeURIComponent(x[0]) + '=' + encodeURIComponent(x[1]); }).join('&'); }
      };
    }
    return u;
  };
  window.ChainNetwork = { createClient: function (options) { return context.createClient(options); } };
/* Public guest player metadata; no remote scripts or account data. */
(function (root) {
  'use strict';
  var I = root.InertPlayerData;
  function fail(stage, message) { var e = new Error('YouTube: ' + message); e.stage = stage; return e; }
  function mediaUrl(value) {
    var url = I.publicUrl(value);
    return url && /(^|\.)googlevideo\.com$/.test(new root.URL(url).hostname) ? url : '';
  }
  function visitor(body) {
    var found = /"VISITOR_DATA"\s*:\s*("(?:\\.|[^"\\])*")/.exec(body) || /"visitorData"\s*:\s*("(?:\\.|[^"\\])*")/.exec(body), value;
    if (!found) throw fail('session', 'Anonim oynatıcı bilgisi bulunamadı.');
    try { value = JSON.parse(found[1]); } catch (ignore) { throw fail('session', 'Anonim oynatıcı bilgisi okunamadı.'); }
    if (typeof value !== 'string' || !/^[A-Za-z0-9_+/=%-]{1,2048}$/.test(value)) throw fail('session', 'Geçersiz anonim oynatıcı bilgisi.');
    return value;
  }
  function closeConnection(url) {
    var path = new root.URL(url).pathname, fields = /\/(?:sparams|lsparams)\/([^/]+)/g, found;
    while ((found = fields.exec(path))) {
      var names; try { names = decodeURIComponent(found[1]).split(','); } catch (ignore) { throw fail('decode', 'HLS aktarım bilgisi okunamadı.'); }
      if (names.indexOf('keepalive') >= 0) return url;
    }
    return url.replace(/\/keepalive\/yes(?=\/|$)/g, '/keepalive/no');
  }
  function choose(data, id) {
    if (!data) throw fail('decode', 'YouTube yanıtı yok.');
    var status = data.playabilityStatus || {};
    if (status.status !== 'OK') throw fail(status.status === 'LOGIN_REQUIRED' ? 'auth' : 'access', status.reason || 'Video bu istemcide kullanılamıyor.');
    if (!data.videoDetails || data.videoDetails.videoId !== id) throw fail('decode', 'YouTube video kimliği uyuşmuyor.');
    var streaming = data.streamingData || {};
    var direct = (streaming.formats || []).filter(function (f) {
      return mediaUrl(f.url) && !f.signatureCipher && !f.cipher && (!f.drmFamilies || !f.drmFamilies.length) &&
        /^video\/mp4; codecs="avc1\.[a-f0-9]+,\s*mp4a\.40\.2"$/i.test(f.mimeType) && f.height > 0 && f.height <= 1080;
    }).sort(function (a, b) { return Math.abs(a.height - 720) - Math.abs(b.height - 720); });
    if (direct.length) return { url: mediaUrl(direct[0].url), type: 'mp4', referer: '', youtubeId: id, packageKey: context.key, preferredEngine: 'avplay', mp4Verified: false, engineSupport: { html5: 'unverified', avplay: 'candidate' }, subtitles: [] };
    var hls = mediaUrl(streaming.hlsManifestUrl);
    if (hls) return { url: closeConnection(hls), type: 'hls', referer: '', youtubeId: id, packageKey: context.key, preferredEngine: 'avplay', subtitles: [] };
    throw fail('unsupported', 'Bu video doğrudan MP4/HLS sunmuyor. Ayrı ses/video akışının mevcut TV ağ bileşeninde oynatılması doğrulanamadı; varsa başka kaynak seçin.');
  }
  root.YoutubeSource = { createTask: function (id, deadline) {
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return { promise: Promise.reject(fail('decode', 'Geçersiz video kimliği.')), cancel: function () {} };
    var client = context.createClient(), cancelled = false;
    function check() { if (cancelled) throw fail('cancel', 'İptal edildi.'); if (Date.now() >= deadline) throw fail('timeout', 'Ortak kaynak süresi doldu.'); }
    function policy() { check(); return { deadline: deadline, timeoutMs: Math.min(30000, Math.max(1, deadline - Date.now())) }; }
    return { promise: client.get('https://www.youtube.com/embed/' + id + '?hl=tr', '', {}, policy()).then(function (page) {
      check();
      var data = { context: { client: { clientName: 'VISIONOS', clientVersion: '1.02', deviceMake: 'Apple', deviceModel: 'RealityDevice17,1', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', osName: 'visionOS', osVersion: '26.5.23O471', hl: 'tr', gl: 'TR', timeZone: 'UTC', utcOffsetMinutes: 0, visitorData: visitor(page.body) } }, videoId: id, contentCheckOk: true, racyCheckOk: true };
      return client.post('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', JSON.stringify(data), { 'Content-Type': 'application/json' }, policy());
    }).then(function (r) { check(); var value; try { value = JSON.parse(r.body); } catch (ignore) { throw fail('decode', 'YouTube JSON yanıtı okunamadı.'); } return choose(value, id); }).then(function (source) {
      if (source.type !== 'hls' || !root.R025YoutubeHls) return source;
      return client.get(source.url, '', {}, policy()).then(function (master) { check(); return root.R025YoutubeHls.prepare(source, master.body); });
    }), cancel: function () { cancelled = true; client.cancel(); } };
  } };
  root.R025YoutubeData = { choose: choose, visitor: visitor, closeConnection: closeConnection };
})(window);

/* Session-owned HLS adapter. Long remote URIs are compacted without persisting tokens. */
(function (root) {
  'use strict';
  var prefix = 'https://www.youtube.com/film-merkezi-r025/hls/', start = prefix + 'master.m3u8';
  function fail(message) { var e = new Error('YouTube HLS: ' + message); e.stage = 'manifest'; return e; }
  function url(value, base) {
    var result = root.InertPlayerData.publicUrl(value, base);
    if (!result || !/(^|\.)googlevideo\.com$/.test(new root.URL(result).hostname)) throw fail('İzinli medya adresi bulunamadı.');
    return root.R025YoutubeData.closeConnection(result);
  }
  function attributes(line) { var out = {}, re = /(?:^|,)([A-Z0-9-]+)=("[^"]*"|[^,]*)/g, m; while ((m = re.exec(line))) out[m[1]] = m[2].charAt(0) === '"' ? m[2].slice(1, -1) : m[2]; return out; }
  function filter(text, base, alias) {
    if (!/^\s*#EXTM3U/.test(text) || /#EXT-X-SESSION-KEY|SAMPLE-AES|KEYFORMAT=/i.test(text)) throw fail('Desteklenen açık HLS listesi bulunamadı.');
    var lines = text.split(/\r?\n/), audio = [], variants = [], groups = {}, out = ['#EXTM3U', '#EXT-X-VERSION:6'];
    lines.forEach(function (line, i) {
      if (line.indexOf('#EXT-X-MEDIA:') === 0) { var a = attributes(line.slice(13)); if (a.TYPE === 'AUDIO' && a.URI && a['GROUP-ID']) audio.push({ group: a['GROUP-ID'], line: line, uri: a.URI }); }
      if (line.indexOf('#EXT-X-STREAM-INF:') !== 0) return;
      var attrs = attributes(line.slice(18)), size = /^(\d+)x(\d+)$/.exec(attrs.RESOLUTION || ''), codec = attrs.CODECS || '';
      if (!/^avc1\.[a-f0-9]+,mp4a\.40\.2$/i.test(codec.replace(/\s/g, '')) || !size || Number(size[2]) > 720 || Number(attrs['FRAME-RATE'] || 0) > 30 || !lines[i + 1] || lines[i + 1].charAt(0) === '#') return;
      if (attrs.AUDIO) groups[attrs.AUDIO] = true;
      variants.push(line.replace(/,SUBTITLES="[^"]*"|,CLOSED-CAPTIONS="[^"]*"/g, ''), alias(url(lines[i + 1].trim(), base)));
    });
    if (!variants.length) throw fail('H.264/AAC yayın bulunamadı.');
    Object.keys(groups).forEach(function (group) { if (!audio.some(function (a) { return a.group === group; })) throw fail('Ses grubu bulunamadı.'); });
    audio.forEach(function (a) { if (groups[a.group]) out.push(a.line.replace(/URI="[^"]*"/, 'URI="' + alias(url(a.uri, base)) + '"')); });
    return out.concat(variants).join('\n') + '\n';
  }
  function textBytes(data) {
    if (!(data instanceof ArrayBuffer) || data.byteLength > 8388608) throw fail('Yayın listesi boyut sınırı.');
    var bytes = new Uint8Array(data), chunks = [], i;
    for (i = 0; i < bytes.length; i += 8192) chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, Math.min(i + 8192, bytes.length))));
    return chunks.join('');
  }
  context.registerLoader('youtube-hls', function (session) {
    var closed = false, heads = [], entries = [], lookup = {}, memory = 0, pending = [];
    function alias(real) {
      real = url(real); var at = real.length;
      ['/sq/', '/govp/', '/goap/', '/begin/'].forEach(function (marker) { var n = real.indexOf(marker); if (n >= 0 && n < at) at = n; });
      if (at === real.length) at = -1;
      var head = at >= 0 ? real.slice(0, at) : '', tail = at >= 0 ? real.slice(at) : real, h = head ? heads.indexOf(head) : -1;
      if (head && h < 0) { if (heads.length >= 64) throw fail('Yayın köken dizini sınırı.'); h = heads.length; heads.push(head); memory += head.length * 2; }
      var key = h + ':' + tail;
      if (Object.prototype.hasOwnProperty.call(lookup, key)) return prefix + 'u/' + lookup[key];
      memory += key.length * 4;
      if (entries.length >= 16000 || memory > 4194304) throw fail('Oturum yayın dizini sınırı.');
      var id = entries.length; entries.push({ head: h, tail: tail }); lookup[key] = id; return prefix + 'u/' + id;
    }
    function rewrite(text, base) {
      if (!/^\s*#EXTM3U/.test(text) || /SAMPLE-AES|KEYFORMAT=/i.test(text)) throw fail('Geçersiz medya listesi.');
      return text.split(/\r?\n/).map(function (line) {
        if (!line || line.charAt(0) === '#') return line.replace(/URI="([^"]+)"/g, function (match, value) { return 'URI="' + alias(url(value, base)) + '"'; });
        return alias(url(line.trim(), base));
      }).join('\n');
    }
    function track(task, transform) {
      pending.push(task);
      function remove() { var i = pending.indexOf(task); if (i >= 0) pending.splice(i, 1); }
      return { promise: task.promise.then(function (response) { remove(); if (closed) throw fail('Oturum kapalı.'); return transform ? transform(response) : response; }, function (e) { remove(); throw e; }), cancel: task.cancel };
    }
    return {
      load: function (requestUrl, options) {
        if (closed) throw fail('Oturum kapalı.');
        var master = requestUrl === start, real = master ? url(session.config.master) : requestUrl, m = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 'u/(\\d+)$').exec(requestUrl);
        if (m) { var entry = entries[Number(m[1])]; if (!entry) throw fail('Medya bağlantısı artık geçerli değil.'); real = (entry.head < 0 ? '' : heads[entry.head]) + entry.tail; }
        else if (!master && requestUrl.indexOf(prefix) === 0) throw fail('Bilinmeyen oturum bağlantısı.');
        real = url(real);
        if (options.binary) return track(session.request(real, options));
        var copy = {}; Object.keys(options).forEach(function (key) { copy[key] = options[key]; }); copy.binary = true; copy.byteLimit = 8388608; copy.kind = 'playlist'; copy.referer = '';
        return track(session.request(real, copy), function (r) { var text = textBytes(r.data); return { data: master ? filter(text, real, alias) : rewrite(text, real), status: r.status, code: r.code, url: requestUrl }; });
      },
      destroy: function () { if (closed) return; closed = true; pending.slice().forEach(function (t) { try { t.cancel(); } catch (ignore) {} }); pending = []; entries = []; heads = []; lookup = {}; memory = 0; }
    };
  });
  root.R025YoutubeHls = {
    prepare: function (source, master) {
      var filtered = filter(master, source.url, function (v) { return v; });
      // The tested legacy AVPlay path stalls on these separate-audio masters.
      if (!/#EXT-X-MEDIA:[^\r\n]*TYPE=AUDIO/.test(master)) return source;
      source.loaderId = 'youtube-hls'; source.loaderConfig = { master: source.url }; source.url = start; source.preferredEngine = 'html5'; source.playbackRequirements = { customLoader: true, requiredHeaders: [] };
      var platform = shared.navigator && shared.navigator.userAgent || '';
      if (/\bTizen 7\.0(?:[; )]|$)/i.test(platform) && /^#EXT-X-STREAM-INF:.*\bRESOLUTION=\d+x360(?:,|$)/m.test(filtered)) {
        source.browserSplitAudio = true;
        source.browserSplitAudioHeight = 360;
      }
      return source;
    }, filter: filter
  };
})(window);

(function (root) {
  'use strict';
  var U = root.CatalogUtils, id = 'p025', base = 'https://sinetopya.com';
  function fail(stage, message) { var e = new Error('P025 · ' + message); e.stage = stage; return e; }
  function networkError(e) {
    if (e && !e.cancelled && /HTTP\s*403\b/i.test(e.message || '')) {
      var blocked = fail('access', 'Site erişimi engellendi (HTTP 403). Tarayıcıda istenen insan doğrulaması TV ağ istemcisinde tamamlanamıyor.');
      blocked.code = 403; return blocked;
    }
    return e;
  }
  function safe(value, page) {
    try {
      var u = new root.URL(value, page || base + '/club');
      return u.origin === base && !u.username && !u.password &&
        /^\/club(?:\/|$)/.test(u.pathname) ? u.href : '';
    } catch (ignore) { return ''; }
  }
  function route(value) {
    var url = safe(value), u = url && new root.URL(url),
      m = u && /^\/club\/(film|dizi)\/(\d+)-([^/]+)(?:\/sezon\/(\d+))?\/?$/.exec(u.pathname);
    return m ? { url: url, type: m[1] === 'film' ? 'movie' : 'series', key: m[2],
      path: '/club/' + m[1] + '/' + m[2] + '-' + m[3], season: Number(m[4] || 1) } : null;
  }
  function contentId(r) { return id + ':' + r.type + ':' + r.key; }
  function clubPath(value, page) {
    if (/^\/(?:\?|$)/.test(value || '')) value = '/club' + value.slice(1);
    else if (/^\/(?:film|dizi|ara)(?:\/|\?)/.test(value || '')) value = '/club' + value;
    return safe(value, page);
  }
  function poster(value) {
    var m = /^\/t\/p\/poster\/(\w+\.(?:jpg|png))$/.exec(value || '');
    if (m) return 'https://image.tmdb.org/t/p/w342/' + m[1];
    try { var u = new root.URL(value); return u.origin === 'https://image.tmdb.org' ? u.href.replace(/\/t\/p\/(?:original|w[0-9]+)\//, '/t/p/w342/') : ''; }
    catch (ignore) { return ''; }
  }
  function records(body) {
    if (typeof body !== 'string' || body.length > 2097152) throw fail('decode', 'Yanıt boyut sınırını aşıyor.');
    if (/cf-chl-|challenge-platform|Just a moment|Güvenlik doğrulaması yapılıyor/.test(body))
      throw fail('access', 'Site insan doğrulaması istiyor; TV erişimi engellendi.');
    var wire = '', values = [], map = {}, re = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi, m;
    while ((m = re.exec(body))) {
      var match = /^\s*self\.__next_f\.push\((\[[\s\S]*\])\);?\s*$/.exec(m[1]);
      if (match) try { var chunk = JSON.parse(match[1]); if (chunk[0] === 1 && typeof chunk[1] === 'string') wire += chunk[1]; } catch (ignore) {}
    }
    // Text records are byte-counted and can end immediately before the next
    // JSON record. Splitting only on newlines loses valid series data.
    var at = 0;
    while (at < wire.length) {
      if (wire.charAt(at) === '\n' || wire.charAt(at) === '\r') { at++; continue; }
      var head = /^([a-f0-9]*):/.exec(wire.slice(at, at + 40)), end, raw;
      if (!head) throw fail('decode', 'Akış veri kaydı okunamadı.');
      at += head[0].length;
      if (wire.charAt(at) === 'T') {
        var header = /^T([a-f0-9]{1,8}),/.exec(wire.slice(at, at + 12)), bytes = 0, start, size;
        if (!header) throw fail('decode', 'Metin veri kaydı okunamadı.');
        size = parseInt(header[1], 16); at += header[0].length; start = at;
        if (size > 2097152) throw fail('decode', 'Metin veri kaydı boyut sınırını aşıyor.');
        while (at < wire.length && bytes < size) {
          var ch = wire.charCodeAt(at++);
          if (ch < 128) bytes++;
          else if (ch < 2048) bytes += 2;
          else if (ch >= 55296 && ch <= 56319 && wire.charCodeAt(at) >= 56320 && wire.charCodeAt(at) <= 57343) { bytes += 4; at++; }
          else bytes += 3;
        }
        if (bytes !== size) throw fail('decode', 'Metin veri kaydı eksik veya bozuk.');
        map[head[1]] = wire.slice(start, at);
      } else {
        end = wire.indexOf('\n', at); if (end < 0) end = wire.length;
        raw = wire.slice(at, end); at = end;
        if (/^[\[{\"]/.test(raw)) try {
          var value = JSON.parse(raw); map[head[1]] = value; values.push(value);
        } catch (ignore) {}
      }
    }
    // Flight references are data paths, never JavaScript. Resolve only known JSON
    // records and own properties, with a depth cap; module/import records stay inert.
    values.ref = function (value, depth) {
      var ref = typeof value === 'string' && /^\$L?([a-f0-9]+)(?::([a-zA-Z0-9_:-]+))?$/.exec(value);
      if (!ref || (depth || 0) > 30 || !Object.prototype.hasOwnProperty.call(map, ref[1])) return value;
      var v = map[ref[1]], parts = ref[2] ? ref[2].split(':') : [];
      for (var i = 0; i < parts.length; i++) {
        v = values.ref(v, (depth || 0) + 1);
        if (parts[i] === 'props' && Array.isArray(v) && v[0] === '$') v = v[3];
        else if (v && typeof v === 'object' && Object.prototype.hasOwnProperty.call(v, parts[i])) v = v[parts[i]];
        else return null;
      }
      return typeof v === 'string' && v !== value ? values.ref(v, (depth || 0) + 1) : v;
    };
    return values;
  }
  function walk(value, visit) { root.SitePayload.walk(value, visit); }
  function resolvedWalk(value, data, visit) {
    var count = 0, seen = {};
    function next(v, depth) {
      if (depth > 60 || ++count > 60000) return;
      if (typeof v === 'string' && /^\$L?[a-f0-9]+(?::|$)/.test(v)) {
        if (seen[v]) return;
        seen[v] = true; v = data.ref(v);
      }
      if (!v || typeof v !== 'object') return;
      visit(v);
      Object.keys(v).forEach(function (k) { next(v[k], depth + 1); });
    }
    next(value, 0);
  }
  function list(body, page) {
    var data = records(body), cards = [], seen = {}, next = null, recognized = false, grid = null;
    walk(data, function (v) { if (!grid && !Array.isArray(v) && typeof v.open === 'number' && typeof v.total === 'number' && v.children) grid = v; });
    // The server sends cumulative pages plus ten hidden look-ahead cards.
    // Return only the advertised current page, not the already loaded prefix.
    var size = grid && grid.size > 0 && grid.size <= 200 ? grid.size : 60,
      start = grid && Number(new root.URL(page).searchParams.get('sayfa') || 1) > 1 ? Math.max(0, grid.open - size) : 0,
      visible = grid && Array.isArray(grid.children) && grid.open >= 0 && grid.open % 1 === 0
        ? grid.children.slice(start, Math.min(grid.open, start + size)) : grid || data;
    resolvedWalk(visible, data, function (v) {
      if (Array.isArray(v)) return;
      if (v.more && typeof v.more.href === 'string') {
        var n = clubPath(v.more.href, page), current = new root.URL(page), target = n && new root.URL(n);
        if (target && target.pathname === current.pathname && target.searchParams.get('sayfa') &&
            Number(target.searchParams.get('sayfa')) > Number(current.searchParams.get('sayfa') || 1)) {
          // The site can omit unchanged filters from its continuation link.
          ['yapim', 'tur', 'dil', 'sirala', 'q', 'bolum', 'donem'].forEach(function (key) {
            if (current.searchParams.has(key) && !target.searchParams.has(key))
              target.searchParams.set(key, current.searchParams.get(key));
          });
          next = { url: target.href };
        }
      }
      if (!v.href || !/(?:^|\s)\S+_card(?:\s|$)/.test(v.className || '')) return;
      var url = clubPath(v.href, page), r = route(url), info = null, meta = '';
      if (!r || seen[contentId(r)]) return;
      resolvedWalk(v.children, data, function (child) {
        if (Array.isArray(child)) return;
        if (!info && typeof child.title === 'string' && typeof child.src === 'string') info = child;
        if (/_meta(?:\s|$)/.test(child.className || '') && typeof child.children === 'string') meta = child.children;
      });
      if (!info || !U.clean(info.title)) return;
      seen[contentId(r)] = true;
      cards.push({ contentId: contentId(r), providerId: id, type: r.type, pageUrl: base + r.path,
        title: U.clean(info.title), rawTitle: U.clean(info.title), poster: poster(info.src),
        year: Number(info.year) || null, imdb: null, language: '', catalogMeta: U.clean(meta) });
    });
    if (grid && grid.more && typeof grid.more.href === 'string') {
      var continuation = clubPath(grid.more.href, page), from = new root.URL(page), to = continuation && new root.URL(continuation);
      if (to && to.pathname === from.pathname && Number(to.searchParams.get('sayfa')) > Number(from.searchParams.get('sayfa') || 1)) {
        ['yapim', 'tur', 'dil', 'sirala', 'q', 'bolum', 'donem'].forEach(function (key) {
          if (from.searchParams.has(key) && !to.searchParams.has(key)) to.searchParams.set(key, from.searchParams.get(key));
        });
        next = { url: to.href };
      }
    }
    recognized = /ucretsiz-izle-baslik|_query|"bolum"|\/ara\?/.test(body) || cards.length > 0;
    if (!recognized) throw fail('catalog', 'Katalog alanı bulunamadı; yanıt biçimi değişmiş olabilir.');
    return { cards: cards, next: next };
  }
  function seriesData(data, key) {
    var found = null;
    walk(data, function (v) {
      if (!found && !Array.isArray(v) && String(v.tmdbId) === key &&
          Array.isArray(v.episodes) && Array.isArray(v.channels)) found = v;
    });
    return found;
  }
  function movieSources(data, key) {
    var found = [], seen = {};
    function add(v, playerGroup) {
      if (!v || typeof v !== 'object') return;
      var watched = data.ref(v.watched);
      if (!watched || watched.kind !== 'film' || String(watched.tmdbId) !== key) return;
      var source = data.ref(v.source);
      if (source && (playerGroup || source.playsInApp === true) && source.playsInApp !== false && /^[\w-]{11}$/.test(source.youtubeVideoId || '') &&
          !seen[source.youtubeVideoId]) {
        seen[source.youtubeVideoId] = true;
        found.push({ videoId: source.youtubeVideoId, label: U.clean(source.name || source.channelName || 'YouTube'),
          language: source.audioOption === 'tr_dub' ? 'Türkçe Dublaj' :
            source.audioOption === 'tr_sub' ? 'Türkçe Altyazılı' : '' });
      }
    }
    walk(data, function (v) {
      if (Array.isArray(v)) return;
      if (Array.isArray(v.sources) && /^[\w-]{11}$/.test(v.first || ''))
        v.sources.forEach(function (entry) { add(data.ref(entry), true); });
      if (v.emphasis === 'page') add(v, false);
    });
    return found;
  }
  function episodeSources(e, data) {
    return (e.x || []).filter(function (s) { return /^[\w-]{11}$/.test(s.v || ''); }).map(function (s) {
      var channel = (data.channels || [])[s.c];
      return { videoId: s.v, label: U.clean(channel && channel.name || 'YouTube'), language: '' };
    });
  }
  function detail(body, card) {
    var r = route(card.pageUrl), data = records(body), env = U.envelope(body), schema = null;
    if (!r) throw fail('page', 'Geçersiz içerik adresi.');
    env.schema.some(function (v) {
      if (v['@type'] === (r.type === 'movie' ? 'Movie' : 'TVSeries') &&
          route(v.url) && contentId(route(v.url)) === contentId(r)) { schema = v; return true; }
      return false;
    });
    if (!schema || !U.clean(schema.name)) throw fail('detail', 'İçeriğe bağlı detay verisi bulunamadı.');
    var year = /\b((?:19|20)\d{2})\b/.exec(schema.datePublished || schema.startDate || ''),
      result = { contentId: contentId(r), providerId: id, type: r.type, pageUrl: base + r.path,
        title: U.clean(schema.name), rawTitle: U.clean(schema.name), originalTitle: U.clean(schema.alternateName),
        description: U.clean(schema.description), poster: poster(schema.image) || card.poster || '',
        year: year ? Number(year[1]) : card.year || null, imdb: null, duration: '', genres: [], cast: [],
        episodes: [], seasons: [], sources: [], subtitles: [] },
      duration = /^PT(?:(\d+)H)?(?:(\d+)M)?$/.exec(schema.duration || '');
    if (duration) result.duration = (Number(duration[1] || 0) * 60 + Number(duration[2] || 0)) + ' dk';
    if (typeof schema.sameAs === 'string' && /^https:\/\/(?:www\.)?imdb\.com\/title\/tt\d+\/$/.test(schema.sameAs)) {
      Array.prototype.some.call(env.doc.querySelectorAll('a[href]'), function (a) {
        if (a.getAttribute('href') !== schema.sameAs) return false;
        var rating = /^\s*(\d(?:[.,]\d)?)\s*$/.exec(a.textContent);
        if (rating) result.imdb = Number(rating[1].replace(',', '.'));
        return !!rating;
      });
    }
    result.genres = Array.isArray(schema.genre) ? schema.genre.filter(function (g) { return typeof g === 'string'; }) : [];
    (Array.isArray(schema.actor) ? schema.actor : []).forEach(function (a) { if (a && a.name) result.cast.push(U.clean(a.name)); });
    if (r.type === 'series') {
      var sd = seriesData(data, r.key), seen = {};
      if (sd) sd.episodes.forEach(function (e) {
        var s = Number(e.s), n = Number(e.e), key = s + ':' + n;
        if (!s || s < 1 || s % 1 || !n || n < 1 || n % 1 || seen[key] || !episodeSources(e, sd).length) return;
        seen[key] = true;
        result.episodes.push({ contentId: id + ':episode:' + r.key + ':' + key, providerId: id, type: 'episode',
          pageUrl: base + r.path + (s > 1 ? '/sezon/' + s : '') + '#bolum-' + n + '-ad',
          title: result.title + ' · ' + s + '. Sezon ' + n + '. Bölüm', episodeTitle: U.clean(e.n),
          poster: result.poster, year: result.year, seriesPageUrl: result.pageUrl,
          episode: { seriesId: result.contentId, season: s, number: n }, sources: [], subtitles: [] });
        if (result.seasons.indexOf(s) < 0) result.seasons.push(s);
      });
      result.episodes.sort(function (a, b) { return a.episode.season - b.episode.season || a.episode.number - b.episode.number; });
      result.seasons.sort(function (a, b) { return a - b; });
      if (card.type === 'episode') result.selectedEpisodePageUrl = card.pageUrl;
    }
    var imdbId = /(?:^|\/)tt[0-9]{5,12}(?:\/|$)/.exec(typeof schema.sameAs === 'string' ? schema.sameAs : '');
    if (imdbId) result.imdbId = imdbId[0].replace(/\//g, '');
    result.rawYear = result.year; result.rawType = result.type;
    result.identityEvidence = { pageUrl: result.pageUrl, titleVerified: true, yearVerified: !!year, typeVerified: true, imdbVerified: !!imdbId };
    if (schema.alternateName) result.titleAliases = [U.clean(schema.alternateName)];
    return result;
  }
  function Resolver(log, now) { this.log = log || function () {}; this.now = now || Date.now; this.generation = 0; this.clients = []; }
  Resolver.prototype.cancel = function () {
    this.generation++;
    this.clients.splice(0).forEach(function (c) { c.cancel(); });
  };
  Resolver.prototype.resolve = function (content, deadline, notify, hints) {
    this.cancel();
    var self = this, token = self.generation, r = route(content.pageUrl), sources = [], options = [], last,
      progress = root.SourceProgress && new root.SourceProgress(notify, hints),
      network = root.ChainNetwork.createClient({ destination: 'downloads' });
    self.clients.push(network);
    function check() {
      if (self.generation !== token) { var e = fail('cancel', 'Kaynak araması iptal edildi.'); e.cancelled = true; throw e; }
      if (self.now() >= deadline) throw fail('timeout', 'Kaynak hazırlama süresi doldu.');
    }
    function publish() { if (progress) progress.publish(sources, options); }
    function release(client) { var n = self.clients.indexOf(client); if (n >= 0) self.clients.splice(n, 1); }
    function finish() { release(network); network.cancel(); }
    var work = Promise.resolve().then(function () {
      check();
      if (!r) throw fail('page', 'Geçersiz içerik adresi.');
      var client = progress ? progress.client(network, check, deadline) : network;
      return client.get(base + r.path, base + '/club', { Accept: 'text/html' },
        { deadline: deadline, timeoutMs: Math.max(1, deadline - self.now()) });
    }).then(function (response) {
      check();
      var data = records(response.body), candidates = [], sd, ep = content.episode;
      // Validate the response against the selected title before considering any source.
      detail(response.body, content);
      if (content.type === 'episode') {
        sd = seriesData(data, r.key);
        if (!sd || !ep) throw fail('episode', 'Bölüm kimliği bulunamadı.');
        sd.episodes.some(function (e) {
          if (Number(e.s) === Number(ep.season) && Number(e.e) === Number(ep.number)) {
            candidates = episodeSources(e, sd); return true;
          } return false;
        });
      } else if (r.type === 'movie') candidates = movieSources(data, r.key);
      if (!candidates.length) throw fail('unavailable', 'Bu içerik/bölüm için ücretsiz tam video kaynağı bulunamadı. Fragman ve ücretli bağlantılar kullanılmaz.');
      candidates.forEach(function (c) { options.push({ sourceId: 'r025-yt-' + c.videoId, label: c.label, pageUrl: content.pageUrl, status: 'pending' }); });
      var jobs = candidates.map(function (c, i) { return { candidate: c, option: options[i] }; });
      if (progress) jobs = progress.order(jobs, function (j) { return { id: j.option.sourceId, label: j.option.label }; });
      publish();
      function next() {
        check();
        var job = jobs.shift();
        if (!job) return;
        return (progress ? progress.wait(check) : Promise.resolve()).then(function () {
          check();
          if (!root.YoutubeSource) throw fail('unsupported', 'YouTube çözümleyicisi çekirdekte bulunamadı.');
          job.option.status = 'resolving'; publish();
          var task = root.YoutubeSource.createTask(job.candidate.videoId, deadline, self.log, hints);
          self.clients.push(task);
          return task.promise.then(function (source) {
            release(task); check();
            source.id = job.option.sourceId; source.label = job.candidate.label;
            source.language = job.candidate.language; sources.push(source);
            job.option.status = 'ready';
          }, function (e) { release(task); throw e; });
        }).catch(function (e) {
          check(); last = e; job.option.status = 'error'; job.option.stage = e.stage || 'decode';
          job.option.detail = root.PlayerCore.safeMessage(e.message);
        }).then(function () { check(); publish(); return next(); });
      }
      return next();
    }).then(function () {
      check(); sources.options = options;
      if (!sources.length) { var e = last || fail('decode', 'Oynatılabilir kaynak bulunamadı.'); e.sourceOptions = options; throw e; }
      return sources;
    });
    return work.then(function (v) { finish(); return v; }, function (e) { finish(); throw networkError(e); });
  };
  context.registerResolver({ create: function () { return new Resolver(); } });
})(window);
})(window);
