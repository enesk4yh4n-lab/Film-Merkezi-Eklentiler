'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto'),vm=require('vm'),acorn=require('acorn'),assert=require('assert/strict'),{execFileSync}=require('child_process');
const {expandOrigins}=require('./cdn-origins.cjs');
const root=path.resolve(__dirname,'..'),work=fs.mkdtempSync(path.join(os.tmpdir(),'film-sdk200-')),out=work;
function cli(args){return JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'cli.cjs'),...args],{env:{...process.env,FILM_MERKEZI_SDK_HOME:path.join(work,'identity')},encoding:'utf8',stdio:'pipe'}));}
const checks=[];try{
 const keyOut=path.join(work,'identity'),repo=path.join(work,'repo'),r=path.join(work,'r101'),p=path.join(work,'p101');
 cli(['init','--project',r,'--id','r101','--name','R101','--type','resolver']);cli(['init','--project',p,'--id','p101','--name','P101']);
 for(const project of [r,p]){const meta=JSON.parse(fs.readFileSync(path.join(project,'addon.json')));assert.equal(meta.minAppVersion,'3.0.0');assert.equal(meta.minCoreVersion,'2.2.0');}
 checks.push('New projects require WGT 3.0.0 and core 2.2.0');
 const first=cli(['pack','--project',r,'--out',repo,'--publisher','Independent SDK Test']);
 const keyFile=path.join(keyOut,fs.readdirSync(keyOut)[0]),keyBefore=crypto.createHash('sha256').update(fs.readFileSync(keyFile)).digest('hex');
 const second=cli(['pack','--project',p,'--out',repo,'--publisher','Independent SDK Test']);assert.equal(first.fingerprint,second.fingerprint);
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(keyFile)).digest('hex'),keyBefore);checks.push('independent publisher key generated outside project and reused');
 const index=JSON.parse(fs.readFileSync(path.join(repo,'filmmerkezi-repository.json')));assert.equal(index.schemaVersion,2);assert.equal(index.plugins.length,2);
 const m=JSON.parse(fs.readFileSync(path.join(repo,index.plugins.find(x=>x.id==='p101').manifest)));assert.equal(m.dependencies[0].publisher,first.fingerprint);assert.equal(m.type,'site');checks.push('SDK generates separate site/resolver projects and publisher-qualified dependency');
 const pub=crypto.createPublicKey({key:Buffer.from(index.publicKey,'base64'),type:'spki',format:'der'}),raw=fs.readFileSync(path.join(repo,'filmmerkezi-repository.json')),sig=Buffer.from(fs.readFileSync(path.join(repo,'filmmerkezi-repository.sig'),'utf8'),'base64');assert(crypto.verify('sha256',raw,pub,sig));assert(!crypto.verify('sha256',Buffer.concat([raw,Buffer.from('x')]),pub,sig));checks.push('repository signature accepted and tampered bytes rejected');
 assert(!fs.readdirSync(repo,{recursive:true}).some(n=>/\.pem$/.test(n)));checks.push('private key excluded from generated repository');
 const oldManifest=fs.readFileSync(path.join(repo,index.plugins.find(x=>x.id==='p101').manifest));
 const meta=JSON.parse(fs.readFileSync(path.join(p,'addon.json')));meta.version='1.1.0';meta.minAppVersion='3.1.0';fs.writeFileSync(path.join(p,'addon.json'),JSON.stringify(meta));
 cli(['pack','--project',p,'--out',repo,'--publisher','Independent SDK Test']);
 const next=JSON.parse(fs.readFileSync(path.join(repo,'filmmerkezi-repository.json')));
 assert.equal(next.alternatives[0].version,'1.0.0');assert.equal(next.plugins.find(x=>x.id==='p101').minAppVersion,'3.1.0');
 assert.deepEqual(fs.readFileSync(path.join(repo,next.alternatives[0].manifest)),oldManifest);
 assert(!fs.existsSync(path.join(repo,'filmmerkezi201-repository.json')));
 assert(fs.readFileSync(path.join(repo,'README.md'),'utf8').includes('<!-- film-merkezi-repository:'));
 checks.push('Single signed index retains older immutable packages with compatibility metadata');
 const registry=path.join(work,'cdn-izinleri.json');
 const oldMedia='https://media.example.org',newMedia='https://new-media.example.org';
 const readJson=file=>JSON.parse(fs.readFileSync(file,'utf8'));
 const saveJson=(file,data)=>fs.writeFileSync(file,JSON.stringify(data));
 const projects=['r102','r103'].map(id=>{
  const project=path.join(work,id),file=path.join(project,'addon.json'),origin='https://'+id+'.example.org';
  cli(['init','--project',project,'--id',id,'--name',id,'--type','resolver']);
  const metadata=readJson(file);
  Object.assign(metadata,{cdnRegistry:'../cdn-izinleri.json',origins:[origin,'@cdn/shared-video',origin]});
  saveJson(file,metadata);
  return {project,file,id,origin,metadata,args:['pack','--project',project,'--out',repo,'--publisher','Independent SDK Test']};
 });
 function checkPolicy(project,version,expected){
  const runtime=path.join(repo,'packages',project.id,version,'runtime'),file=path.join(runtime,'network-policy.txt');
  const bytes=fs.readFileSync(file);
  assert.equal(bytes.toString(),['FILM-MERKEZI-ORIGINS-1',...expected,''].join('\n'));
  assert(crypto.verify('sha256',bytes,pub,Buffer.from(fs.readFileSync(path.join(runtime,'network-policy.signature.txt'),'utf8'),'base64')));
 }
 saveJson(registry,{'shared-video':[oldMedia],'unrelated-video':['https://unrelated.example.org']});
 for(const project of projects){
  cli(project.args);checkPolicy(project,'1.0.0',[project.origin,oldMedia]);
 }
 saveJson(registry,{'shared-video':[newMedia]});
 for(const project of projects){
  assert.deepEqual(expandOrigins(project.metadata,project.project),[project.origin,newMedia]);
  assert.throws(()=>cli(project.args),/versions are immutable/);
  saveJson(project.file,{...project.metadata,version:'1.0.1'});
  cli(project.args);
  checkPolicy(project,'1.0.0',[project.origin,oldMedia]);
  checkPolicy(project,'1.0.1',[project.origin,newMedia]);
 }
 assert.throws(()=>expandOrigins({...projects[0].metadata,origins:['@cdn/missing']},projects[0].project),/Unknown or invalid CDN group/);
 assert.throws(()=>expandOrigins({...projects[0].metadata,type:'site'},projects[0].project),/Invalid origin or resolver CDN reference/);
 checks.push('Shared CDN changes reach only subscribing resolver policies, verified with signatures and preserved prior versions');
 const scope={URL,Uint8Array,Promise,atob,crypto:crypto.webcrypto};scope.window=scope;
 for(const file of ['runtime/verify.js','runtime/schema.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),scope);
 const schema=scope.FilmPluginSchema;
 assert.equal(schema.indexByteLimit,1048576);assert.equal(schema.maxPackages,512);
 const large={...index,plugins:Array.from({length:150},(_,i)=>({...index.plugins[0],id:'r'+(1000+i),manifest:'packages/r'+(1000+i)+'/1.0.0/manifest.json',description:'x'.repeat(700)}))};
 assert(JSON.stringify(large).length>65536);assert.equal(schema.repository(JSON.stringify(large)).plugins.length,150);
 assert.equal(schema.compatibility(m,{appVersion:'2.0.3',capabilities:[]},'2.1.27').kind,'app');
 assert.equal(schema.compatibility(m,{appVersion:'3.0.0',capabilities:['dns-patterns-v2']},'2.1.27').kind,'core');
 assert.equal(schema.compatibility(m,{appVersion:'3.0.0',capabilities:['dns-patterns-v2']},'2.2.0'),null);
 checks.push('WGT 3 schema accepts larger indexes and distinguishes app/core requirements');
 const patternMeta={...projects[0].metadata,version:'1.0.2',origins:['https://ok{n}-{n}.vkuser.net','https://delta.{hex:14-14}.click','https://vidmoly.{biz|me|net|org|to}']};
 saveJson(projects[0].file,patternMeta);cli(projects[0].args);
 const patternManifest=readJson(path.join(repo,'packages/r102/1.0.2/manifest.json'));assert(patternManifest.requires.includes('dns-patterns-v2'));
 checkPolicy(projects[0],'1.0.2',patternMeta.origins);
 checks.push('DNS v2 patterns are signed and automatically declare their WGT capability');
 for(const dir of ['runtime','template'])for(const file of fs.readdirSync(path.join(__dirname,dir))){if(file.endsWith('.js'))acorn.parse(fs.readFileSync(path.join(__dirname,dir,file),'utf8'),{ecmaVersion:5});}
 checks.push('All SDK runtime and template JavaScript remains ES5');
 fs.writeFileSync(path.join(out,'sdk.json'),JSON.stringify({passed:true,checks},null,2));console.log(JSON.stringify({passed:true,checks}));
}finally{fs.rmSync(work,{recursive:true,force:true});}
