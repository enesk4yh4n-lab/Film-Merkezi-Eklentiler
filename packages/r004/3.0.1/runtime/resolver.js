/* R004: package-local Hotstream data decoder. ES5; no remote script execution. */
(function(shared){'use strict';var context=shared.FilmPlugins.context(),window={URL:shared.URL,CatalogUtils:shared.CatalogUtils,CryptoJS:shared.CryptoJS,SourceProgress:shared.SourceProgress,ChainNetwork:{createClient:function(){return context.createClient({platformText:!!(shared.PackageFetchTransport&&shared.PackageFetchTransport.supported())});}}};window.FilmizleParser={base:'https://filmizlefull.click',safe:function(value){try{var u=new shared.URL(value);if((u.origin==='https://filmizle.ink'||u.origin==='https://filmizleme.click')&&!u.username&&!u.password&&!u.port)u=new shared.URL('https://filmizlefull.click'+u.pathname+u.search+u.hash);return u.origin==='https://filmizlefull.click'&&!u.username&&!u.password?u.href:'';}catch(e){return '';}}};
(function(root){'use strict';function fail(stage,message){var e=new Error(message);e.stage=stage;return e;}
 function settings(body) {
  var m = /\bbePlayer\s*\(\s*'([^']{1,512})'\s*,\s*'([^']{1,1048576})'/.exec(body);
  var password, encrypted;
  if (m) { password = m[1]; encrypted = m[2]; }
  else {
   try {
    var node = documentData(body).getElementById('be-player-config'), config = node && JSON.parse(node.getAttribute('data-config'));
    if (!config || typeof config.videoId !== 'string' || !config.videoId || config.videoId.length > 512 || typeof config.settings !== 'string' || !config.settings || config.settings.length > 1048576) throw new Error();
    password = config.videoId; encrypted = config.settings;
   } catch (ignore) { throw fail('decode', 'Hotstream ayar biçimi tanınamadı.'); }
  }
  try {
   var C = root.CryptoJS, value = JSON.parse(encrypted);
   if (!/^[0-9a-f]{16}$/i.test(value.s) || !/^[0-9a-f]{32}$/i.test(value.iv) || typeof value.ct !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(value.ct)) throw new Error();
   var format = { parse: function () { return C.lib.CipherParams.create({ ciphertext: C.enc.Base64.parse(value.ct), iv: C.enc.Hex.parse(value.iv), salt: C.enc.Hex.parse(value.s) }); } };
   var data = JSON.parse(C.AES.decrypt(encrypted, password, { format: format }).toString(C.enc.Utf8));
   if (!data || typeof data.video_location !== 'string' || !/^https:\/\/hotstream\.club\/list\//.test(data.video_location)) throw new Error();
   return { url: data.video_location, title: typeof data.title === 'string' ? data.title : '' };
  } catch (e) { throw fail('decode', 'Hotstream ayar verisi çözülemedi.'); }
 }
 function documentData(body) {
  var html = body.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '').replace(/\ssrc\s*=/gi, ' data-frame-src=').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  return new DOMParser().parseFromString(html, 'text/html');
 }
 function frames(body, page) {
  var d = documentData(body), result = [];
  Array.prototype.forEach.call(d.querySelectorAll('iframe'), function (frame) { var url = root.CatalogUtils.url(frame.getAttribute('data-litespeed-src') || frame.getAttribute('data-frame-src'), page); if (/^https:\/\/hotstream\.club\/embed\/[A-Za-z0-9]+\/?$/.test(url) && result.indexOf(url) < 0) result.push(url); }); return result;
 }
 function moviePages(body, page) {
  if (root.SiteAddresses) page = root.SiteAddresses.resolve(page);
  var current = new root.URL(page), match = /^(\/[^/]+\/)(?:([1-9]\d*)\/)?$/.exec(current.pathname), number = match && Number(match[2]) || 1;
  var result = [{ url: page, number: number }], d = documentData(body), seen = {};
  if (!match || current.origin !== (root.SiteAddresses ? root.SiteAddresses.base('filmizle', 'https://filmizlefull.click') : 'https://filmizlefull.click') || d.querySelector('.p-v12-meta-info a[href*="/dizi-izle/"]') || /\b[1-9]\d*\s*\.?\s*Sezon\b/i.test((d.querySelector('.p-v12-main-title') || {}).textContent || '')) return result;
  seen[number] = true;
  Array.prototype.forEach.call(d.querySelectorAll('.p-v12-ep-list a.post-page-numbers'), function (a) {
   var value = root.CatalogUtils.url(a.getAttribute('href'), page), u, n = Number(root.CatalogUtils.clean(a.textContent));
   try { u = new root.URL(value); } catch (ignore) { return; }
   if (u.origin !== current.origin || u.username || u.password || u.search || u.hash || n < 1 || n > 12 || n % 1 || u.pathname !== match[1] + (n === 1 ? '' : n + '/') || seen[n]) return;
   seen[n] = true; result.push({ url: u.href, number: n });
  });
  return result;
 }
root.Hotstream={settings:settings,frames:frames,moviePages:moviePages};})(window);
/* Hotstream settings are decrypted as JSON data, never executed as page code. */
(function (root) {
  'use strict';
  function fail(stage, message) {
    var error = new Error('Filmizle · ' + message);
    error.stage = stage;
    return error;
  }
  function Resolver(log, now) {
    this.log = log || function () {};
    this.now = now || Date.now;
    this.generation = 0;
    this.filmizleNetwork = root.ChainNetwork.createClient();
  }
  Resolver.prototype.cancel = function () {
    this.generation++;
    this.filmizleNetwork.cancel();
  };
  Resolver.prototype.resolve = function (content, deadline, onProgress, hints) {
    this.cancel();
    var originalContent = content; content = {};
    Object.keys(originalContent).forEach(function (key) { content[key] = originalContent[key]; });
    content.pageUrl = root.FilmizleParser.safe(originalContent.pageUrl);
    var self = this,
      token = this.generation,
      sources = [],
      options = [],
      lastError,
      modernTransport = !!(shared.PackageFetchTransport && shared.PackageFetchTransport.supported()),
      preferDirect = /\bTizen 8\.0(?:[; )]|$)/i.test(shared.navigator && shared.navigator.userAgent || '') || !modernTransport && /\bTizen 7\.0(?:[; )]|$)/i.test(shared.navigator && shared.navigator.userAgent || ''),
      progress = root.SourceProgress && new root.SourceProgress(onProgress, hints),
      baseNetwork = self.filmizleNetwork || (self.filmizleNetwork = root.ChainNetwork.createClient()),
      network = baseNetwork;
    function check() {
      if (token !== self.generation) {
        var e = fail('cancel', 'İptal edildi');
        e.cancelled = true;
        throw e;
      }
      if (self.now() >= deadline) throw fail('timeout', 'Kaynak hazırlama süresi doldu.');
    }
    if (progress && progress.client) network = progress.client(network, check, deadline);
    function get(url, ref, stage, timeout) {
      check();
      var end = timeout ? Math.min(deadline, self.now() + timeout) : deadline;
      var client = timeout && progress && progress.client ? progress.client(baseNetwork, check, end) : network;
      return client.get(url, ref, { 'User-Agent': 'Mozilla/5.0' }, {deadline:end,timeoutMs:Math.min(timeout || 30000,Math.max(1,end-self.now()))}).then(
        function (r) {
          check();
          return r;
        },
        function (e) {
          check();
          e.stage = stage;
          throw e;
        }
      );
    }
    function directPlaylist(manifest, address, ref) {
      if (!preferDirect || deadline - self.now() < 6000 || /^#EXT-X-(?:MEDIA|SESSION-KEY):/m.test(manifest.body)) return '';
      var entries = manifest.body.match(/^#EXT-X-STREAM-INF:/gm);
      if (!entries || entries.length !== 1) return '';
      var match = /^#EXT-X-STREAM-INF:[^\r\n]*\bRESOLUTION=\d+x480\b[^\r\n]*\r?\n([^#\s][^\r\n]*)/m.exec(manifest.body);
      var direct = match && root.CatalogUtils.url(match[1].trim(), manifest.url || address);
      if (!direct || !/^https:\/\/hotstream\.club\//.test(direct) || !shared.PackageNetwork.allows(context.key, direct)) return '';
      return get(direct, ref, 'variant', 5000).then(function (playlist) {
        return /^\s*#EXTM3U/.test(playlist.body) && /^#EXTINF:/m.test(playlist.body) && !/^#EXT-X-KEY:(?!METHOD=NONE(?:,|\s|$))/m.test(playlist.body) ? direct : '';
      }, function () { check(); return ''; });
    }
    if (!root.FilmizleParser.safe(content.pageUrl))
      return Promise.reject(fail('page', 'Geçersiz içerik sayfası.'));
    self.log('Filmizle: içerik sayfası alınıyor.');
    return get(content.pageUrl, root.FilmizleParser.base + '/', 'page')
      .then(function (page) {
        var pages = content.type === 'episode' || content.type === 'series' ? [{ url: content.pageUrl, number: 1 }] : root.Hotstream.moviePages(page.body, content.pageUrl);
        var queue = [], seen = {};
        function collect(body, sourcePage) {
          check();
          var links = root.Hotstream.frames(body, sourcePage.url);
          if (!links.length) {
            lastError = fail('embed', 'Desteklenen Hotstream oynatıcı bağlantısı bulunamadı.');
            options.push({ sourceId: 'hotstream-page-' + sourcePage.number, label: 'Hotstream ' + sourcePage.number, pageUrl: sourcePage.url, status: 'error', stage: 'embed', detail: lastError.message });
          }
          links.forEach(function (url, i) {
            if (seen[url]) return;
            seen[url] = true;
            var id = sourcePage.number === 1 ? 'hotstream-' + i : 'hotstream-page-' + sourcePage.number + '-' + i;
            var label = 'Hotstream' + (sourcePage.number === 1 ? (i ? ' ' + (i + 1) : '') : ' ' + sourcePage.number + (i ? ' / ' + (i + 1) : ''));
            var option = { sourceId: id, label: label, pageUrl: sourcePage.url, status: 'pending' };
            options.push(option); queue.push({ url: url, index: i, pageUrl: sourcePage.url, option: option });
          });
        }
        function publish() {
          if (progress) progress.publish(sources, options);
        }
        return pages.reduce(function (previous, sourcePage) {
          return previous.then(function () {
            check();
            if (sourcePage.url === content.pageUrl) { collect(page.body, sourcePage); return; }
            return get(sourcePage.url, content.pageUrl, 'page').then(function (response) { collect(response.body, sourcePage); }, function (e) {
              check(); lastError = e;
              options.push({ sourceId: 'hotstream-page-' + sourcePage.number, label: 'Hotstream ' + sourcePage.number, pageUrl: sourcePage.url, status: 'error', stage: e.stage || 'page', detail: e.message });
            });
          });
        }, Promise.resolve()).then(function () {
        publish();
        if (progress)
          queue = progress.order(queue, function (entry) {
            return { id: entry.option.sourceId, label: entry.option.label, type: 'hls' };
          });
        return queue.reduce(function (promise, entry) {
          var url = entry.url,
            i = entry.index,
            option = entry.option;
          return promise.then(function () {
            return (progress ? progress.wait(check) : Promise.resolve().then(check))
              .then(function () {
                return get(url, entry.pageUrl, 'embed');
              })
              .then(function (embed) {
                var data = root.Hotstream.settings(embed.body);
                return get(data.url, url, 'manifest').then(function (manifest) {
                  if (!/^\s*#EXTM3U/.test(manifest.body))
                    throw fail('manifest', 'HLS manifesti yerine farklı bir yanıt alındı.');
                  return Promise.resolve(directPlaylist(manifest, data.url, url)).then(function (direct) {
                    check();
                    sources.push({
                      id: option.sourceId,
                      loaderId: modernTransport && !direct ? 'platform-playlist' : '',
                      playbackRequirements: { customLoader: modernTransport && !direct, requiredHeaders: [] },
                      label: option.label,
                      sourcePageUrl: entry.pageUrl,
                      packageKey: context.key,
                      url: data.url,
                      avplayUrl: direct || undefined,
                      preferredEngine: direct ? 'avplay' : undefined,
                      referer: url,
                      userAgent: 'Mozilla/5.0',
                      type: 'hls',
                      status: 'ready',
                      transport: /^XHR/.test(manifest.method) ? 'xhr' : 'native',
                      seekMode: 'media-event',
                      subtitles: [],
                    });
                    option.status = 'ready';
                    option.detail = 'HLS erişimi doğrulandı';
                    publish();
                  });
                });
              })
              .catch(function (e) {
                check();
                lastError = e;
                option.status = 'error';
                option.stage = e.stage || 'embed';
                option.detail = e.message;
                publish();
                self.log('Filmizle: ' + (e.stage || 'embed') + ' aşaması başarısız.');
              });
          });
        }, Promise.resolve());
        });
      })
      .then(function () {
        check();
        if (progress && progress.enabled) sources.options = options;
        if (!sources.length) {
          var e = lastError || fail('decode', 'Oynatılabilir kaynak bulunamadı.');
          e.sourceOptions = options;
          throw e;
        }
        return sources;
      });
  };
  root.FilmizleSourceResolver = Resolver;
  root.FilmizleResolver = root.Hotstream;
})(window);
context.registerResolver({create:function(ctx,log,now){
 var normal=new window.FilmizleSourceResolver(log,now),client=ctx.createClient(),generation=0;
 return {cancel:function(){generation++;normal.cancel();client.cancel();},resolve:function(input,deadline,notify,hints){
  if(!input.isLive)return normal.resolve(input,deadline,notify,hints);
  normal.cancel();client.cancel();var token=++generation,page;
  try{page=new shared.URL(input.pageUrl);}catch(e){return Promise.reject(new Error('R004: geçersiz canlı yayın sayfası.'));}
  if(page.origin!=='https://filmizlefull.click'||page.search||page.hash||!/^\/canli-mac-izle-hd-mac-yayini-\d{4}\/$/.test(page.pathname)||input.contentId!=='p004:live:trt1')return Promise.reject(new Error('R004: canlı yayın kimliği eşleşmedi.'));
  function check(){if(token!==generation){var e=new Error('İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=deadline)throw new Error('R004: canlı yayın süresi doldu.');}
  function get(url,ref){check();return client.get(url,ref,{}, {deadline:deadline,timeoutMs:Math.min(10000,Math.max(1,deadline-Date.now())),byteLimit:2097152}).then(function(r){check();return r.body;});}
  return get(page.href,page.origin+'/').then(function(body){
   var d=shared.InertPlayerData.doc(body),f=d.querySelector('iframe[data-litespeed-src],iframe[data-frame-src]'),raw=f&&(f.getAttribute('data-litespeed-src')||f.getAttribute('data-frame-src')),u;
   try{u=new shared.URL(raw);}catch(e){throw new Error('R004: canlı oynatıcı bulunamadı.');}
   if(u.origin!=='https://tabii.com'||u.pathname!=='/tr/watch/live/trt1')throw new Error('R004: canlı oynatıcı kimliği eşleşmedi.');
   return get(u.href,page.href);
  }).then(function(body){
   var m=/<script\b[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i.exec(body),data;
   try{data=m&&JSON.parse(m[1]).props.pageProps.liveChannel;}catch(e){}
   if(!data||data.contentType!=='livestream'||data.slug!=='trt1'||data.loginStatus!=='watched_before_login')throw new Error('R004: herkese açık canlı kanal kaydı bulunamadı.');
   var media=(Array.isArray(data.media)?data.media:[]).filter(function(x){return x.type==='hls'&&x.drmSchema==='clear'&&typeof x.url==='string'&&/^https:\/\//.test(x.url);})[0];
   if(!media||!shared.PackageNetwork.allows(ctx.key,media.url))throw new Error('R004: canlı medya adresi doğrulanamadı.');
   return get(media.url,'https://tabii.com/').then(function(hls){if(!/^\s*#EXTM3U/.test(hls)||/SAMPLE-AES|KEYFORMAT=/i.test(hls))throw new Error('R004: açık canlı HLS listesi alınamadı.');check();var result=[{id:'r004-live-trt1',label:'TRT canlı HLS',url:media.url,type:'hls',referer:'https://tabii.com/',packageKey:ctx.key,isLive:true,live:true,preferredEngine:'html5',subtitles:[]}];if(notify)notify(result);return result;});
  });
 }};
}});
})(window);
