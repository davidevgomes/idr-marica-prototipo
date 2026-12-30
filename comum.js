document.getElementById("credit").onclick=()=>document.getElementById("fontes").showModal();
let f=16;function size(d){f=d?Math.max(14,Math.min(21,f+d)):16;document.documentElement.style.fontSize=f+'px';document.body.classList.toggle('large',f>17)}

const menu=document.getElementById('menu'),nav=document.getElementById('nav'),groups=[...nav.querySelectorAll('.group')];
const mobile=()=>getComputedStyle(menu).display!=='none';
function show(active){groups.forEach(g=>{g.querySelector('button').setAttribute('aria-expanded',g===active);g.lastElementChild.hidden=g!==active})}
function toggle(on){nav.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);show(null)}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
for(const g of groups){
 const btn=g.querySelector('button'),panel=g.querySelector('.panel')
 let openedByHover=false
 g.onpointerenter=e=>{
  if(!mobile()&&e.pointerType==='mouse'&&!nav.querySelector('.panel:focus-within')){
   openedByHover=panel.hidden
   show(g)
  }
 }
 g.onpointerleave=e=>{
  if(!mobile()&&e.pointerType==='mouse'&&!panel.contains(document.activeElement))show(null)
  openedByHover=false
 }
 btn.onclick=e=>{
  show(panel.hidden||(e.detail&&openedByHover)?g:null)
  openedByHover=false
 }
 g.onkeydown=e=>{
  if(e.key==='Escape'&&!panel.hidden){
   e.preventDefault();e.stopPropagation();show(null);btn.focus()
  }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault();show(g)
   const links=[...panel.querySelectorAll('a')],idx=links.indexOf(e.target)
   const next=idx<0?(e.key==='ArrowDown'?0:links.length-1):(idx+links.length+(e.key==='ArrowDown'?1:-1))%links.length
   links[next].focus()
  }
 }
}
nav.onclick=e=>{if(e.target.closest('a'))toggle(false)}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(nav.classList.contains('open')){toggle(false);menu.focus()}else show(null)
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))toggle(false)})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('header'))toggle(false)
 else if(e.target.closest('.group')!==nav.querySelector('.panel:not([hidden])')?.parentElement)show(null)
})
let narrow=mobile()
window.addEventListener('resize',()=>{if(narrow!==mobile()){narrow=mobile();toggle(false)}})
