import {cpSync,existsSync,mkdirSync,readFileSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';
const root=process.cwd(), output=resolve(root,'dist');
rmSync(output,{recursive:true,force:true});
mkdirSync(output,{recursive:true});
const entries=['index.html','404.html','favicon.png','ads.txt','robots.txt','sitemap.xml','about','contact','privacy','disclaimer','calculators','guides','tools','css','js','about.html','contact.html','privacy.html','disclaimer.html'];
for(const name of entries){
 if(!existsSync(resolve(root,name)))throw Error('Missing public asset: '+name);
 cpSync(resolve(root,name),resolve(output,name),{recursive:true});
}
const sitemap=readFileSync(resolve(output,'sitemap.xml'),'utf8');
for(const [,url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)){
 const p=new URL(url).pathname;
 if(!p.endsWith('/')||!existsSync(resolve(output,'.'+p,'index.html')))throw Error('Missing published page: '+p);
}
console.log('Static release package created in dist; no tests, source-control metadata or internal documentation copied.');
