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
