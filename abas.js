const head=document.querySelector('header')
function compact(){head.classList.toggle('mini',scrollY>90)}
compact();addEventListener('scroll',compact,{passive:true})
const form=document.querySelector('.refine')
if(form){
 const list=document.querySelector('.listing'),more=document.querySelector('.more'),limit=+list.dataset.limit
 const search=form.querySelector('input'),topic=form.querySelector('#topic'),year=form.querySelector('#year')
 const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const entries=Array.from(list.children)
 let count=limit
 function refresh(reset=true){
 if(reset)count=limit
 const terms=norm(search.value.trim()).split(/\s+/)
 let hits=0
 for(const item of entries){
  const match=(!topic.value||topic.value===item.dataset.tag)&&(!year?.value||year.value===item.dataset.year)&&terms.every(t=>norm(item.textContent+' '+item.dataset.key).includes(t))
  item.hidden=!match||++hits>count
  item.classList.toggle('lead',match&&hits===1)
 }
 more.hidden=hits<=count
 document.querySelector('.total').textContent=hits?Math.min(hits,count)+' de '+hits+(hits===1?' resultado':' resultados'):'Nenhum resultado. Tente outro termo ou limpe os filtros.'
 }
 form.oninput=()=>refresh()
 form.onsubmit=e=>{e.preventDefault();refresh()}
 form.onreset=()=>setTimeout(refresh)
 more.onclick=()=>{let old=entries.filter(e=>!e.hidden);count+=limit;refresh(false);entries.find(e=>!e.hidden&&!old.includes(e))?.focus({preventScroll:true})}
 refresh()
}
document.querySelectorAll('.shot img').forEach(img=>{function fallback(){img.parentElement.hidden=true;img.parentElement.style.display='none'}img.onerror=fallback;if(img.complete&&!img.naturalWidth)fallback()})
