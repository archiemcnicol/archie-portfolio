import test from 'node:test';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {existsSync,readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
registerHooks({resolve(specifier,context,next){
 if(specifier.startsWith('@/')){const p=resolve(root,'src',specifier.slice(2));if(existsSync(p+'.ts'))return next(pathToFileURL(p+'.ts').href,context);}
 return next(specifier,context);
}});
const {PHOTOGRAPHY_DISPLAY,selectPhotographyDisplay}=await import('../src/lib/photography-display.ts');
const {PORTFOLIO_ARCHIVE_PHOTOS}=await import('../src/lib/portfolio-archive.ts');
const {buildPhotographyCatalogue}=await import('../src/lib/photography-final-taxonomy.ts');
const before=JSON.parse(readFileSync(new URL('fixtures/photography-curation-baseline.json',import.meta.url)));
const excluded=new Set(['IMG_2473.jpg','IMG_2469.jpg','Screenshot_20200502-010759_Instagram-Enhanced.jpg']);
const photos=buildPhotographyCatalogue(PORTFOLIO_ARCHIVE_PHOTOS.filter(p=>!excluded.has(p.originalName)));
test('all 51 previously curated public cover/hover photographs and crop positions are preserved',()=>{
 assert.equal(before.photos,616);assert.equal(before.selections.length,51);
 for(const expected of before.selections){
  const pref=PHOTOGRAPHY_DISPLAY[expected.slug];
  const group=photos.filter(p=>p.seriesSlug===expected.slug);
  const {cover,hover}=selectPhotographyDisplay(group,pref);
  assert.equal(cover.id,expected.coverId,expected.slug+' cover');
  assert.equal(hover.id,expected.hoverId,expected.slug+' hover');
  assert.equal(pref.coverPosition,expected.coverPosition);assert.equal(pref.hoverPosition,expected.hoverPosition);
  const reordered=selectPhotographyDisplay([{id:'new-test-photograph'},...group.toReversed()],pref);
  assert.equal(reordered.cover.id,expected.coverId);assert.equal(reordered.hover.id,expected.hoverId);
 }
});
test('missing curated assets require correction instead of silently changing a project',()=>{
 assert.throws(()=>selectPhotographyDisplay([{id:'other'}],{coverId:'missing'}),/cover photograph .* missing/);
 assert.throws(()=>selectPhotographyDisplay([{id:'cover'}],{coverId:'cover',hoverId:'missing'}),/hover photograph .* missing/);
 assert.deepEqual(selectPhotographyDisplay([]),{cover:null,hover:null});
 const p={id:'single'};assert.deepEqual(selectPhotographyDisplay([p]),{cover:p,hover:p});
 assert.equal(selectPhotographyDisplay([{id:'a'},{id:'b'}],undefined,'b').cover.id,'b');
});
