window.PackageCatalogExtraConfig = {"index":"/","collectionPath":"^/Kategori/marvel-filmleri/$","moviePath":"^/[^/]+\\.htmlss/$","idStyle":"trim","contentLinks":"a.v100-card[href],.custom-card-wrapper a[href],.v50-card a[href]","fixedCollections":[{"title":"Marvel Filmleri","url":"/Kategori/marvel-filmleri/"}],"originLists":[{"id":"local","types":["movie"],"url":"/Kategori/tur/yerli-filmler-izle/"}]};
/* Optional site-owned catalog metadata and editorial collections. No site script executes. */
(function(root){
 'use strict';var context=root.FilmPlugins.context(),site=root.SiteRegistry.get(context.site.id),config=root.PackageCatalogExtraConfig;
 if(!site||!config)return;
 var U=root.CatalogUtils,Old=site.Provider;
 function safe(value,page){try{var u=new root.URL(value,page||site.base);if((u.origin==='https://filmizleme.click'||u.origin==='https://filmizle.ink')&&!u.username&&!u.password&&!u.port)u=new root.URL(site.base+u.pathname+u.search+u.hash);return u.origin===site.base&&!u.username&&!u.password?u.href:'';}catch(e){return '';}}
 function clean(n){return U.clean(n&&n.textContent);}
 function title(a){var img=a.querySelector('img'),h=a.querySelector('h2,h3,h4,.title,.name,.kg-bookmark-title,.nf-home-curations-preview__name');return (clean(h)||U.clean(a.getAttribute('title')||a.getAttribute('aria-label'))||U.clean(img&&img.getAttribute('alt'))||clean(a)).replace(/\s*\d+\s*(?:film|dizi|içerik)\s*$/i,'').replace(/collections_bookmark|chevron_right/g,'').replace(/\s+(?:izle|afişi|seçkisini aç|koleksiyonunu aç)$/i,'').trim();}
 function image(a,page){var img=a.querySelector('img:not(.kg-bookmark-icon)')||a.parentNode&&a.parentNode.querySelector('img:not(.kg-bookmark-icon)');return img?U.url(img.getAttribute('data-catalog-src')||img.getAttribute('data-src')||img.getAttribute('data-original')||img.getAttribute('src'),page):'';}
 function Provider(cache){Old.call(this,cache);this.extraClient=context.createClient();this.extraGeneration=0;}
 Provider.prototype=Object.create(Old.prototype);Provider.prototype.constructor=Provider;
 Provider.prototype.cancel=function(){this.extraGeneration++;this.extraClient.cancel();if(Old.prototype.cancel)Old.prototype.cancel.call(this);};
 Provider.prototype.extraRequest=function(url){var self=this,token=this.extraGeneration;return this.extraClient.get(url,site.base+'/',config.headers||{}, {deadline:this.deadline||Date.now()+15000}).then(function(r){if(token!==self.extraGeneration){var e=new Error('Cancelled');e.cancelled=true;throw e;}var doc=U.envelope(r.body).doc;doc.catalogExtraBody=r.body;return doc;});};
 Provider.prototype.options=function(){return Promise.resolve(Old.prototype.options?Old.prototype.options.call(this):{}).then(function(o){o=o&&typeof o==='object'&&!Array.isArray(o)?o:{};o.catalogOriginFilters=(config.originLists||[]).map(function(v){return {id:v.id,types:v.types,query:{type:v.types.length===1?v.types[0]:null,url:safe(v.url),catalogOrigin:v.id}};});return o;});};
 Provider.prototype.list=function(query,next,force){
  if(!query||query.section!=='collections')return Old.prototype.list.call(this,query,next,force).then(function(r){if(query&&query.catalogOrigin)(r.cards||[]).forEach(function(c){c.productionOrigin=query.catalogOrigin;});return r;});
  var url=next&&safe(next.url)||safe(config.index),self=this;
  return this.extraRequest(url).then(function(doc){var seen={},cards=[];
   Array.prototype.forEach.call(doc.querySelectorAll(config.collectionLinks||'main a[href]'),function(a){var page=safe(a.getAttribute('href'),url);if(!page||!new RegExp(config.collectionPath).test(new root.URL(page).pathname)||seen[page])return;var name=title(a);if(!name||/^(?:tümünü gör|koleksiyonlar|listeler|seriler|devamını oku|yazıyı oku)$/i.test(name))return;seen[page]=true;cards.push({contentId:site.prefix+'collection:'+new root.URL(page).pathname,providerId:site.id,pageUrl:page,type:'collection',catalogSection:'collections',title:name,poster:image(a,url)});});
   (config.fixedCollections||[]).forEach(function(v){var page=safe(v.url);if(page&&!seen[page])cards.push({contentId:site.prefix+'collection:'+new root.URL(page).pathname,providerId:site.id,pageUrl:page,type:'collection',catalogSection:'collections',title:v.title,poster:''});});
   if(!cards.length&&!/henüz koleksiyon yok|henuz koleksiyon yok|koleksiyon bulunamad|no collections/i.test(clean(doc.body))&&!doc.querySelector('main'))throw new Error('Koleksiyon bilgileri okunamadı.');
   var n=doc.querySelector('a[rel=next]'),page=n&&safe(n.getAttribute('href'),url),current=Number((/[?&]page=(\d+)/.exec(url)||/\/(?:sayfa|page)\/(\d+)/.exec(url)||[])[1])||1;
   if(!page)Array.prototype.some.call(doc.querySelectorAll('.pagination a[href],.pagination-wrap a[href]'),function(a){var u=safe(a.getAttribute('href'),url),number=Number((/[?&]page=(\d+)/.exec(u)||/\/(?:sayfa|page)\/(\d+)/.exec(u)||[])[1]);if(u&&number===current+1){page=u;return true;}return false;});
   return {cards:cards,next:page&&page!==url?{url:page}:null};
  });
 };
 Provider.prototype.detail=function(card,force){
  if(card.type!=='collection')return Old.prototype.detail.call(this,card,force);
  var url=safe(card.pageUrl);if(!url)return Promise.reject(new Error('Koleksiyon adresi geçersiz.'));
  return this.extraRequest(url).then(function(doc){var items=[],seen={};
   Array.prototype.forEach.call(doc.querySelectorAll(config.contentLinks||'main a[href]'),function(a){var page=safe(a.getAttribute('href'),url),name=title(a),path=page&&new root.URL(page).pathname,match=path&&new RegExp(config.moviePath).test(path),series=path&&config.seriesPath&&new RegExp(config.seriesPath).test(path);if(!page||!name||(!match&&!series)||seen[page])return;seen[page]=true;var y=/(?:19|20)\d{2}/.exec(clean(a)),type=series?'series':'movie',key=path.replace(/\/$/,'');if(config.idStyle==='trim')key=path.replace(/^\/+|\/+$/g,'');if(config.idStyle==='p018')key=path.replace(/^\/(?:dizi\/)?/,'');if(config.idStyle==='numeric'){var num=/\/(?:film|dizi)\/(\d+)/.exec(path);if(!num)return;key=num[1];}items.push({contentId:site.prefix+type+':'+key,providerId:site.id,pageUrl:page,type:type,title:name,year:y?+y[0]:null,poster:image(a,url),ordinal:items.length+1});});
   if(!items.length&&site.Parser&&typeof site.Parser.catalog==='function'){try{var parsed=site.Parser.catalog(doc.catalogExtraBody,url);items=parsed.cards||parsed.movies||parsed||[];if(!Array.isArray(items))items=[];items.forEach(function(c,i){c.ordinal=i+1;});}catch(ignore){}}
   var d=root.PlayerCore.copy(card);d.description=clean(doc.querySelector('meta[name=description]'))||clean(doc.querySelector('.description,.summary'));d.collectionItems=items.slice(0,200);d.episodes=[];d.seasons=[];d.cast=[];d.genres=[];d.collectionTitles=d.collectionItems.map(function(c){return c.title;});return d;
  });
 };
 site.Provider=Provider;site.catalogSections=(site.catalogSections||[]).concat(['collections']);
 root.PackageCatalogExtraConfig=null;
})(window);
