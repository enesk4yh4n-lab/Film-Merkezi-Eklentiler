/* Signed-owner MFCH adapter; TS and WPNG segment conversion. ES5. */
(function(root){
 'use strict';var context=root.FilmPlugins.context(),P=root.C002Protocol;
 context.registerLoader('selcuk-live',function(session){var closed=false,tasks=[],config=session.config||{},decoder=new root.C002SegmentWorker(context.key);
  function cancelled(){var e=new Error('L002: Medya isteği iptal edildi.');e.cancelled=true;return e;}
  return {load:function(url,options){
   if(closed)throw cancelled();if(/key/.test(options.kind||''))return session.request(url,options);
   root.PackageNetwork.assert(context.key,url);root.PackageNetwork.assert(context.key,config.referer);
   var settings={},owner=root.FilmPlugins.loaded[context.key],aborted=false;
   Object.keys(options).forEach(function(k){settings[k]=options[k];});settings.binary=true;settings.packageKey=context.key;settings.repositoryId=owner.repo.id;settings.pluginId=owner.manifest.id;
   settings.headers={Origin:config.origin,'User-Agent':config.userAgent};settings.referer=config.referer;settings.deadline=typeof options.deadline==='function'?options.deadline():options.deadline;
   settings.byteLimit=options.binary?options.byteLimit:1048576;
   var task=root.PackageFetchTransport&&root.PackageFetchTransport.supported()?root.PackageFetchTransport.request(url,settings):root.FilmNativeTLS.request(url,config.referer,settings);tasks.push(task);
   function release(){var i=tasks.indexOf(task);if(i>=0)tasks.splice(i,1);}
   var promise=task.promise.then(function(reply){release();if(closed||aborted)throw cancelled();if(!(reply.data instanceof ArrayBuffer))throw new Error('L002: İkili medya yanıtı bekleniyor.');
    if(!options.binary){reply.data=P.manifest(reply.data,config.manifestKey);reply.mimeType='application/vnd.apple.mpegurl';}
    else {return decoder.decode(reply.data,settings.deadline).then(function(data){if(closed||aborted)throw cancelled();reply.data=data;reply.mimeType='video/mp2t';return reply;});}
    return reply;
   },function(e){release();throw e;});return {promise:promise,cancel:function(){aborted=true;task.cancel();}};
  },destroy:function(){closed=true;tasks.slice().forEach(function(t){t.cancel();});tasks=[];decoder.destroy();}};
 });
})(window);
