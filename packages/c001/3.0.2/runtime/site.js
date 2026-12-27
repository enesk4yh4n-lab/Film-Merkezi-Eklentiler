/* C001 live schedule/catalog. Remote scripts are never executed. ES5. */
(function (root) {
  'use strict';
  var context = root.FilmPlugins.context(), BASE = context.site.base, U = root.CatalogUtils;
  function fail(message) { return new Error('C001: ' + message); }
  function clean(value) { return U.clean(value); }
  function entryOrigin(body) {
    var d = documentOf(body), origins = [];
    if (d.querySelector('#matchList')) return BASE;
    Array.prototype.forEach.call(d.querySelectorAll('a[href]'), function (a) {
      var label = clean(a.textContent).replace(/İ/g,'i').toLowerCase().replace(/ı/g,'i').replace(/ş/g,'s').replace(/ç/g,'c'), value, u;
      if (label.indexOf('canli mac girisi') < 0) return;
      value = root.InertPlayerData.publicUrl(a.getAttribute('href'), BASE + '/');
      if (!value) return;
      u = new root.URL(value);
      if (u.port || u.pathname !== '/' || u.search || u.hash || u.origin === BASE) return;
      if (origins.indexOf(u.origin) < 0) origins.push(u.origin);
    });
    if (origins.length !== 1) throw fail('Güncel canlı maç giriş adresi doğrulanamadı.');
    return origins[0];
  }
  function page(value, origin) {
    try {
      origin = origin || BASE;
      var u = new root.URL(value, origin + '/');
      if (/^https:\/\/(?:ardaspor\d+\.top|selcuksporizle\d+\.online)$/.test(u.origin) && !u.username && !u.password && !u.port) u = new root.URL(origin + u.pathname + u.search + u.hash);
      return u.origin === origin && !u.username && !u.password && !u.port && !u.search && !u.hash &&
        /^\/canli-mac\/[a-z0-9-]{1,200}\/?$/.test(u.pathname) ? origin + u.pathname.replace(/\/$/, '') : '';
    } catch (ignore) { return ''; }
  }
  function documentOf(body) {
    if (typeof body !== 'string' || body.length > 2097152) throw fail('Katalog yanıtı geçersiz.');
    return U.envelope(body).doc;
  }
  function cards(body, origin) {
    var d = documentOf(body), rows = [], seen = {};
    Array.prototype.forEach.call(d.querySelectorAll('#matchList a.match-item'), function (a) {
      var url = page(a.getAttribute('href'), origin), title = clean(a.getAttribute('data-title')),
        category = clean(a.getAttribute('data-sport')), time = a.querySelector('.match-time .time');
      if (!url || !title || seen[url]) return;
      seen[url] = true;
      rows.push({contentId:'c001:live:' + new root.URL(url).pathname.split('/').pop(), providerId:'c001',
        pageUrl:url, type:'movie', isLive:true, catalogSection:'live', title:title, rawTitle:title,
        poster:'', description:['CANLI', category, clean(time && time.textContent)].filter(Boolean).join(' · '),
        liveCategory:category, liveKind:category==='TV'?'channel':'event', sources:[], subtitles:[]});
    });
    if (!rows.length) throw fail('Canlı yayın listesi okunamadı.');
    // Keep permanent channels ahead of dated sporting events; preserve order within each group.
    return rows.filter(function (c) { return c.liveCategory === 'TV'; }).concat(rows.filter(function (c) { return c.liveCategory !== 'TV'; }));
  }
  function Provider() { this.client = context.createClient(); this.generation = 0; this.pending = 0; this.target = ''; this.targetAt = 0; this.entryTask = null; }
  Provider.prototype.cancel = function () { this.generation++; this.entryTask = null; this.client.cancel(); };
  Provider.prototype.isIdle = function () { return this.pending === 0; };
  Provider.prototype.read = function (url, parse) {
    var self = this, token = self.generation, end = Math.min(self.deadline || Infinity, Date.now() + 30000);
    self.pending++;
    function check() {
      if (token !== self.generation) { var e = fail('İptal edildi.'); e.cancelled = true; throw e; }
      if (Date.now() >= end) throw fail('Katalog yanıt süresi doldu.');
    }
    return Promise.resolve().then(function () { check(); return self.client.get(url, BASE + '/', {}, {deadline:end, timeoutMs:Math.max(1, end - Date.now()), byteLimit:2097152}); }).then(function (r) {
      self.pending--; check(); return U.withEnvelope(r.body, function () { return parse(r.body); });
    }, function (e) { self.pending--; check(); throw e; });
  };
  Provider.prototype.home = function () { return Promise.resolve({hero:null, movies:[], series:[], links:{}}); };
  Provider.prototype.origin = function () {
    var self = this;
    if (self.target && Date.now() - self.targetAt >= 0 && Date.now() - self.targetAt < 300000) return Promise.resolve(self.target);
    if (self.entryTask) return self.entryTask;
    var task = self.read(BASE + '/', entryOrigin).then(function (origin) {
      if (self.entryTask === task) { self.entryTask = null; self.target = origin; self.targetAt = Date.now(); }
      return origin;
    }, function (e) { if (self.entryTask === task) self.entryTask = null; throw e; });
    self.entryTask = task; return task;
  };
  Provider.prototype.catalog = function () {
    var self = this;
    return self.origin().then(function (origin) { return self.read(origin + '/', function (body) { return cards(body, origin); }); }).catch(function (e) { if (!e.cancelled) self.targetAt = 0; throw e; });
  };
  Provider.prototype.list = function (query, next) {
    if (!query || query.section !== 'live' || next) return Promise.resolve({cards:[], next:null});
    return this.catalog().then(function (rows) { return {cards:rows, next:null}; });
  };
  function fold(value) { return clean(value).replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ı/g,'i'); }
  Provider.prototype.search = function (query) {
    query = fold(query);
    if (!query) return Promise.resolve({cards:[], next:null});
    if (query.length > 100) return Promise.reject(fail('Arama metni çok uzun.'));
    var terms = query.split(' ');
    return this.catalog().then(function (rows) { return {cards:rows.filter(function (c) {
      var value = fold(c.title); return terms.every(function (part) { return value.indexOf(part) >= 0; });
    }), next:null}; });
  };
  Provider.prototype.detail = function (input) {
    var self = this, initial;
    try { initial = new root.URL(input && input.pageUrl); } catch (ignore) { return Promise.reject(fail('Yayın kimliği geçersiz.')); }
    var slug = initial.pathname.replace(/\/$/,'').split('/').pop(), id = 'c001:live:' + slug;
    if (!input || input.contentId !== id || !/^\/canli-mac\/[a-z0-9-]{1,200}\/?$/.test(initial.pathname)) return Promise.reject(fail('Yayın kimliği geçersiz.'));
    return this.origin().then(function (origin) {
      var url = page(input.pageUrl, origin);
      if (!url) throw fail('Yayın adresi geçersiz.');
      return self.read(url, function (body) {
      var d = root.InertPlayerData.doc(body), heading = d.querySelector('meta[property="og:title"]'), frame = d.querySelector('#playerFrame'),
        title = clean(heading && heading.getAttribute('content')).replace(/\s*\|\s*Canlı Maç İzle\s*$/i, ''),
        slug = new root.URL(url).pathname.split('/').pop(), embed;
      try { embed = new root.URL(frame && frame.getAttribute('data-frame-src'), url); } catch (ignore) { throw fail('Yayın oynatıcısı bulunamadı.'); }
      if (!title || embed.origin !== origin || embed.pathname !== '/channel/watch/' + slug || embed.search || embed.hash || embed.username || embed.password)
        throw fail('Seçilen yayın oynatıcısı doğrulanamadı.');
      return {contentId:id, providerId:'c001', pageUrl:url, title:title, rawTitle:title, type:'movie', isLive:true,
        catalogSection:'live', poster:'', description:clean((d.querySelector('meta[name="description"]') || {}).content) || 'Canlı yayın', sources:[], subtitles:[]};
      });
    });
  };
  Provider.prototype.options = function () { return Promise.resolve({genres:[], years:[], languages:[], order:[]}); };
  function Resolver(log, now) { this.delegate = context.createResolver('l001', log, now); }
  Resolver.prototype.cancel = function () { this.delegate.cancel(); };
  Resolver.prototype.resolve = function (content, deadline, notify, hints) { return this.delegate.resolve(content, deadline, notify, hints); };
  root.SiteRegistry.register({id:'c001', name:'C001', base:BASE, prefix:'c001:', storagePrefix:'site.c001.', mark:'C001', subtitle:'C001',
    Provider:Provider, Resolver:Resolver, Parser:{cards:cards, page:page, entryOrigin:entryOrigin}, contentTypes:[], catalogSections:['live'],
    ui:{movieRail:'Canlı yayınlar', seriesRail:'', defaultOrder:'site'}, filterFields:function () { return []; }});
})(window);
