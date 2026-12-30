const head = document.querySelector('header')
function compact(){ head.classList.toggle('mini',scrollY>90) }
compact()
addEventListener('scroll',compact,{passive:true})

const form=document.querySelector('.refine')
if(form){
 const search=form.elements.q, topic=form.elements.topic, year=form.elements.year
 const buttons=[...form.querySelectorAll('[data-topic]')]
 const list=document.querySelector('.listing,.shelves')
 const total=document.querySelector('.total'), anchor=total.parentElement
 const pager=document.querySelector('.pages')
 const books=list.classList.contains('shelves')
 const limit=books?10:Number(list.dataset.limit)
 const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const entries=Array.from(list.children,el=>({el,text:norm(el.textContent+' '+el.dataset.key)}))
 const kinds={'Relatório':'Relatórios','Livro':'Livros','Maricá em Números':'Maricá em Números'}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const folders=books?acervo.folders.map(f=>{
  const items=acervo.books.filter(d=>d.pasta_id===f.id)
  return {...f,items,ano:f.ano||Math.max(...items.map(d=>d.ano))||null}
 }).filter(f=>f.items.length):[]
 const folderFor=d=>folders.find(f=>f.id===d.pasta_id)
 const escape=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 let selected='',page=1,folder=null,animation
 function href(n,id){
  const params=new URLSearchParams()
  if(search.value.trim())params.set('q',search.value.trim())
  if(selected)params.set('categoria',selected)
  if(year?.value)params.set('ano',year.value)
  if(n>1)params.set('pagina',n)
  if(id)params.set('pasta',id)
  return location.pathname.split('/').pop()+(params.size?'?'+params:'')
 }
 function readLocation(){
  const p=new URLSearchParams(location.search)
  search.value=p.get('q')||''
  selected=p.get('categoria')||''
  if(topic){topic.value=selected;selected=topic.value}
  else if(!buttons.some(b=>b.dataset.topic===selected))selected=''
  if(year)year.value=p.get('ano')||''
  page=Math.max(1,Math.floor(Number(p.get('pagina'))||1))
  folder=folders.find(f=>String(f.id)===p.get('pasta'))
  refresh()
 }
 function folderArt(f){
  const n=f.items.length
  return '<span aria-hidden="true" class="folder-art '+escape(f.cor||'marinho')+'"><span class="papers"><img width="240" height="330" loading="lazy" src="'+escape(f.capa||f.items[0].capa)+'" alt=""></span><span class="flap">'+n+'<small>'+(n===1?'Documento':'Documentos')+'</small></span></span>'
 }
 function card(d){
  const parent=folderFor(d)
  const context=!folder&&parent?'<small class="where">Na pasta '+escape(parent.titulo)+'</small>':''
  const action=d.items?'Abrir pasta':d.arquivo.endsWith('.pdf')?'Ler ou baixar':'Consultar no Drive'
  const visual=d.items?folderArt(d):'<img class="book-cover" src="'+escape(d.capa)+'" alt="" width="240" height="330" loading="lazy">'
  const attrs=d.items?'data-folder="'+d.id+'" href="'+escape(href(page,d.id))+'"':'href="'+escape(d.arquivo)+'" target="_blank" rel="noopener"'
  return '<a class="book" '+attrs+'>'+visual+'<span class="book-label">'+(d.items?'Pasta':escape(d.classificacao))+'</span><h3>'+escape(d.titulo)+'</h3>'+context+'<strong>'+action+' <span aria-hidden="true">'+(d.items?'→':'↗')+'</span></strong></a>'
 }
 function shelves(terms){
  if(folder){
   return [[{title:folder.titulo,items:folder.items}]]
  }
  const filter=d=>{
   if(year?.value&&String(d.ano)!==year.value)return false
   if(selected==='Panoramas'||selected==='Boletins'){
    if(!norm(d.titulo).includes(selected==='Panoramas'?'panorama':'boletim'))return false
   }else if(selected&&selected!==kinds[d.classificacao])return false
   const text=norm([d.titulo,d.ano,d.key,d.classificacao,d.descricao].join(' '))
   return terms.every(t=>text.includes(t))
  }
  // Pesquisa textual mostra o documento diretamente, mesmo quando está em uma pasta.
  const items=terms.length?acervo.books:[...folders,...acervo.books.filter(d=>!folderFor(d))]
  const matches=items.filter(filter).sort((a,b)=>
   Object.keys(kinds).indexOf(a.classificacao)-Object.keys(kinds).indexOf(b.classificacao)||
   (a.classificacao==='Relatório'?b.ano-a.ano:0)||a.ordem-b.ordem)
  const groups=[]
  for(const d of matches){
   const title=kinds[d.classificacao]||d.classificacao
   const date=d.classificacao==='Relatório'?d.ano:null
   let last=groups.at(-1)
   if(!last||last.title!==title||last.date!==date||last.items.length===limit){
    last={title,date,items:[]};groups.push(last)
   }
   last.items.push(d)
  }
  // Mantém cada ano junto sempre que couber em uma página.
  const pages=[[]]
  let used=0
  for(const g of groups){
   if(used+g.items.length>limit){pages.push([]);used=0}
   pages.at(-1).push(g)
   used+=g.items.length
  }
  return pages
 }
 function renderBooks(terms){
  const pages=shelves(terms)
  if(!folder)page=Math.min(page,pages.length)
  const now=pages[folder?0:page-1]
  const count=pages.flat().reduce((n,g)=>n+g.items.length,0)
  let html=''
  if(folder){
   html='<a class="back" href="'+escape(href(page))+'" data-return>← Voltar ao acervo</a>'
   html+='<div class="folder-intro '+escape(folder.cor||'marinho')+'"><h2>'+escape(folder.titulo)+'</h2><p>'+escape(folder.descricao)+'</p></div>'
  }
  for(const group of now){
   const title=folder?'Documentos':escape(group.title)
   html+='<section class="shelf"><h2>'+title+(group.date?' <span>'+group.date+'</span>':'')+'</h2><div class="volumes">'+group.items.map(card).join('')+'</div></section>'
  }
  list.innerHTML=html
  const start=folder?0:pages.slice(0,page-1).flat().reduce((n,g)=>n+g.items.length,0)
  const end=start+now.reduce((n,g)=>n+g.items.length,0)
  const unit=folder||terms.length?'documento':'item'
  return {start,end,count,num:pages.length,unit}
 }
 function renderCards(terms){
  const hits=entries.filter(({el,text})=>(!selected||selected===el.dataset.tag)&&
   (!year?.value||year.value===el.dataset.year)&&terms.every(t=>text.includes(t)))
  const num=Math.max(1,Math.ceil(hits.length/limit))
  page=Math.min(page,num)
  const start=(page-1)*limit,end=Math.min(start+limit,hits.length)
  const shown=hits.slice(start,end)
  for(const entry of entries){
   entry.el.hidden=!shown.includes(entry)
   entry.el.classList.toggle('lead',entry===shown[0]&&shown.length>=3)
  }
  return {start,end,count:hits.length,num,unit:'resultado'}
 }
 function paginate(num){
  pager.hidden=num<2
  pager.replaceChildren()
  if(pager.hidden)return
  function add(n,label,dir){
   const el=document.createElement('a')
   el.href=href(n)
   el.dataset.page=n
   el.setAttribute('aria-label',dir?label:'Página '+n)
   if(dir){el.rel=dir;el.innerHTML=dir==='prev'?'‹ <span>Anterior</span>':'<span>Próxima</span> ›'}
   else el.textContent=n
   if(n===page)el.setAttribute('aria-current','page')
   pager.append(el)
  }
  if(page>1)add(page-1,'Página anterior','prev')
  for(let n=1;n<=num;n++)add(n)
  if(page<num)add(page+1,'Próxima página','next')
 }
 function refresh(){
  buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===selected))
  const terms=norm(search.value.trim()).split(/\s+/).filter(Boolean)
  const {start,end,count,num,unit}=books?renderBooks(terms):renderCards(terms)
  const plural=unit==='item'?'itens':unit+'s'
  total.textContent=count?(count===1?'1 '+unit:(num>1?(start+1)+'–'+end+' de ':'')+count+' '+plural):
   'Nenhum resultado. Tente outro termo ou limpe os filtros.'
  paginate(num)
  if(!reduced.matches){
   animation?.cancel()
   animation=list.animate([{opacity:.42,transform:'translateY(5px)'},{opacity:1,transform:'none'}],
    {duration:215,easing:'cubic-bezier(.2,.65,.35,1)'})
  }
 }
 function update(method,move=false){
  refresh()
  const dest=href(page,folder?.id)
  if(new URL(dest,location.href).href!==location.href){
   try{history[method+'State']({},'',dest)}catch{location.href=dest}
  }
  if(move){
   anchor.focus({preventScroll:true})
   anchor.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'})
  }
 }
 function filter(method){
  page=1;folder=null
  if(topic)selected=topic.value
  update(method)
 }
 search.oninput=()=>filter('replace')
 if(topic)topic.onchange=()=>filter('push')
 if(year)year.onchange=()=>filter('push')
 for(const button of buttons)button.onclick=()=>{
  selected=button.dataset.topic;filter('push')
 }
 form.onsubmit=e=>{e.preventDefault();filter('replace')}
 form.onreset=e=>{
  e.preventDefault();search.value='';selected=''
  if(year)year.value=''
  if(topic)topic.value=''
  filter('push');search.focus({preventScroll:true})
 }
 function follow(e){
  const a=e.target.closest('a[data-page],a[data-folder],a[data-return]')
  if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
  e.preventDefault()
  const previous=folder
  if(a.dataset.page)page=Number(a.dataset.page)
  folder=folders.find(f=>f.id===Number(a.dataset.folder))
  update('push',true)
  if(previous&&!folder){
   const origin=list.querySelector('[data-folder="'+previous.id+'"]')
   if(origin){origin.focus({preventScroll:true});origin.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})}
  }
 }
 list.addEventListener('click',follow)
 pager.addEventListener('click',follow)
 addEventListener('popstate',readLocation)
 addEventListener('pageshow',e=>{if(e.persisted)readLocation()})
 readLocation()
}
document.querySelectorAll('.shot img').forEach(img=>{
 function fallback(){img.parentElement.hidden=true}
 img.onerror=fallback
 if(img.complete&&!img.naturalWidth)fallback()
})
