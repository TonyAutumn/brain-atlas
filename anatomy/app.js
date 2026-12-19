import {scopeHint,showVolume} from './volume.js?v=species1';
import {createLocator,comparisons} from './context.js?v=whole2';
import {extendManifest,loadSubregions,subregionKnowledge,preferredAtlas} from './subregions.js?v=nuclei1';
import {knowledgeForEntry,knowledgeForGroup,knowledgeForNetwork,renderKnowledgeCard} from './knowledge.js?v=knowledge1';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {ATLAS,describe} from './labels.js?v=nuclei1';
import {emphasis,showShell} from './visual-state.js?v=functional2';
import {NAV,pathFor,childrenOf,navigationFor,inGroup,topGroup,navigationText,hierarchyFor} from './navigation.js?v=epithalamus1';
import {buildEvidenceLayer} from './evidence-layer.js?v=functional2';
import {createSceneSwitch} from './scene-switch.js';
import {createSearchIndex,searchAtlas,conceptCoverage} from './search.js?v=nuclei1';
import {CATALOG_VERSION,SOURCES} from './structure-catalog.js?v=epithalamus1';
import {inGeometryGroup,GEOMETRY_LINK_VERSION} from './geometry-links.js?v=nuclei1';
import {displayState,isSolid,applySurfaceMode,isOccludedByShell,RENDER_MODE_VERSION} from './render-mode.js?v=multiselect1';
import {configureAppearance,applyAppearance,isAnatomical,APPEARANCE_VERSION} from './anatomical-appearance.js?v=epithalamus1';
import {createRegionSelection,SELECTION_VERSION} from './selection.js?v=olfactory1';
import {NETWORKS,DISPLAY_PRESETS,SAVED_NETWORKS,NETWORK_COLOR,NETWORK_NOTE,NETWORK_SOURCE,networkEntries,isFunctional,describeFunctional} from '../research/networks.js?v=olfactory1';
const $=id=>document.getElementById(id);
const knownKey='brain-atlas-anatomy-known-v1';
let known=new Set();try{known=new Set(JSON.parse(localStorage.getItem(knownKey)||'[]'));}catch{}
const state={group:'all',hemi:'both',query:'',knownOnly:false,source:'julich',selected:null,focusKind:'none',colors:false,isolate:false,renderMode:'transparent'};
let supplementError=false;
let entries=[],catalog=[],functionalEntries=[],functionalLoadError=false,searchIndex=[],renderer,scene,camera,controls,raycaster,meshes=new Map(),shells=[],dirty=true,loadedFiles=new Map();
let evidenceLayer=null,evidenceSwitch=null;
let previousSurfaceMode='transparent',selection;
state.selectionContext=false;
const embedded=new URLSearchParams(location.search).get('embed')==='research';
if(embedded)document.body.classList.add('research-embed');
const clip=new THREE.Plane(new THREE.Vector3(1,0,0),0);
const cursor=new THREE.Vector2();
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const debounce=(fn,ms)=>{let t;return (...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};
const sourceFor=atlas=>atlas==='aal'?'julich':atlas;
const sourceFits=e=>state.source==='all'||sourceFor(e.atlas)===state.source;
// Rendering associations are not anatomical ancestry or search filters.
const matches=e=>!isFunctional(e)&&sourceFits(e)&&inGeometryGroup(e,state.group)&&(state.hemi==='both'||e.hemisphere===state.hemi||e.hemisphere==='M')&&(!state.knownOnly||known.has(e.id));
const visibleEntries=()=>entries.filter(matches);
const usableChildren=id=>childrenOf(id).filter(child=>!['unassigned','midbrain_other','amygdala_other'].includes(child)||entries.some(e=>inGroup(e,child)));
function toast(s){$('toast3').textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast3').textContent='',3200)}
function reportSceneError(message){window.brainAtlasError=message;if(embedded)window.parent.postMessage({type:'brain-atlas-error',message},location.origin);}
function breadcrumbs(group){return pathFor(group).map(id=>`<button data-group="${id}" ${id===group?'aria-current="location"':''}>${escape(NAV[id].label)}</button>`).join('<span aria-hidden="true">›</span>');}
function entryBreadcrumbs(e){return hierarchyFor(e).map((n,i,a)=>i===a.length-1?`<span class="current-parcel">${escape(n.label)}</span>`:`<button data-group="${n.id}">${escape(n.label)}</button>`).join('<span aria-hidden="true">›</span>');}
function renderNavigation(){
 const top=topGroup(state.group);
 const button=(id,active,label=NAV[id].label)=>{
  const coverage=conceptCoverage(id,entries);
  return `<button data-group="${id}" aria-pressed="${active}" ${active?'class="active"':''} title="${escape(coverage.note)}">${escape(label)}${coverage.partial?' <small>部分模型</small>':coverage.hasGeometry?'':' <small>仅层级</small>'}</button>`;
 };
 const setHTML=(id,html)=>{if($(id).innerHTML!==html)$(id).innerHTML=html;};
 const activeId=document.activeElement?.dataset.group;
 setHTML('groupFilters',['all',...childrenOf('all')].map(id=>button(id,top===id)).join(''));
 const ownChildren=usableChildren(state.group);
 const branch=ownChildren.length?state.group:NAV[state.group]?.parent;
 const branchChildren=branch?usableChildren(branch):[];
 $('subgroupPanel').hidden=state.group==='all';
 if(state.group!=='all'){
  $('subgroupLabel').textContent=NAV[branch].label+' · '+NAV[branch].kind;
  setHTML('subgroupFilters',[button(branch,state.group===branch,'全部 '+NAV[branch].label),...branchChildren.map(id=>button(id,state.group===id))].join(''));
 }
 if(activeId&&!document.activeElement?.dataset.group)$('groupFilters').parentElement.querySelector(`[data-group="${activeId}"]`)?.focus({preventScroll:true});
 $('navHint').textContent='名称、英文或缩写均可搜索；“部分模型”只显示已收录分区，“仅层级”也能点开。';
 setHTML('indexPath',breadcrumbs(state.group));
 $('search3').placeholder='搜索下丘脑、SCN、VTA…';
 $('atlasSelect').value=state.source;
 $('knownOnly').disabled=!!state.query;
}
const isChosen=id=>!embedded&&selection?.has(id);
// Inspect the current structure without clearing the saved multi-selection.
let preview=false,locator=null,comparison=null;
const wholeContext=()=>!embedded&&!evidenceLayer&&!isSolid(state)&&!state.isolate;
const sideFits=e=>state.hemi==='both'||e.hemisphere==='M'||state.hemi===e.hemisphere;
function setComparisonPanel(group,entry=null){
 comparison=null;
 if(!scene||embedded||evidenceLayer||!NAV[group])return;
 const rows=comparisons(group,NAV).map(r=>{
  const all=conceptCoverage(r.id,entries).parcels;
  const source=preferredAtlas(r.id)||all.find(e=>e.atlas==='julich')?.atlas||all[0]?.atlas;
  const parcels=all.filter(e=>e.atlas===source&&(!entry||entry.hemisphere==='M'||e.hemisphere==='M'||entry.hemisphere===e.hemisphere));
  return {...r,parcels};
 }).filter(row=>row.parcels.length);
 if(!rows.length)return;
 const box=document.createElement('section');
 box.className='context-links';
 box.innerHTML='<h3>在全脑中对照</h3><div class="compare-row">'+rows.map(r=>'<button type="button" aria-pressed="false" data-compare="'+r.id+'">'+escape(NAV[r.id].label)+'</button>').join('')+'</div><p role="status"></p>';
 $('detail3').querySelector('.region-knowledge, .subregion-jumps, .latin3')?.after(box);
 const status=box.querySelector('p');
 box.onclick=async event=>{
  const button=event.target.closest('[data-compare]');if(!button)return;
  const row=rows.find(r=>r.id===button.dataset.compare);
  comparison=comparison===row?null:row;
  for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button&&!!comparison));
  status.textContent='';
  if(!comparison){updateMaterials();return;}
  if(isSolid(state))setRenderMode('transparent');
  state.isolate=false;resetSection();frameBrain();
  status.innerHTML=escape(row.text)+(row.url?' <a target="_blank" rel="noopener" href="'+row.url+'">来源 ↗</a><br>虚线只示意区域关系，不代表人脑实测纤维走向。':'');
  updateMaterials();
  try{await Promise.all([...new Set(row.parcels.map(e=>e.file))].map(loadFile));}
  catch{if(comparison===row)status.textContent='对照结构尚未加载完成，点击可重试。';}
 };
}
function locationFor(list,name){
 // Anchor to an actual parcel, on the visible hemisphere, never to empty midline space.
 const e=list.reduce((a,b)=>a.vertices>=b.vertices?a:b);
 return {point:new THREE.Vector3(...e.center),name};
}
function updateLocator(){
 if(!locator)return;
 const items=[];
 if(wholeContext()){
  const active=catalog.filter(e=>meshes.get(e.id)?.visible&&(
    state.focusKind==='entry'?e.id===state.selected:state.focusKind==='group'&&matches(e)));
  if(active.length&&active.length<=90){
   items.push(locationFor(active,state.focusKind==='entry'?active[0].text.full:NAV[state.group].label));
   const other=comparison?.parcels.filter(e=>sideFits(e)&&meshes.get(e.id)?.visible);
   if(other?.length)items.push(locationFor(other,NAV[comparison.id].label));
  }
 }
 locator.set(items,!!comparison?.url);
}
const hasPinned=()=>!preview&&!embedded&&!evidenceLayer&&!!selection?.size;
function resetSection(){
 if($('clipAxis').value!=='none'){$('clipAxis').value='none';updateClip();}
}
function selectedModelsView(){
 preview=false;state.selectionContext=false;updateMaterials();
}
const getDisplayState=()=>displayState({...state,selectedIds:hasPinned()?selection.ids:null,networkIds:hasPinned()?selection.networkIds:null},!!scene&&!!hasGeometrySelection());
function entryButton(e){const chosen=isChosen(e.id)||!hasPinned()&&e.id===state.selected;return `<button class="region-item ${known.has(e.id)?'learned':''} ${chosen?'active':''} ${selection?.networkIds.has(e.id)?'network-chosen':''}" data-id="${e.id}" aria-pressed="${chosen}"><span class="hem">${e.hemisphere==='M'?'中线':e.hemisphere}</span><strong>${escape(e.text.title)}</strong><small>${escape(e.name)} · ${ATLAS[e.atlas].name}</small></button>`;}
function renderSelection(){
 $('selectionPanel').hidden=embedded;
 if(!selection)return;
 const chosen=catalog.filter(e=>selection.has(e.id)),yellow=selection.networkIds;
 const presets=[7,17,'circuit'].map(scheme=>`<optgroup label="${scheme==='circuit'?'嗅觉回路 · 解剖参考':'Yeo '+scheme+' 网络方案'}">${DISPLAY_PRESETS.filter(n=>scheme==='circuit'?n.kind==='circuit':n.scheme===scheme).map(n=>`<option value="${n.id}">${escape(n.id+' · '+n.label)} · ${networkEntries(n,catalog).length} 模型</option>`).join('')}</optgroup>`).join('');
 if($('networkSelect').options.length===1)$('networkSelect').insertAdjacentHTML('beforeend',presets);
 $('networkSelect').disabled=functionalLoadError;
 const active=SAVED_NETWORKS.filter(n=>selection.networks.has(n.id));
 $('selectedNetworks').innerHTML=active.map(n=>`<span class="selected-network"><span>${escape(n.label)} · ${selection.networks.get(n.id).size}/${networkEntries(n,catalog).length}</span><button data-remove-network="${n.id}" aria-label="取消网络选择 ${escape(n.id)}" title="取消该网络；保留此前手选的脑区">×</button></span>`).join('');
 $('networkScope').hidden=!active.length;
 $('networkScopeText').innerHTML=(active.some(n=>n.scheme)?`<p>${escape(NETWORK_NOTE)} <a href="${NETWORK_SOURCE}" target="_blank" rel="noopener">图谱来源 ↗</a></p>`:'')+active.map(n=>`<p>${escape(n.label)}：${networkEntries(n,catalog).filter(e=>e.hemisphere==='L').length} 左 / ${networkEntries(n,catalog).filter(e=>e.hemisphere==='R').length} 右${n.legacy||n.kind==='circuit'?'。'+escape(n.note):''}</p>${n.kind==='circuit'?`<p>${escape(n.missing)} <a href="${n.source}" target="_blank" rel="noopener">文献来源 ↗</a></p>`:''}`).join('');
 $('selectionCount').textContent=`已选 ${chosen.length} 个模型`;
 $('selectionEmpty').hidden=chosen.length>0;
 for(const id of ['selectionActions','selectionNote','clearSelections'])$(id).hidden=!chosen.length;
 const html=chosen.map(e=>`<li${yellow.has(e.id)?' class="network-selected"':''}><button class="selection-inspect" data-inspect-selection="${e.id}" title="查看脑区详情">${escape(e.text.side+' · '+e.text.title)}<small>${escape(ATLAS[e.atlas].name)}${yellow.has(e.id)?' · '+[...selection.networks].filter(([,ids])=>ids.has(e.id)).map(([name])=>escape(name)).join(' / '):''}</small></button><button class="selection-remove" data-remove-selection="${e.id}" aria-label="取消选择 ${escape(e.text.full+' · '+ATLAS[e.atlas].name)}" title="取消选择">×</button></li>`).join('');
 if($('selectedItems').innerHTML!==html)$('selectedItems').innerHTML=html;
 $('selectionStatus').textContent=supplementError?'细分图谱索引加载失败，请刷新重试。原有选择未被改动。':functionalLoadError?'网络索引暂未加载，请刷新重试。已保存的选择未被改动。':selection.persistent?'':'浏览器暂不能保存；本页的已选仍然保留，刷新后可能丢失。';
}
async function selectNetwork(id){
 if(embedded||!selection||!DISPLAY_PRESETS.some(n=>n.id===id))return;
 comparison=null;preview=false;state.query='';$('search3').value='';clearEvidence();const added=selection.addNetwork(id);state.selectionContext=false;
 renderList();renderNetworkDetail(DISPLAY_PRESETS.find(n=>n.id===id));toast(added?`已加入 ${id} 的 ${added} 个参考模型，用黄色显示。`:'该组合的参考模型已在已选列表中。');
 if(innerWidth<=1100)$('detail3').classList.add('open');
 await focusSelections();
}
function removeNetwork(id){
 if(!selection?.removeNetwork(id))return;preview=false;
 if(!selection.has(state.selected)){state.selected=null;state.focusKind='none';}
 if(!selection.size){state.isolate=false;state.selectionContext=false;if(wholeContext()&&!contextFrame)frameBrain();}
 renderList();if(!state.selected)groupDetail();$('networkSelect').focus({preventScroll:true});
}
function removeSelection(id){
 if(!selection?.remove(id))return;preview=false;
 const inspectRemoved=state.selected===id;
 if(inspectRemoved||!selection.size){state.selected=null;state.focusKind='none';}
 if(!selection.size){state.isolate=false;state.selectionContext=false;if(wholeContext()&&!contextFrame)frameBrain();}
 renderList();if(inspectRemoved||!selection.size)groupDetail();
 $('selectedItems').querySelector('[data-remove-selection]')?.focus({preventScroll:true});
}
function clearSelections(){
 preview=false;selection?.clear();state.selected=null;state.focusKind='none';state.isolate=false;state.selectionContext=false;
 if(wholeContext()&&!contextFrame)frameBrain();renderList();groupDetail();toast('已取消全部选择；学习标记和文献记录保留。');
}
async function focusSelections(zoom=false){
 if(!scene||!hasPinned())return;
 const result=await Promise.allSettled([...new Set(currentUnit().map(e=>e.file))].map(loadFile));
 if(hasPinned()&&(zoom||getDisplayState().isolate))focusUnit();
 if(result.some(r=>r.status==='rejected'))toast('部分模型尚未加载，已选仍保留；可再次点击“定位全部”重试。');
}
async function addGroupSelection(list){
 if(embedded||!list.length)return;
 preview=false;const added=selection.add(list.map(e=>e.id));state.selectionContext=false;
 renderList();toast(added?`已加入 ${added} 个模型；可用 × 逐个取消。`:'这些模型已在已选列表中。');
 await focusSelections();
}
function renderList(){
 $('regionItems').closest('.left').classList.toggle('searching',!!state.query);
 $('learnedCount').textContent=`已学习 ${entries.filter(e=>known.has(e.id)).length}`;
 if(state.query){
  const hits=searchAtlas(state.query,searchIndex),concepts=hits.filter(h=>h.kind==='concept').length,presets=hits.filter(h=>h.kind==='preset').length;
  $('listCount').textContent=`${concepts} 个结构 · ${hits.length-concepts-presets} 个模型条目${presets?' · '+presets+' 个组合':''}`;
  const scope=embedded?'':scopeHint(state.query);
  $('regionItems').innerHTML=scope+'<p class="search-note">人脑图谱结果，不受显示筛选限制；可输入 left / right 指定侧别。检索称谓不表示图谱边界完全等同。</p>'+(hits.length?hits.map(hit=>hit.kind==='preset'?`<button class="region-item concept-item" data-preset="${hit.id}"><span class="hem">黄色</span><strong>${escape(hit.label)}</strong><small>${hit.parcels.length} 个参考模型 · 点击加入已选</small><small class="search-path">${escape(hit.path)}</small></button>`:hit.kind==='parcel'?entryButton(catalog.find(e=>e.id===hit.id)):`<button class="region-item concept-item" data-group="${hit.id}"><span class="hem">${escape(hit.coverageLabel)}</span><strong>${escape(hit.label)}</strong><small>${escape(NAV[hit.id].english)} · ${hit.partial?'部分模型 · 非完整边界':hit.parcels.length?'有关联模型':'仅层级 · 暂无模型'}</small><small class="search-path">${escape(hit.path)}</small></button>`).join(''):scope?'':'<p class="empty3">全库中没有这个名称。可尝试中文名、英文全名或常用缩写；词库仍在补充。</p>');
 }else{
  const list=visibleEntries().sort((a,b)=>a.text.title.localeCompare(b.text.title,'zh-CN')||a.hemisphere.localeCompare(b.hemisphere));
  $('listCount').textContent=`当前 ${list.length} 个模型条目`;
  $('regionItems').innerHTML=list.length?list.map(entryButton).join(''):`<p class="empty3">${conceptCoverage(state.group,entries).hasGeometry?'当前显示筛选下没有模型条目。':'此结构暂无三维模型，但从属关系已收录。'}请查看右侧详情或点击上方的下级结构。</p>`;
 }
 renderNavigation();renderSelection();updateMaterials();
 // Keep the larger supplementary surfaces out of the initial whole-brain download.
 if(scene&&!state.query&&['allen2020','nsd2020','all'].includes(state.source)){
  for(const file of new Set(visibleEntries().filter(e=>e.subregion).map(e=>e.file))){
   if(!loadedFiles.has(file))loadFile(file).catch(()=>toast('细分模型加载失败，重新选择可重试。'));
  }
 }
}
function hasGeometrySelection(){return hasPinned()||state.focusKind==='entry'&&!!state.selected||state.focusKind==='group'&&state.group!=='all'&&visibleEntries().length>0||state.focusKind==='evidence'&&!!evidenceLayer?.ids.size;}
function updateMaterials(){
 const hasSelection=!!scene&&!!hasGeometrySelection();
 if(!hasSelection){state.isolate=false;if(wholeContext()&&!contextFrame)frameBrain();}
 const display=getDisplayState(),solid=isSolid(state),anatomical=isAnatomical(state),pinned=hasPinned()?selection.ids:null;
 const context=wholeContext(),retained=context&&preview?selection.ids:null;
 const priorNetworks=retained?selection.networkIds:null;
 const compareIds=new Set(context&&comparison?comparison.parcels.filter(sideFits).map(e=>e.id):[]);
 const showingTarget=state.focusKind==='entry'||state.focusKind==='group'||!!pinned;
 const regionView=context&&(showingTarget||state.source!=='julich'||state.group!=='all');
 const primaryBackground=e=>['julich','aal','cit168'].includes(e.atlas);
 const sameAtlas=e=>e.atlas==='nsd2020'&&state.source==='nsd2020';

 $('solidMode').disabled=!scene;$('solidMode').setAttribute('aria-pressed',String(state.renderMode==='solid'));
 $('solidMode').textContent=state.renderMode==='solid'?'实体模型：开':'实体模型：关';
 $('anatomicalMode').disabled=!scene;$('anatomicalMode').setAttribute('aria-pressed',String(anatomical));
 $('anatomicalMode').textContent=anatomical?'解剖外观：开':'解剖外观：关';
 $('solidMode').title=state.renderMode==='solid'?'点击恢复透明显示；保留原透明度':'切换为不透明实体；选中结构后自动隐藏其它部分';
 $('showWholeBrain').disabled=!entries.length;
 $('isolate3').disabled=!hasSelection;$('isolate3').checked=display.isolate;
 $('isolate3').title=display.automaticIsolation?'实体模式自动隔离；取消勾选可返回全脑':'仅显示当前选择';
 for(const e of catalog){
  const mesh=meshes.get(e.id);if(!mesh)continue;
  const style=emphasis(e,display,known.has(e.id));
  if(evidenceLayer?.ids.has(e.id)&&!(state.focusKind==='entry'&&state.selected===e.id)){Object.assign(style,{inSelection:true,colour:evidenceLayer.colors.get(e.id)||'#39b9ff',opacity:.85,emissive:evidenceLayer.colors.get(e.id)||'#0877b5',emissiveIntensity:.35,depthWrite:true,depthTest:true,order:6});}
  mesh.visible=display.isolate&&state.focusKind==='entry'?style.inSelection:matches(e)&&(!display.isolate||style.inSelection);
  if(pinned)mesh.visible=pinned.has(e.id)||!display.isolate&&matches(e);
  if(evidenceLayer)mesh.visible=(display.isolate&&state.focusKind==='entry'?e.id===state.selected:evidenceLayer.ids.has(e.id))&&(state.hemi==='both'||e.hemisphere===state.hemi||e.hemisphere==='M');
  mesh.userData.highlighted=mesh.visible&&style.inSelection;
  mesh.userData.background=false;
  if(regionView){
   const focus=mesh.userData.highlighted;
   const keep=retained?.has(e.id),partner=compareIds.has(e.id);
   const nearby=sideFits(e)&&(primaryBackground(e)||sameAtlas(e));
   if(!focus&&(keep||partner)){
    mesh.visible=true;
    const colour=priorNetworks?.has(e.id)?NETWORK_COLOR:partner?'#48e5ad':'#39b9ff';
    Object.assign(style,{colour,opacity:partner?.95:.76,emissive:colour,emissiveIntensity:.26,depthWrite:false,depthTest:false,order:7});
   }else if(!focus&&(mesh.visible||nearby)){
    mesh.visible=true;mesh.userData.background=true;
    const deep=e.category!=='cortex'&&e.atlas!=='aal';
    const active=showingTarget&&hasSelection;
    const alpha=active?(sameAtlas(e)?.12:deep?.055:.018):(deep?.14:.046);
    const colour=known.has(e.id)?'#1675b2':state.colors&&e.color?'rgb('+e.color.join(',')+')':deep?'#9cacc5':'#a3b2c7';
    Object.assign(style,{colour,opacity:known.has(e.id)?.32:alpha,emissive:'#000000',emissiveIntensity:0,depthWrite:false,depthTest:true,order:0});
   }else if(focus){
    Object.assign(style,{opacity:.98,depthTest:false,depthWrite:false,order:state.selected===e.id?13:10});
    if(state.focusKind==='group'&&!state.colors)Object.assign(style,{colour:'#39b9ff',emissive:'#0877b5',emissiveIntensity:.52});
   }
  }
  const mat=mesh.material;mat.color.set(style.colour);mat.emissive.set(style.emissive);
  applySurfaceMode(mat,style,state.renderMode);applyAppearance(mat,state.renderMode,e);
  // Network membership remains yellow even when simulated tissue colours are enabled.
  if(!anatomical&&!pinned&&state.focusKind==='group'&&e.atlas==='nsd2020'&&style.inSelection&&!known.has(e.id)&&(!context||state.colors)){
   mat.color.setHSL(((e.label-1)>>1)*.618034%1,.55,.66);
  }
  if(display.networkIds?.has(e.id)||evidenceLayer?.colors.has(e.id)){mat.color.set(NETWORK_COLOR);mat.emissive.set('#896300');mat.emissiveIntensity=solid?.08:.45;}
  mesh.renderOrder=solid?0:style.order;
 }
 updateLocator();
 const opacity=Number($('opacity3').value)/100;
 shells.forEach(m=>{
  m.visible=showShell(display,m.userData.entry.hemisphere,solid?1:opacity);
  m.material.color.set('#bbc3ce');
  applySurfaceMode(m.material,{opacity,depthWrite:false,depthTest:true},state.renderMode);applyAppearance(m.material,state.renderMode,m.userData.entry);m.renderOrder=solid?0:2;
 });
 if(evidenceLayer)evidenceLayer.group.visible=!(display.isolate&&state.focusKind==='entry');
 const group=state.group!=='all';
 $('selectionSwatch').style.background=group?NAV[state.group].color:'#8894a4';
 $('selectionLegend').textContent=group?NAV[state.group].label:'解剖结构';
 const coverage=!pinned&&state.focusKind==='group'?conceptCoverage(state.group,entries):null;
 const modeNote=solid?(display.automaticIsolation?'实体独立显示 · 其它结构及外壳已隐藏 · 点击「显示全脑」返回':'实体显示 · 从左侧选择结构可独立查看'):(display.isolate?'独立查看 · 其他结构与外壳已隐藏':'空间背景 · 可勾选「只看当前选择」');
 $('visibilityNote').textContent=coverage&&!coverage.hasGeometry?'仅层级知识：不绘制虚构模型、坐标或边界。':(coverage?.partial?'部分模型 · 非完整结构边界。':'')+modeNote;
 if(evidenceLayer){$('selectionLegend').textContent='文献涉及区域';$('selectionSwatch').style.background='#39b9ff';$('visibilityNote').textContent=(solid?modeNote+'。':'')+'连线为关系示意，非纤维走向或传导时序；蓝色区域：解剖对应；黄色区域：功能网络的皮层图谱范围；紫色虚线：假说 / 模型 / 综述；蓝色光点：细胞示意；绿色点：图谱参考位置';}
 if(anatomical){$('selectionSwatch').style.background='#c7b5ab';$('selectionLegend').textContent='解剖外观 · 模拟材质';$('visibilityNote').textContent=(coverage&&!coverage.hasGeometry?'此结构暂无模型。':coverage?.partial?'部分模型，非完整结构边界。':'')+'原图谱表面 · 色泽与细纹为模拟，不增加解剖精度。'+(display.automaticIsolation?'仅显示当前选择；点击“显示全脑”返回。':'选择结构可独立查看。')+(evidenceLayer?'文献对应保留；切回默认显示可查看证据颜色。':'');}
 const yellowCount=pinned?selection.networkIds.size:0;
 $('networkLegend').hidden=!yellowCount&&!evidenceLayer?.colors.size;
 if(pinned){$('stageTitle').textContent=(state.focusKind==='entry'&&state.selected?(catalog.find(e=>e.id===state.selected)?.text.full||'')+' · ':'')+`已选 ${pinned.size} 个图谱模型 · ${yellowCount?[...selection.networks.keys()].join(' / ')+' 黄色参考':'组合展示'}`;$('selectionLegend').textContent=anatomical?'已选脑区 · 模拟材质':'已选脑区';$('selectionSwatch').style.background=yellowCount===pinned.size?NETWORK_COLOR:anatomical?'#c7b5ab':'#39b9ff';$('visibilityNote').textContent=`${display.isolate?'只显示已选脑区':'已选脑区持续高亮，其他结构作为背景'} · 搜索、图谱和侧别筛选不会移除已选。`+(yellowCount?'黄色：网络皮层分区；蓝色：手动选择。':'手动组合不代表已验证的网络或连接。')+(anatomical?'组织色泽为模拟，网络黄色保留。':'');}
 if(preview&&selection?.size&&display.isolate){
  $('visibilityNote').textContent='正在单独查看当前结构 · 已保留 '+selection.size+' 个模型，点「定位全部」返回组合。';
 }
 $('focusSelections').disabled=!scene||!selection?.size;$('isolateSelections').disabled=!scene||!selection?.size;
 $('isolateSelections').setAttribute('aria-pressed',String(!!pinned&&display.isolate));$('isolateSelections').textContent=pinned&&display.isolate?'显示背景':'只看已选';
 if(pinned){$('isolate3').title='同时独立显示全部已选脑区';}
 const opacityLabel=$('opacity3').closest('label'),opacityLocked=display.isolate||solid;
 $('opacity3').disabled=opacityLocked;opacityLabel.classList.toggle('control-muted',opacityLocked);
 $('opacityOut').textContent=display.isolate?'隐藏':solid?'不透明':$('opacity3').value+'%';
 if(context&&hasSelection){
  if(!pinned&&!state.colors)$('selectionSwatch').style.background='#39b9ff';
  if(comparison)$('visibilityNote').textContent=comparison.url?'绿色为对照脑区 · 虚线示意文献关系，非实测纤维。':'绿色为位置对照 · 空间邻近不表示存在连接。';
  else if(!pinned)$('visibilityNote').textContent=(coverage?.partial?'部分模型 · 非完整结构边界。':'')+'在全脑中定位 · 可旋转或剖切查看周围结构。';
 }
 const isolateButton=$('isolateSelected');
 if(isolateButton){isolateButton.disabled=!hasSelection;isolateButton.textContent=display.automaticIsolation?'显示全脑':display.isolate?'恢复其他结构':'隐藏其他结构';isolateButton.setAttribute('aria-pressed',String(display.isolate));}
 dirty=true;
}
function setRenderMode(mode){
 if(!['solid','transparent','anatomical'].includes(mode))throw new TypeError('Unknown render mode');
 if(!scene){toast('三维暂不可用；结构层级与笔记仍可使用。');return false;}
 if(mode==='anatomical'&&state.renderMode!=='anatomical')previousSurfaceMode=state.renderMode;
 state.renderMode=mode;if(mode!=='transparent')state.selectionContext=false;updateMaterials();
 if(isSolid(state)&&hasGeometrySelection())focusUnit();else if(wholeContext())frameBrain();
 toast(isAnatomical(state)?'已切换解剖外观；色泽与细纹为模拟，模型边界来自原图谱。':isSolid(state)?'已切换实体模型；选中结构会自动隐藏其它部分。':'已恢复透明显示。');
 return true;
}
function restoreWholeBrain(){
 if(scene&&!embedded&&!evidenceLayer&&!isSolid(state)){
  state.isolate=false;state.selectionContext=true;
  if(state.focusKind!=='group')preview=false;
  resetSection();$('opacity3').value=Number($('opacity3').value)||18;setHemi('both');frameBrain();return;
 }
 preview=false;state.selectionContext=true;clearEvidence();state.selected=null;state.focusKind='none';state.group='all';state.query='';state.isolate=false;state.knownOnly=false;
 $('search3').value='';$('knownOnly').setAttribute('aria-pressed','false');$('clipAxis').value='none';
 updateClip();setHemi('both');setView('oblique');
}
function renderSnapshot(){
 const fields=m=>({id:m.userData.entry.id,opacity:m.material.opacity,transparent:m.material.transparent,depthWrite:m.material.depthWrite,depthTest:m.material.depthTest,appearanceMix:m.material.userData.tissueMix?.value||0,colour:m.material.color.getHexString()});
 return {cameraDistance:camera?.position.distanceTo(controls.target),comparison:comparison?.id||null,mode:state.renderMode,isolated:getDisplayState().isolate,selectedIds:selection?[...selection.ids]:[],networkIds:selection?[...selection.networkIds]:[],selected:state.selected,group:state.group,
  visibleModels:[...meshes.values()].filter(m=>m.visible).map(fields),visibleShells:shells.filter(m=>m.visible).map(fields)};
}
function currentUnit(){if(hasPinned())return catalog.filter(e=>selection.has(e.id));return state.focusKind==='entry'?catalog.filter(e=>e.id===state.selected):evidenceLayer?catalog.filter(e=>evidenceLayer.ids.has(e.id)):visibleEntries();}
function focusUnit(){return focusEntries(currentUnit(),true);}
function focusEntries(unit,includeMarkers=false){
 if(!camera)return;if(!unit.length&&!evidenceLayer?.markers.length)return;
 const bounds=new THREE.Box3();
 for(const e of unit){bounds.expandByPoint(new THREE.Vector3(...e.bounds[0]));bounds.expandByPoint(new THREE.Vector3(...e.bounds[1]));}
 if(includeMarkers&&evidenceLayer?.markers.length&&state.focusKind!=='entry')bounds.union(evidenceLayer.pointBounds);
 const centre=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3()).length();
 const direction=camera.position.clone().sub(controls.target).normalize();
 contextFrame=false;adjustProjection();controls.target.copy(centre);camera.position.copy(centre).addScaledVector(direction,Math.max(15,size*1.65/Math.min(1,camera.aspect)));controls.update();dirty=true;
}
function toggleIsolation(value=!getDisplayState().isolate){
 if(!value&&preview&&state.focusKind==='entry')preview=false;
 if(hasPinned()){state.isolate=value;state.selectionContext=!value;updateMaterials();if(value)focusUnit();else frameBrain();return;}
 if(!value&&getDisplayState().automaticIsolation){restoreWholeBrain();return;}
 if(value&&(!scene||!hasGeometrySelection())){toast('此条目没有可独立显示的模型');return;}
 state.isolate=value;$('isolate3').checked=value;updateMaterials();if(value)focusUnit();else frameBrain();
}
function revealDetail(){
 if(innerWidth<=1100&&!embedded){
  $('detail3').classList.add('open');
  if(innerWidth<=720)window.scrollTo(0,0);
 }
}
function groupDetail(){
 const group=state.group!=='all',info=NAV[state.group],list=visibleEntries(),coverage=conceptCoverage(state.group,entries);
 const parent=NAV[info.parent],children=usableChildren(state.group),related=info.related.filter(id=>NAV[id]);
 const links=ids=>ids.map(id=>`<button class="structure-link" data-group="${id}">${escape(NAV[id].label)} <small>${conceptCoverage(id,entries).label}</small></button>`).join('');
 const path=pathFor(state.group).slice(1).map((id,i)=>`<li class="hierarchy-step"><span>${i+1}</span><div><small>${escape(NAV[id].kind)}</small><strong>${escape(NAV[id].label)}</strong></div></li>`).join('');
 const references=[...info.references.map(id=>SOURCES[id]).filter(Boolean),...coverage.references].map(s=>`<a class="source-link" href="${escape(s.url)}" target="_blank" rel="noopener">${escape(s.title)} ↗</a>`).join('');
 const jumps=state.group==='hypothalamus'?'<section class="subregion-jumps"><h3>直接查看核团</h3>'+links(['hyp_arc','hyp_pvn','hyp_scn','hyp_son','hyp_vmh','hyp_dmh','hyp_lateral','hyp_tmn','medial_preoptic','hyp_aha','hyp_pe','hyp_dpe','hyp_ph','mammillary_body'])+'</section>':'';
 const modelLinks=coverage.hasGeometry?`<details id="linkedModelDetails" class="detail-section"><summary>已关联模型（${coverage.parcels.length} 个条目 · 全部图谱）</summary><p class="micro-note">左右与图谱分别计数。点击任一条目会自动切换来源；不将多套图谱的重叠表面当成一个边界。</p>${coverage.parcels.map(entryButton).join('')}</details>`:'';
 $('detail3').innerHTML=`<div class="detail-label"><span class="eyebrow">STRUCTURE OVERVIEW</span><span class="atlas-badge">${coverage.hasGeometry?coverage.label:'仅层级 · 暂无模型'}</span></div><h2>${escape(info.label)}</h2>${jumps}${renderKnowledgeCard(subregionKnowledge(state.group)||knowledgeForGroup(state.group))}<p class="latin3">${escape(info.english)}</p><nav class="detail-path" aria-label="结构归属">${breadcrumbs(state.group)}</nav>${parent?`<div class="direct-parent"><span>直接上级 · ${escape(parent.kind)}</span><strong>${escape(parent.label)}</strong></div>`:''}<section class="detail-section"><h3>这是什么</h3><p>${escape(info.note)}</p>${info.aliases.length?`<p class="micro-note">检索词：${info.aliases.map(escape).join(' / ')}</p>`:''}</section>${path?`<section class="detail-section"><h3>完整从属关系</h3><ol class="hierarchy-list">${path}</ol></section>`:''}<section class="detail-section"><h3>下属结构</h3>${children.length?links(children):'<p>层级库暂无进一步细分。可在左侧查看已收录的图谱条目。</p>'}</section>${related.length?`<section class="detail-section"><h3>相关位置与术语（不是同义词）</h3>${links(related)}</section>`:''}<section class="detail-section"><h3>三维显示范围</h3><p>${coverage.hasGeometry?`全库有 ${coverage.parcels.length} 个关联模型条目，当前显示 ${list.length} 个。大结构的子分区集合不等于完整体积。`:'目前只提供名称与从属关系，不以附近结构或虚构坐标代替。'}</p><p id="geometryCoverageNote" class="micro-note">${escape(coverage.note)}</p></section><button id="addGroupSelection" class="add-selection" ${group&&list.length?'':'disabled'}>加入已选（当前图谱 ${list.length} 个模型）</button><div class="detail-actions"><button id="focusGroup" ${scene&&list.length?'':'disabled'}>定位已收录分区</button><button id="isolateSelected">隐藏其他结构</button></div>${modelLinks}<section class="detail-section"><h3>来源与定义</h3>${references}<a class="source-link" href="anatomy/GEOMETRY-AUDIT.md" target="_blank" rel="noopener">模型关联核对说明 ↗</a><p class="micro-note">这是学习导航，不表示传导顺序或功能因果；跨界定位分组和相关位置已单独注明。层级库不是完整的人脑本体。</p></section>`;
 $('detail3').scrollTop=0;
 if(!embedded)showVolume($('detail3'),state.group,null,volumeSource);
 if(group&&coverage.hasGeometry)setComparisonPanel(state.group);else comparison=null;
 $('addGroupSelection').onclick=()=>addGroupSelection(list);
 $('focusGroup').onclick=()=>focusEntries(list);$('isolateSelected').onclick=()=>toggleIsolation();
 $('stageTitle').textContent=group?info.label+(coverage.hasGeometry?' · '+coverage.label:' · 仅层级知识'):'群体参考脑 · 真实解剖表面';
 updateMaterials();
}
async function selectGroup(group){
 if(!NAV[group])return;
 comparison=null;clearEvidence();
 state.group=group;state.selected=null;state.focusKind=group==='all'?'none':'group';
 state.query='';state.knownOnly=false;state.hemi='both';$('search3').value='';$('knownOnly').setAttribute('aria-pressed','false');
 $('hemiControls').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.hemi==='both'));
 const coverage=conceptCoverage(group,entries);
 preview=!embedded&&group!=='all'&&coverage.hasGeometry&&!!selection.size;
 if(!embedded&&coverage.hasGeometry){resetSection();if(wholeContext()&&!contextFrame)frameBrain();}
 const preferred=preferredAtlas(group);
 if(preferred&&coverage.sources.includes(preferred))state.source=preferred;
 else if(coverage.preferredSource&&(coverage.preferredSource==='all'||coverage.sources.includes(coverage.preferredSource)))state.source=coverage.preferredSource;
 else if(coverage.hasGeometry&&!coverage.parcels.some(sourceFits))state.source=coverage.sources.includes('julich')||coverage.sources.includes('aal')?'julich':sourceFor(coverage.sources[0]);
 if(group==='all')state.isolate=false;
 renderList();groupDetail();revealDetail();
 if(scene&&group!=='all'){
  try{await Promise.all([...new Set(visibleEntries().map(e=>e.file))].map(loadFile));if(state.group===group&&state.focusKind==='group'&&coverage.hasGeometry&&!embedded&&getDisplayState().isolate)focusUnit();}
  catch{toast('部分模型未加载；从属关系仍可查看。');}
 }
}
function renderCircuitDetail(preset){
 const list=networkEntries(preset,catalog),selected=selection.networks.get(preset.id)?.size||0;
 const sectionRows=preset.sections.map(section=>{
  const models=networkEntries({...preset,atlasCodes:section.codes},catalog);
  return `<section class="detail-section"><h3>${escape(section.label)}</h3><p>${escape(section.note)}</p>${models.map(e=>`<button class="region-item ${selection.networkIds.has(e.id)?'network-chosen':''}" data-id="${e.id}"><span class="hem">${e.hemisphere}</span><strong>${escape(e.text.title)}</strong><small>${escape(e.name)}</small></button>`).join('')}</section>`;
 }).join('');
 $('detail3').innerHTML=`<div class="functional-profile"><div class="detail-label"><span class="eyebrow">OLFACTORY CIRCUIT</span><span class="atlas-badge">解剖组合 · 部分范围</span></div><h2>${escape(preset.label)}</h2>${renderKnowledgeCard(knowledgeForNetwork(preset))}<p class="latin3">${escape(preset.id)} · 已选 ${selected} / ${list.length} 个参考模型</p><p>${escape(preset.note)}</p><div class="detail-actions"><button id="focusNetwork">定位已选组合</button><button id="isolateSelected">隐藏其他结构</button></div><section class="detail-section"><h3>覆盖情况</h3><p>${escape(preset.missing)}</p><p class="micro-note">黄色只表示已选参考模型；本页未绘制嗅束或推断模型之间的纤维连接。</p></section>${sectionRows}<section class="detail-section"><h3>范围依据与模型来源</h3>${preset.sources.map(s=>`<a class="source-link" href="${s.url}" target="_blank" rel="noopener">${escape(s.title)} ↗</a>`).join('')}</section></div>`;
 $('detail3').scrollTop=0;
 $('focusNetwork').onclick=focusSelections;$('isolateSelected').onclick=()=>toggleIsolation();updateMaterials();
}
function renderNetworkDetail(network){
 if(network.kind==='circuit'){renderCircuitDetail(network);return;}
 const list=networkEntries(network,catalog),selected=selection.networks.get(network.id)?.size||0;
 $('detail3').innerHTML=`<div class="functional-profile"><div class="detail-label"><span class="eyebrow">CORTICAL NETWORK</span><span class="atlas-badge">Yeo ${network.scheme} · Schaefer 200</span></div><h2>${escape(network.label)}</h2>${renderKnowledgeCard(knowledgeForNetwork(network))}<p class="latin3">${escape(network.id)} · ${list.length} 个皮层分区</p><p>已选 ${selected} / ${list.length}。左侧 ${list.filter(e=>e.hemisphere==='L').length} 个，右侧 ${list.filter(e=>e.hemisphere==='R').length} 个。</p><section class="detail-section"><h3>对应范围</h3><p>${escape(NETWORK_NOTE)}</p><p class="micro-note">按原图谱标签提取三维表面，保留左右侧与各分区编号。点击下方条目查看原始名称；不会将附近的解剖结构代替缺少的分区。</p></section><div class="detail-actions"><button id="focusNetwork">定位已选组合</button><button id="isolateSelected">隐藏其他结构</button></div><section class="detail-section"><h3>网络中的全部分区</h3>${list.map(e=>`<button class="region-item network-chosen" data-id="${e.id}"><span class="hem">${e.hemisphere}</span><strong>${escape(e.text.title)}</strong><small>${escape(e.name)}</small></button>`).join('')}</section><a class="source-link" href="${NETWORK_SOURCE}" target="_blank" rel="noopener">官方分区与网络归属 ↗</a></div>`;
 $('detail3').scrollTop=0;
 $('focusNetwork').onclick=focusSelections;$('isolateSelected').onclick=()=>toggleIsolation();updateMaterials();
}
function renderFunctionalDetail(e){
 const n7=NETWORKS.find(n=>n.scheme===7&&n.code===e.network7),n17=NETWORKS.find(n=>n.scheme===17&&n.code===e.network17);
 $('detail3').innerHTML=`<div class="functional-profile"><div class="detail-label"><span class="eyebrow">FUNCTIONAL PARCEL</span><span class="atlas-badge">Schaefer 2018 · 200</span></div><h2>${escape(e.text.full)}</h2>${renderKnowledgeCard(knowledgeForEntry(e)||subregionKnowledge(e.nav)||knowledgeForGroup(e.nav))}<p class="latin3">${escape(e.name)}</p><section class="detail-section"><h3>官方网络归属</h3><p>Yeo 7：${escape(n7.label)}（${escape(e.network7)}）</p><p>Yeo 17：${escape(n17.label)}（${escape(e.network17)}）</p><p class="micro-note">17 网络原名：${escape(e.name17)}。两套标签对应同一个分区。</p></section><div class="detail-actions"><button id="focusSelected">单独放大</button><button id="isolateSelected">隐藏其他结构</button></div><section class="detail-section"><h3>参考坐标 · MNI 毫米</h3><p>${e.center.map((v,i)=>['X','Y','Z'][i]+': '+v.toFixed(1)).join(' · ')}</p><p class="micro-note">表面网格中心，非实验激活峰。${e.voxelCount} 个源体素；原始分辨率 1 mm。</p></section><section class="detail-section"><h3>显示范围与来源</h3><p>${escape(NETWORK_NOTE)}</p><p class="micro-note">功能分区标签是群体参考；中文位置说明来自官方名称，不表示与同名解剖图谱边界完全一致。各图谱的 MNI 模板版本不同，叠加仅作空间参考。</p><a class="source-link" href="${NETWORK_SOURCE}" target="_blank" rel="noopener">官方图谱来源 ↗</a></section></div>`;
 $('detail3').scrollTop=0;
 $('focusSelected').onclick=()=>{
  if(!embedded&&!evidenceLayer){preview=true;resetSection();state.isolate=true;updateMaterials();}
  focus(e);
 };$('isolateSelected').onclick=()=>toggleIsolation();updateMaterials();
}
function renderDetail(e){
 if(isFunctional(e)){renderFunctionalDetail(e);return;}
 const a=ATLAS[e.atlas],location=NAV[e.nav],hierarchy=hierarchyFor(e),parent=hierarchy.at(-2);
 const hierarchyRows=hierarchy.slice(1).map((n,i)=>`<li class="hierarchy-step"><span>${i+1}</span><div><small>${escape(n.kind||'图谱分区')}</small><strong>${escape(n.label)}</strong></div></li>`).join('');
 const precise=e.subregion?a.description:e.name.includes('Subc')?'此标签是“下托复合体”，不能自动等同于所有论文中的 subiculum；需核对论文采用的亚区定义。':e.name.includes('GapMap')?'图谱未定义范围。':a.description;
 $('detail3').innerHTML=`<div class="detail-label"><span class="eyebrow">REGION PROFILE</span><span class="atlas-badge">${a.name}</span></div><h2>${escape(e.text.title)}</h2>${e.nav==='hypothalamus'?'<button class="add-selection" data-group="hypothalamus">展开下丘脑分区与核团</button>':''}${renderKnowledgeCard(knowledgeForEntry(e)||subregionKnowledge(e.nav)||knowledgeForGroup(e.nav))}<p class="latin3">${escape(e.name)}</p><nav class="detail-path" aria-label="脑区完整归属">${entryBreadcrumbs(e)}</nav><div class="direct-parent"><span>直接上级 · ${escape(parent.kind)}</span><strong>${escape(parent.label)}</strong></div><div class="detail-section breadcrumb3">${e.text.side} · ${location.label}<br>${a.type} · 标签 ${e.label}</div><div class="detail-actions"><button id="focusSelected" ${scene?'':'disabled'}>单独放大</button><button class="learn-btn" id="markLearned" aria-pressed="${known.has(e.id)}">${known.has(e.id)?'✓ 已学习':'标记已学习'}</button></div><button id="isolateSelected" class="isolate-action">隐藏其他结构</button><hr class="detail-hr"><section class="detail-section"><h3>解剖从属</h3><ol class="hierarchy-list">${hierarchyRows}</ol><p class="micro-note">这是解剖导航路径，不表示信息传导顺序或功能因果关系。</p></section><section class="detail-section"><h3>这一结构是什么</h3><p>${location.note}</p></section><section class="detail-section"><h3>显示中心 · MNI 毫米</h3><div class="coord-grid">${['X','Y','Z'].map((a,i)=>`<div><span>${a}</span><strong>${e.center[i].toFixed(1)}</strong></div>`).join('')}</div><p class="micro-note" style="margin-top:10px">网格中心，非激活峰。X：左负右正；Y：后负前正；Z：下负上正。</p></section><section class="detail-section"><h3>如何理解这个边界</h3><p>${precise}</p><a class="source-link" href="${a.url}" target="_blank" rel="noopener">查看图谱原始研究 ↗</a></section>`;
 $('detail3').scrollTop=0;
 $('focusSelected').onclick=()=>{
  if(!embedded&&!evidenceLayer){preview=true;resetSection();state.isolate=true;updateMaterials();}
  focus(e);
 };$('isolateSelected').onclick=()=>toggleIsolation();
 if(!embedded&&e.subregion)showVolume($('detail3'),e.nav,e,volumeSource);
 setComparisonPanel(e.nav,e);
 $('markLearned').onclick=()=>{
  if(known.has(e.id))known.delete(e.id);else known.add(e.id);
  let saved=true;try{localStorage.setItem(knownKey,JSON.stringify([...known]));}catch{saved=false;}
  renderDetail(e);renderList();toast(saved?(known.has(e.id)?'已保存学习标记':'已取消学习标记'):'浏览器限制了保存；本次标记仅在当前页面保留');
 };
 $('stageTitle').textContent=e.text.full;updateMaterials();
}
async function select(id,{zoom=false,reveal=false}={}){
 const e=catalog.find(e=>e.id===id);if(!e)return;
 preview=false;comparison=null;
 if(reveal&&!embedded&&!evidenceLayer){resetSection();if(wholeContext()&&!contextFrame)frameBrain();}
 if(!embedded&&!evidenceLayer){selection.add([id]);state.selectionContext=false;}
 state.selected=id;state.focusKind='entry';
 if(reveal&&isFunctional(e)){state.query='';$('search3').value='';state.knownOnly=false;$('knownOnly').setAttribute('aria-pressed','false');if(state.hemi!=='both'&&state.hemi!==e.hemisphere)setHemi('both');}
 if(reveal&&!isFunctional(e)){state.source=sourceFor(e.atlas);state.group=e.nav;state.query='';$('search3').value='';state.knownOnly=false;$('knownOnly').setAttribute('aria-pressed','false');if(state.hemi!=='both'&&state.hemi!==e.hemisphere)setHemi('both');}
 renderList();renderDetail(e);
 revealDetail();
 if(!scene)return;
 try{await loadFile(e.file);}catch{toast('这个模型尚未加载成功；名称与从属关系仍可查看。');return;}
 if(state.selected!==id||state.focusKind!=='entry')return;
 if((zoom||isSolid(state))&&!wholeContext()){if(hasPinned())focusUnit();else focus(e);}
}
function focus(e){
 if(!camera)return;
 const centre=new THREE.Vector3(...e.center);const size=new THREE.Vector3(...e.bounds[1]).sub(new THREE.Vector3(...e.bounds[0])).length();
 const direction=camera.position.clone().sub(controls.target).normalize();
 contextFrame=false;adjustProjection();controls.target.copy(centre);camera.position.copy(centre).addScaledVector(direction,Math.max(15,size*2.1/Math.min(1,camera.aspect)));controls.update();dirty=true;
}
function setHemi(hemi){state.hemi=hemi;$('hemiControls').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.hemi===hemi));if(state.focusKind==='entry'&&!isChosen(state.selected)&&!entries.some(e=>e.id===state.selected&&matches(e))){state.selected=null;state.focusKind=state.group==='all'?'none':'group';}renderList();if(state.focusKind!=='entry')groupDetail();}
// Centre the reference volume in the usable region above the desktop dock.
let contextFrame=true;
function brainDistance(){
 const r=$('canvasWrap').getBoundingClientRect();
 const space=innerWidth<=720?r.height:r.height-255;
 return Math.min(645,Math.max(330,267*r.height/Math.max(250,space),310/camera.aspect));
}
function adjustProjection(){
 if(!camera||embedded)return;
 const r=$('canvasWrap').getBoundingClientRect();
 if(!r.width||!r.height)return;
 if(contextFrame&&innerWidth>720)camera.setViewOffset(r.width,r.height,0,Math.min(86,r.height*.11),r.width,r.height);
 else camera.clearViewOffset();
}
function frameBrain(){
 if(!camera)return;
 const direction=camera.position.clone().sub(controls.target).normalize();
 contextFrame=true;adjustProjection();controls.target.set(0,-20,3);
 camera.position.copy(controls.target).addScaledVector(direction,brainDistance());
 controls.update();dirty=true;
}
function setView(view){
 if(!camera)return;
 contextFrame=true;adjustProjection();
 const c=new THREE.Vector3(0,-20,3),d=embedded?340:brainDistance();
 const vectors={oblique:[-1.05,-1.25,.72],left:[-1,0,0],front:[0,1,0],top:[0,-.001,1]};
 camera.up.set(0,0,1);camera.position.copy(new THREE.Vector3(...vectors[view]).normalize().multiplyScalar(d).add(c));controls.target.copy(c);controls.update();dirty=true;
}
function setupScene(){
 const canvas=$('brainCanvas');
 if(!embedded)locator=createLocator($('canvasWrap'));
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setClearColor('#000000',0);renderer.localClippingEnabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(39,1,.1,1500);camera.up.set(0,0,1);
 controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.12;controls.minDistance=15;controls.maxDistance=650;controls.rotateSpeed=.7;controls.zoomSpeed=.9;controls.addEventListener('change',()=>dirty=true);
 scene.add(new THREE.HemisphereLight('#e0eeff','#293241',2.0));
 const key=new THREE.DirectionalLight('#ffffff',2.2);key.position.set(-180,130,240);scene.add(key);
 const fill=new THREE.DirectionalLight('#acbdd8',1.5);fill.position.set(140,-170,90);scene.add(fill);
 raycaster=new THREE.Raycaster();raycaster.params.Line.threshold=1.2;
 new ResizeObserver(()=>{const r=$('canvasWrap').getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/Math.max(r.height,1);camera.updateProjectionMatrix();
  adjustProjection();if(wholeContext()&&contextFrame)frameBrain();
  dirty=true;}).observe($('canvasWrap'));
 setView('oblique');
 const labelPositions={labelL:[-95,-15,0],labelR:[95,-15,0],labelA:[0,87,0],labelP:[0,-123,0]};
 function tick(){requestAnimationFrame(tick);controls.update();if(!dirty||document.hidden)return;renderer.render(scene,camera);const r=canvas.getBoundingClientRect();locator?.update(camera,r.width,r.height,$('clipAxis').value==='none'?null:clip);for(const [id,pos]of Object.entries(labelPositions)){const p=new THREE.Vector3(...pos).project(camera);const el=$(id);el.style.left=((p.x+1)*r.width/2)+'px';el.style.top=((1-p.y)*r.height/2)+'px';el.hidden=Math.abs(p.x)>.98||Math.abs(p.y)>.86||p.z>1;}dirty=false;}
 tick();
 let down=null;
 canvas.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY,time:performance.now()});
 canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<5&&performance.now()-down.time<700){const hit=pick(e);if(hit?.userData.marker){const m=hit.userData.marker;toast(m.name+'：'+m.description);if(window.parent!==window)window.parent.postMessage({type:'brain-atlas-marker',paperId:m.paperId},location.origin);}else if(hit){select(hit.userData.entry.id);showDepthChoices();}}down=null;});
 canvas.addEventListener('pointermove',debounce(e=>{if(e.buttons)return;const hit=pick(e);const tip=$('tooltip3');if(hit){tip.textContent=hit.userData.marker?hit.userData.marker.name+' · '+hit.userData.marker.description:hit.userData.entry.text.full;const r=canvas.getBoundingClientRect();tip.style.left=Math.min(e.clientX-r.left+15,r.width-240)+'px';tip.style.top=(e.clientY-r.top+15)+'px';canvas.style.cursor='pointer';}else{tip.textContent='';canvas.style.cursor='grab';}},55));
 canvas.addEventListener('pointerleave',()=>$('tooltip3').textContent='');
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')setView('oblique');else if(e.key==='+'||e.key==='-'){camera.position.sub(controls.target).multiplyScalar(e.key==='+'?.85:1.15).add(controls.target);}else{const offset=camera.position.clone().sub(controls.target),axis=e.key.includes('Left')||e.key.includes('Right')?new THREE.Vector3(0,0,1):new THREE.Vector3(1,0,0);offset.applyAxisAngle(axis,['ArrowLeft','ArrowUp'].includes(e.key)?.1:-.1);camera.position.copy(controls.target).add(offset);}controls.update();dirty=true;}});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('loadNotice').classList.remove('hidden');$('loadText').textContent='三维显示暂时中断，正在等待浏览器恢复；已有记录保留。';reportSceneError($('loadText').textContent);});
 canvas.addEventListener('webglcontextrestored',()=>{window.brainAtlasError='';$('loadNotice').classList.add('hidden');updateMaterials();updateClip();dirty=true;if(embedded&&window.brainAtlas)window.parent.postMessage({type:'brain-atlas-ready'},location.origin);});
}
// One ray can intersect several transparent structures. List each mesh once, front to back.
let depthChoices=[];
function showDepthChoices(){
 const choices=depthChoices;depthChoices=[];
 if(choices.length<2)return;
 const box=document.createElement('details');box.className='depth-choices';box.open=true;
 box.innerHTML='<summary>点击处的结构（由近到远 · '+choices.length+'）</summary>'+
  choices.map(e=>'<button type="button" data-depth="'+escape(e.id)+'">'+escape(e.text.full)+' <small>'+escape(ATLAS[e.atlas].name)+'</small></button>').join('');
 box.onclick=event=>{
  const button=event.target.closest('[data-depth]');if(!button)return;
  select(button.dataset.depth,{reveal:true,zoom:true});
 };
 $('detail3').querySelector('h2')?.after(box);
}
function pick(ev){
 const r=$('brainCanvas').getBoundingClientRect();cursor.set((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(cursor,camera);
 const pointHits=raycaster.intersectObjects((evidenceLayer?.group.visible?evidenceLayer.markers:[])||[],false);const pointHit=pointHits.find(h=>$('clipAxis').value==='none'||clip.distanceToPoint(h.point)>=0);if(pointHit)return pointHit.object;
 const hits=raycaster.intersectObjects([...meshes.values()].filter(m=>m.visible),false);
 const visible=hits.filter(h=>$('clipAxis').value==='none'||clip.distanceToPoint(h.point)>=0);
 const hit=visible.find(h=>!h.object.userData.background)||visible[0];
 if(ev.type==='pointerup'&&!isSolid(state)&&!embedded&&!evidenceLayer){
  depthChoices=[...new Set(visible.map(h=>h.object.userData.entry))];
 }
 if(!hit)return;
 if(isSolid(state)){
  const shellHit=raycaster.intersectObjects(shells.filter(m=>m.visible),false).find(h=>$('clipAxis').value==='none'||clip.distanceToPoint(h.point)>=0);
  if(isOccludedByShell(hit.distance,shellHit?.distance,true))return;
 }
 return hit.object;
}
let manifest, volumeSource;
async function loadFile(file){
 if(loadedFiles.has(file))return loadedFiles.get(file);
 const p=(async()=>{
  const response=await fetch(new URL('data/'+file,import.meta.url));if(!response.ok)throw Error(`Model ${response.status}`);
  const compressed=await response.arrayBuffer();let buffer;
  if(typeof DecompressionStream==='undefined')throw Error('需要支持解压缩的新版浏览器');
  const magic=new Uint8Array(compressed,0,2);
  buffer=magic[0]===31&&magic[1]===139?await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():compressed;
  const items=[...manifest.entries,...functionalEntries].filter(e=>e.file===file);
  for(const entry of items){
   const positions=Float32Array.from(new Int16Array(buffer,entry.positionOffset,entry.vertices*3),v=>v*entry.positionScale);
   const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(buffer,entry.indexOffset,entry.triangles*3),1));geometry.computeVertexNormals();geometry.computeBoundingSphere();
   const material=new THREE.MeshStandardMaterial({color:'#bbc3ce',roughness:.78,metalness:.06,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false});
   configureAppearance(material);
   if($('clipAxis').value!=='none')material.clippingPlanes=[clip];
   const mesh=new THREE.Mesh(geometry,material);mesh.userData.entry=entry;scene.add(mesh);
   if(entry.atlas==='surface'){mesh.renderOrder=2;shells.push(mesh);}else meshes.set(entry.id,mesh);
  }
  updateMaterials();return true;
 })();loadedFiles.set(file,p);try{return await p;}catch(e){loadedFiles.delete(file);throw e;}
}
function bindUI(){
 $('solidMode').onclick=()=>setRenderMode(state.renderMode==='solid'?'transparent':'solid');
 $('anatomicalMode').onclick=()=>setRenderMode(isAnatomical(state)?previousSurfaceMode:'anatomical');
 $('showWholeBrain').onclick=restoreWholeBrain;
 $('clearSelections').onclick=clearSelections;$('focusSelections').onclick=()=>{selectedModelsView();focusSelections(true);};$('isolateSelections').onclick=()=>{const inspect=preview;selectedModelsView();toggleIsolation(inspect||!getDisplayState().isolate);};
 $('networkSelect').onchange=()=>{const id=$('networkSelect').value;$('networkSelect').value='';selectNetwork(id);};
 $('selectedNetworks').onclick=event=>{const b=event.target.closest('[data-remove-network]');if(b)removeNetwork(b.dataset.removeNetwork);};
 $('selectedItems').onclick=event=>{const remove=event.target.closest('[data-remove-selection]'),inspect=event.target.closest('[data-inspect-selection]');if(remove)removeSelection(remove.dataset.removeSelection);else if(inspect)select(inspect.dataset.inspectSelection,{reveal:true,zoom:true});};
 const navigate=e=>{const b=e.target.closest('[data-group]');if(b&&!b.disabled)selectGroup(b.dataset.group);};
 $('groupFilters').onclick=navigate;$('subgroupFilters').onclick=navigate;$('indexPath').onclick=navigate;
 const openResult=e=>{const preset=e.target.closest('[data-preset]');if(preset){selectNetwork(preset.dataset.preset);return;}const b=e.target.closest('[data-id]');if(b){clearEvidence();select(b.dataset.id,{reveal:true,zoom:true});}else navigate(e);};
 $('regionItems').onclick=openResult;$('detail3').addEventListener('click',openResult);
 $('search3').addEventListener('input',debounce(()=>{state.query=$('search3').value.trim();renderList();},120));
 $('knownOnly').onclick=()=>{state.knownOnly=!state.knownOnly;$('knownOnly').setAttribute('aria-pressed','false');$('knownOnly').setAttribute('aria-pressed',String(state.knownOnly));renderList();if(state.focusKind!=='entry')groupDetail();};
 $('atlasSelect').onchange=async()=>{
  state.source=$('atlasSelect').value;
  const keep=state.group!=='all'&&conceptCoverage(state.group,entries).parcels.some(sourceFits);
  if(!keep){state.group='all';preview=false;}
  state.selected=null;state.focusKind=keep?'group':'none';
  renderList();groupDetail();
  if(scene&&keep){
   const group=state.group;
   await Promise.allSettled([...new Set(visibleEntries().map(e=>e.file))].map(loadFile));
   if(state.group===group&&state.focusKind==='group'&&getDisplayState().isolate)focusUnit();
  }
  toast('已切换三维显示图谱；搜索仍覆盖全库。');
 };
 $('hemiControls').onclick=e=>{if(e.target.dataset.hemi)setHemi(e.target.dataset.hemi);};
 $('viewControls').onclick=e=>{if(e.target.dataset.view)setView(e.target.dataset.view);};
 $('resetView').onclick=()=>{preview=false;state.selectionContext=true;if(!embedded)clearEvidence();state.selected=null;state.focusKind=evidenceLayer?'evidence':'none';state.group='all';state.query='';state.isolate=false;state.knownOnly=false;$('knownOnly').setAttribute('aria-pressed','false');$('search3').value='';$('isolate3').checked=false;$('clipAxis').value='none';updateClip();$('opacity3').value=18;$('opacityOut').textContent='18%';setHemi('both');setView('oblique');};
 $('opacity3').oninput=()=>{$('opacityOut').textContent=$('opacity3').value+'%';updateMaterials();};
 $('clipAxis').onchange=updateClip;$('clipDepth').oninput=updateClip;
 $('regionColors').onchange=()=>{state.colors=$('regionColors').checked;updateMaterials();};
 $('isolate3').onchange=()=>toggleIsolation($('isolate3').checked);
 $('openDetail').onclick=()=>{
  const panel=$('detail3');
  if(innerWidth<=720){
   panel.classList.add('open');panel.scrollIntoView({block:'start'});
  }else panel.classList.toggle('open');
 };
 $('sourcesBtn').onclick=()=>$('sourcesDialog').showModal();$('closeSources').onclick=()=>$('sourcesDialog').close();
 $('sourcesDialog').onclick=e=>{if(e.target===$('sourcesDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();}};
}
function updateClip(){
 const axis=$('clipAxis').value,active=axis!=='none';$('clipDepth').disabled=!active;
 const val=Number($('clipDepth').value);$('clipOut').textContent=active?val+'mm':'—';
 clip.normal.set(axis==='x'?-1:0,axis==='y'?-1:0,axis==='z'?-1:0);clip.constant=val;
 for(const m of [...meshes.values(),...shells]){m.material.clippingPlanes=active?[clip]:[];m.material.needsUpdate=true;}
 evidenceLayer?.group.traverse(m=>{if(m.material){m.material.clippingPlanes=active?[clip]:[];m.material.needsUpdate=true;}});dirty=true;
}
function clearEvidence(){evidenceSwitch?.cancel();if(evidenceLayer){scene.remove(evidenceLayer.group);evidenceLayer.dispose();evidenceLayer=null;}}
async function showEvidence(spec,options={}){
 if(!scene)throw Error('三维图形暂不可用；层级检索和已保存记录仍可使用。');
 if(!evidenceSwitch)evidenceSwitch=createSceneSwitch({
  async prepare(spec){
   const next=buildEvidenceLayer(spec,catalog);
   const files=[...new Set(catalog.filter(e=>next.ids.has(e.id)).map(e=>e.file))];
   try{await Promise.all(files.map(loadFile));return next;}catch(error){next.dispose();throw error;}
  },
  discard:next=>next.dispose(),
  install(next,spec,{refocus=true}){
   const previous=evidenceLayer,keepSelection=!refocus&&state.focusKind==='entry'&&next.ids.has(state.selected);
   scene.add(next.group);evidenceLayer=next;if(previous){scene.remove(previous.group);previous.dispose();}
   state.group='all';state.query='';state.knownOnly=false;
   if(!keepSelection){state.selected=null;state.focusKind='evidence';}
   if(refocus||!previous){state.hemi='both';state.isolate=false;$('clipAxis').value='none';$('hemiControls').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.hemi==='both'));}
   $('search3').value='';$('knownOnly').setAttribute('aria-pressed','false');$('isolate3').checked=state.isolate;
   renderList();updateClip();$('stageTitle').textContent=spec.title||'文献机制 · 待核对的解剖对应';
   if(refocus||!previous){if(next.ids.size||next.markers.length)focusUnit();else setView('oblique');}
   return {mapped:next.ids.size,connections:(spec.links||[]).length,markers:next.markers.length};
  }
 });
 return evidenceSwitch.show(spec,options);
}
function markEvidenceLearned(ids){for(const id of ids)if(entries.some(e=>e.id===id))known.add(id);localStorage.setItem(knownKey,JSON.stringify([...known]));renderList();}
async function main(){
 try{
  bindUI();
  const [extra,r,fr]=await Promise.all([embedded?null:loadSubregions().catch(err=>{supplementError=true;console.warn('Subregion index unavailable',err);return null;}),fetch(new URL('data/manifest.json',import.meta.url)),fetch(new URL('data/functional-manifest.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Functional index');return r.json();}).catch(()=>{functionalLoadError=true;return {entries:[]};})]);if(!r.ok)throw Error('索引读取失败');manifest=await r.json();
  if(extra){
   extendManifest(manifest,extra);
   volumeSource=extra;
  }else{
   $('atlasSelect').querySelector('[value="nsd2020"]').disabled=true;
  }
  entries=manifest.entries.filter(e=>e.atlas!=='surface');for(const e of entries){e.nav??=navigationFor(e);e.text=describe(e);e.text.search+=' '+navigationText(e).toLowerCase();}
  functionalEntries=fr.entries;for(const e of functionalEntries)e.text=describeFunctional(e);catalog=[...entries,...functionalEntries];
  let storage;try{storage=embedded?null:localStorage;if((functionalLoadError||supplementError)&&storage){const original=storage;storage={getItem:k=>original.getItem(k),setItem(){throw Error('Network index unavailable');}};}}catch{}
  selection=createRegionSelection(catalog,storage);
  const requestedNetwork=new URLSearchParams(location.search).get('network');
  if(!embedded&&DISPLAY_PRESETS.some(n=>n.id===requestedNetwork)){selection.addNetwork(requestedNetwork);const url=new URL(location.href);url.searchParams.delete('network');history.replaceState(null,'',url.pathname+url.search+url.hash);}
  searchIndex=createSearchIndex(embedded?entries:catalog,{includePresets:!embedded});renderList();groupDetail();
  // Expose the catalogue before loading geometry. A failed model cannot remove knowledge.
  window.brainAtlas={selectionVersion:SELECTION_VERSION,getSelections:()=>[...selection.ids],getNetworks:()=>[...selection.networks.keys()],selectNetwork,removeNetwork,removeSelection,clearSelections,appearanceVersion:APPEARANCE_VERSION,renderModeVersion:RENDER_MODE_VERSION,setRenderMode,restoreWholeBrain,getRenderState:renderSnapshot,version:manifest.version,catalogVersion:CATALOG_VERSION,geometryLinkVersion:GEOMETRY_LINK_VERSION,select:id=>select(id,{reveal:true,zoom:true}),getSelection:()=>state.selected,getEntry:id=>catalog.find(e=>e.id===id),getKnown:()=>[...known],selectGroup,getGroup:()=>state.group,showEvidence,markLearned:markEvidenceLearned,search:q=>searchAtlas(q,searchIndex).map(({fields,...hit})=>hit),getStructure:id=>NAV[id]?{id,...NAV[id],path:pathFor(id)}:null,
   getModelCoverage:id=>{const {parcels,...coverage}=conceptCoverage(id,entries);return {...coverage,entryIds:parcels.map(e=>e.id)};},
   getHighlightedModelIds:()=>[...meshes.values()].filter(m=>m.visible&&m.userData.highlighted).map(m=>m.userData.entry.id),
   getVisibleModelIds:()=>[...meshes.values()].filter(m=>m.visible).map(m=>m.userData.entry.id)};
  if(!embedded&&new URLSearchParams(location.search).get('lookup')==='AHN'){
   state.query='AHN';$('search3').value=state.query;renderList();
  }
  window.catalogReady=true;
  try{setupScene();}catch(e){scene=null;camera=null;console.warn('3D unavailable',e);$('loadText').textContent='三维图形暂不可用；左侧仍可搜索并查看从属关系。';$('modelStatus').textContent='层级库可用 · 三维暂不可用';$('loadNotice').querySelector('.loading-line')?.remove();groupDetail();reportSceneError($('loadText').textContent);return;}
  const shellFile=manifest.files.find(f=>f.name.startsWith('shell'))?.name;
  if(shellFile)try{await loadFile(shellFile);}catch{toast('参考外壳未加载；结构检索仍可使用。');}
  // Start at the whole index, rather than silently restricting searches to the subiculum.
  renderList();if(state.focusKind==='entry')renderDetail(catalog.find(e=>e.id===state.selected));else groupDetail();$('loadNotice').classList.add('hidden');window.atlasReady=true;
  if(embedded)window.parent.postMessage({type:'brain-atlas-ready'},location.origin);
  if(selection.size&&!embedded)await focusSelections();
  const baseFiles=manifest.files.filter(f=>!extra?.files.includes(f));
  let done=baseFiles.filter(f=>loadedFiles.has(f.name)).length,failures=0;
  const queue=baseFiles.map(f=>f.name).filter(f=>!loadedFiles.has(f));
  async function worker(){while(queue.length){const file=queue.shift();try{await loadFile(file);}catch(e){failures++;console.warn('Atlas file unavailable',file,e.message);}done++;$('modelStatus').textContent=`解剖数据 ${Math.round(done/baseFiles.length*100)}%`;}}
  await Promise.all([worker(),worker(),worker(),worker()]);
  $('modelStatus').textContent=failures?`${failures} 组模型未加载 · 层级仍可查`:`${entries.length} 个模型条目 · ${Object.keys(NAV).length-1} 个层级节点`;
 }catch(e){console.error(e);$('loadNotice').classList.remove('hidden');$('loadText').textContent='图谱索引加载失败：'+e.message+'。请刷新重试；已有学习和文献记录不会被删除。';reportSceneError($('loadText').textContent);$('loadNotice').querySelector('.loading-line')?.remove();}
}
main();
