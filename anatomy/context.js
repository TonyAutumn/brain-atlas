// Textbook pathways and explicitly scoped animal observations, independent of
// network membership, paper evidence, nearby geometry and the user's saved pins.
const textbook='https://nba.uth.tmc.edu/neuroscience/s4/chapter01.html';
const arcuate='https://pmc.ncbi.nlm.nih.gov/articles/pmid/32610101/';
const scn='https://www.ncbi.nlm.nih.gov/books/NBK546664/';
const bnst='https://pmc.ncbi.nlm.nih.gov/articles/PMC7891577/';
const paths=[
 ['hypothalamus','hippocampus','海马结构经穹隆与下丘脑的乳头体及视前区等相联系。',textbook],
 ['hypothalamus','amygdala','杏仁核经终纹等通路与下丘脑的视前区和腹内侧区相联系。',textbook],
 ['hypothalamus','thalamus_anterior','乳头核通过乳头丘脑束投射到丘脑前核群。',textbook],
 ['mammillary_body','hippocampus','穹隆连接海马结构和内侧乳头核。这里用乳头体显示内侧乳头核所在范围。',textbook],
 ['mammillary_nucleus','thalamus_anterior','乳头核通过乳头丘脑束投射到丘脑前核群。',textbook],
 ['mammillary_body','thalamus_anterior','乳头体内的乳头核通过乳头丘脑束投射到丘脑前核群。',textbook],
 ['hyp_preoptic','amygdala','杏仁核与视前区之间的联系可经终纹和杏仁核腹侧传出通路。',textbook],
 ['hyp_vmh','amygdala','终纹连接杏仁核和下丘脑腹内侧区。此处以腹内侧核标记该区的位置。',textbook],
 ['hyp_arc','hyp_pvn','动物研究中，弓状核的部分 POMC 神经元投射至下丘脑室旁核。',arcuate],
 ['hyp_arc','hyp_lateral','动物研究中，弓状核的部分 POMC 神经元投射至下丘脑外侧区。',arcuate],
 ['hyp_scn','hyp_dmh','视交叉上核的输出可到达下丘脑背内侧核，与节律调节有关。',scn],
 ['hyp_scn','medial_preoptic','视交叉上核的输出可到达内侧视前核。',scn],
 ...['hyp_pvn','hyp_dmh','hyp_arc','hyp_lateral'].map(target=>['bnst',target,
  '小鼠示踪研究观察到终纹床核背内侧部向该下丘脑区域的投射。图中以人脑终纹床核整体标示大致位置。',bnst])
];
export function comparisons(id,nav){
 const rows=paths.filter(([a,b])=>id===a||id===b).map(([a,b,text,url])=>({id:a===id?b:a,text,url}));
 for(const other of nav[id]?.related||[]){
  if(nav[other]&&!rows.some(r=>r.id===other))rows.push({id:other,text:'按解剖位置对照，未据此推断神经连接。'});
 }
 return rows;
}

// Project real mesh centres on every camera change. Pointers never resize the mesh.
export function createLocator(container){
 const make=(tag,cls)=>{
  const el=document.createElement(tag);el.className=cls;container.append(el);return el;
 };
 const anchor=make('div','brain-locator'),other=make('div','brain-locator partner');
 const connector=make('div','brain-link');
 const endpoints=[anchor,other];
 for(const el of endpoints){
  el.hidden=true;
  el.append(document.createElement('i'),document.createElement('span'));
 }
 connector.hidden=true;
 let items=[],linked=false;
 function set(next,draw){
  items=next;linked=draw;
  endpoints.forEach((el,i)=>{el.hidden=!next[i];el.lastChild.textContent=next[i]?.name||'';});
  connector.hidden=true;
 }
 function update(camera,w,h,clip){
  const projected=items.map(({point})=>point.clone().project(camera));
  const top=projected.length===2&&projected[1].y>projected[0].y?1:0;
  const pts=items.map(({point},i)=>{
   const p=projected[i],el=endpoints[i];
   const x=(1+p.x)*w/2,y=(1-p.y)*h/2;
   el.hidden=Math.abs(p.z)>1||x<0||x>w||y<0||y>h||!!(clip&&clip.distanceToPoint(point)<0);
   if(el.hidden)return null;
   el.style.transform='translate('+x+'px,'+y+'px)';
   const side=x>w*.56?-1:1,up=i===top?y>64:y>h-64;
   const offset=Math.min(84,w*.16)*side;
   const label=el.lastChild,dx=offset+(side<0?-label.offsetWidth:0);
   label.style.left=Math.max(6-x,Math.min(w-x-label.offsetWidth-6,dx))+'px';
   label.style.top=(up?-55:29)+'px';
   segment(el.firstChild,0,0,offset,up?-42:42);
   return {x,y};
  });
  connector.hidden=!(linked&&pts[0]&&pts[1]);
  if(!connector.hidden)segment(connector,pts[0].x,pts[0].y,pts[1].x,pts[1].y);
 }
 function segment(el,x,y,x2,y2){
  el.style.width=Math.hypot(x2-x,y2-y)+'px';
  el.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(y2-y,x2-x)+'rad)';
 }
 return {set,update};
}

