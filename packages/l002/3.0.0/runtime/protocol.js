/* Data format interoperability: protobuf configuration and MFCH playlist envelope. ES5. */
(function(root){
 'use strict';
 function fail(message){return new Error('L002: '+message);}
 function utf8(b){var s='',i;for(i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);try{return decodeURIComponent(escape(s));}catch(e){throw fail('Geçersiz UTF-8 verisi.');}}
 function proto(bytes){var at=0,fields={};function number(){var value=0,power=1;for(var j=0;j<8;j++){if(at>=bytes.length)throw fail('Eksik yapılandırma.');var n=bytes[at++];value+=(n&127)*power;if(!(n&128))return value;power*=128;}throw fail('Geçersiz yapılandırma sayısı.');}
  while(at<bytes.length){var tag=number(),field=Math.floor(tag/8),wire=tag&7,value,size;if(!field)throw fail('Geçersiz yapılandırma alanı.');if(wire===0)value=number();else if(wire===2){size=number();if(size>bytes.length-at)throw fail('Eksik yapılandırma alanı.');value=bytes.subarray(at,at+size);at+=size;}else if(wire===1||wire===5){size=wire===1?8:4;if(at+size>bytes.length)throw fail('Eksik sabit alan.');at+=size;continue;}else throw fail('Desteklenmeyen yapılandırma alanı.');(fields[field]||(fields[field]=[])).push(value);}
  return fields;
 }
 function config(input,key){var b=new Uint8Array(input);if(b.length>1048576)throw fail('Yapılandırma çok büyük.');var envelope=proto(b),nonce=envelope[1]&&envelope[1][0],payload=envelope[2]&&envelope[2][0];if(!nonce||nonce.length!==8||!payload||typeof key!=='string'||!key.length)throw fail('Yapılandırma zarfı tanınmadı.');var plain=new Uint8Array(payload.length);for(var i=0;i<plain.length;i++)plain[i]=payload[i]^key.charCodeAt(i%key.length)^nonce[i%8]^((i*31+7)&255);return proto(plain);}
 function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h+=(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24);h>>>=0;}return h>>>0;}
 function random(n){n^=n<<13;n>>>=0;n^=n>>>17;n^=n<<5;return n>>>0;}
 function u32(b,i){return (b[i]|b[i+1]<<8|b[i+2]<<16|b[i+3]<<24)>>>0;}
 function manifest(input,key,now){var b=new Uint8Array(input);if(b.length>1048576)throw fail('Yayın listesi çok büyük.');if(b[0]!==77||b[1]!==70||b[2]!==67||b[3]!==72){var text=utf8(b);if(/^\s*#EXTM3U/.test(text))return text;throw fail('Yayın listesi biçimi tanınmadı.');}
  if(b.length<22||b[4]!==1)throw fail('MFCH sürümü desteklenmiyor.');var seed=u32(b,6),length=u32(b,10),timestamp=u32(b,14),checksum=u32(b,18);if(b.length!==22+length)throw fail('Eksik MFCH verisi.');if(timestamp&&Math.abs(Math.floor((now||Date.now())/1000)-timestamp)>300)throw fail('Yayın listesi eskidi; bağlantıları yenileyin.');
  var bytes=b.slice(22),swaps=new Uint32Array(length),state=seed,j,index,temp;for(j=length-1;j>=1;j--){state=random(state);swaps[j]=state%(j+1);}for(j=1;j<length;j++){index=swaps[j];temp=bytes[j];bytes[j]=bytes[index];bytes[index]=temp;}
  state=(hash(key)^seed)>>>0;if(!state)state=2654435769;for(j=0;j<length;j++){state=random(state);bytes[j]^=(state>>>24)&255;}
  var decoded=utf8(bytes);if(hash(key+'|'+timestamp+'|'+decoded)!==checksum)throw fail('Yayın listesi özeti eşleşmiyor.');if(!/^\s*#EXTM3U/.test(decoded))throw fail('HLS listesi bulunamadı.');return decoded;
 }
 root.C002Protocol={proto:proto,config:config,manifest:manifest,utf8:utf8,hash:hash};
})(window);
