(() => {
const $=id=>document.getElementById(id),svg=$('map-svg'),canvas=$('map-canvas'),NS='http://www.w3.org/2000/svg';
const tree={name:'Публичная власть и кадры',children:[
{name:'Элементы публичной власти',children:[
{name:'Государственная власть',children:['Уровни: федеральный и субъектов РФ','Субъекты: органы госвласти','Легитимность: законность, поддержка, признание']},
{name:'Местное самоуправление',children:['Уровень: местное сообщество','Статус: самостоятельность по ст. 12','Основа: самоорганизация граждан']},
{name:'Государственная служба',children:['Сущность: обеспечение полномочий','Виды: гражданская, военная, иные','Институты: правовой, организационный, социальный']},
{name:'Муниципальная служба',children:['Сущность: деятельность на должностях МСУ','Наниматель: муниципальное образование','Основание: трудовой договор (контракт)']}
]},
{name:'Конституционные нормы и основы',children:[
{name:'Статьи 3 и 10–12 Конституции РФ',children:['Принцип разделения властей','Самостоятельность МСУ вне госорганов']},
{name:'Статьи 130–133 Конституции РФ',children:['Взаимодействие в единой системе','Финансовые гарантии полномочий']},
{name:'Федеральное законодательство',children:['ФЗ № 33-ФЗ: организация публичной власти','ФЗ № 58-ФЗ: система госслужбы','ФЗ № 79-ФЗ и № 25-ФЗ: статусы служб']}
]},
{name:'Шесть законодательных мостов взаимосвязи',children:['Квалификационные требования: единство стандартов','Ограничения и обязательства: общие нормы','Профессиональное развитие: единая подготовка','Стаж службы: взаимный учёт выслуги лет','Оплата труда и гарантии: соотносительность условий','Пенсионное обеспечение: соотносительность выплат']}
]};
let id=0;function normalize(n,dep=0){if(typeof n==='string')n={name:n};return{name:n.name,id:id++,dep,children:(n.children||[]).map(x=>normalize(x,dep+1))}}
const root=normalize(tree),expanded=new Set([root.id]),colors=['#e5ddfa','#d9e8fc','#d7f0ed','#e1f2d7'];let scale=1,all=false,mapOffset=0;
const isMobile=()=>matchMedia('(max-width:800px)').matches;
function centerNode(n){if(!isMobile()||!Number.isFinite(n.y))return;canvas.scrollTo({top:Math.max(0,(n.y+n.h/2+mapOffset)*scale-canvas.clientHeight/2),left:Math.max(0,(n.x+n.w/2)*scale-canvas.clientWidth/2),behavior:'auto'})}
function el(t,attrs={}){const n=document.createElementNS(NS,t);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n}
const widths=[180,220,220,245],row=80,gap=51,margin=24;
function wrap(str,max){const words=str.split(' '),lines=[];let current='';for(const w of words){const next=current?current+' '+w:w;if(next.length>max&&current){lines.push(current);current=w}else current=next}if(current)lines.push(current);return lines}
function render(){svg.replaceChildren();let maxDepth=0,nextY=margin,nodes=[],edges=[];function layout(n){const kids=expanded.has(n.id)?n.children:[];const w=widths[n.dep]||245,h=66,x=margin+widths.slice(0,n.dep).reduce((a,b)=>a+b+gap,0);let y;if(kids.length){const out=kids.map(layout);y=(out[0].y+out[out.length-1].y)/2;out.forEach(k=>edges.push([n,k]))}else{y=nextY;nextY+=row}Object.assign(n,{x,y,w,h});maxDepth=Math.max(maxDepth,n.dep);nodes.push(n);return n}layout(root);let totalW=margin*2+widths.slice(0,maxDepth+1).reduce((a,b)=>a+b,0)+maxDepth*gap,totalH=Math.max(380,nextY+margin);let actualW=Math.max(totalW,canvas.clientWidth/scale),actualH=Math.max(totalH,canvas.clientHeight/scale);const verticalOffset=Math.max(0,(actualH-totalH)/2);mapOffset=verticalOffset;svg.setAttribute('viewBox','0 0 '+actualW+' '+actualH);svg.style.width=actualW*scale+'px';svg.style.height=actualH*scale+'px';const group=el('g',{transform:'translate(0 '+verticalOffset+')'});svg.append(group);
for(const [a,b]of edges){const x1=a.x+a.w,y1=a.y+a.h/2,x2=b.x,y2=b.y+b.h/2,mid=(x1+x2)/2;group.append(el('path',{d:'M '+x1+' '+y1+' C '+mid+' '+y1+' '+mid+' '+y2+' '+x2+' '+y2,fill:'none',stroke:'#b9b9c6','stroke-width':'1.5'}))}
nodes.sort((a,b)=>a.dep-b.dep);
for(const n of nodes){const g=el('g',{transform:'translate('+n.x+' '+n.y+')',class:'map-svg-node'}),has=n.children.length>0;g.append(el('rect',{width:n.w,height:n.h,rx:11,fill:colors[Math.min(n.dep,3)],stroke:'#c4cbd0','stroke-width':'1'}));const lines=wrap(n.name,Math.floor((n.w-(has?33:20))/7.1)),t=el('text',{x:12,y:n.h/2-(lines.length-1)*8+4,fill:'#263238','font-family':'Arial, sans-serif','font-size':'13','font-weight':n.dep===0?'600':'400'});lines.forEach((l,i)=>{const ts=el('tspan',{x:12,dy:i?'16':'0'});ts.textContent=l;t.append(ts)});g.append(t);if(has){const c=el('circle',{cx:n.w-15,cy:n.h/2,r:9,fill:'#ffffffa8',stroke:'#c3c8d0','stroke-width':'1'});g.append(c);const p=el('text',{x:n.w-15,y:n.h/2+4,'text-anchor':'middle',fill:'#5b6571','font-size':'13','font-family':'Arial'});p.textContent=expanded.has(n.id)?'−':'+';g.append(p);g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',n.name);g.setAttribute('aria-expanded',String(expanded.has(n.id)));function toggle(){expanded.has(n.id)?expanded.delete(n.id):expanded.add(n.id);all=false;$('map-expand').textContent='Развернуть всё';render();centerNode(n)}g.addEventListener('click',toggle);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})}group.append(g)}}
function zoom(delta){scale=Math.max(.5,Math.min(2,scale+delta));render();$('map-zoom-in').disabled=scale>=2;$('map-zoom-out').disabled=scale<=.5}
$('map-zoom-in').addEventListener('click',()=>zoom(.15));$('map-zoom-out').addEventListener('click',()=>zoom(-.15));$('map-reset').addEventListener('click',()=>{scale=1;canvas.scrollTo(0,0);render();centerNode(root)});$('map-expand').addEventListener('click',()=>{all=!all;expanded.clear();function walk(n){if(n.children.length){expanded.add(n.id);n.children.forEach(walk)}}if(all)walk(root);else expanded.add(root.id);$('map-expand').textContent=all?'Свернуть всё':'Развернуть всё';render();centerNode(root)});new ResizeObserver(()=>render()).observe(canvas);render();
})();
