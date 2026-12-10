const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const p='index.html';let c=fs.readFileSync(p,'utf8');
function sub(a,b){assert.equal(c.split(a).length-1,1);c=c.replace(a,b);}
sub('<!--wk-ver:10.12.2026 · 1772-->','<!--wk-ver:10.12.2026 · 1773-->\n<!-- v1773: red-eyed, plumper albino dove artwork. -->');
sub("'parrot:dove':'assets/webp/pets/parrot_dove.webp'","'parrot:dove':'assets/webp/pets/parrot_dove.webp?v=1773'");
let n=0;for(const [,attrs,body] of c.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){if(/\bsrc\s*=/.test(attrs)||/type\s*=\s*["'](?:application\/(?:json|ld\+json)|module|importmap)["']/i.test(attrs)||!body.trim())continue;new vm.Script(body);n++;}
assert.equal(n,109);const a=fs.readFileSync('assets/webp/pets/parrot_dove.webp');assert.equal(a.toString('ascii',0,4),'RIFF');assert.equal(a.toString('ascii',8,12),'WEBP');fs.writeFileSync(p,c);console.log('PASS '+n+' scripts; only version and dove artwork path changed.');