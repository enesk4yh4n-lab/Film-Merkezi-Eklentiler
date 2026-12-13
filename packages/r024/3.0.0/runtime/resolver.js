/* R024 reads only the active broadcaster Dailymotion configuration. ES5. */
(function(root){
 'use strict';
 var context=root.FilmPlugins.context(),I=root.InertPlayerData,base='https://www.izle7.com',geo='https://geo.dailymotion.com';
 var ua='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36';
 function fail(stage,message){var e=new Error('R024: '+message);e.stage=stage;return e;}
 function pageUrl(value){var u=I.publicUrl(value,base),p=u&&new root.URL(u);return p&&p.origin===base&&!p.search&&!p.hash&&!p.port&&/^\/(kanal7|ulketv)\/izle-\d+-[a-z0-9-]+\.html$/.test(p.pathname)?u:'';}
 function masterUrl(value){var u=I.publicUrl(value,geo),p=u&&new root.URL(u);return p&&p.origin==='https://cdndirector.dailymotion.com'&&!p.port&&!p.hash&&/^\/cdn\/manifest\/video\/[a-zA-Z0-9]+\.m3u8$/.test(p.pathname)?u:'';}
 function Resolver(){this.client=context.createClient();this.media=context.createClient({media:true});this.generation=0;}
 Resolver.prototype.cancel=function(){this.generation++;this.client.cancel();this.media.cancel();};
 Resolver.prototype.resolve=function(content,deadline,notify){this.cancel();var self=this,token=self.generation,end=Math.min(deadline||Infinity,Date.now()+30000),page=pageUrl(content.pageUrl),option={sourceId:'r024-dailymotion',label:'Dailymotion',status:'pending',stage:'page'},out=[];
  if(!page)return Promise.reject(fail('page','Bölüm adresi geçersiz.'));out.options=[option];
  function check(){if(token!==self.generation){var e=fail('cancel','İptal edildi.');e.cancelled=true;throw e;}if(Date.now()>=end)throw fail('timeout','Kaynak süresi doldu.');}
  function publish(){if(notify)notify(out);}
  function get(client,url,ref,range){check();var headers={'User-Agent':ua,Origin:geo};if(range)headers.Range='bytes=0-';return client.get(url,ref,headers,{deadline:end,timeoutMs:Math.min(10000,end-Date.now()),byteLimit:2097152}).then(function(r){check();return r.body;});}
  publish();
  return get(self.client,page,base+'/').then(function(body){var d=I.doc(body),match;
   if(!d.querySelector('#dailyMotionVid')||!/dailymotion\.createPlayer\(\s*["']dailyMotionVid["']/.test(body))throw fail('unavailable','Etkin bölüm oynatıcısı bulunamadı.');
   match=/\bvar\s+play_video\s*=\s*(["'])([a-zA-Z0-9]{6,30})\1\s*;/.exec(body);if(!match)throw fail('decode','Bölüm video kimliği okunamadı.');
   option.stage='api';publish();
   function load(refreshed){return get(self.media,geo+'/videos/'+match[2]+'?ts='+Date.now()+'-'+Math.random().toString(36).slice(2),geo+'/').then(function(body){var data;try{data=JSON.parse(body);}catch(ignore){throw fail('api','Video yanıtı geçerli JSON değil.');}
    if(data.error){var code=String(data.error.code||data.error.type||'restricted').slice(0,40);throw fail('access','Yayıncı video erişimini kısıtlıyor ('+code+').');}
    if(data.stream&&data.stream.stream_type!=='recorded')throw fail('unsupported','Bu paket canlı yayın açmaz.');
    var media=masterUrl(data.stream&&data.stream.url);if(!media)throw fail('unavailable','İzinli bölüm HLS adresi bulunamadı.');option.stage='manifest';publish();
    return get(self.media,media,geo+'/',true).then(function(master){if(!/^\s*#EXTM3U/.test(master))throw fail('manifest','Bölüm listesi HLS değil.');if(/METHOD=SAMPLE-AES|KEYFORMAT=/i.test(master))throw fail('unsupported','DRM korumalı video desteklenmiyor.');
     var lines=master.split(/\r?\n/),variants=0;lines.forEach(function(line){if(!line||line.charAt(0)==='#')return;var u=I.publicUrl(line,media),p=u&&new root.URL(u);if(!p||!/^https:\/\/(?:[a-z0-9-]+\.)+dmcdn\.net$/i.test(p.origin))throw fail('policy','Video listesinde tanınmayan CDN kökeni var.');variants++;});if(!variants)throw fail('manifest','Video kalitesi bulunamadı.');
     var source={id:option.sourceId,sourceId:option.sourceId,label:'Dailymotion',url:media,type:'hls',referer:geo+'/',userAgent:ua,packageKey:context.key,preferredEngine:'html5',loaderId:'dm-session',loaderConfig:{url:media,master:master,userAgent:ua},playbackRequirements:{customLoader:true,requiredHeaders:[]},subtitles:[]};
     if(root.FilmDeviceProfile&&root.FilmDeviceProfile.version==='7.0'){
      // AVPlay accepts the signed CDN playlist, but not the director's Range
      // handshake. The HTML5 session loader remains unchanged on other TVs.
      var selected='',selectedHeight=0;
      lines.forEach(function(line,index){
       if(!/^#EXT-X-STREAM-INF:/.test(line))return;
       var size=/\bRESOLUTION=\d+x(\d+)/.exec(line),height=size?Number(size[1]):0;
       var next=lines[index+1],candidate=next&&next.charAt(0)!=='#'&&I.publicUrl(next.trim(),media);
       if(candidate&&height>selectedHeight&&height<=1080){selected=candidate;selectedHeight=height;}
      });
      if(selected){source.url=selected;source.preferredEngine='avplay';delete source.loaderId;delete source.loaderConfig;source.playbackRequirements={requiredHeaders:['User-Agent']};}
     }
     out.push(source);option.status='ready';option.stage='';publish();return out;
    },function(error){check();if(!refreshed&&error.stage==='http'&&(error.code===401||error.code===403)&&end-Date.now()>1500){option.stage='refresh';publish();return load(true);}throw error;});
   });}
   return load(false);
  }).catch(function(e){if(token!==self.generation)e.cancelled=true;option.status='error';option.stage=e.stage||'network';option.detail=root.PlayerCore.safeMessage(e.message);e.sourceOptions=[option];publish();throw e;});
 };
 context.registerResolver({create:function(){return new Resolver();}});
})(window);
