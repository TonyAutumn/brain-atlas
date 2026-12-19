// A reference label's volume comes from its source mask, never from screen size
// or a smoothed mesh. A navigation parent can include overlapping atlas entries.
export function labelVolume(entry, affines) {
 const a=affines?.[entry?.atlas];
 if(!a || !Number.isSafeInteger(entry.voxels) || entry.voxels<=0)return null;
 const [[x,y,z],[p,q,r],[u,v,w]]=a;
 const unit=Math.abs(x*(q*w-r*v)-y*(p*w-r*u)+z*(p*v-q*u));
 return Number.isFinite(unit)&&unit>0 ? entry.voxels*unit:null;
}
const paper='https://github.com/ZachPenn/2026_Nature/blob/256d17237e6d2786eac1a947c4828cb654c315d7/17/FosCounts/allgraylabels.csv';
const ccf='https://brain-map.org/support/documentation/reference-data---mouse-connectivity';
export const mouseSets=[
 {title:'Pennington 等 · 论文附表',url:paper,la:41076,ahn:49955},
 {title:'Allen CCFv3 · 2017 标注',url:ccf,la:53680,ahn:45466}
];
const mm=x=>Number(x.toFixed(3)).toLocaleString('zh-CN',{maximumFractionDigits:3});
export function mouseComparison(open=false) {
 return `<details class="atlas-mouse" ${open?'open':''}><summary>小鼠 LA 与 AHN · 两套体积对照</summary>
 <p>双侧体积（mm³）· 体素边长 25 μm</p>
 ${mouseSets.map(d=>`<div class="atlas-set"><a href="${d.url}" target="_blank" rel="noopener">${d.title} ↗</a>
 ${['la','ahn'].map(k=>`<div class="atlas-bar"><b>${k.toUpperCase()}</b><span><i style="width:${d[k]/64000*100}%"></i></span><strong>${(d[k]/64000).toFixed(3)}</strong></div>`).join('')}</div>`).join('')}
 <p>LA 为杏仁核外侧核，AHN 为下丘脑前核。两套标注下大小顺序相反。复算论文密度时使用论文对应的体积。</p>
 </details>`;
}
export function scopeHint(query) {
 const text=String(query||'').normalize('NFKC');
 if(/\bAHN\b|下丘脑前核|前下丘脑核|anterior[ -]hypothalamic[ -]nucleus/i.test(text))
  return '<section class="atlas-scope"><strong>下丘脑前核 · AHN</strong><p>本页人脑模型没有单独标出 AHN。下丘脑前区 AHA 的边界不能替代它。下方仅对照小鼠数据。</p>'+mouseComparison(true)+'</section>';
 if(/\b(?:LA|AHA)\b|杏仁核外侧核|外侧杏仁核|下丘脑前区|前下丘脑区|anterior hypothalamic area|lateral amygdalar nucleus/i.test(text))
  return '<section class="atlas-scope"><strong>人脑模型 · 按来源区分</strong><p>下丘脑前区 AHA 与小鼠下丘脑前核 AHN 的分区范围不同。</p>'+mouseComparison()+'</section>';
 return '';
}
export function showVolume(host,group,entry,extra) {
 const ah=group==='hyp_aha'||group==='hyp_anterior',la=group==='amygdala_lateral';
 const matches=entry?[entry]:(extra?.entries||[]).filter(e=>e.nav===group);
 const values=matches.map(e=>({e,v:labelVolume(e,extra?.affines)})).filter(({v})=>v!=null);
 if(!values.length&&!ah&&!la)return;
 const block=document.createElement('section');
 block.className='atlas-scope';
 const heading=document.createElement('strong');
 heading.textContent='人脑 · '+(values.length?'源标签体积':'分区范围');
 block.append(heading);
 for(const {e,v} of values){
  const row=document.createElement('p');
  const side={L:'左',R:'右',M:'中线'}[e.hemisphere];
  row.textContent=(e.atlas==='nsd2020'?'Neudorfer 2020':'Allen 2020')+' · '+side+' '+mm(v)+' mm³';
  block.append(row);
 }
 if(values.some(({e})=>e.atlas==='allen2020'&&e.hemisphere!=='M')){
  const caution=document.createElement('p');
  caution.textContent='按中线分开显示，分侧值仅描述图谱覆盖。';
  block.append(caution);
 }
 if(ah||la){
  const note=document.createElement('p');
  note.textContent=ah?'此处的人脑前区并非单独标出的下丘脑前核（AHN）。不能替代小鼠 AHN。':'这里是人脑杏仁核外侧核（LA）。小鼠 LA 需按论文的图谱另查。';
  block.append(note);
  block.insertAdjacentHTML('beforeend',mouseComparison());
 }
 host.querySelector('h2')?.after(block);
}
