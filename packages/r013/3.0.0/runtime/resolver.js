(function(shared){'use strict';var context=shared.FilmPlugins.context(),window={URL:shared.URL,CatalogUtils:shared.CatalogUtils,CatalogClient:shared.CatalogClient,CatalogSearchCursor:shared.CatalogSearchCursor,ContentIdentity:shared.ContentIdentity,PlayerCore:shared.PlayerCore,InertPlayerData:shared.InertPlayerData,SourceProgress:shared.SourceProgress,PackageMediaLoader:shared.PackageMediaLoader,atob:function(s){return shared.atob(s);}};
  var mediaHelpers = (function () { var window = {URL:shared.URL, InertPlayerData:shared.InertPlayerData, PlayerCore:shared.PlayerCore};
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
      if (source.type !== 'hls' || !root.P013YoutubeHls) return source;
      return client.get(source.url, '', {}, policy()).then(function (master) { check(); return root.P013YoutubeHls.prepare(source, master.body); });
    }), cancel: function () { cancelled = true; client.cancel(); } };
  } };
  root.P013YoutubeData = { choose: choose, visitor: visitor, closeConnection: closeConnection };
})(window);

/* Session-owned HLS adapter. Long remote URIs are compacted without persisting tokens. */
(function (root) {
  'use strict';
  var prefix = 'https://www.youtube.com/film-merkezi-r013/hls/', start = prefix + 'master.m3u8';
  function fail(message) { var e = new Error('YouTube HLS: ' + message); e.stage = 'manifest'; return e; }
  function url(value, base) {
    var result = root.InertPlayerData.publicUrl(value, base);
    if (!result || !/(^|\.)googlevideo\.com$/.test(new root.URL(result).hostname)) throw fail('İzinli medya adresi bulunamadı.');
    return root.P013YoutubeData.closeConnection(result);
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
  root.P013YoutubeHls = {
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
 return window; })();

/* Own-site live page plus its explicitly selected public YouTube broadcast. */
function createLiveSeriesResolver(makeNormal){
 var normal=makeNormal(),client=context.createClient(),task=null,generation=0,base="https://filmizlebabam.click",id='p013';
 return {cancel:function(){generation++;normal.cancel();client.cancel();if(task)task.cancel();task=null;},resolve:function(input,deadline,notify,hints){
  if(!input.isLive)return normal.resolve(input,deadline,notify,hints);normal.cancel();client.cancel();if(task)task.cancel();task=null;var token=++generation,page=shared.InertPlayerData.publicUrl(input.pageUrl),p=page&&new shared.URL(page),match=p&&/^\/canli-diziler\/([a-z0-9-]+)$/.exec(p.pathname);
  if(!p||p.origin!==base||p.search||p.hash||!match||input.contentId!==id+':live:'+match[1])return Promise.reject(Error('Canlı yayın kimliği eşleşmedi.'));
  function check(){if(token!==generation){var e=Error('İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=deadline)throw Error('Canlı yayın süresi doldu.');}
  return client.get(page,base+'/',{}, {deadline:deadline,timeoutMs:Math.min(10000,Math.max(1,deadline-Date.now())),byteLimit:2097152}).then(function(r){check();var d=shared.InertPlayerData.doc(r.body),meta=d.querySelector('meta[property="og:url"]'),found=[];if(!meta||shared.InertPlayerData.publicUrl(meta.getAttribute('content'),page)!==page)throw Error('Canlı yayın sayfası eşleşmedi.');Array.prototype.forEach.call(d.querySelectorAll('iframe[data-frame-src]'),function(f){var address=shared.InertPlayerData.publicUrl(f.getAttribute('data-frame-src'),page),u=address&&new shared.URL(address),m=u&&/^\/embed\/([A-Za-z0-9_-]{11})$/.exec(u.pathname);if(u&&u.origin==='https://www.youtube.com'&&m&&found.indexOf(m[1])<0)found.push(m[1]);});if(found.length!==1)throw Error('Etkin canlı YouTube yayını bulunamadı.');task=mediaHelpers.YoutubeSource.createTask(found[0],deadline);return task.promise;}).then(function(source){check();task=null;source.id=id+'-youtube-live';source.label='YouTube canlı';source.packageKey=context.key;source.isLive=true;source.live=true;var result=[source];if(notify)notify(result);return result;});
 }};
}
window.PackageMediaConfig={id:'r013',site:'p013',base:'https://filmizlebabam.click'};
/* Package-owned literal adapters. Remote scripts are never executed. */
(function(root){
 'use strict';var I=root.InertPlayerData;
 function fail(stage,message){var e=new Error('R013: '+message);e.stage=stage;return e;}
 function media(value,referer){var u=I.publicUrl(value,referer);if(!u)throw fail('decode','Geçersiz medya adresi.');return {url:u,type:'hls',referer:referer,subtitles:[]};}
 function dzen(body,frame){
  var id=/^\/embed\/([A-Za-z0-9_-]{8,80})$/.exec(new root.URL(frame).pathname),meta=I.doc(body).querySelector('meta[property="og:vh-uuid"]'),re=/\bvar\s+_params\s*=\s*\(\s*/g,m,data=null;
  if(!id||!meta||meta.content!==id[1])throw fail('identity','Dzen video kimliği uyuşmuyor.');
  while((m=re.exec(body))){var v=I.object(body.slice(m.index),/^var\s+_params\s*=\s*\(\s*/);v=v.ssrData&&v.ssrData.exportResponse&&v.ssrData.exportResponse.content;if(v&&v.content_id===id[1]){data=v;break;}}
  var stream=data&&Array.isArray(data.streams)&&data.streams.filter(function(s){return s.type==='hls'&&I.publicUrl(s.url);})[0];
  if(!stream)throw fail('unavailable','Dzen bu video için HLS kaynağı vermedi.');return media(stream.url,frame);
 }
 function ok(body,frame){
  var id=/^\/videoembed\/(\d+)\/?$/.exec(new root.URL(frame).pathname),nodes=I.doc(body).querySelectorAll('[data-options]'),data=null;
  if(!id)throw fail('identity','Geçersiz OK.ru video kimliği.');
  if(/\byandexError\(\s*['"](?:userNotFound|copyrightsRestricted|notFound|videoNotFound)['"]/.test(body)||/["']copyrightsRestricted["']\s*:\s*true/.test(body))throw fail('unavailable','OK.ru videosu kaldırılmış veya erişime kapalı.');
  for(var i=0;i<nodes.length;i++){try{var o=JSON.parse(nodes[i].getAttribute('data-options')),v=o.flashvars&&o.flashvars.metadata;v=typeof v==='string'?JSON.parse(v):v;if(v&&v.movie&&String(v.movie.movieId||v.movie.id)===id[1]){data=v;break;}}catch(ignore){}}
  if(!data)throw fail('decode','Aktif OK.ru video bilgisi okunamadı.');
  if(data.movie.notPublished||/blocked|deleted|copyright|restricted/i.test(String(data.movie.status||'')))throw fail('unavailable','OK.ru videosu bu yanıtta kullanılamıyor.');
  var result=media(data.hlsManifestUrl||data.ondemandHls||data.liveHlsManifestUrl,frame),p=new root.URL(result.url);
  if(!/(^|\.)(?:vkuser\.net|okcdn\.ru)$/.test(p.hostname))throw fail('identity','OK.ru medya kökeni uyuşmuyor.');
  var urls=[],seen={};(Array.isArray(data.failoverHosts)?data.failoverHosts:[]).slice(0,8).forEach(function(host){if(typeof host!=='string'||!/^vd[1-9][0-9]{0,3}\.okcdn\.ru$/.test(host)||urls.length>=2)return;var candidate=new root.URL(result.url);candidate.hostname=host;if(!seen[candidate.href]){seen[candidate.href]=true;urls.push(candidate.href);}});
  if(!seen[result.url])urls.push(result.url);result.fallbackUrls=urls;return result;
 }
 function vidmoly(body,frame){
  var id=/^\/embed-([a-z0-9]{8,32})\.html$/.exec(new root.URL(frame).pathname),doc=I.doc(body),values=[body].concat(I.unpack(body)),result=null;
  if(!id||!doc.querySelector('#vplayer'))throw fail('identity','Vidmoly aktif oynatıcısı tanınamadı.');
  values.some(function(s){var m=/\bjwplayer\(\s*['"]vplayer['"]\s*\)\s*\.setup\(\s*\{/.exec(s),alias=/\bvar\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*jwplayer\(\s*['"]vplayer['"]\s*\)/.exec(s);if(!m&&alias)m=new RegExp('\\b'+alias[1].replace(/\$/g,'\\$')+'\\s*\\.setup\\(\\s*\\{').exec(s);if(!m)return false;var active=s.slice(m.index+m[0].length,m.index+m[0].length+100000),file=/\bsources\s*:\s*\[\s*\{\s*file\s*:\s*/.exec(active);if(!file)return false;var u=I.publicUrl(I.literal(active,file.index+file[0].length).value,frame),p=u&&new root.URL(u);if(!p||!new RegExp('/'+id[1]+'(?:_|/)').test(p.pathname))throw fail('identity','Vidmoly medya kimliği uyuşmuyor.');result=media(u,frame);return true;});
  if(!result)throw fail('decode','Vidmoly aktif HLS ayarı bulunamadı.');
  var marker=/\bvar\s+baseTracks\s*=\s*\[/.exec(body),start=marker&&marker.index+marker[0].length,end=start,seen={};
  if(marker){for(;end<body.length&&end<start+65536;end++){var ch=body.charAt(end);if(ch==='"'||ch==="'")end=I.literal(body,end).end-1;else if(ch===']')break;}if(body.charAt(end)!==']')throw fail('decode','Vidmoly altyazı verisi eksik.');var re=/\{([^{}]{0,8192})\}/g,m;while((m=re.exec(body.slice(start,end)))&&result.subtitles.length<32){var item=m[1];function field(name){var match=new RegExp('(?:^|[,\\s])(?:'+name+'|["\u0027]'+name+'["\u0027])\\s*:\\s*').exec(item);return match?I.literal(item,match.index+match[0].length).value:'';}if(field('kind')!=='captions')continue;var track=I.publicUrl(field('file'),frame),p=track&&new root.URL(track),label=root.CatalogUtils.clean(field('label'));if(!p||p.hostname!=='srt.vidmoly.me'||!new RegExp('^/srt/[0-9]+/'+id[1]+'_[A-Za-z0-9_-]+\\.vtt$').test(p.pathname)||seen[track])continue;seen[track]=true;result.subtitles.push({id:'r013-vm-sub-'+result.subtitles.length,url:track,label:label||'Altyazı',language:/turkish|türkçe/i.test(label)?'tr':/english/i.test(label)?'en':'',format:'vtt',packageKey:context.key});}}
  return result;
 }
 function youtubeMetadata(body,id){
  var data;try{data=JSON.parse(body);}catch(ignore){throw fail('decode','YouTube video bilgisi okunamadı.');}
  if(!data||data.type!=='video'||data.provider_name!=='YouTube'||typeof data.html!=='string'||typeof data.title!=='string')throw fail('decode','YouTube video bilgisi eksik.');
  var frame=I.doc(data.html).querySelector('iframe'),u=frame&&I.publicUrl(frame.getAttribute('data-frame-src')),p=u&&new root.URL(u);
  if(!p||p.hostname!=='www.youtube.com'||p.pathname!=='/embed/'+id)throw fail('identity','YouTube video kimliği uyuşmuyor.');
  var title=root.CatalogUtils.clean(data.title);
  if(/\bofficial[\s:-]+(?:(?:teaser|final)[\s:-]+)?(?:trailer|teaser)\b|resm[iî][\s:-]+fragman/i.test(title))throw fail('unavailable','Bu sayfadaki YouTube videosu fragmandır; tam film veya bölüm kaynağı değildir.');
  throw fail('unsupported','Bu YouTube videosunun tam içerik oynatılması henüz doğrulanamadı.');
 }
 root.PackageMediaExtra={dzen:dzen,ok:ok,vidmoly:vidmoly,youtubeMetadata:youtubeMetadata};
})(window);

/* P013 literal active-player sources, with session-owned signed network clients. */
(function(root){
 'use strict';var I=root.InertPlayerData,U=root.CatalogUtils,X=root.PackageMediaExtra,BASE=root.PackageMediaConfig.base;
 function fail(stage,msg){var e=new Error('R013: '+msg);e.stage=stage;return e;}
 function url(v,p){return I.publicUrl(v,p);}
 function origin(u){return new root.URL(u).origin;}
 function pageUrl(value){var u=url(value);if(!u)return '';var p=new root.URL(u);if(p.origin===BASE)return u;if(!/^https?:\/\/(?:www\.)?filmizlebabam\.(?:icu|com|click)$/.test(p.origin))return '';return BASE+p.pathname+p.search+p.hash;}
 function youtubeId(u){var p=new root.URL(u),m;if(p.hostname!=='www.youtube.com'||p.port)return '';m=/^\/embed\/([A-Za-z0-9_-]{11})\/?$/.exec(p.pathname);return m?m[1]:'';}
 function pilav(u){var p=new root.URL(u);return /^(?:play[1-9][0-9]{0,2}\.)?pilavyerplay\.top$/.test(p.hostname)&&!p.port;}
 function vidara(u){var p=new root.URL(u);return /^(vidara\.to|gasobni\.com|as9u7bgh9\.com|mxzhxco8dft\.com)$/.test(p.hostname)&&/^\/e\/[a-z0-9]{8,24}$/i.test(p.pathname)&&!p.search&&!p.hash;}
 function doc(body){var marked=body.replace(/<script\b[^>]*src=["'](https:\/\/(?:play[1-9][0-9]{0,2}\.)?pilavyerplay\.top\/assets\/js\/core\.js)["'][^>]*>[\s\S]*?<\/script\s*>/gi,function(all,u){return '<span data-frame-src="'+u+'"></span>';});var d=I.doc(marked);for(var i=0;i<3;i++)Array.prototype.forEach.call(d.querySelectorAll('[data-player] template'),function(t){if(t.content&&t.parentNode)t.parentNode.replaceChild(t.content.cloneNode(true),t);});return d;}
 function alternatives(body,page){var d=doc(body),out=[],seen={};function add(e){if(!seen[e.url]){seen[e.url]=true;out.push(e);}}
 Array.prototype.forEach.call(d.querySelectorAll('[data-player] [data-pv]'),function(n){var id=n.getAttribute('data-pv'),owner=n;while(owner&&!(owner.hasAttribute&&owner.hasAttribute('data-player')))owner=owner.parentNode;if(!id||!/^[a-z0-9_-]{8,100}$/i.test(id))return;var origins=[];Array.prototype.forEach.call(owner.querySelectorAll('[data-frame-src]'),function(s){var u=url(s.getAttribute('data-frame-src'),page),p=u&&new root.URL(u);if(p&&pilav(u)&&p.pathname==='/assets/js/core.js'&&origins.indexOf(p.origin)<0)origins.push(p.origin);});if(origins.length>1)throw fail('identity','Aktif Pilavyer sunucusu belirsiz.');var base=origins[0]||'https://pilavyerplay.top';add({id:'r013-pv-'+id,kind:'pilavyer',label:'Pilavyer',url:base+'/assets/js/s.php?s='+encodeURIComponent(id)});});
 Array.prototype.forEach.call(d.querySelectorAll('[data-player] iframe[data-player-frame]'),function(n){var u=url(n.getAttribute('data-frame-src')||n.getAttribute('data-src'),page);if(!u)return;var p=new root.URL(u);if(/(^|\.)luciferplays\.com$/.test(p.hostname)||p.hostname==='hfc.fullhdizle.org')return;var kind=youtubeId(u)?'youtube':vidara(u)?'vidara':p.hostname==='ok.ru'&&/^\/videoembed\/\d+\/?$/.test(p.pathname)?'okru':p.hostname==='dzen.ru'&&/^\/embed\/[A-Za-z0-9_-]{8,80}$/.test(p.pathname)?'dzen':p.hostname==='vidmoly.org'&&/^\/embed-[a-z0-9]{8,32}\.html$/.test(p.pathname)?'vidmoly':'';if(!kind){add({id:'r013-unknown-'+out.length,kind:'unsupported',label:'Desteklenmeyen sunucu',url:u});return;}add({id:'r013-'+p.hostname.split('.')[0]+'-'+p.pathname.split('/').pop(),kind:kind,label:kind==='youtube'?'YouTube':kind==='vidara'?(p.hostname==='vidara.to'?'Vidara':p.hostname):kind==='dzen'?'Dzen':kind==='vidmoly'?'Vidmoly':'OK.ru',url:u});});
 if(!out.length)throw fail('unavailable','Bu içerikte aktif video kaynağı bulunamadı. Fragman kaynak sayılmaz.');return out;
 }
 function param(u,key){var m=new RegExp('[?&]'+key+'=([^&#]*)').exec(u);return m?decodeURIComponent(m[1]):'';}
 function pilavyer(body,frame){var v=I.object(body,/\bwindow\.__PLAYER__\s*=\s*/),u=url(v.stream,frame),p=u&&new root.URL(u),f=new root.URL(frame);if(!p||!pilav(frame)||p.origin!==f.origin||p.pathname!=='/api/stream.php'||!v.v||param(u,'v')!==v.v)throw fail('identity','Pilavyer medya kimliği uyuşmuyor.');var subs=[];(Array.isArray(v.subs)?v.subs:[]).slice(0,32).forEach(function(s,i){var u=url(s.src,frame),p=u&&new root.URL(u);if(p&&p.origin===f.origin&&p.pathname==='/api/sub.php'&&param(u,'v')===v.v)subs.push({id:'r013-sub-'+i,url:u,label:U.clean(s.label||s.lang),language:s.lang||'',format:'vtt',packageKey:context.key});});var result={url:u,type:'hls',subtitles:subs,referer:frame,fragmentByteLimit:12582912};var b=v.sb,sprite=b&&url(b.sprite,frame);if(sprite&&origin(sprite)===f.origin&&b.count>0&&b.count<=3600&&b.cols>0&&b.rows>0&&b.cols*b.rows>=b.count&&b.tileW>0&&b.tileH>0&&b.cols*b.tileW<=8192&&b.rows*b.tileH<=8192&&b.interval>0)result.thumbnails={type:'grid',url:sprite,count:b.count,cols:b.cols,rows:b.rows,width:b.tileW,height:b.tileH,interval:b.interval,packageKey:context.key};return result;}
 function vidaraSettings(body,frame){if(!vidara(frame)||!I.doc(body).querySelector('#jwplayer')||!/apiURL\s*=\s*['"]\/api\/stream/.test(body)||!/file\s*:\s*t\.streaming_url/.test(body))throw fail('decode','Aktif Vidara oynatıcısı tanınamadı.');var p=new root.URL(frame),m=/\b(?:var|let|const)\s+MIRROR\s*=\s*/.exec(body),mirror='';if(m){var target=url(I.literal(body,m.index+m[0].length).value,frame);if(target&&vidara(target)&&new root.URL(target).pathname===p.pathname&&origin(target)!==p.origin)mirror=target;}return {id:p.pathname.split('/')[2],api:p.origin+'/api/stream',referer:p.origin+'/',mirror:mirror};}
 function vidaraMedia(body,id){var v;try{v=JSON.parse(body);}catch(e){throw fail('decode','Vidara API yanıtı JSON değil.');}if(v.filecode&&v.filecode!==id)throw fail('identity','Vidara video kimliği uyuşmuyor.');var u=url(v.streaming_url);if(!u||!/^\/hls\/.+\.m3u8$/.test(new root.URL(u).pathname))throw fail('unavailable','Vidara HLS kaynağı bulunamadı.');var subs=[];(Array.isArray(v.subtitles)?v.subtitles:[]).slice(0,32).forEach(function(s,i){var u=s.type===0&&url(s.file_path);if(u)subs.push({id:'r013-vidara-sub-'+i,url:u,label:U.clean(s.language)||'Altyazı',language:s.language||'',format:/\.srt(?:\?|$)/i.test(u)?'srt':'vtt',packageKey:context.key});});return {url:u,type:'hls',subtitles:subs};}
 function Resolver(){this.generation=0;this.text=context.createClient();this.media=context.createClient();}
 Resolver.prototype.cancel=function(){this.generation++;this.text.cancel();this.media.cancel();};
 Resolver.prototype.resolve=function(content,deadline,notify,hints){this.cancel();var self=this,token=self.generation,output=[],options=[],todo=[],last,seen={},page=pageUrl(content.pageUrl),progress=root.SourceProgress?new root.SourceProgress(notify,hints):null;
 function check(){if(token!==self.generation){var e=fail('cancel','İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=deadline)throw fail('timeout','Kaynak çözümleme süresi doldu.');}
 if(!page||origin(page)!==BASE||new root.URL(page).search||new root.URL(page).hash||!/^\/(?:bolum\/)?[a-z0-9-]+\/$/.test(new root.URL(page).pathname))return Promise.reject(fail('page','Geçersiz içerik sayfası.'));
 function request(client,u,ref,body){check();var q=progress?progress.client(client,check,deadline):client;return (progress?progress.wait(check):Promise.resolve()).then(function(){check();var policy={deadline:deadline,timeoutMs:Math.min(30000,Math.max(1,deadline-Date.now()))};return body?q.post(u,body,{'Content-Type':'application/json'},policy):q.get(u,ref,{},policy);}).then(function(r){check();return r.body;});}
 function publish(data,e){var source={id:e.id,label:e.label,url:data.url,type:data.type||'hls',referer:data.referer||'',packageKey:context.key,preferredEngine:'html5',subtitles:data.subtitles||[]};if(data.fragmentByteLimit)source.fragmentByteLimit=data.fragmentByteLimit;if(data.thumbnails)source.thumbnails=data.thumbnails;if(e.kind==='okru'&&data.fallbackUrls&&data.fallbackUrls.length>1){source.loaderId='okru-failover';source.loaderConfig={hosts:data.fallbackUrls.map(function(u){return new root.URL(u).hostname;})};source.playbackRequirements={customLoader:true,requiredHeaders:[]};}output.push(source);if(progress)progress.publish(output,options);else if(notify){output.options=options;notify(output);}}
 function manifest(data,e){var urls=e.kind==='okru'&&Array.isArray(data.fallbackUrls)?data.fallbackUrls.slice(0,3):[data.url],at=0;function next(){check();var target=urls[at++];return request(self.media,target,data.referer).then(function(body){if(!/^\s*#EXTM3U/.test(body))throw fail('manifest','Medya adresi HLS döndürmedi.');data.url=target;return body;}).catch(function(err){check();if(err.cancelled||err.byteLimitExceeded||at>=urls.length)throw err;return next();});}return next();}
 function append(list){list.forEach(function(e){if(!seen[e.url]&&todo.length<20){seen[e.url]=true;todo.push(e);}});}
 function next(){check();var e=todo.shift();if(!e){output.options=options;if(!output.length){var err=last||fail('unavailable','Oynatılabilir kaynak bulunamadı.');err.sourceOptions=options;throw err;}return output;}var o={sourceId:e.id,label:e.label,status:'pending',stage:'embed'};options.push(o);var data;
 return Promise.resolve().then(function(){if(e.kind==='unsupported')throw fail('unsupported',e.label+' kaynağı bu yanıt biçiminde henüz doğrulanamadı.');return request(self.text,e.kind==='youtube'?'https://www.youtube.com/oembed?format=json&url='+encodeURIComponent('https://www.youtube.com/watch?v='+youtubeId(e.url)):e.url,page);}).then(function(body){if(e.kind==='youtube')return X.youtubeMetadata(body,youtubeId(e.url));if(e.kind==='pilavyer')return pilavyer(body,e.url);if(e.kind==='dzen')return X.dzen(body,e.url);if(e.kind==='okru')return X.ok(body,e.url);if(e.kind==='vidmoly')return X.vidmoly(body,e.url);var v=vidaraSettings(body,e.url);if(v.mirror)append([{id:'r013-'+new root.URL(v.mirror).hostname.split('.')[0]+'-'+v.id,label:new root.URL(v.mirror).hostname,kind:'vidara',url:v.mirror}]);return request(self.media,v.api,e.url,JSON.stringify({filecode:v.id,device:'web',codecs:[]})).then(function(body){var s=vidaraMedia(body,v.id);s.referer=v.referer;return s;});}).then(function(s){data=s;o.stage='manifest';return manifest(s,e);}).then(function(body){if(!/^\s*#EXTM3U/.test(body))throw fail('manifest','Medya adresi HLS döndürmedi.');if(/SAMPLE-AES|KEYFORMAT="[^\"]*(?:widevine|playready)/i.test(body))throw fail('unsupported','DRM desteklenmiyor.');o.status='ready';o.stage='';publish(data,e);}).catch(function(err){check();last=err;o.status='error';o.stage=err.stage||'network';o.detail=root.PlayerCore.safeMessage(err.message);}).then(next);
 }
 return request(self.text,page,BASE+'/').then(function(body){append(alternatives(body,page));return next();});
 };
 root.PackageMedia={alternatives:alternatives,pilavyer:pilavyer,vidaraSettings:vidaraSettings,vidaraMedia:vidaraMedia};root.PackageResolver=Resolver;
})(window);

context.registerResolver({create:function(){return createLiveSeriesResolver(function(){return new window.PackageResolver();});}});
})(window);
