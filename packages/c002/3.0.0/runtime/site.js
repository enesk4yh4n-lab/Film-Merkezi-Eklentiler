/* C002 live channels and sports schedule. ES5. */
(function(root){
 'use strict';var context=root.FilmPlugins.context(),D=root.C002LiveData;
 function Provider(){this.reader=new D.Reader(context.createClient());}
 Provider.prototype.cancel=function(){this.reader.cancel();};
 Provider.prototype.isIdle=function(){return this.reader.isIdle();};
 Provider.prototype.home=function(){return Promise.resolve({hero:null,movies:[],series:[],links:{}});};
 Provider.prototype.list=function(q,next,force){if(!q||q.section!=='live'||next)return Promise.resolve({cards:[],next:null});return this.reader.load(this.deadline,force).then(function(rows){return {cards:rows,next:null};});};
 Provider.prototype.search=function(q){q=D.fold(q);if(!q)return Promise.resolve({cards:[],next:null});if(q.length>100)return Promise.reject(Error('C002: Arama metni çok uzun.'));var terms=q.split(' ');return this.reader.load(this.deadline).then(function(rows){return {cards:rows.filter(function(c){var title=D.fold(c.title);return terms.every(function(t){return title.indexOf(t)>=0;});}),next:null};});};
 Provider.prototype.detail=function(input){if(!input||!/^c002:(?:live|event):[a-zA-Z0-9_:-]{1,150}$/.test(input.contentId||''))return Promise.reject(Error('C002: Yayın kimliği geçersiz.'));return this.reader.load(this.deadline).then(function(rows){var card=rows.filter(function(c){return c.contentId===input.contentId;})[0];if(!card)throw Error('C002: Yayın artık güncel listede bulunmuyor.');return card;});};
 Provider.prototype.options=function(){return Promise.resolve({genres:[],years:[],languages:[],order:[]});};
 function Resolver(log,now){this.delegate=context.createResolver('l002',log,now);}
 Resolver.prototype.cancel=function(){this.delegate.cancel();};
 Resolver.prototype.resolve=function(content,deadline,notify,hints){return this.delegate.resolve(content,deadline,notify,hints);};
 root.SiteRegistry.register({id:'c002',name:'C002',base:D.gateway,prefix:'c002:',storagePrefix:'site.c002.',mark:'C002',subtitle:'C002',Provider:Provider,Resolver:Resolver,Parser:D,contentTypes:[],catalogSections:['live'],ui:{movieRail:'Canlı yayınlar',seriesRail:'',defaultOrder:'site'},filterFields:function(){return [];}});
})(window);
