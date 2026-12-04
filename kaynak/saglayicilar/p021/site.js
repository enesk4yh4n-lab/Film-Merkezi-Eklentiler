(function (root) {
  'use strict';
  var context = root.FilmPlugins.context(), base = context.site.base, U = root.CatalogUtils, I = root.InertPlayerData;
  var pattern = /^\/(film|dizi|anime)\/([^/]+)(?:\/sezon-([1-9]\d*)\/bolum-([1-9]\d*))?\/?$/;
  function parts(path) { var a = /^\/anime\/(.+)-drakkar-series-\d+-s([1-9]\d*)-b([1-9]\d*)\/?$/.exec(path); return a ? [a[0], 'anime', a[1], a[2], a[3]] : pattern.exec(path); }
  var filters = [['action', 'Aksiyon', 'aksiyon', 'aksiyon-macera'], ['comedy', 'Komedi', 'komedi', 'komedi'], ['science-fiction', 'Bilim Kurgu', 'bilim-kurgu', 'bilim-kurgu-fantazi']];
  function safe(value, from) { var u = I.publicUrl(value, from || base + '/'), p = u && new root.URL(u); return p && p.origin === base && !p.port && !p.hash ? u : ''; }
  function text(n, s) { n = n && (s ? n.querySelector(s) : n); return U.clean(n && n.textContent); }
  function image(n, page) { return n ? safe(n.getAttribute('data-src') || n.getAttribute('data-catalog-src') || n.getAttribute('data-frame-src') || n.getAttribute('src'), page) : ''; }
  function id(url, type) { return 'p021:' + type + ':' + new root.URL(url).pathname.replace(/\/$/, ''); }
  function catalog(body, page) {
    var d = I.doc(body), rows = [], seen = {};
    if (!d.querySelector('main,#main-content,.site-wrapper')) throw Error('P021: Katalog alanı okunamadı.');
    Array.prototype.forEach.call(d.querySelectorAll('a.card-link'), function (a) {
      var url = safe(a.getAttribute('href'), page), p = url && new root.URL(url), m = p && !p.search && parts(p.pathname);
      var title = text(a, '.card-title'); if (!m || !title) return;
      if (m[3]) url = base + '/' + m[1] + '/' + m[2];
      var type = m[1] === 'film' ? 'movie' : 'series', key = id(url, type), year = /\b(?:19|20)\d{2}\b/.exec(text(a, '.card-year,.year,.card-meta'));
      if (seen[key]) return; seen[key] = true;
      var c = {contentId: key, providerId: 'p021', type: type, title: title, rawTitle: title, pageUrl: url, poster: image(a.querySelector('img'), page), year: year ? Number(year[0]) : null, sources: [], subtitles: []};
      if (m[1] === 'anime') c.catalogSection = 'animation'; rows.push(c);
    });
    var current = new root.URL(page), n = Number((/\/(\d+)\/?$/.exec(current.pathname) || [])[1]) || 1, stem = current.pathname.replace(/\/\d+\/?$/, '').replace(/\/$/, ''), next = null;
    Array.prototype.some.call(d.querySelectorAll('a.page-link[href]'), function (a) {
      var url = safe(a.getAttribute('href'), page), p = url && new root.URL(url);
      if (p && p.pathname === stem + '/' + (n + 1) && p.search === current.search) { next = {url: url}; return true; } return false;
    });
    return {cards: rows, next: next};
  }
  function details(body, card) {
    return U.withEnvelope(body, function () {
      var env = U.envelope(body), d = env.doc, page = card.pageUrl, m = parts(new root.URL(page).pathname);
      var canonical = d.querySelector('link[rel="canonical"]'), actual = canonical && safe(canonical.getAttribute('href'), page);
      if (!m || actual && actual.replace(/\/$/, '') !== page.replace(/\/$/, '')) throw Error('P021: İçerik sayfası eşleşmedi.');
      var type = m[3] ? 'episode' : m[1] === 'film' ? 'movie' : 'series', schemaType = type === 'episode' ? 'TVEpisode' : type === 'movie' ? 'Movie' : 'TVSeries';
      var schema = env.schema.filter(function (s) { return s['@type'] === schemaType && safe(s.url, page).replace(/\/$/, '') === page.replace(/\/$/, ''); })[0] || {};
      var heading = text(d, 'h1.series-title,h1.movie-title,h1'); if (!heading) throw Error('P021: İçerik bilgileri okunamadı.');
      var out = root.PlayerCore.copy(card), y = /\b(?:19|20)\d{2}\b/.exec(schema.startDate || schema.releaseDate || text(d, '.watch-title-top .series-year,.watch-title-top .movie-year') || schema.datePublished);
      out.title = U.clean(schema.name) || heading; out.rawTitle = out.title; out.type = type;
      out.originalTitle = U.clean(schema.alternateName) || text(d, '.watch-title-top .original-title') || out.originalTitle || '';
      out.description = text(d, '.series-description,.movie-description,.episode-description') || U.clean(schema.description);
      out.genres = Array.isArray(schema.genre) ? schema.genre.map(function (g) { return U.clean(g); }) : [];
      out.cast = Array.isArray(schema.actor) ? schema.actor.map(function (a) { return U.clean(a && a.name); }).filter(Boolean) : [];
      out.year = y ? Number(y[0]) : out.year || null; out.episodes = []; out.seasons = []; out.seasonLinks = []; out.sources = []; out.subtitles = [];
      var og = d.querySelector('meta[property="og:image"]'); out.poster = image(d.querySelector('.series-poster img,.movie-poster img'), page) || safe(og && og.getAttribute('content'), page) || out.poster;
      if (m[1] === 'anime' || out.genres.some(function (g) { return /^(?:anime|animasyon|animation)$/i.test(g); })) out.catalogSection = 'animation';
      var seen = {};
      if (type === 'series') Array.prototype.forEach.call(d.querySelectorAll('a.detail-episode-item[href],a.episode-item[href]'), function (a) {
        var url = safe(a.getAttribute('href'), page), e = url && parts(new root.URL(url).pathname);
        if (!e || !e[3] || e[1] !== m[1] || e[2] !== m[2] || seen[url]) return; seen[url] = true;
        out.episodes.push({contentId: id(url, 'episode'), providerId: 'p021', type: 'episode', pageUrl: url, title: out.title + ' · ' + e[3] + '. Sezon ' + e[4] + '. Bölüm', episodeTitle: text(a, '.detail-episode-subtitle'), poster: out.poster, seriesPageUrl: page, seriesTitle: out.title,
          episode: {seriesId: out.contentId, seriesTitle: out.title, season: Number(e[3]), number: Number(e[4])}, sources: [], subtitles: []});
      });
      out.episodes.sort(function (a, b) { return a.episode.season - b.episode.season || a.episode.number - b.episode.number; });
      out.episodes.forEach(function (e) { if (out.seasons.indexOf(e.episode.season) < 0) out.seasons.push(e.episode.season); });
      return root.ContentIdentity ? root.ContentIdentity.attachDetail(out, root.ContentIdentity.fromPage(body, page)) : out;
    });
  }
  function Provider() { this.client = context.createClient(); this.generation = 0; this.pending = 0; }
  Provider.prototype.cancel = function () { this.generation++; this.client.cancel(); };
  Provider.prototype.isIdle = function () { return this.pending === 0; };
  Provider.prototype.request = function (url, parser) {
    var self = this, generation = this.generation, end = Math.min(this.deadline || Infinity, Date.now() + 30000);
    if (!safe(url)) return Promise.reject(Error('P021: Adres reddedildi.')); this.pending++;
    return this.client.get(url, base + '/', {}, {deadline: end, timeoutMs: Math.min(10000, Math.max(1, end - Date.now()))}).then(function (r) {
      self.pending--; if (generation !== self.generation) { var e = Error('İptal edildi.'); e.cancelled = true; throw e; } return parser(r.body);
    }, function (e) { self.pending--; throw e; });
  };
  Provider.prototype.home = function () { return this.request(base + '/', function (body) { var c = catalog(body, base + '/').cards; return {hero: c[0], movies: c.filter(function (r) { return r.type === 'movie'; }), series: c.filter(function (r) { return r.type === 'series'; }), links: {}}; }); };
  Provider.prototype.list = function (q, next) {
    q = q || {}; if (q.section && q.section !== 'animation') return Promise.resolve({cards: [], next: null});
    var type = q.type === 'movie' ? 'movie' : 'series', path = q.section === 'animation' ? '/animeler' : type === 'movie' ? '/filmler' : '/diziler';
    if (!q.section) filters.some(function (f) { if (!q.filters || q.filters.genre !== f[0]) return false; path += '/' + (type === 'movie' ? f[2] : f[3]); return true; });
    var url = next && safe(next.url) || base + path;
    return this.request(url, function (body) { var r = catalog(body, url); r.cards = r.cards.filter(function (c) { return q.section === 'animation' || c.type === type; }); return r; });
  };
  Provider.prototype.search = function (query, force, next) { query = U.clean(query).slice(0, 100); if (!query) return Promise.resolve({cards: [], next: null}); var url = next && safe(next.url) || base + '/search?q=' + encodeURIComponent(query); return this.request(url, function (b) { return catalog(b, url); }); };
  Provider.prototype.detail = function (c) { var url = safe(c.pageUrl); if (!url || !parts(new root.URL(url).pathname)) return Promise.reject(Error('P021: İçerik adresi geçersiz.')); return this.request(url, function (b) { return details(b, c); }); };
  Provider.prototype.identity = Provider.prototype.detail;
  Provider.prototype.seriesLanguage = function () { return Promise.resolve({language: ''}); };
  Provider.prototype.options = function () { return Promise.resolve({genres: [], years: [], languages: [], order: [{value: 'site', label: 'Site sırası'}], quickFilters: filters.map(function (f) { return {id: 'p021-' + f[0], label: f[1], types: ['movie', 'series'], query: {filters: {genre: f[0]}}}; })}); };
  function Resolver() { this.delegate = context.createResolver('r021'); }
  Resolver.prototype.cancel = function () { this.delegate.cancel(); };
  Resolver.prototype.resolve = function (c, d, n, h) { return this.delegate.resolve(c, d, n, h); };
  root.SiteRegistry.register({id: 'p021', name: 'P021', base: base, prefix: 'p021:', storagePrefix: 'site.p021.', mark: 'P021', contentTypes: ['movie', 'series'], catalogSections: ['animation'], supportsQuickFilters: true, Provider: Provider, Resolver: Resolver, ui: {movieRail: 'Filmler', seriesRail: 'Diziler', defaultOrder: 'site'}, filterFields: function () { return []; }});
})(window);
