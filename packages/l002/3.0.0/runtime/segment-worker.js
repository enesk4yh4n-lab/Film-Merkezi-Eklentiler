/* Decode only this signed package's PNG adapter away from the TV UI thread. ES5. */
(function(root){
 'use strict';
 root.C002SegmentWorker=function(key){var worker=null,ready=null,closed=false,serial=0,pending={},blob='';
  function fault(){return new Error('L002: Video parcasinin cozumlemesi durduruldu.');}
  function stop(error){if(worker)worker.terminate();worker=null;if(blob)root.URL.revokeObjectURL(blob);blob='';Object.keys(pending).forEach(function(id){var p=pending[id];clearTimeout(p.timer);p.reject(error||fault());});pending={};}
  function initialize(){if(ready)return ready;
   ready=root.FilmPlugins.asset(key,'png-decoder.js').then(function(text){if(closed)throw fault();
    var source='var window=self;\n'+text+'\nonmessage=function(e){try{var result=C002Segments.decode(e.data.data);postMessage({id:e.data.id,data:result},[result]);}catch(error){postMessage({id:e.data.id,error:error.message});}};';
    blob=root.URL.createObjectURL(new Blob([source],{type:'application/javascript'}));worker=new Worker(blob);
    worker.onmessage=function(e){var p=pending[e.data.id];if(!p)return;delete pending[e.data.id];clearTimeout(p.timer);if(e.data.error)p.reject(new Error(e.data.error));else p.resolve(e.data.data);};
    worker.onerror=function(){stop(new Error('L002: Video parcasi cozumleyicisi baslatilamadi.'));ready=null;};
   });return ready;
  }
  return {decode:function(data,deadline){var bytes=new Uint8Array(data);if(bytes.length>376&&bytes[0]===71&&bytes[188]===71&&bytes[376]===71)return Promise.resolve(data);
   if(closed)return Promise.reject(fault());return initialize().then(function(){if(closed||!worker)throw fault();return new Promise(function(resolve,reject){var id=++serial,ms=Math.min(30000,deadline?Math.max(1,deadline-Date.now()):30000);pending[id]={resolve:resolve,reject:reject,timer:setTimeout(function(){stop(new Error('L002: Video parcasi cozumleme suresi doldu.'));ready=null;},ms)};worker.postMessage({id:id,data:data},[data]);});});
  },destroy:function(){closed=true;stop();}};
 };
})(window);
