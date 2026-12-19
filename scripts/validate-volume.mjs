import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {labelVolume,mouseSets,scopeHint} from '../anatomy/volume.js';
const data=JSON.parse(readFileSync(new URL('../anatomy/data/subregions.json',import.meta.url),'utf8'));
const get=id=>labelVolume(data.entries.find(x=>x.id===id),data.affines);
for(const e of data.entries)assert(get(e.id)>0,e.id);
assert.equal(get('nsd2020-L-54'),37.125);
assert.equal(get('nsd2020-R-53'),47.75);
assert.equal(get('allen2020-L-10367'),575);
assert.equal(get('allen2020-R-10367'),575);
assert.equal(get('unknown'),null);
assert.equal(labelVolume({atlas:'x',voxels:8},{x:[[0,.5,0],[.5,0,0],[0,0,.5]]}),1);
assert.equal(labelVolume({atlas:'x',voxels:8},null),null);
for(const q of ['AHN','左侧AHN','下丘脑前核','anterior hypothalamic nucleus','前下丘脑核']){
 const html=scopeHint(q);
 assert(html.includes('没有单独标出 AHN'));
 assert(html.includes('0.642')&&html.includes('0.781')&&html.includes('0.839')&&html.includes('0.71'));
 assert(!html.includes('data-group=')&&!html.includes('data-id='));
}
for(const q of ['LA','下丘脑前区','AHA'])assert(scopeHint(q).includes('人脑模型'));
for(const q of ['BLA','LHA','PVN','BAHN','LAH'])assert.equal(scopeHint(q),'');
assert(mouseSets[0].la<mouseSets[0].ahn && mouseSets[1].la>mouseSets[1].ahn);
console.log('Anatomical scope + reference volumes verified',data.entries.length);
