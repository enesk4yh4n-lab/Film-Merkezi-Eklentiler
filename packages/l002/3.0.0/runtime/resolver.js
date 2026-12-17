/* L002 data-only configuration and live playlist resolver. ES5. */
(function(root){
 'use strict';var context=root.FilmPlugins.context(),D=root.C002LiveData,P=root.C002Protocol;
 var agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36';
 function Resolver(){this.reader=new D.Reader(context.createClient());this.generation=0;this.tasks=[];}
 Resolver.prototype.cancel=function(){this.generation++;this.reader.cancel();this.tasks.slice().forEach(function(t){t.cancel();});this.tasks=[];};
 Resolver.prototype.resolve=function(input,deadline,notify){this.cancel();var self=this,token=self.generation,end=Math.min(deadline||Infinity,Date.now()+30000),selected,protocol,keys,media;
  if(!input||!/^c002:(?:live|event):[a-zA-Z0-9_:-]{1,150}$/.test(input.contentId||''))return Promise.reject(new Error('L002: Yayın kimliği geçersiz.'));
  function check(){if(token!==self.generation){var e=new Error('L002: İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=end)throw new Error('L002: Yayın hazırlama süresi doldu.');}
  function get(url){check();var task=root.MediaNetwork.request(url,{packageKey:context.key,binary:true,kind:'config',referer:selected.origin+'/',headers:{Origin:selected.origin,'User-Agent':agent},deadline:end,timeoutMs:Math.min(12000,end-Date.now()),byteLimit:1048576});self.tasks.push(task);function release(){var i=self.tasks.indexOf(task);if(i>=0)self.tasks.splice(i,1);}return task.promise.then(function(r){release();check();return r.data;},function(e){release();check();throw e;});}
  return self.reader.load(end,true).then(function(rows){check();var card=rows.filter(function(c){return c.contentId===input.contentId;})[0];if(!card)throw new Error('L002: Yayın güncel listede bulunmuyor.');selected=D.player(card.pageUrl);if(!selected)throw new Error('L002: Oynatıcı adresi tanınmadı.');return context.readJSON('protocol.json');}).then(function(value){check();keys=value;if(value.format!==1||typeof value.config!=='string'||typeof value.manifest!=='string')throw new Error('L002: Protokol tanımı geçersiz.');return get(selected.origin+'/api/config');}).then(function(bytes){
   protocol=P.config(bytes,keys.config);var main=protocol[1]&&P.proto(protocol[1][0]),base=main&&main[1]&&P.utf8(main[1][0]),suffix=main&&main[3]&&P.utf8(main[3][0]),url;
   try{url=new root.URL(base);}catch(e){throw new Error('L002: Yayın sunucusu bulunamadı.');}
   if(url.protocol!=='https:'||url.username||url.password||url.port||url.search||url.hash||suffix!=='/fetch')throw new Error('L002: Yayın sunucusu biçimi tanınmadı.');
   media=url.href.replace(/\/?$/,'/')+encodeURIComponent(selected.id)+suffix;return get(media);
  }).then(function(bytes){check();var body=P.manifest(bytes,keys.manifest);if(/METHOD=SAMPLE-AES|KEYFORMAT=/i.test(body))throw new Error('L002: Korumalı yayın desteklenmiyor.');
   var result=[{id:'l002-'+selected.id,label:'SelcukSports · Canlı',type:'hls',url:media,referer:selected.origin+'/',packageKey:context.key,isLive:true,live:true,status:'ready',playlist:true,transport:'native',preferredEngine:'html5',engineSupport:{avplay:'failed'},loaderId:'selcuk-live',loaderConfig:{manifestKey:keys.manifest,origin:selected.origin,referer:selected.origin+'/',userAgent:agent},playbackRequirements:{customLoader:true,requiredHeaders:['Origin']},subtitles:[]}];if(notify)notify(result);return result;
  });
 };
 context.registerResolver({id:'l002',create:function(){return new Resolver();}});
})(window);
