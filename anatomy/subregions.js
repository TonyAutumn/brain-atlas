// Learning catalogue only. Never infer a paper's target from these display names.
import {NAV} from './navigation.js?v=epithalamus1';
import {ATLAS} from './labels.js?v=nuclei1';
import {SOURCES} from './structure-catalog.js?v=epithalamus1';

const nsd={title:'Neudorfer 等 · 人类下丘脑区域图谱与原始标签',url:'https://zenodo.org/records/3942115'};
const allen={title:'Allen Human Reference Atlas · 3D 2020',url:'https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405'};
const textbook={title:'UTHealth · 下丘脑分区与功能',url:'https://nba.uth.tmc.edu/neuroscience/s4/chapter01.html'};

// id, parent, display label, English, search variants, short introduction
const concepts=[
 ['hyp_preoptic','hypothalamus','视前区','Preoptic region','POA|preoptic area|下丘脑视前区','位于视交叉前方。这里可以对照视前区的宏观分割和其中的内侧视前核。'],
 ['hyp_anterior','hypothalamus','视上区（下丘脑前区）','Supraoptic region','视上区|下丘脑前部|anterior hypothalamic region|前下丘脑','以视交叉附近为参照，包含视交叉上核、视上核和室旁核等。这里的前区范围大于 AHA 标签。'],
 ['hyp_tuberal','hypothalamus','结节区','Tuberal region','灰结节区|下丘脑中区|下丘脑结节区|tuberal hypothalamus','位于下丘脑中部。可逐一比较邻近第三脑室的弓状核、腹内侧核和背内侧核。'],
 ['hyp_mammillary','hypothalamus','乳头体区（下丘脑后区）','Mammillary region','乳头区|乳头体区|下丘脑后部|posterior hypothalamic region','下丘脑靠后的分区，包含乳头体及其周围结构。乳头体、乳头核和结节乳头核分别列出。'],
 ['medial_preoptic','hyp_preoptic','内侧视前核','Medial preoptic nucleus','MPO|MPN|视前内侧核|下丘脑内侧视前核','视前区内侧的一个核团。图中可以比较它和视前区整体的大小及位置。'],
 ['hyp_pvn','hyp_anterior','下丘脑室旁核','Paraventricular nucleus of the hypothalamus','PVN|PVH|Pa|室旁核|下丘脑旁室核|hypothalamic paraventricular nucleus|paraventricular hypothalamic nucleus|paraventricular nucleus of hypothalamus','靠近第三脑室，参与垂体激素和自主神经调节。与丘脑室旁核、下丘脑室周核分属不同标签。'],
 ['hyp_dpe','hypothalamus','下丘脑背侧室周核','Dorsal periventricular hypothalamic nucleus','DPEH|DP|背侧室周核|下丘脑背侧脑室周围核','图谱将这处靠近脑室的背侧小核团独立标注。可与室周核和室旁核对照查看。'],
 ['hyp_lateral','hypothalamus','下丘脑外侧区','Lateral hypothalamus','LH|LHA|外侧下丘脑|下丘脑外侧部|外侧下丘脑区|外侧区|lateral hypothalamic area','分布在下丘脑外侧，参与摄食和觉醒调节。该区沿前后方向延伸，图中保留连续分割。'],
 ['hyp_vmh','hyp_tuberal','下丘脑腹内侧核','Ventromedial hypothalamic nucleus','VMH|VMN|腹内侧核|下丘脑腹内侧部|ventromedial nucleus of the hypothalamus|ventromedial nucleus','结节区内的核团，参与能量平衡等调节。注意与位置更靠背侧的下丘脑背内侧核区分。'],
 ['hyp_arc','hyp_tuberal','下丘脑弓状核','Arcuate nucleus of the hypothalamus','ARC|ARH|AN|弓状核|漏斗核|下丘脑漏斗核|arcuate nucleus|arcuate nucleus of hypothalamus|infundibular nucleus|hypothalamic arcuate nucleus','紧邻第三脑室底部，参与整合代谢信号、调节摄食与垂体前叶的激素分泌。'],
 ['hyp_pe','hyp_anterior','下丘脑室周核','Periventricular hypothalamic nucleus','Pe|PeN|室周核|脑室周围核|下丘脑室周围核|periventricular nucleus','沿第三脑室壁分布的薄层核团。英文 periventricular 与室旁核的 paraventricular 只差几个字母。'],
 ['hyp_dmh','hyp_tuberal','下丘脑背内侧核','Dorsomedial hypothalamic nucleus','DMH|DMN of hypothalamus|背内侧核|dorsomedial nucleus of the hypothalamus|dorsomedial hypothalamus','位于结节区，靠近腹内侧核的背侧。可与同名的丘脑背内侧核比较两者所在的层级。'],
 ['hyp_son','hyp_anterior','视上核','Supraoptic nucleus','SON|SO|下丘脑视上核|视神经上核','位于视交叉和视束附近，其神经分泌细胞合成加压素等激素，并投射至垂体后叶。'],
 ['hyp_scn','hyp_anterior','视交叉上核','Suprachiasmatic nucleus','SCN|SCh|交叉上核|视交叉上神经核|下丘脑视交叉上核|视叉上核','位于视交叉上方，接收来自视网膜的光照信号，帮助体内昼夜节律与外界明暗周期同步。'],
 ['hyp_tmn','hyp_mammillary','结节乳头核','Tuberomammillary nucleus','TMN|TM|结节乳头体核|下丘脑结节乳头核|tuberomamillary nucleus','位于下丘脑后部，含组胺能神经元，参与维持觉醒。它与乳头体内的乳头核位置不同。'],
 ['hyp_ph','hyp_mammillary','下丘脑后核','Posterior hypothalamic nucleus','PH|PHN|后下丘脑核|posterior hypothalamus','位于下丘脑后部。图谱将后核与附近的结节乳头核、乳头体分别标出。'],
 ['hyp_aha','hyp_anterior','下丘脑前区（AHA）','Anterior hypothalamic area','AHA|前下丘脑区|下丘脑前区','这里显示 Neudorfer 图谱的 AHA 分区。查看包含室旁核、视上核等结构的更大范围，请返回视上区。'],
 ['mammillary_body','hyp_mammillary','乳头体','Mammillary bodies','MB|MM|乳头小体|mammillary body|mamillary bodies','下丘脑底面的成对隆起，参与记忆相关回路。可分别查看乳头体及 CIT168 标注的乳头核。'],
 ['mammillary_nucleus','mammillary_body','乳头核','Mammillary nucleus','乳头体核|mammillary nuclei','乳头体内的核团。这里沿用 CIT168 的左右标签，保留原有的学习记录和笔记编号。'],
 ['septal_nuclei','forebrain','隔核群','Septal nuclei','隔核|中隔核','基底前脑的核群，位于大脑半球内侧。这里展示 Allen 图谱对隔核群的整体标注。'],
 ['diagonal_band','forebrain','布罗卡斜带','Diagonal band of Broca','DBB|Broca斜带|斜带','位于基底前脑的斜带区，邻近隔区。与额叶的布罗卡语言区分属不同解剖结构。'],
 ['basalis_meynert','basal_forebrain_cholinergic','梅内特基底核','Nucleus basalis of Meynert','NBM|Meynert基底核|迈纳特基底核|基底核团 Meynert','基底前脑的重要胆碱能细胞群。图谱单独标注其范围，便于与附近的斜带区比较。'],
 ['bnst','extended_amygdala','终纹床核','Bed nucleus of the stria terminalis','BNST|BST|终纹床核群','位于前连合附近，属于扩展杏仁核相关结构。这里展示核团的分割，终纹纤维束另有定义。'],
 ['forebrain_fibres','cerebrum','前脑纤维束','Forebrain fiber tracts','前脑白质|forebrain fibre tracts','这里收录前连合、穹隆等纤维结构的局部分割，便于观察它们与周围核团的空间关系。'],
 ['anterior_commissure','forebrain_fibres','前连合','Anterior commissure','AC|前联合','横跨中线连接两侧大脑半球的纤维结构，常用作脑内空间定位的解剖标志。'],
 ['fornix','forebrain_fibres','穹隆','Fornix','FX|海马穹隆','海马结构的重要纤维通路。这里展示下丘脑附近的图谱范围，不能据此追踪整条通路。'],
 ['mtt','forebrain_fibres','乳头丘脑束','Mammillothalamic tract','MTT|乳头体丘脑束|mammillo-thalamic tract','从乳头体走向丘脑前核群的纤维束，可以对照乳头体和丘脑前核群的位置。'],
 ['itp','forebrain_fibres','丘脑下脚','Inferior thalamic peduncle','ITP|丘脑下柄','与丘脑联系的纤维结构，图中只显示该图谱标出的局部范围。请与中脑的大脑脚区分。'],
 ['olfactory_bulb','olfactory_forebrain','嗅球','Olfactory bulb','OB','位于额叶底面，接收嗅觉感受神经元传来的信息。向后可继续查看嗅束。'],
 ['olfactory_tract','olfactory_forebrain','嗅束','Olfactory tract','嗅觉纤维束','自嗅球向后延伸的白质纤维束。图中可分别观察嗅球、嗅束及前嗅核。'],
 ['anterior_olfactory','olfactory_forebrain','前嗅核','Anterior olfactory nucleus','AON|嗅前核','位于嗅球后方、靠近嗅束的嗅觉相关结构，图谱中与嗅球和嗅束分开标注。'],
 ['amygdala_anterior_cortical','amygdala_corticomedial','杏仁核前皮质核','Anterior cortical nucleus of amygdala','前皮质核|ACo','杏仁核皮质核的前部，靠近杏仁核表面。可与后皮质核和内侧核分别比较。'],
 ['amygdala_posterior_cortical','amygdala_corticomedial','杏仁核后皮质核','Posterior cortical nucleus of amygdala','后皮质核|PCo','杏仁核皮质核的后部。图谱把它与前皮质核分别标出，方便对照两者的前后位置。'],
 ['amygdala_medial','amygdala_corticomedial','杏仁核内侧核','Medial amygdalar nucleus','MeA|内侧杏仁核|medial nucleus of amygdala','杏仁核内侧区域的一个核团。此处使用内侧核的独立标签，与整个中央内侧核群分开显示。'],
 ['amygdala_lateral','amygdala_basolateral','杏仁核外侧核','Lateral amygdalar nucleus','LA|外侧杏仁核|lateral nucleus of amygdala','基底外侧核群的组成部分。可与基底核和副基底核对照，查看三者的相邻位置。'],
 ['amygdala_basal','amygdala_basolateral','杏仁核基底核','Basolateral nucleus of amygdala','杏仁核基底外侧核|basal nucleus of amygdala','这里单独展示基底核。文献中基底外侧核群还可包括外侧核等结构，范围更大。'],
 ['amygdala_accessory','amygdala_basolateral','杏仁核副基底核','Basomedial nucleus of amygdala','副基底核|基底内侧核|accessory basal nucleus','基底外侧核群中靠内侧的部分，又称基底内侧核。可与外侧核及基底核对照。'],
 ['amygdala_central','amygdala_centromedial','杏仁核中央核群','Central nuclear group of amygdala','CeA|中央杏仁核|杏仁核中央核|central amygdala','杏仁核中央区域的核群，图谱将其和内侧核分别标注，可与较大的中央内侧核群比较。'],
 ['amygdala_anterior','amygdala','前杏仁区','Anterior amygdaloid area','AAA|杏仁前区','杏仁核复合体前部的区域，可与杏仁核前皮质核的独立分割进行对照。'],
 ['amygdala_hippocampal','amygdala','杏仁海马区','Amygdalohippocampal area','杏仁海马过渡区|杏仁海马区','杏仁核与海马相邻的过渡区域。不同图谱对该区域的分界可能有差别。'],
 ['claustrum','deep','屏状核','Claustrum','屏核','位于岛叶深面、壳核外侧的一薄层灰质，在冠状面上容易辨认它与壳核的相对位置。'],
 ['th_reuniens','thalamus_intralaminar','丘脑联合核','Nucleus reuniens','Re|reuniens nucleus|丘脑连合核','丘脑中线附近的核团。图谱将其独立标注，可与板内核群中的中央中核和束旁核比较。'],
 ['th_pulvinar','thalamus_posterior','丘脑枕','Pulvinar of thalamus','pulvinar|丘脑枕核','位于丘脑后端的隆起。此处显示宏观分割，Julich 图谱另有多个更细的丘脑枕分区。'],
 ['th_centromedian','thalamus_intralaminar','丘脑中央中核','Centromedian nucleus of thalamus','CM|中央中核','丘脑板内核群中的一个核团。缩写 CM 也可指杏仁核区域，查阅时请留意完整的归属路径。'],
 ['th_parafascicular','thalamus_intralaminar','丘脑束旁核','Parafascicular nucleus of thalamus','Pf|束旁核','丘脑板内核群的一部分，邻近中央中核。两个核团在本图谱中有各自的独立分割。'],
 ['medulla_pyramid','medulla','延髓锥体部','Pyramidal part of medulla oblongata','延髓锥体|medullary pyramid','位于延髓腹侧，包含下行运动纤维。可与位于其背侧的延髓被盖对照。'],
 ['medulla_tegmentum','medulla','延髓被盖','Tegmentum of medulla oblongata','medullary tegmentum','延髓背侧的宏观分区。区域内的细小核团需要自己的分割，无法用整片被盖定位。'],
 ['ventricles','all','脑室系统','Ventricular system','脑室|ventricles','这里展示第三脑室和第四脑室，可通过相关入口查看连接二者的中脑导水管。'],
 ['third_ventricle','ventricles','第三脑室','Third ventricle','3V|第3脑室','位于间脑中线的脑脊液腔隙，两侧邻近丘脑及下丘脑，可作为观察室周结构的空间参照。'],
 ['fourth_ventricle','ventricles','第四脑室','Fourth ventricle','4V|第4脑室','位于脑桥、延髓与小脑之间的脑脊液腔隙，经中脑导水管与第三脑室相通。']
];
for(const [root,zh,en] of [['hippocampus','海马','hippocampus'],['caudate','尾状核','caudate']]){
 for(const [part,name,pos] of [['head','头','前'],['body','体','中'],['tail','尾','后']]){
  concepts.push([root+'_'+part,root,zh+name,part+' of '+en,en+' '+part+'|'+zh+name+'部',
   '沿'+zh+'长轴划分的'+pos+'段，可和相邻段对照观察。'+(root==='hippocampus'?'头、体、尾的分法与 CA 亚区的划分角度不同。':'头、体、尾共同构成弯曲的尾状核。')]);
 }
}


// NSD uses consecutive right/left pairs, with gaps. Only the odd key is stored.
const nsdGroups={
 1:'anterior_commissure',3:'diagonal_band',5:'fornix',7:'mtt',9:'mammillary_body',
 13:'subthalamic_nucleus',15:'substantia_nigra',17:'red_nucleus',19:'medial_preoptic',
 21:'hyp_pvn',23:'hyp_dpe',25:'hyp_lateral',27:'hyp_vmh',29:'hyp_arc',31:'hyp_pe',
 33:'bnst',35:'basalis_meynert',37:'hyp_dmh',41:'zona_incerta',43:'itp',45:'hyp_son',
 47:'hyp_scn',49:'hyp_tmn',51:'hyp_ph',53:'hyp_aha'
};
const allenGroups={
 10468:'hyp_preoptic',10473:'hyp_anterior',10483:'hyp_tuberal',10495:'hyp_mammillary',
 10307:'olfactory_bulb',10308:'anterior_olfactory',12073:'olfactory_tract',
 10374:'amygdala_anterior_cortical',10375:'amygdala_posterior_cortical',10376:'amygdala_medial',
 10367:'amygdala_lateral',10368:'amygdala_basal',10369:'amygdala_accessory',
 10363:'amygdala_central',10362:'amygdala_anterior',10377:'amygdala_hippocampal',
 10335:'caudate_head',10336:'caudate_body',10337:'caudate_tail',10346:'claustrum',10350:'septal_nuclei',
 10403:'th_reuniens',10409:'th_pulvinar',10449:'th_centromedian',10450:'th_parafascicular',
 12171:'hippocampus_head',12173:'hippocampus_body',12174:'hippocampus_tail',
 12292:'superior_colliculus',12305:'inferior_colliculus',12369:'cerebral_aqueduct',
 12330:'crus_cerebri',12405:'basilar_pons',12416:'pontine_tegmentum',
 12535:'medulla_pyramid',12538:'medulla_tegmentum',12600:'inferior_olive',
 10602:'third_ventricle',12805:'fourth_ventricle',12137:'precuneus',12158:'posterior_cingulate'
};
const subregionIds=new Set(concepts.map(([id])=>id));
const isHyp=id=>id.startsWith('hyp_')||['hypothalamus','medial_preoptic','mammillary_body','mammillary_nucleus'].includes(id);
export function subregionKnowledge(id){
 if(!subregionIds.has(id)||!NAV[id])return null;
 const n=NAV[id];
 return {key:id,title:n.label,scope:'region',summary:n.summary,hint:'',references:n.references.map(r=>SOURCES[r]).filter(s=>s.url.startsWith('https:'))};
}
export function installSubregions(data){
 const rows=data.entries.map(e=>{
  const nav=e.atlas==='nsd2020'?nsdGroups[e.label-(e.label%2===0?1:0)]:allenGroups[e.label];
  if(!nav||!subregionIds.has(nav)&&!NAV[nav])throw Error('Unknown subregion '+e.id);
  return {...e,nav,subregion:true};
 });
 Object.assign(SOURCES,{nsd,allen,textbook});
 ATLAS.nsd2020={name:'Neudorfer 2020',url:nsd.url,type:'下丘脑及邻近结构',description:'来自 MNI152 2009b 空间的 0.5 mm 人脑参考分割，保留原图谱侧别。微小核团的边界为图谱估计，不能用于个人定位。'};
 ATLAS.allen2020.description='来自 Allen 人脑 3D 图谱的 0.5 mm 分割，使用 MNI ICBM152 2009b 对称空间。成对结构按中线分开展示，脑室和导水管保留单个模型。';
 for(const [id,parent,label,english,terms,summary] of concepts){
  const sources=new Set(rows.filter(e=>e.nav===id).map(e=>e.atlas==='nsd2020'?'nsd':'allen'));
  if(isHyp(id)){sources.add('textbook');sources.add('nsd');}
  if(id==='ventricles')sources.add('allen');
  if(id==='forebrain_fibres')sources.add('nsd');
  const region=['hyp_preoptic','hyp_anterior','hyp_tuberal','hyp_mammillary'].includes(id);
  const note=region?'选择 Neudorfer 可逐个比较核团，选择 Allen 可看该区整体。两套图谱的分界可能不同。':
    id==='mammillary_nucleus'?'沿用 CIT168 的乳头核分割。':sources.has('allen')?'采用 Allen 人脑图谱的宏观解剖分区。':'保留 Neudorfer 图谱的原始分割范围与侧别。';
  NAV[id]={label,parent,english,summary,aliases:terms.split('|'),kind:region?'下丘脑分区':label.endsWith('核')?'核团':'解剖结构',
   note,related:[],references:[...sources],color:NAV[parent].color};
 }
 NAV.hypothalamus.note='默认显示 Neudorfer 图谱的核团与分区。可切换到 Allen 查看四个分区，或用 CIT168 查看下丘脑整体与乳头核。';
 NAV.hypothalamus.references=['nsd','allen','textbook'];
 NAV.hypothalamus.aliases=[...new Set([...NAV.hypothalamus.aliases,'HTH','丘脑下部'])];
 NAV.mammillary_nucleus.references=['atlas','textbook'];
 NAV.tectum.note='位于中脑导水管背侧。可分别查看上丘与下丘，两者合起来称为四叠体。';
 NAV.pons.note='脑桥位于中脑与延髓之间，分为腹侧的基底部和背侧的被盖。';
 NAV.medulla.note='位于脑桥下方，向下与脊髓相连。可分别查看锥体部、被盖和下橄榄核。';
 NAV.ventricles.related=['cerebral_aqueduct'];
 NAV.third_ventricle.related=['hypothalamus','cerebral_aqueduct'];
 NAV.fourth_ventricle.related=['pons','medulla','cerebral_aqueduct'];
 NAV.hyp_pvn.related=['hyp_pe','hyp_dpe','third_ventricle'];
 NAV.hyp_pe.related=['hyp_pvn','hyp_dpe','third_ventricle'];
 NAV.hyp_scn.related=['hyp_son'];
 NAV.hyp_son.related=['hyp_scn'];
 NAV.hyp_tuberal.related=['hyp_lateral'];
 NAV.hyp_lateral.related=['hyp_tuberal'];
 NAV.mammillary_body.related=['mtt','fornix'];
 NAV.tegmentum.related=['midbrain_tegmentum','pontine_tegmentum','medulla_tegmentum'];
 for(const e of rows){
  const n=NAV[e.nav];
  e.localTitle=n.label;
  e.category=isHyp(e.nav)?'diencephalon':e.nav;
  e.terms=[...n.aliases];
  if(isHyp(e.nav))e.terms.push('下丘脑 '+n.label.replace(/^下丘脑/,''),'hypothalamus '+n.english);
  if(e.label===12158)e.localTitle='扣带回后部（后扣带参考）';
  if(e.label===51||e.label===52)e.terms.push('posterior hypothalamic nucleus');
  if(!n.references.includes(e.atlas==='nsd2020'?'nsd':'allen'))n.references=[...n.references,e.atlas==='nsd2020'?'nsd':'allen'];
 }
 return {...data,entries:rows};
}
export function extendManifest(manifest,extra){
 if(!extra)return;
 manifest.entries.push(...extra.entries);
 manifest.files.push(...extra.files);
 manifest.version=extra.version;
 for(const e of manifest.entries){
  if(e.atlas==='cit168'&&[29,30].includes(e.label))e.nav='mammillary_nucleus';
 }
}
export async function loadSubregions(){
 const r=await fetch(new URL('data/subregions.json?v=nuclei1',import.meta.url));
 if(!r.ok)throw Error('Subregions '+r.status);
 return installSubregions(await r.json());
}
export function preferredAtlas(id){
 if(id==='hypothalamus'||isHyp(id)&&id!=='mammillary_nucleus')return 'nsd2020';
 if(['pons','medulla','tectum','amygdala_corticomedial'].includes(id))return 'allen2020';
 return null;
}

