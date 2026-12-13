import fs from 'node:fs';
import assert from 'node:assert/strict';
import {root,runtime,imageInfo} from './io.js';
import {hash} from '../sources/factory.js';
export function similar(a,b){return [...a].reduce((d,x,i)=>d+Number(x!==b[i]),0)<=5}
export async function inspectImage(b,size=640){
 assert.ok(b.length<=1600000&&b.readUInt16BE(0)===0xffd8,'not jpeg');
 const sharp=runtime()('sharp');
 const image=sharp(b,{limitInputPixels:4000000,failOn:'warning'}).rotate();
 const {width,height,format}=await image.metadata();
 assert.ok(format==='jpeg'&&width>=560&&height>=320&&width/height<2.6&&height/width<2.3,'invalid dimensions');
 const gray=await image.clone().resize(9,8,{fit:'fill'}).greyscale().raw().toBuffer();
 const dhash=Array.from({length:64},(_,i)=>{const k=i+Math.floor(i/8);return +(gray[k]>gray[k+1])}).join('');
 const {data,info}=await image.resize({width:size,height:size,fit:'inside',withoutEnlargement:true}).jpeg({quality:77,mozjpeg:true}).toBuffer({resolveWithObject:true});
 assert.ok(data.length>4000&&data.length<=240000,'output size');
 return {data,width:info.width,height:info.height,dhash,sha256:hash(data)};
}
export async function preparePhoto(record,dish){
 const [id,en,tr,country,local,,factSource]=dish;
 const info=imageInfo(id,record.data);
 assert.match(record.photo,/^[a-f0-9]{64}$/);
 const b=fs.readFileSync(root+'raw/'+record.photo+'.jpg');assert.equal(hash(b),record.photo);
 const {data,...meta}=await inspectImage(b,country?640:460);
 const photo={...meta,file:meta.sha256.slice(0,32)+'.jpg',source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(info.title.slice(5).replaceAll(' ','_')),creator:info.creator,license:'CC0 1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/'};
 return {data,record:{id,name:{en,tr},country:{en:country,tr:local},factSource,photo}};
}
