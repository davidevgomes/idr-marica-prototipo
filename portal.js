document.getElementById("credit").onclick=()=>document.getElementById("fontes").showModal();
let f=16;function size(d){f=d?Math.max(14,Math.min(21,f+d)):16;document.documentElement.style.fontSize=f+'px';document.body.classList.toggle('large',f>17)}

const menu=document.getElementById('menu'),nav=document.getElementById('nav'),groups=[...nav.querySelectorAll('.group')];
const mobile=()=>getComputedStyle(menu).display!=='none';
function show(active){groups.forEach(g=>{g.querySelector('button').setAttribute('aria-expanded',g===active);g.lastElementChild.hidden=g!==active})}
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);show(null)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
for(let g of groups){
 let btn=g.firstElementChild;
 g.onpointerenter=e=>{if(!mobile()&&e.pointerType==='mouse')show(g)};
 g.onpointerleave=e=>{if(!mobile()&&e.pointerType==='mouse'&&!g.lastElementChild.contains(document.activeElement))show(null)};
 btn.onclick=e=>show(!mobile()&&e.detail&&e.pointerType!=='touch'?g:g.lastElementChild.hidden?g:null);
 g.onkeydown=e=>{if(e.key==='Escape'&&!g.lastElementChild.hidden){e.preventDefault();e.stopPropagation();show(null);btn.focus()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();show(g);let links=[...g.querySelectorAll('a')],idx=links.indexOf(e.target);links[idx===-1?(e.key==='ArrowDown'?0:links.length-1):(idx+links.length+(e.key==='ArrowDown'?1:-1))%links.length].focus()}}
}
nav.onclick=e=>{if(e.target.closest('a'))toggle(false)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}else if(e.key==='Escape')show(null)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))toggle(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false);else if(!e.target.closest('.group')||e.target.matches('.group>button[aria-expanded=false]'))show(null)});
window.addEventListener('resize',()=>toggle(false));

const buttons=[...document.querySelectorAll('.filtros button')],cards=[...document.querySelectorAll('.project')];
function setGroup(i){buttons.forEach((b,n)=>b.setAttribute('aria-pressed',n===i));cards.forEach((c,n)=>c.hidden=!!i&&[1,2,3,2,1,2][n]!==i)}
buttons.forEach((b,i)=>b.onclick=()=>filter(i));
document.querySelectorAll('.atalhos a').forEach((a,i)=>a.onclick=()=>filter(i+1<4?i+1:0));
document.querySelector('nav a[href="#projetos"]').onclick=()=>filter(0);
const form=document.querySelector('#busca'),input=form.querySelector('input'),list=form.querySelector('div');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const items=[...document.querySelectorAll('.project,.pub,.materia,nav>a:not(:first-child),#midia a,#institucional a,.tools a:not([aria-label])')].map(el=>[el.querySelector('h3')?.textContent||el.textContent,el.getAttribute('href'),el.textContent+" "+(el.classList.contains("pub")?"relatório de "+el.querySelector("h3").textContent:"")+" "+({"Painel Socioeconômico":"Indicadores da população e da economia de Maricá.","Mapa da Mulher Empreendedora":"Negócios liderados por mulheres no município.","Passaporte Universitário":"Pesquisa com estudantes, formandos e egressos.","Mapa de Prevenção e Alertas":"Ocorrências de alagamentos e outros riscos naturais.","Índice de preços (IPCB)":"Evolução dos preços do consumo básico em Maricá.","Mapa Afetivo Cultural":"Memórias e manifestações culturais da cidade."}[el.querySelector("h3")?.textContent]||"")]);
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),statusBusca=document.querySelector('#statusBusca')
const catalog=items.filter(([t,u])=>t.trim()&&u).map(([t,u,txt])=>{
 const el=[...document.querySelectorAll('.project,.pub,.materia')].find(e=>e.getAttribute('href')===u)
 const type=el?.matches('.project')?'Projeto':el?.matches('.pub')?'Publicação':el?'Notícia':'Portal'
 return {t:t.trim(),u,type,search:norm(t+' '+type+' '+txt+' '+(u.startsWith('#')?'':u.split('/').slice(3).join(' ')))}
})
let active=-1
function closeList(){
 list.hidden=true;active=-1;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');statusBusca.textContent=''
}
function position(){
 if(list.hidden)return
 const rect=form.getBoundingClientRect(),v=window.visualViewport,top=v?.offsetTop||0,bottom=top+(v?.height||innerHeight)
 const above=rect.top-top-18,below=bottom-rect.bottom-18
 const up=below<180&&above>below
 list.classList.toggle('above',up)
 list.style.maxHeight=Math.min(340,Math.max(92,up?above:below))+'px'
}
function render(submit=false){
 let s=norm(input.value.trim())
 if(!s){suggest();return}
 if(s.length<2&&!submit){closeList();return}
 const terms=s.split(/\s+/)
 let hits=s.length<2?[]:catalog.filter(o=>terms.every(w=>w.length<3?o.search.split(/[^a-z0-9]+/).some(x=>x.startsWith(w)):o.search.includes(w))).sort((a,b)=>Number(norm(b.t).startsWith(s))-Number(norm(a.t).startsWith(s)))
 active=-1;input.removeAttribute('aria-activedescendant');list.replaceChildren()
 if(!hits.length){
 let msg=document.createElement('p');msg.textContent=s.length<2?'Digite pelo menos duas letras.':'Nenhum resultado nesta página.';list.append(msg)
 hits=[{t:'Todos os projetos',type:'Catálogo',u:'https://idr.marica.rj.gov.br/projetos/'},{t:'Todas as publicações',type:'Catálogo',u:'https://idr.marica.rj.gov.br/publicacoes/'},{t:'Todas as notícias',type:'Catálogo',u:'https://idr.marica.rj.gov.br/noticias'}]
 }
 hits.forEach(({t,u,type},i)=>{
 let a=document.createElement('a'),label=document.createElement('span'),cat=document.createElement('small')
 a.href=u;a.id='hit'+i;a.setAttribute('role','option');a.setAttribute('aria-selected','false');a.tabIndex=-1;highlight(label,t,terms);highlight(cat,type,terms);a.append(label,cat)
 a.onmousedown=e=>e.preventDefault();a.onclick=e=>{remember();closeList();const card=cards.find(c=>c.href===a.href);if(card){e.preventDefault();previewProject(card)}};list.append(a)
 })
 list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true');statusBusca.textContent=list.querySelector('p')?.textContent||hits.length+' sugestões';position()
}
input.oninput=()=>render();input.onfocus=()=>render();input.onclick=()=>{if(list.hidden)render()}
form.onsubmit=e=>{e.preventDefault();if(!list.hidden&&active>=0){list.querySelectorAll('a')[active].click();return}remember();input.focus();render(true)}
form.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();closeList();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault();if(list.hidden)render(true)
 let options=[...list.querySelectorAll('a')]
 active=active===-1?(e.key==='ArrowDown'?0:options.length-1):(active+options.length+(e.key==='ArrowDown'?1:-1))%options.length
 options.forEach((a,i)=>a.setAttribute('aria-selected',i===active))
 const a=options[active];input.setAttribute('aria-activedescendant',a.id)
 if(a.offsetTop<list.scrollTop)list.scrollTop=a.offsetTop
 if(a.offsetTop+a.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=a.offsetTop+a.offsetHeight-list.clientHeight
}
document.addEventListener('pointerdown',e=>{if(!form.contains(e.target))closeList()})
form.onfocusout=e=>{if(!form.contains(e.relatedTarget))closeList()}
window.addEventListener('scroll',position,{passive:true});window.visualViewport?.addEventListener('resize',position)
if(!reduced.matches&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);if(!reduced.matches)entry.target.animate([{opacity:.35,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:430,easing:'cubic-bezier(.22,.65,.35,1)'})}},{threshold:.05})
 document.querySelectorAll('.manifesto .wrap,#projetos .grid,.notas,.work .wrap,#publicacoes .grid,.partners').forEach(el=>observer.observe(el))
}


;(()=>{const sheets=["assets/idr-35.jpeg","assets/idr-36.jpeg","assets/idr-37.jpeg","assets/idr-38.jpeg","assets/idr-39.jpeg"];
window.highlight=(label,t,terms)=>{
 const text=norm(t),ranges=[]
 for(const term of terms.filter(Boolean)){
  for(let i=text.indexOf(term);i>=0;i=text.indexOf(term,i+term.length))ranges.push([i,i+term.length])
 }
 let last=0
 for(const [start,end] of ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1])){
  if(start<last)continue
  const mark=document.createElement('mark');mark.textContent=t.slice(start,end)
  label.append(t.slice(last,start),mark);last=end
 }
 label.append(t.slice(last))
}
const head=document.querySelector('header')
function compact(){head.classList.toggle('mini',scrollY>90)}
compact();addEventListener('scroll',compact,{passive:true})
const grid=document.querySelector('#projetos .grid')
let resizing
window.filter=i=>{
 if(buttons[i]?.getAttribute('aria-pressed')==='true')return
 resizing?.cancel()
 const before=cards.map(c=>c.hidden?null:c.getBoundingClientRect()),height=grid.offsetHeight
 setGroup(i)
 if(reduced.matches)return
 const timing={duration:350,easing:'cubic-bezier(.2,.7,.3,1)'}
 const after=cards.map(c=>c.getBoundingClientRect())
 resizing=grid.animate([{height:height+'px'},{height:grid.offsetHeight+'px'}],timing)
 cards.forEach((c,n)=>{
  if(c.hidden)return
  const from=before[n],to=after[n]
  c.animate([from?{transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px)',opacity:.8}:{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],timing)
 })
}
const band=document.querySelector('.numbers')
const count=new IntersectionObserver(([entry])=>{
 if(!entry.isIntersecting)return
 count.disconnect()
 if(reduced.matches)return
 band.querySelectorAll('strong').forEach(el=>{
  const num=+el.dataset.val,fmt=new Intl.NumberFormat('pt-BR',{minimumFractionDigits:Number.isInteger(num)?0:2,maximumFractionDigits:Number.isInteger(num)?0:2})
  const now=performance.now()
  function frame(time){
   const progress=Math.min(1,Math.max(0,(time-now)/950))
   el.textContent=fmt.format(num*(1-(1-progress)**3))
   if(progress<1)requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 })
},{threshold:.18})
count.observe(band)
const modal=document.querySelector('#reader')
modal.querySelector('button').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
document.querySelectorAll('.pub').forEach(a=>{
 const title=a.querySelector('h3').textContent,book=a.dataset.book
 const card=document.createElement('article'),btn=document.createElement('button')
 card.className='pub';card.dataset.book=book;card.hidden=a.hidden
 const info=a.querySelector('.pdfinfo'),link=info.querySelector('.go')
 btn.className='preview';btn.setAttribute('aria-label','Prévia de '+title);btn.setAttribute('aria-haspopup','dialog')
 btn.innerHTML='<span>Ver prévia</span>'
 const pdf=document.createElement('a');pdf.className='go';pdf.href=a.href;pdf.target='_blank';pdf.rel='noopener';pdf.innerHTML=link.innerHTML;pdf.setAttribute('aria-label','Abrir PDF de '+title)
 link.replaceWith(pdf)
 card.append(a.querySelector('.edicao'),btn,info)
 btn.onclick=()=>{
  modal.querySelector('strong').textContent=title
  modal.querySelector('img').src=sheets[book-1]
  modal.querySelector('img').alt='Primeira página de '+title
  modal.querySelector('a').href=pdf.href
  modal.showModal()
 }
 a.replaceWith(card)
})


})();(()=>{
const quiet=matchMedia('(prefers-reduced-motion: reduce)')
for(const [id,sel,name] of [['noticias','.notas','notícia'],['publicacoes','.grid','publicação']]){
 const section=document.getElementById(id),track=section.querySelector(sel),slides=Array.from(track.children),count=slides.length
 section.setAttribute('aria-roledescription','carrossel')
 section.setAttribute('aria-label',section.querySelector('h2').textContent)
 const controls=document.createElement('div')
 controls.className='pager'
 const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>'
 controls.innerHTML='<button class="prev" aria-label="'+name+' anterior">'+arrow+'</button><div class="marks"></div><button class="next" aria-label="Próxima '+name+'">'+arrow+'</button><span role="status" class="sr"></span>'
 track.after(controls)
 let current=0,anim=null,start=null,suppress=false
 const marks=slides.map((slide,i)=>{
  const btn=document.createElement('button')
  btn.setAttribute('aria-label','Destacar '+(i+1)+' de '+count+' — '+slide.querySelector('h3').textContent)
  btn.onclick=()=>go(i,i>current?1:-1)
  controls.querySelector('.marks').append(btn)
  return btn
 })
 function sizeOfTrack(){return id==='noticias'?3:innerWidth<=700?1:innerWidth<=970?2:3}
 let capacity=sizeOfTrack()
 window.addEventListener('resize',()=>{if(capacity!==sizeOfTrack()){capacity=sizeOfTrack();paint(current,0)}})
 function paint(i,dir){
   current=(i+count)%count;history.replaceState({...history.state,[id]:current},"")
   const ordered=slides.slice(current).concat(slides.slice(0,current))
   ordered.forEach((s,j)=>{s.hidden=j>=sizeOfTrack();track.append(s)})
   marks.forEach((m,j)=>m.setAttribute('aria-pressed',j===current))
   if(dir)controls.querySelector('.sr').textContent=(current+1)+' de '+count+'. '+ordered[0].querySelector('h3').textContent
 }
 function go(i,dir){
   if(i===current)return
   if(anim)anim.cancel()
   if(quiet.matches){paint(i,dir);return}
   const before=track.getBoundingClientRect().height
   paint(i,dir)
   const after=track.getBoundingClientRect().height
   if(before!==after)track.animate([{height:before+'px'},{height:after+'px'}],{duration:300,easing:'ease-out'})
   anim=track.animate([{opacity:.15,transform:'translateX('+dir*20+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:350,easing:'cubic-bezier(.22,.65,.35,1)'})
 }
 controls.querySelector('.prev').onclick=()=>go(current-1,-1)
 controls.querySelector('.next').onclick=()=>go(current+1,1)
 section.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();const dir=e.key==='ArrowLeft'?-1:1
  const wasSlide=track.contains(e.target),wasMark=e.target.closest('.marks')
  go(current+dir,dir)
  if(wasSlide)(slides[current].querySelector(".preview")||slides[current]).focus({preventScroll:true})
  if(wasMark)marks[current].focus({preventScroll:true})
 }
 track.addEventListener('touchstart',e=>{suppress=false;start=e.touches.length===1?e.touches[0]:null},{passive:true})
 track.addEventListener('touchcancel',()=>start=null)
 track.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null
   if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5){suppress=true;setTimeout(()=>suppress=false,400);const dir=dx<0?1:-1;go(current+dir,dir)}
 },{passive:true})
 track.addEventListener('click',e=>{if(suppress)e.preventDefault()},true)
 paint(history.state?.[id]||0,0)
}
document.querySelectorAll('a.go,button:not(.pager button,.group button,#menu,.tools button),.project .go,.pdfinfo .go').forEach(el=>{
 const text=[...el.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())
 if(!text)return
 const span=document.createElement('span');span.className='actionText';span.textContent=text.textContent.trim();text.replaceWith(span)
})
})()

// Histórico local e sugestões editoriais
const storeKey='idr.marica.buscas.v1'
let historyTerms=[],frequent=new Map()
try{frequent=new Map(JSON.parse(localStorage.getItem(storeKey+'.counts')))}catch{}
try{
 const saved=JSON.parse(localStorage.getItem(storeKey))
 if(Array.isArray(saved))historyTerms=saved.filter(t=>typeof t==='string').slice(0,4)
}catch{}
function saveTerms(terms){
 historyTerms=terms
 if(!terms.length){frequent.clear();try{localStorage.removeItem(storeKey+'.counts')}catch{}}
 try{if(terms.length)localStorage.setItem(storeKey,JSON.stringify(terms));else localStorage.removeItem(storeKey)}catch{}
}
function remember(){
 const q=input.value.trim()
 if(q.length<2||q.length>80)return
 const key=norm(q)
 frequent.set(key,(Number(frequent.get(key))||0)+1)
 if(frequent.size>20)frequent.delete(frequent.keys().next().value)
 try{localStorage.setItem(storeKey+'.counts',JSON.stringify([...frequent]))}catch{}
 saveTerms([q,...historyTerms.filter(t=>norm(t)!==norm(q))].slice(0,4))
}
function suggest(){
 active=-1;input.removeAttribute('aria-activedescendant');list.replaceChildren()
 const rows=historyTerms.map(t=>[t,frequent.get(norm(t))>1?'Frequente neste dispositivo':'Recente'])
 for(const [term,n] of [...frequent].sort((a,b)=>b[1]-a[1])){
  if(n>1&&rows.length<6&&!historyTerms.some(t=>norm(t)===term))rows.push([term,'Frequente neste dispositivo'])
 }
 if(rows.length)rows.push(['Limpar histórico','Neste dispositivo'])
 for(const t of ['IPCB','Passaporte Universitário','Mapa da Mulher Empreendedora','Ensino superior'])if(!rows.some(([x])=>norm(x)===norm(t)))rows.push([t,'Sugestão'])
 rows.forEach(([title,type],i)=>{
  const a=document.createElement('a'),label=document.createElement('span'),cat=document.createElement('small')
  a.id='hit'+i;a.href='#busca';a.tabIndex=-1;a.setAttribute('role','option');a.setAttribute('aria-selected','false')
  label.textContent=title;cat.textContent=type;a.append(label,cat)
  a.onmousedown=e=>e.preventDefault()
  a.onclick=e=>{e.preventDefault();if(type==='Neste dispositivo'){saveTerms([]);suggest();return}input.value=title;input.focus();render()}
  list.append(a)
 })
 list.hidden=false;list.scrollTop=0;input.setAttribute('aria-expanded','true')
 statusBusca.textContent=historyTerms.length+' buscas recentes e sugestões';position()
}
const detail=document.querySelector('#projectDetail')
const descriptions=[
 ['Indicadores','Consulte dados sobre população e economia para acompanhar as mudanças em Maricá.'],
 ['Mapas','Localize negócios liderados por mulheres e conheça a distribuição dos empreendimentos pelo município.'],
 ['Pesquisas','Conheça a pesquisa do IDR com estudantes, formandos e egressos do Passaporte Universitário.'],
 ['Mapas','Consulte o mapa de ocorrências de alagamentos e outros riscos naturais no município.'],
 ['Indicadores','Acompanhe como variam os preços dos itens de consumo básico em Maricá.'],
 ['Mapas','Explore lugares ligados à memória dos moradores e às manifestações culturais de Maricá.']
]
function previewProject(card){
 const i=cards.indexOf(card)
 detail.querySelector('img').src=getComputedStyle(card.querySelector('.poster')).backgroundImage.match(/url\(["']?([^"')]+)/)[1]
 detail.querySelector('small').textContent=descriptions[i][0]
 detail.querySelector('h2').textContent=card.querySelector('h3').textContent
 detail.querySelector('p').textContent=descriptions[i][1]
 detail.querySelector('a').href=card.href
 detail.showModal()
}
cards.forEach(card=>{
 card.setAttribute('aria-haspopup','dialog')
 card.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();previewProject(card)}
})
detail.querySelector('button').onclick=()=>detail.close()
detail.onclick=e=>{if(e.target===detail)detail.close()}
const coast=document.querySelector('#coast'),motion=document.querySelector('#motion')
const beach=document.querySelector('#beach'),team=document.querySelector('#team')
let enabled=!reduced.matches&&!navigator.connection?.saveData,visible=false,frame,previous=0,elapsed=0,stage=0,failed=false
function controls(){
 const label=enabled?'Pausar':elapsed||stage?'Continuar':'Iniciar'
 motion.dataset.paused=String(!enabled)
 motion.querySelector('path').setAttribute('d',enabled?'M6 4v12M14 4v12':'M5 3l11 7-11 7Z')
 motion.setAttribute('aria-label',label+' sequência de fotos e vídeo')
}
function zoom(photo,time,duration){
 photo.style.transform=reduced.matches?'none':'scale('+(1+.045*Math.min(1,time/duration))+')'
}
function change(n){stage=n;elapsed=0;controls()}
function running(){return enabled&&visible&&!document.hidden}
function play(){
 coast.muted=true
 coast.play().catch(e=>{if(e.name!=='AbortError')failed=true})
}
function tick(now){
 if(!running())return
 if(previous)elapsed+=Math.min(200,now-previous)
 previous=now
 const fade=t=>reduced.matches?1:(1-Math.cos(Math.PI*Math.min(1,t/1600)))/2
 if(stage===0){
  zoom(team,elapsed,13600)
  coast.style.opacity=coast.currentTime>0&&!failed?1-fade(elapsed):0;beach.style.opacity=0
  if(elapsed>1600&&!coast.paused)coast.pause()
  if(elapsed>12000)change(1)
 }else if(stage===1){
  if(elapsed<1700)zoom(team,12000+elapsed,13600)
  zoom(beach,elapsed,9600)
  beach.style.opacity=fade(elapsed)
  if(elapsed>3500&&!coast.src&&!failed){coast.preload='auto';coast.src='assets/marica.mp4';coast.load()}
  if(elapsed>8000){
   if(failed||elapsed>13500){beach.style.opacity=1-fade(elapsed-(failed?8000:13500));if(+beach.style.opacity===0)change(0)}
   else if(coast.readyState>=2){coast.currentTime=0;play();change(2)}
  }
 }else{
  zoom(beach,8000+coast.currentTime*1000,9600)
  const opacity=fade(coast.currentTime*1000)
  coast.style.opacity=opacity
  if(opacity===1)beach.style.opacity=0
  if(failed||coast.ended||coast.duration-coast.currentTime<1.6){change(0);if(failed)coast.style.opacity=0}
 }
 frame=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(frame);previous=0;controls()
 if(!running()){coast.pause();return}
 if(stage===2)play()
 frame=requestAnimationFrame(tick)
}
coast.onerror=()=>failed=true
motion.onclick=()=>{enabled=!enabled;sync()}
reduced.addEventListener('change',()=>{if(reduced.matches){team.style.transform=beach.style.transform='none'}enabled=!reduced.matches&&!navigator.connection?.saveData;sync()})
document.addEventListener('visibilitychange',sync)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(coast)
controls()

const fullHint=input.placeholder
function fitHint(){
 input.placeholder=input.clientWidth<295?'Buscar no portal':input.clientWidth<380?'Buscar projetos e notícias':fullHint
}
new ResizeObserver(fitHint).observe(input)
