(function (root) {
  'use strict';
  var context=root.FilmPlugins.context(), I=root.InertPlayerData, U=root.CatalogUtils, param=root.CatalogSiteKit.param;
  var usePlatformApi=!/\bTizen (?:4|5)\.0(?:[; )]|$)/i.test(root.navigator&&root.navigator.userAgent||'');
  var base='https://liderfilmizle.vip', player='https://play.liderfilm.cc', embedded='https://x.ag2m5.cfd';
  var episodeMedia=/^https:\/\/[a-z0-9-]+\.uk-traffic-076\.com$/;
  var film=/^\/[a-z0-9-]+$/, episode=/^\/dizi\/[a-z0-9-]+\/sezon-[1-9]\d*\/bolum-[1-9]\d*$/;
  var vod=/^\/vod\/([a-z0-9_-]{5,64})$/i, embed=/^\/embed-([a-z0-9]{8,32})\.html$/i;
  function fail(stage,message){var e=Error('R018: '+message);e.stage=stage;return e;}
  function getUrl(value,from,origin,pattern){
    var u=I.publicUrl(value,from),p=u&&new root.URL(u);
    return p&&p.origin===origin&&!p.hash&&!p.port&&pattern.test(p.pathname)?u:'';
  }
  function parsedJson(body){
    try{return JSON.parse(body);}catch(ignore){throw fail('decode','Oynatıcı verisi okunamadı.');}
  }
  function options(body,page){
    var m=/\bwindow\._vs\s*=\s*/.exec(body);
    if(!m)throw fail('unavailable','Sayfada oynatılabilir kaynak bulunamadı.');
    var raw=I.literal(body,m.index+m[0].length).value;
    if(raw.length>65536||!/^[A-Za-z0-9+/=]+$/.test(raw))throw fail('decode','Kaynak listesi biçimi geçersiz.');
    var list=parsedJson(root.atob(raw)),out=[],seen={};
    if(!Array.isArray(list)||list.length>20)throw fail('decode','Kaynak sayısı geçersiz.');
    list.forEach(function(v){
      if(!v||!(/^(?:default|custom_\d{1,2})$/.test(v.id)))return;
      var u=getUrl(v.url,page,player,vod)||getUrl(v.url,page,player,embed);
      if(!u||seen[u])return;seen[u]=true;
      out.push({id:'r018-'+v.id.replace('_','-'),label:vod.test(new root.URL(u).pathname)?'Lider HLS':'PlayerJS',url:u});
    });
    if(!out.length) throw fail('unavailable','Desteklenen tam içerik kaynağı yok.');
    return out;
  }
  function proxy(value,frame){
    var u=getUrl(value,frame,player,/^\/player\/stream\.php$/);
    var source=u&&I.publicUrl(param(u,'url'));
    return source?u:'';
  }
  function packedVod(body,frame){
    var match=/\bvar\s+CFG\s*=\s*\{\s*src\s*:\s*/.exec(body);
    if(!match)throw fail('decode','HLS oynatıcı ayarı bulunamadı.');
    var content=body.slice(match.index,match.index+90000), src=I.literal(body,match.index+match[0].length).value;
    var u=proxy(src,frame);
    if(!u)throw fail('policy','HLS aktarım adresi izinli oynatıcıdan gelmedi.');
    var subs=[], data=/\bsubs\s*:\s*(\[[^\r\n]*\])\s*\}/.exec(content);
    if(data&&data[1].length<65536){
      var actual=parsedJson(data[1]);
      if(Array.isArray(actual))actual.slice(0,16).forEach(function(c){
        if(!c)return;
        var path=proxy(c.url,frame);if(!path)return;
        var ext=/\.(vtt|srt)(?:[?#]|$)/i.exec(param(path,'url'));if(!ext)return;
        var label=U.clean(c.label);
        subs.push({id:'r018-caption-'+subs.length,url:path,label:label||'Altyazı',language:/türkçe|turkish/i.test(label)?'tr':/english|ingilizce/i.test(label)?'en':'',format:ext[1].toLowerCase(),referer:frame,packageKey:context.key});
      });
    }
    return {url:u,type:'hls',referer:frame,subtitles:subs};
  }

  function episodeProxy(body,frame,id){
    var match=/\bvar\s+CFG\s*=\s*\{\s*src\s*:\s*/.exec(body);
    if(!match)return null;
    var address=I.publicUrl(I.literal(body,match.index+match[0].length).value,frame);
    var proxyUrl=address&&new root.URL(address);
    if(!proxyUrl||!/^https:\/\/[a-z0-9-]+\.innfaz[0-9]{2}(?:-[a-z0-9]{1,32})?\.workers\.dev$/.test(proxyUrl.origin)||
        proxyUrl.pathname!=='/'||proxyUrl.hash||proxyUrl.port)
      throw fail('policy','Bölüm aktarım sunucusu doğrulanamadı.');
    var target=I.publicUrl(param(address,'url')),media=target&&new root.URL(target);
    if(!media||!episodeMedia.test(media.origin)||media.hash||media.port||
        !new RegExp('^/hls2/[0-9]+/[0-9]+/'+id+'(?:_n)?/master\\.m3u8$').test(media.pathname))
      throw fail('identity','Bölüm aktarımı seçilen video ile eşleşmedi.');
    // Keep the site's active relay: a direct CDN request is not equivalent.
    // The nested CDN asset is still checked against the selected episode.
    return {url:address,type:'hls',referer:player+'/',subtitles:[],
      playbackRequirements:{requiredHeaders:['Referer']}};
  }

  function Resolver(){this.client=context.createClient();this.media=context.createClient({media:true});this.api=context.createClient({platformText:usePlatformApi});this.generation=0;}
  Resolver.prototype.cancel=function(){this.generation++;this.client.cancel();this.media.cancel();this.api.cancel();};
  Resolver.prototype.resolve=function(content,deadline,notify){
    this.cancel();
    var self=this,generation=this.generation,page=I.publicUrl(content.pageUrl),p=page&&new root.URL(page),out=[],rows=[],last;
    if(!p||p.origin!==base||p.search||p.hash||p.port||(!film.test(p.pathname)&&!episode.test(p.pathname))||content.type==='series')
      return Promise.reject(fail('page','Geçersiz film veya bölüm adresi.'));
    deadline=Math.min(deadline||Infinity,Date.now()+30000);
    function check(){
      if(generation!==self.generation){var e=fail('cancel','İptal edildi.');e.cancelled=true;throw e;}
      if(Date.now()>=deadline)throw fail('timeout','Kaynak zaman aşımı.');
    }
    function get(client,u,ref,headers){
      check();
      headers = headers || {}; headers['User-Agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
      return client.get(u,ref,headers, {deadline:deadline,timeoutMs:Math.min(usePlatformApi?7500:12000,Math.max(1,deadline-Date.now())),byteLimit:2097152})
        .then(function(r){check();return r.body;});
    }
    function follow(entry, fallback){
      return get(self.client,entry.url,page).then(function(body){
        var m=embed.exec(new root.URL(entry.url).pathname);
        if(fallback&&entry.fallbackId)m=[null,entry.fallbackId];
        if(!m)return packedVod(body,entry.url);
        var proxyMedia=fallback?null:episodeProxy(body,entry.url,m[1]);
        if(proxyMedia)return get(self.media,proxyMedia.url,proxyMedia.referer).then(function(hls){
          if(!/^\s*#EXTM3U/.test(hls))throw fail('manifest','Bölüm aktarımı HLS listesi vermedi.');
          proxyMedia.verifiedManifest=hls;return proxyMedia;
        }).catch(function(error){
          check();if(error.cancelled||error.byteLimitExceeded)throw error;
          var declared=/["']dizipalFallback["']\s*:\s*["']([a-z0-9]{8,32})["']/.exec(body);
          if(!declared||declared[1]!==m[1])throw error;
          return follow({url:player+'/player/dizipal.php?id='+encodeURIComponent(m[1])+'&_embed=1',fallbackId:m[1]},true);
        });
        var n=I.doc(body).querySelector('iframe#embed-frame[src], iframe[data-frame-src]');
        var url=n&&getUrl(n.getAttribute('data-frame-src') || n.getAttribute('src'),entry.url,embedded,embed);
        if(!url||embed.exec(new root.URL(url).pathname)[1]!==m[1])throw fail('identity','Bölüm oynatıcı kimliği eşleşmedi.');
        return get(self.client,url,entry.url).then(function(playerBody){
          if(!/\bnew\s+Playerjs\(\s*\{/.test(playerBody))throw fail('decode','Bölümün etkin oynatıcısı bulunamadı.');
          var call=/\bfetch\(\s*(?=['"]\/dl\?op=get_stream[&])/.exec(playerBody);
          if(!call)throw fail('decode','Bölüm oynatma isteği bulunamadı.');
          var address=getUrl(I.literal(playerBody,call.index+call[0].length).value,url,embedded,/^\/dl$/);
          if(!address||param(address,'op')!=='get_stream'||!/^\d{1,12}$/.test(param(address,'view_id'))||!param(address,'hash'))
            throw fail('identity','Bölüm oynatma isteğinin biçimi geçersiz.');
          return get(self.api,address,url,{'Origin':embedded,'Sec-Fetch-Site':'same-origin','Sec-Fetch-Mode':'cors','Sec-Fetch-Dest':'empty'}).then(function(text){
            var data=parsedJson(text);
            if(!data||typeof data!=='object'||Array.isArray(data))
              throw fail('decode','Oynatma sunucusunun yanıtı geçersiz.');
            if(data.error==='unauthorized')throw fail('access','Kaynak sunucusu oynatma isteğini reddetti.');
            if(data.error||!data.url)throw fail('unavailable','Kaynak sunucusu medya adresi vermedi.');
            if(typeof data.url!=='string')throw fail('decode','Yayın adresinin biçimi geçersiz.');
            var candidate=I.publicUrl(data.url,url),origin=candidate&&new root.URL(candidate).origin;
            var external=origin&&episodeMedia.test(origin)?getUrl(candidate,url,origin,/^\/hls2\/.+\.m3u8$/i):'';
            var media=external||getUrl(data.url,url,embedded,/\.m3u8$/i);
            if(!media)throw fail('unsupported','Bölümün medya kökeni veya biçimi doğrulanamadı.');
            return {url:media,type:'hls',referer:external?embedded+'/':url,subtitles:[]};
          });
        });
      });
    }
    function publish(){out.options=rows;if(notify)notify(out);}
    return get(self.client,page,base+'/').then(function(pageBody){
      var d=I.doc(pageBody),node=d.querySelector('meta[property="og:url"]');
      if(!node||I.publicUrl(node.getAttribute('content'),page)!==page)throw fail('identity','Yanıt seçilen içerikle eşleşmedi.');
      var found=options(pageBody,page);
      rows=found.map(function(x){return {sourceId:x.id,label:x.label,status:'pending',stage:'embed'};});
      publish();
      return found.reduce(function(chain,e,index){return chain.then(function(){
        if(Date.now()>=deadline){rows[index].status='error';rows[index].stage='timeout';return;}
        return follow(e).then(function(media){
          return (media.verifiedManifest?Promise.resolve(media.verifiedManifest):get(self.media,media.url,media.referer)).then(function(hls){
            if(!/^\s*#EXTM3U/.test(hls))throw fail('manifest','HLS listesi açılmadı.');
            if(/SAMPLE-AES|KEYFORMAT="[^"]*(?:widevine|playready)/i.test(hls))throw fail('unsupported','Kaynak DRM gerektiriyor.');
            out.push({id:e.id,label:e.label,url:media.url,type:media.type,referer:media.referer,
              preferredEngine:'html5',packageKey:context.key,subtitles:media.subtitles,
              playbackRequirements:media.playbackRequirements});
            rows[index].status='ready';rows[index].stage='';
          });
        }).catch(function(error){
          if(generation!==self.generation)check();
          last=error;rows[index].status='error';rows[index].stage=error.stage||'network';
          rows[index].detail=root.PlayerCore.safeMessage(error.message);
        }).then(publish);
      });},Promise.resolve());
    }).then(function(){
      if(generation!==self.generation)check();
      if(out.length)return out;
      var error=last||fail('unavailable','Oynatılabilir kaynak bulunamadı.');
      error.sourceOptions=rows;throw error;
    });
  };
  context.registerResolver({create:function(){return new Resolver();}});
})(window);

