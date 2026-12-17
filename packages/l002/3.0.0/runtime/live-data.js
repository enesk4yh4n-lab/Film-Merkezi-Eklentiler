/* C002 data-only SelcukSports catalog reader. No remote script execution. ES5. */
(function (root) {
 'use strict';
 var U=root.CatalogUtils, gateway='https://www.selcuksportshd.is/', relay='https://tv-relay.enestalhunal.workers.dev/?url=', cached={};
 function fail(message){return new Error('C002: '+message);}
 function site(value){try{var u=new root.URL(value,gateway);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^www\.selcuksportshd[a-z0-9]*\.(?:is|xyz)$/.test(u.hostname)?u.origin+'/':'';}catch(e){return '';}}
 function doc(body){if(typeof body!=='string'||body.length>2097152)throw fail('Katalog yanıtı geçersiz.');return U.envelope(body).doc;}
 function active(body){var d=doc(body),found='';Array.prototype.some.call(d.querySelectorAll('.button-container a.site-button'),function(a){var i=a.querySelector('img[alt]');if(i&&/site\s*giri[sş]/i.test(i.getAttribute('alt')||'')){found=site(a.getAttribute('href'));return !!found;}return false;});if(!found)throw fail('Güncel site giriş adresi bulunamadı.');return found;}
 function player(value){try{var u=new root.URL(value),match=/^\?id=([a-zA-Z0-9_-]{1,100})$/.exec(u.search),id=match&&match[1];return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&/^main\.uxsyplayer[a-z0-9]+\.(?:click|xyz)$/.test(u.hostname)&&u.pathname==='/index.php'&&id?{id:id,url:u.origin+u.pathname+'?id='+encodeURIComponent(id),origin:u.origin}:null;}catch(e){return null;}}
 function fold(v){return U.clean(v).replace(/İ/g,'i').replace(/I/g,'ı').toLowerCase().replace(/ı/g,'i');}
 function hash(v){var n=2166136261;for(var i=0;i<v.length;i++){n^=v.charCodeAt(i);n+=(n<<1)+(n<<4)+(n<<7)+(n<<8)+(n<<24);}return (n>>>0).toString(16);}
 function cards(body){var d=doc(body),rows=[],seen={},groups={tab1:'Futbol',tab2:'Basketbol',tab3:'Tenis',tab5:'TV'};
  Object.keys(groups).forEach(function(group){Array.prototype.forEach.call(d.querySelectorAll('#'+group+' a[data-url]'),function(a){var p=player(a.getAttribute('data-url')),n=a.querySelector('.name'),t=a.querySelector('time'),title=U.clean(n&&n.textContent),time=U.clean(t&&t.textContent),channel=group==='tab5';if(!p||!title)return;
   var id='c002:'+(channel?'live:':'event:')+p.id+(channel?'':':'+hash(fold(title)+'|'+time));if(seen[id])return;seen[id]=true;
   rows.push({contentId:id,providerId:'c002',pageUrl:p.url,title:title,rawTitle:title,type:'movie',isLive:true,catalogSection:'live',poster:'',description:[groups[group],time,title].filter(Boolean).join(' · '),liveCategory:groups[group],liveKind:channel?'channel':'event',liveSource:'C002',sources:[],subtitles:[]});
  });});if(!rows.length)throw fail('Canlı yayın listesi okunamadı.');return rows.filter(function(c){return c.liveKind==='channel';}).concat(rows.filter(function(c){return c.liveKind==='event';}));
 }
 function Reader(client){this.client=client;this.generation=0;this.pending=0;}
 Reader.prototype.cancel=function(){this.generation++;this.client.cancel();};
 Reader.prototype.isIdle=function(){return this.pending===0;};
 Reader.prototype.load=function(deadline,force){var self=this,token=self.generation,end=Math.min(deadline||Infinity,Date.now()+25000);self.pending++;
  function check(){if(token!==self.generation){var e=fail('İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=end)throw fail('Katalog yanıt süresi doldu.');}
  function get(url){check();return self.client.get(relay+encodeURIComponent(url),gateway,{}, {deadline:end,timeoutMs:Math.min(14000,end-Date.now()),byteLimit:2097152}).then(function(r){check();return r.body;});}
  function gatewayLoad(){return get(gateway).then(function(body){var domain=active(body);return get(domain).then(function(html){return {domain:domain,domainAt:Date.now(),rows:cards(html)};});});}
  var work;
  if(!force&&cached.rows&&Date.now()-cached.at<180000)work=Promise.resolve({domain:cached.domain,rows:cached.rows});
  else if(cached.domain&&Date.now()-cached.domainAt<1800000)work=get(cached.domain).then(function(html){return {domain:cached.domain,rows:cards(html)};}).catch(function(e){if(e.cancelled)throw e;check();return gatewayLoad();});
  else work=gatewayLoad();
  return work.then(function(value){self.pending--;check();if(value.rows!==cached.rows)cached.at=Date.now();cached.domainAt=value.domainAt||cached.domainAt||Date.now();cached.domain=value.domain;cached.rows=value.rows;return value.rows.map(function(c){return JSON.parse(JSON.stringify(c));});},function(e){self.pending--;check();throw e;});
 };
 root.C002LiveData={Reader:Reader,cards:cards,active:active,player:player,fold:fold,gateway:gateway,relay:relay};
})(window);
