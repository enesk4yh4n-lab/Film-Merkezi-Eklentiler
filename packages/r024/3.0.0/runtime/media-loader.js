/* Session-local Dailymotion master and request headers; no global transport changes. ES5. */
(function(root){'use strict';var context=root.FilmPlugins.context();
 context.registerLoader('dm-session',function(session){var closed=false,tasks=[],config=session.config;
  return {load:function(url,options){if(closed){var e=new Error('İptal edildi.');e.cancelled=true;throw e;}
   if(url===config.url&&!options.binary)return {promise:Promise.resolve({data:config.master,status:200,url:url}),cancel:function(){}};
   root.PackageNetwork.assert(context.key,url);var address=new root.URL(url);address.hash='';url=address.href;var opts={},headers={};Object.keys(options).forEach(function(k){opts[k]=options[k];});Object.keys(options.headers||{}).forEach(function(k){headers[k]=options.headers[k];});headers['User-Agent']=config.userAgent;headers.Origin='https://geo.dailymotion.com';if(!options.binary&&!headers.Range&&!headers.range)headers.Range='bytes=0-';opts.headers=headers;opts.userAgent=config.userAgent;opts.referer='https://geo.dailymotion.com/';
   var task=session.request(url,opts);tasks.push(task);function done(){var i=tasks.indexOf(task);if(i>=0)tasks.splice(i,1);}return {promise:task.promise.then(function(r){done();if(closed){var e=new Error('İptal edildi.');e.cancelled=true;throw e;}return r;},function(e){done();throw e;}),cancel:function(){task.cancel();}};
  },destroy:function(){closed=true;tasks.slice().forEach(function(t){t.cancel();});tasks=[];config={};}};
 });
})(window);
