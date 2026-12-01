#!/usr/bin/env node
// Local, review-first import. Drive connector supplies a complete metadata inventory
// and materializes only selected originals outside this public repository.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import {existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const INDEX='src/lib/photography-imports.json';
const CDN='https://cdn.jsdelivr.net/gh/archiemcnicol/archie-portfolio@main/public/portfolio/archive/';
const STYLES=['Aerial / Drone','Architecture','Street / Urban','Landscape / Nature','Portrait / Lifestyle','Travel / Documentary'];
const ID=/^[A-Za-z0-9_-]{6,100}$/;
const SLUG=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const digest=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(canonical(x))).digest('hex');
const readJSON=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const inside=(base,p)=>{const r=path.relative(base,p);return !r||!r.startsWith('..'+path.sep)&&r!=='..'&&!path.isAbsolute(r);};
const empty=()=>({version:1,photos:[],projects:[],selections:{}});
async function existingCatalogue(repo){
 const file=path.join(repo,'src/lib/photography-final-taxonomy.ts');
 if(!existsSync(file))return null; // isolated non-public test repository
 const hook=registerHooks({resolve(specifier,context,next){if(specifier.startsWith('@/')){const p=path.join(repo,'src',specifier.slice(2))+'.ts';if(existsSync(p))return next(pathToFileURL(p).href,context);}return next(specifier,context);}});
 try{
  const {buildPhotographyCatalogue,PHOTOGRAPHY_SERIES}=await import(pathToFileURL(file));
  const {PORTFOLIO_ARCHIVE_PHOTOS}=await import(pathToFileURL(path.join(repo,'src/lib/portfolio-archive.ts')));
  const excluded=new Set(['IMG_2473.jpg','IMG_2469.jpg','Screenshot_20200502-010759_Instagram-Enhanced.jpg']);
  return {slugs:PHOTOGRAPHY_SERIES.map(p=>p.slug),photos:buildPhotographyCatalogue(PORTFOLIO_ARCHIVE_PHOTOS.filter(p=>!excluded.has(p.originalName))),excludedIds:PORTFOLIO_ARCHIVE_PHOTOS.filter(p=>excluded.has(p.originalName)).map(p=>p.id)};
 }finally{hook.deregister();}
}
async function state(repo){try{return await readJSON(path.join(repo,INDEX));}catch(e){if(e.code==='ENOENT')return empty();throw e;}}
async function privateDirectory(dir,repo){
 if(inside(path.resolve(repo),path.resolve(dir)))throw Error('Private sources and previews must remain outside the public repository');
 await fs.mkdir(dir,{recursive:true,mode:0o700});const real=await fs.realpath(dir);
 if(inside(await fs.realpath(repo),real))throw Error('Private sources and previews must remain outside the public repository');
 await fs.chmod(real,0o700);return real;
}
async function writePrivate(p,data){await fs.writeFile(p,data,{mode:0o600});await fs.chmod(p,0o600);}
async function immutable(p,bytes){
 try{await fs.writeFile(p,bytes,{flag:'wx',mode:0o600});}
 catch(e){if(e.code!=='EEXIST')throw e;if(digest(await fs.readFile(p))!==digest(bytes))throw Error('Immutable file collision');}
}
function text(value,label,max=240){
 if(typeof value!=='string'||!value.trim()||value.length>max||/[\x00-\x1f<>]/.test(value))throw Error('Reviewed '+label+' is required');
 if(/https?:\/\/|\/Users\/|\/volume\d\/|\bGPS\b|[-+]?\d{1,3}\.\d{4,}\s*[,;]\s*[-+]?\d{1,3}\.\d{4,}/i.test(value))throw Error('Private source metadata must not become public');
 return value.trim();
}
function project(p){
 if(!p||!SLUG.test(p.slug)||p.public!==true||!/^\d{4}-\d{2}-\d{2}$/.test(p.sortDate))throw Error('Reviewed public project identity/date required');
 if(!Number.isFinite(Date.parse(p.sortDate))||new Date(p.sortDate).toISOString().slice(0,10)!==p.sortDate)throw Error('Invalid project date');
 return {slug:p.slug,title:text(p.title,'project title'),kicker:text(p.kicker,'date label',80),location:text(p.location,'shoot location',100),description:text(p.description,'project description',800),sortDate:p.sortDate,public:true};
}
export function discoverDriveChanges(inventory,previous={},knownIds=[]){
 if(inventory?.complete!==true||inventory.folder!=='1tvIoVrk3UEeKXRTnvvIlxDFoepq3gTmj'||!Array.isArray(inventory.files))throw Error('Complete authorised Drive inventory required');
 const seen=new Set(),known=new Set(knownIds),changes=[];
 for(const f of inventory.files){
  if(!ID.test(f.id)||seen.has(f.id))throw Error('Duplicate or invalid Drive ID');seen.add(f.id);
  if(!f.mime_type?.startsWith('image/'))continue;
  const version=digest([f.id,f.modified_time,f.size]),old=previous[f.id];
  changes.push({id:f.id,version,status:old?.version===version?'unchanged':old?'changed':known.has(f.id)?'baseline_required':'new',source:f});
 }
 // Missing entries are reported for review, never treated as deletion authority.
 return {photos:changes,missing:Object.keys(previous).filter(id=>!seen.has(id)),publish:false};
}
function exif(file){
 const raw=execFileSync('exiftool',['-json','-n','-DateTimeOriginal','-CreateDate','-GPSLatitude','-GPSLongitude','-ImageWidth','-ImageHeight','-Orientation',file],{encoding:'utf8',maxBuffer:1024*1024});
 const x=JSON.parse(raw)[0];delete x.SourceFile;return x;
}
function previewHTML(proposal,assets){
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 return '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Private photography review</title><style>body{font:16px system-ui;max-width:1100px;margin:40px auto;background:#171717;color:#eee}img{max-width:100%;height:auto}article{margin:32px 0}code{overflow-wrap:anywhere}</style><h1>Private photography review</h1><p>Nothing has been published. Review every photograph, project, crop and selection.</p>'+proposal.photos.map(p=>'<article><h2>'+esc(p.title)+'</h2><p>'+esc(p.project)+' · '+p.width+' × '+p.height+'</p><img src="derivatives/'+esc(assets.find(a=>a.id===p.id).file)+'" alt="'+esc(p.title)+'"></article>').join('')+'<h2>Reviewed public metadata</h2><pre>'+esc(JSON.stringify(proposal,null,2))+'</pre>';
}
export async function prepareBatch(request,{repo=ROOT,stage,metadataReader=exif}={}){
 if(request?.version!==1||!Array.isArray(request.photos)||request.photos.length<1||request.photos.length>50)throw Error('Select 1–50 reviewed source photographs');
 if(!stage||!request.privateArchive)throw Error('Private staging and immutable-original archive paths required');
 repo=await fs.realpath(repo);stage=await privateDirectory(path.resolve(stage),repo);const archive=await privateDirectory(path.resolve(request.privateArchive),repo);
 const base=await state(repo),known=await existingCatalogue(repo);
 const existingSlugs=known?.slugs||request.existingProjectSlugs||[];
 const projects=(request.projects||[]).map(project),projectIds=new Set([...existingSlugs,...base.projects.map(p=>p.slug),...projects.map(p=>p.slug)]);
 if(new Set(projects.map(p=>p.slug)).size!==projects.length)throw Error('Duplicate project');
 if(projects.some(p=>existingSlugs.includes(p.slug)))throw Error('Existing project metadata requires a separate reviewed edit');
 await fs.mkdir(path.join(stage,'derivatives'),{mode:0o700});
 const photos=[],proof=[],seenIds=new Set(),hashes=new Map(),duplicates=[];
 for(const p of request.photos){
  if(!ID.test(p.id)||seenIds.has(p.id)||!SLUG.test(p.project)||!projectIds.has(p.project))throw Error('Unique source ID and reviewed project required');seenIds.add(p.id);
  if(known?.excludedIds.includes(p.id))throw Error('Previously excluded source requires separate publication review');
  const currentPhoto=known?.photos.find(photo=>photo.id===p.id);
  if(currentPhoto&&currentPhoto.seriesSlug!==p.project)throw Error('Existing photograph reclassification requires separate taxonomy review');
  const source=await fs.realpath(p.path);if(inside(repo,source))throw Error('Full-resolution sources must remain private');
  const stat=await fs.stat(source);if(!stat.isFile()||stat.size<1||stat.size>100*1024*1024)throw Error('Source file exceeds bounds');
  const bytes=await fs.readFile(source),sha=digest(bytes),meta=metadataReader(source),decoded=await sharp(bytes,{limitInputPixels:150000000}).metadata();
  if(!['jpeg','png','webp','tiff','heif','avif'].includes(decoded.format))throw Error('Unsupported photographic source');
  if(hashes.has(sha))duplicates.push([hashes.get(sha),p.id]);else hashes.set(sha,p.id);
  const original=path.join(archive,sha+'.'+decoded.format);await immutable(original,bytes);
  const rendition=await sharp(bytes,{limitInputPixels:150000000}).rotate().resize({width:2560,height:2560,fit:'inside',withoutEnlargement:true}).withIccProfile('srgb').webp({quality:90,effort:6}).toBuffer();
  if(rendition.length>8*1024*1024)throw Error('Public derivative exceeds safe delivery size');
  const out=await sharp(rendition).metadata();if(out.exif||out.xmp||out.iptc)throw Error('Public metadata stripping failed');
  const derivativeSha=digest(rendition),file=p.id+'-'+derivativeSha.slice(0,16)+'.webp';await immutable(path.join(stage,'derivatives',file),rendition);
  const styles=p.styles||[];if(!Array.isArray(styles)||!styles.length||styles.some(s=>!STYLES.includes(s)))throw Error('Reviewed photography styles required');
  photos.push({id:p.id,src:CDN+file,width:out.width,height:out.height,project:p.project,title:text(p.title,'photograph title'),styles:[...new Set(styles)]});
  const date=meta.DateTimeOriginal||meta.CreateDate||null;
  if(p.version!==undefined&&!/^[a-f0-9]{64}$/.test(p.version))throw Error('Invalid Drive version');
  proof.push({id:p.id,version:p.version||null,source,sourceSha256:sha,sourceBytes:bytes.length,original,metadata:meta,captureDate:date,file,derivativeSha256:derivativeSha,derivativeBytes:rendition.length});
 }
 const selections={};
 for(const s of new Set(photos.map(p=>p.project))){
  const group=photos.filter(p=>p.project===s),explicit=request.selections?.[s];
  // Existing curation is never replaced by a suggestion. New-project defaults
  // are suggestions included in the preview and exact approval digest.
  if(!explicit&&!projects.some(p=>p.slug===s))continue;
  const choice=explicit||{coverId:group[0].id,hoverId:group[1]?.id||group[0].id};
  if(!group.some(p=>p.id===choice.coverId)||!group.some(p=>p.id===choice.hoverId))throw Error('Cover/hover must be in the reviewed batch');
  selections[s]={coverId:choice.coverId,hoverId:choice.hoverId};
  for(const k of ['coverPosition','hoverPosition'])if(choice[k]!==undefined){if(!/^\d{1,3}% \d{1,3}%$/.test(choice[k]))throw Error('Invalid crop position');selections[s][k]=choice[k];}
 }
 const proposal={version:1,photos,projects,selections};
 const review={baseDigest:digest(base),proposal,exactDuplicateGroups:duplicates,assets:proof.map(({id,file,sourceSha256,derivativeSha256})=>({id,file,sourceSha256,derivativeSha256}))};
 const reviewDigest=digest(review);
 await writePrivate(path.join(stage,'review.json'),JSON.stringify({...review,reviewDigest},null,2)+'\n');
 await writePrivate(path.join(stage,'private-sources.json'),JSON.stringify(proof,null,2)+'\n');
 await writePrivate(path.join(stage,'preview.html'),previewHTML(proposal,proof));
 return {reviewDigest,photos:photos.length,exactDuplicateGroups:duplicates,preview:path.join(stage,'preview.html'),publish:false};
}
export async function applyBatch({stage,approve,repo=ROOT}){
 const review=await readJSON(path.join(stage,'review.json')),{reviewDigest,...body}=review;
 if(!approve||approve!==reviewDigest||digest(body)!==reviewDigest)throw Error('Exact reviewed batch approval required');
 if(review.proposal.version!==1||Object.keys(review.proposal).some(k=>!['version','photos','projects','selections'].includes(k)))throw Error('Unexpected public metadata');
 for(const p of review.proposal.projects){project(p);if(Object.keys(p).some(k=>!['slug','title','kicker','location','description','sortDate','public'].includes(k)))throw Error('Unexpected public project metadata');}
 for(const p of review.proposal.photos){
  const a=review.assets.find(a=>a.id===p.id);
  if(!a||!ID.test(p.id)||!SLUG.test(p.project)||!a.file.startsWith(p.id+'-')||!/^[A-Za-z0-9_-]+-[a-f0-9]{16}\.webp$/.test(a.file)||p.src!==CDN+a.file||!Array.isArray(p.styles)||p.styles.some(s=>!STYLES.includes(s))||![p.width,p.height].every(n=>Number.isSafeInteger(n)&&n>0&&n<=2560)||Object.keys(p).some(k=>!['id','src','width','height','project','title','styles'].includes(k)))throw Error('Unexpected public photograph metadata');
  text(p.title,'photograph title');
 }
 const current=await state(repo);if(digest(current)!==review.baseDigest)throw Error('Public archive changed after review');
 const privateProof=await readJSON(path.join(stage,'private-sources.json'));
 for(const a of review.assets){
  const p=privateProof.find(p=>p.id===a.id);if(!p||digest(await fs.readFile(p.original))!==a.sourceSha256)throw Error('Private original archive proof changed');
  if(digest(await fs.readFile(path.join(stage,'derivatives',a.file)))!==a.derivativeSha256)throw Error('Reviewed derivative changed');
  const metadata=await sharp(path.join(stage,'derivatives',a.file)).metadata();if(metadata.format!=='webp'||metadata.exif||metadata.xmp||metadata.iptc)throw Error('Public derivative privacy check failed');
 }
 const merged=structuredClone(current);
 for(const field of ['photos','projects'])for(const value of review.proposal[field]){const key=field==='photos'?'id':'slug';const i=merged[field].findIndex(p=>p[key]===value[key]);if(i<0)merged[field].push(value);else merged[field][i]=value;}
 Object.assign(merged.selections,review.proposal.selections);
 const dest=path.join(repo,'public/portfolio/archive');await fs.mkdir(dest,{recursive:true});if(!inside(await fs.realpath(repo),await fs.realpath(dest)))throw Error('Public derivative directory escapes repository');
 for(const a of review.assets)await immutable(path.join(dest,a.file),await fs.readFile(path.join(stage,'derivatives',a.file)));
 const output=path.join(repo,INDEX);await fs.mkdir(path.dirname(output),{recursive:true});const temp=output+'.tmp';await fs.writeFile(temp,JSON.stringify(merged,null,2)+'\n');await fs.rename(temp,output);
 return {applied:review.assets.length,reviewDigest,pushed:false,deployed:false};
}
async function main(){
 const [command,...rest]=process.argv.slice(2),args={};for(let i=0;i<rest.length;i+=2){if(!rest[i].startsWith('--')||!rest[i+1])throw Error('Use --name value arguments');args[rest[i].slice(2)]=rest[i+1];}
 if(command==='prepare')console.log(JSON.stringify(await prepareBatch(await readJSON(args.request),{repo:args.repo||ROOT,stage:args.stage})));
 else if(command==='apply')console.log(JSON.stringify(await applyBatch({stage:args.stage,approve:args.approve,repo:args.repo||ROOT})));
 else if(command==='discover'){const result=discoverDriveChanges(await readJSON(args.inventory),args.state?await readJSON(args.state):{},args.known?await readJSON(args.known):[]);await writePrivate(args.output,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({photos:result.photos.length,new:result.photos.filter(p=>p.status==='new').length,changed:result.photos.filter(p=>p.status==='changed').length,baselineRequired:result.photos.filter(p=>p.status==='baseline_required').length,publish:false}));}
 else throw Error('Use discover, prepare or apply. Nothing publishes automatically.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(e=>{console.error(e.message);process.exitCode=1;});
