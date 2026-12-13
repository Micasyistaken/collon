import fs from 'node:fs';
import os from 'node:os';
import assert from 'node:assert/strict';
import {hash,ApprovedSource,download,license} from '../sources/factory.js';
import {photos} from './catalog.js';
import {createRequire} from 'node:module';
export const root='data/factory/',source=new ApprovedSource('Collon');
export const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
export function write(path,value){
 fs.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true});
 const tmp=path+'.'+process.pid+'.tmp';
 fs.writeFileSync(tmp,typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value));
 fs.renameSync(tmp,path);
}
export const runtime=()=>createRequire(process.cwd()+'/'+root+'runtime/package.json');
export const rawPath=key=>root+'raw/'+hash(key)+'.json';
export function imageInfo(key,data){
 const dish=photos.find(x=>x[0]===key);
 const [p]=Object.values(data.query.pages);assert.equal(p.title,'File:'+dish[5]);
 const info=p.imageinfo[0];assert.equal(info.mime,'image/jpeg');
 const creator=license(info.extmetadata);
 assert.ok(['upload.wikimedia.org','thumb.wikimedia.org'].includes(safePhotoHost(info.thumburl)));
 assert.ok(info.thumbwidth>=560&&info.thumbheight>=320&&info.thumbheight<=1800);
 assert.equal(info.descriptionurl.split('/wiki/')[0],'https://commons.wikimedia.org');
 return {creator,url:info.thumburl,title:p.title,sha1:info.sha1};
}
function safePhotoHost(url){return new URL(url).hostname}
export async function acquire(job){
 const keys=await source.searchKnowledge(),errors=[];
 for(const key of keys){
  job.check();
  if(fs.existsSync(rawPath(key)))continue;
  const photo=photos.some(d=>d[0]===key);
  if(job.requests+(photo?2:1)>job.limits.requests)break;
  try{
   const rec=await source.fetchEntity(key,job);
   if(photo){
    const info=imageInfo(key,rec.data);
    const jpeg=await download(info.url,1600000,job);
    assert.equal(jpeg.readUInt16BE(0),0xffd8);
    rec.photo=hash(jpeg);write(root+'raw/'+rec.photo+'.jpg',jpeg);
   }
   write(rawPath(key),rec);
  }catch(e){errors.push({key,reason:e.message.slice(0,120)})}
 }
 return errors;
}
export function budget(limits){
 const start=Date.now();return {limits,requests:0,check(){
  assert.ok(!fs.existsSync(root+'paused'),'paused');
  assert.ok(Date.now()-start<limits.seconds*1000,'runtime limit');
  assert.ok(os.freemem()>limits.freeMB*1048576&&process.memoryUsage().rss<limits.rssMB*1048576,'memory limit');
  assert.ok(fs.statfsSync('.').bavail*fs.statfsSync('.').bsize>2e9,'reserve disk');
 }};
}
