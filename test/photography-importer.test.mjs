import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import {prepareBatch,applyBatch,discoverDriveChanges,digest} from '../scripts/import-photography.mjs';
const project={slug:'test-trip-2027-01-10',title:'Test trip · January 2027',kicker:'January 2027',location:'Test destination',description:'A non-public test series for the reviewed photography importer.',sortDate:'2027-01-10',public:true};
async function fixture(run){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'portfolio-import-'));
 try{
  const repo=path.join(root,'repo');await fs.mkdir(repo);
  const source=path.join(root,'private-original.jpg');
  const bytes=await sharp({create:{width:48,height:32,channels:3,background:'#326494'}}).jpeg().toBuffer();await fs.writeFile(source,bytes);
  await run({root,repo,source,bytes,stage:path.join(root,'review'),archive:path.join(root,'private-archive')});
 }finally{await fs.rm(root,{recursive:true,force:true});}
}
const request=f=>({version:1,privateArchive:f.archive,projects:[project],photos:[{id:'fixture_photo_001',path:f.source,project:project.slug,title:'Test photograph',styles:['Travel / Documentary']}]});
const metadataReader=()=>({DateTimeOriginal:'2027:01:10 11:02:03',GPSLatitude:12.345678,GPSLongitude:23.456789});
test('Drive discovery detects changed and new sources without treating unverified existing sources as unchanged',()=>{
 const file={id:'drive_photo_001',mime_type:'image/jpeg',modified_time:'2027-01-10',size:'10'};
 const inventory={folder:'1tvIoVrk3UEeKXRTnvvIlxDFoepq3gTmj',complete:true,files:[file,{id:'drive_video_001',mime_type:'video/mp4'}]};
 const first=discoverDriveChanges(inventory,{},[file.id]);assert.equal(first.photos[0].status,'baseline_required');assert.equal(first.publish,false);
 const previous={[file.id]:{version:first.photos[0].version},missing_photo_001:{version:'old'}};
 assert.equal(discoverDriveChanges(inventory,previous).photos[0].status,'unchanged');
 assert.equal(discoverDriveChanges({...inventory,files:[{...file,modified_time:'2027-01-11'}]},previous).photos[0].status,'changed');
 assert.equal(discoverDriveChanges(inventory).photos[0].status,'new');assert.deepEqual(discoverDriveChanges(inventory,previous).missing,['missing_photo_001']);
 assert.throws(()=>discoverDriveChanges({...inventory,complete:false}),/Complete/);
});
test('private original and metadata survive; only exact approved public derivatives can be applied',async()=>fixture(async f=>{
 const result=await prepareBatch(request(f),{repo:f.repo,stage:f.stage,metadataReader});assert.equal(result.publish,false);
 await assert.rejects(fs.stat(path.join(f.repo,'public')),/ENOENT/);
 const proof=JSON.parse(await fs.readFile(path.join(f.stage,'private-sources.json')));assert.deepEqual(await fs.readFile(proof[0].original),f.bytes);assert.equal((await fs.stat(proof[0].original)).mode&0o777,0o600);
 const review=JSON.parse(await fs.readFile(path.join(f.stage,'review.json')));const publicJSON=JSON.stringify(review.proposal);assert.ok(!publicJSON.includes('GPS')&&!publicJSON.includes('12.345678')&&!publicJSON.includes('private-original'));
 const metadata=await sharp(path.join(f.stage,'derivatives',review.assets[0].file)).metadata();assert.equal(metadata.width,48);assert.equal(metadata.height,32);assert.ok(!metadata.exif&&!metadata.xmp);
 await assert.rejects(applyBatch({repo:f.repo,stage:f.stage}),/approval/);
 await fs.writeFile(f.source,'changed in Drive after staging');
 const applied=await applyBatch({repo:f.repo,stage:f.stage,approve:result.reviewDigest});assert.equal(applied.deployed,false);assert.equal(applied.pushed,false);
 const state=JSON.parse(await fs.readFile(path.join(f.repo,'src/lib/photography-imports.json')));assert.equal(state.photos.length,1);assert.match(state.photos[0].src,/fixture_photo_001-[a-f0-9]{16}\.webp$/);assert.equal(state.selections[project.slug].coverId,'fixture_photo_001');assert.deepEqual(await fs.readFile(proof[0].original),f.bytes);
}));
test('reviewed metadata, derivative tampering and concurrent archive changes fail closed',async()=>fixture(async f=>{
 const result=await prepareBatch(request(f),{repo:f.repo,stage:f.stage,metadataReader});const p=path.join(f.stage,'review.json'),original=await fs.readFile(p,'utf8');let review=JSON.parse(original);review.proposal.photos[0].title='Unreviewed replacement';await fs.writeFile(p,JSON.stringify(review));
 await assert.rejects(applyBatch({repo:f.repo,stage:f.stage,approve:result.reviewDigest}),/approval/);await fs.writeFile(p,original);
 const asset=path.join(f.stage,'derivatives',review.assets[0].file),bytes=await fs.readFile(asset);await fs.writeFile(asset,'bad');await assert.rejects(applyBatch({repo:f.repo,stage:f.stage,approve:result.reviewDigest}),/derivative/);await fs.writeFile(asset,bytes);
 await fs.mkdir(path.join(f.repo,'src/lib'),{recursive:true});await fs.writeFile(path.join(f.repo,'src/lib/photography-imports.json'),JSON.stringify({version:2,photos:[],projects:[],selections:{}}));await assert.rejects(applyBatch({repo:f.repo,stage:f.stage,approve:result.reviewDigest}),/archive changed/);
}));
test('exact duplicates are reported while different edited versions retain independent identities',async()=>fixture(async f=>{
 const other=path.join(f.root,'different-edit.jpg');await fs.writeFile(other,await sharp(f.bytes).modulate({brightness:1.1}).jpeg().toBuffer());
 const req=request(f);req.photos.push({...req.photos[0],id:'fixture_photo_002'},{...req.photos[0],id:'fixture_photo_003',path:other});const r=await prepareBatch(req,{repo:f.repo,stage:f.stage,metadataReader});assert.deepEqual(r.exactDuplicateGroups,[['fixture_photo_001','fixture_photo_002']]);assert.equal(r.photos,3);
 const proof=JSON.parse(await fs.readFile(path.join(f.stage,'private-sources.json')));assert.notEqual(proof[0].sourceSha256,proof[2].sourceSha256);assert.equal(proof[0].sourceSha256,digest(f.bytes));
}));
test('a private staging path inside the public repo cannot receive an original',async()=>fixture(async f=>{
 await assert.rejects(prepareBatch(request(f),{repo:f.repo,stage:path.join(f.repo,'public','unsafe'),metadataReader}),/outside the public repository/);
}));
