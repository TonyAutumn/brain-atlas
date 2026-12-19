import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import {NAV,inGroup,pathFor} from '../anatomy/navigation.js?v=epithalamus1';
import {knowledgeForGroup} from '../anatomy/knowledge.js';
import {extendManifest,installSubregions,subregionKnowledge} from '../anatomy/subregions.js';
import {createSearchIndex,searchAtlas,conceptCoverage} from '../anatomy/search.js';
const read=file=>fs.readFileSync(new URL('../anatomy/data/'+file,import.meta.url));
const base=JSON.parse(read('manifest.json')),original=base.entries.map(e=>e.id);
const extra=installSubregions(JSON.parse(read('subregions.json')));
extendManifest(base,extra);
assert.equal(extra.entries.length,129);
assert.deepEqual(base.entries.slice(0,original.length).map(e=>e.id),original);
assert.equal(new Set(base.entries.map(e=>e.id)).size,base.entries.length);
const entries=base.entries.filter(e=>e.atlas!=='surface');
const index=createSearchIndex(entries);
const models=q=>searchAtlas(q,index).filter(hit=>hit.kind==='parcel').map(hit=>hit.id).sort();
const ids=id=>conceptCoverage(id,entries).parcels.map(e=>e.id).sort();
for(const file of extra.files){
 const data=read(file.name);
 assert.equal(data.length,file.bytes);
 assert.equal(crypto.createHash('sha256').update(data).digest('hex'),file.sha256);
 const unzipped=zlib.gunzipSync(data);
 const buf=unzipped.buffer.slice(unzipped.byteOffset,unzipped.byteOffset+unzipped.byteLength);
 const group=extra.entries.filter(e=>e.file===file.name);
 assert.deepEqual(group.map(e=>e.id),file.ids);
 let offset=0;
 for(const e of group){
  assert(e.voxels>0&&e.triangles>0&&e.vertices>0);
  assert.equal(e.positionOffset,offset);
  const vertices=new Int16Array(buf,offset,e.vertices*3);
  offset+=vertices.byteLength;
  assert.equal(e.indexOffset,offset);
  const indices=new Uint16Array(buf,offset,e.triangles*3);
  offset+=indices.byteLength;
  assert(indices.every(i=>i<e.vertices));
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x),sum=[0,0,0];
  vertices.forEach((v,i)=>{
   const axis=i%3,x=v*e.positionScale;
   lo[axis]=Math.min(x,lo[axis]);hi[axis]=Math.max(x,hi[axis]);sum[axis]+=x;
  });
  for(let i=0;i<3;i++){
   assert(Math.abs(lo[i]-e.bounds[0][i])<.04&&Math.abs(hi[i]-e.bounds[1][i])<.04,e.id);
   assert(Math.abs(sum[i]/e.vertices-e.center[i])<.04,e.id);
  }
  if(e.hemisphere!=='M')assert.equal(e.hemisphere,sum[0]<0?'L':'R');
  if(e.atlas==='nsd2020')assert.equal(e.hemisphere,e.label%2?'R':'L');
  assert.equal(pathFor(e.nav)[0],'all');
  assert(ids(e.nav).includes(e.id));
  assert(models(e.name).includes(e.id),e.name);
  assert(models(e.localTitle).includes(e.id),e.localTitle);
  assert((subregionKnowledge(e.nav)||knowledgeForGroup(e.nav))?.summary,e.nav);
 }
 assert.equal(offset,buf.byteLength);
}
assert.deepEqual(new Set(extra.files.flatMap(f=>f.ids)),new Set(extra.entries.map(e=>e.id)));
for(const [q,id,n] of [
 ['PVN','hyp_pvn',21],['视交叉上核','hyp_scn',47],['SCN','hyp_scn',47],['SON','hyp_son',45],
 ['VMH','hyp_vmh',27],['DMH','hyp_dmh',37],['ARC','hyp_arc',29],['弓状核','hyp_arc',29],
 ['LHA','hyp_lateral',25],['TMN','hyp_tmn',49],['DPEH','hyp_dpe',23],['MPO','medial_preoptic',19],
 ['PeN','hyp_pe',31],['PHN','hyp_ph',51],['AHA','hyp_aha',53]
]){
 const expected=['nsd2020-L-'+(n+1),'nsd2020-R-'+n];
 assert.equal(searchAtlas(q,index)[0].id,id,q);
 assert.deepEqual(ids(id),expected);
 assert.deepEqual(models(q),expected,q);
 assert.deepEqual(models('left '+q),expected.slice(0,1));
 assert.deepEqual(models('右侧'+q),expected.slice(1));
}
assert.deepEqual(ids('mammillary_nucleus'),['cit-29','cit-30']);
assert.equal(extra.entries.filter(e=>e.atlas==='nsd2020'&&inGroup(e,'hypothalamus')).length,28);
assert.equal(extra.entries.filter(e=>e.atlas==='allen2020'&&inGroup(e,'hypothalamus')).length,8);
assert.equal(ids('hypothalamus').length,40);
assert.deepEqual(models('松果体'),['allen2020-M-10460']);
assert.deepEqual(models('pineal gland'),['allen2020-M-10460']);
for(const id of ['tectum','superior_colliculus','inferior_colliculus','pons','basilar_pons','pontine_tegmentum','medulla','inferior_olive','crus_cerebri','cerebral_aqueduct','amygdala_corticomedial','precuneus','posterior_cingulate'])assert(ids(id).length,id);
for(const id of ['medial_habenula','lateral_habenula','pontine_nuclei','solitary_nucleus'])assert.deepEqual(ids(id),[]);
const missing=Object.keys(NAV).filter(id=>!['unassigned','midbrain_other'].includes(id)&&!ids(id).length);
console.log(extra.entries.length,'new meshes verified;',entries.length,'anatomical entries. Hierarchy only:',missing.map(id=>NAV[id].label).join('、'));

