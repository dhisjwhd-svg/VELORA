/* MOON FLOWER INTERACTION ENGINE
Native modules, no dependencies, progressive enhancement. */
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine=matchMedia("(pointer:fine)").matches;
const modules=[];
function register(name,callback) {
modules.push( {
name,callback}
);
}
function boot() {
document.documentElement.classList.add("js-ready");
modules.forEach(( {
name,callback}
)=> {
try {
callback();document.documentElement.dataset[name]="ready";}
catch(error) {
console.error("[moonflower]",name,error);}
}
);
}
register("entrance",initEntrance);
register("navigation",initNavigation);
register("scroll",initScrollSystems);
register("cursor",initCursor);
register("projects",initProjects);
register("command",initCommandPalette);
register("lab",initLab);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot, {
once:true}
);
else boot();
/* 01 — entrance orchestration */
function initEntrance() {
const intro=$("#intro"),site=$("#site"),button=$("#enter");
if(!intro||!site||!button)return;
const enter=()=> {
if(intro.classList.contains("leave"))return;
intro.classList.add("leave");
site.classList.add("ready");
site.setAttribute("aria-hidden","false");
document.body.classList.remove("locked");
window.setTimeout(()=> {
intro.hidden=true;}
,1250);
window.dispatchEvent(new CustomEvent("portfolio:entered"));
}
;
button.addEventListener("click",enter);
document.body.classList.add("locked");
document.addEventListener("keydown",event=> {
if(event.key==="Enter"&&!intro.hidden&&event.target===document.body)enter();}
);
}
/* 02 — responsive navigation */
function initNavigation() {
const nav=$("#nav"),button=$("#menu");
if(!nav||!button)return;
const close=()=> {
nav.classList.remove("open");
button.setAttribute("aria-expanded","false");
button.querySelector("b").textContent="+";
}
;
button.addEventListener("click",()=> {
const open=button.getAttribute("aria-expanded")!=="true";button.setAttribute("aria-expanded",String(open));nav.classList.toggle("open",open);button.querySelector("b").textContent=open?"−":"+";}
);
$$("a",nav).forEach(link=>link.addEventListener("click",close));
document.addEventListener("keydown",event=> {
if(event.key==="Escape")close();}
);
window.addEventListener("resize",()=> {
if(innerWidth>700)close();}
, {
passive:true}
);
}
/* 03 — scroll progress, reveal choreography, parallax and active section */
function initScrollSystems() {
const bar=$("#progressBar");
let queued=false;
const update=()=> {
const max=document.documentElement.scrollHeight-innerHeight;
bar.style.width=`${max>0?Math.min(100,scrollY/max*100):0}%`;
queued=false;
}
;
addEventListener("scroll",()=> {
if(!queued) {
queued=true;requestAnimationFrame(update);}
}
, {
passive:true}
);
update();
const reveal=$$(".reveal");
if(reduced||!("IntersectionObserver"in window))reveal.forEach(el=>el.classList.add("visible"));
else {
const observer=new IntersectionObserver(entries=>entries.forEach(entry=> {
if(entry.isIntersecting) {
entry.target.classList.add("visible");observer.unobserve(entry.target);}
}
), {
threshold:.13,rootMargin:"0px 0px -35px 0px"}
);
reveal.forEach(el=>observer.observe(el));
}
initHeroTilt();
initMagnetic();
const sections=$$("main section[id],footer[id]"),links=$$("#nav a");
if("IntersectionObserver"in window) {
const spy=new IntersectionObserver(entries=>entries.forEach(entry=> {
if(entry.isIntersecting)links.forEach(link=>link.classList.toggle("current",link.hash===`#${entry.target.id}`));}
), {
rootMargin:"-35% 0px -55% 0px"}
);
sections.forEach(section=>spy.observe(section));
}
}
function initHeroTilt() {
const stage=$("#heroArt"),object=$(".hero-object");
if(!stage||!object||reduced||!fine)return;
let frame=0;
stage.addEventListener("pointermove",event=> {
const rect=stage.getBoundingClientRect(),x=(event.clientX-rect.left)/rect.width-.5,y=(event.clientY-rect.top)/rect.height-.5;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=> {
object.style.transform=`rotateX(${-y*9}deg) rotateY(${x*12}deg) translate3d(${x*9}px,${y*9}px,0)`;}
);}
);
stage.addEventListener("pointerleave",()=> {
cancelAnimationFrame(frame);object.style.transform="";}
);
}
function initMagnetic() {
if(reduced||!fine)return;
$$(".circle-link,.contact-main>a,.button").forEach(el=> {
el.addEventListener("pointermove",event=> {
const r=el.getBoundingClientRect(),x=event.clientX-r.left-r.width/2,y=event.clientY-r.top-r.height/2;el.style.translate=`${x*.07}px ${y*.07}px`;}
);
el.addEventListener("pointerleave",()=> {
el.style.translate="";}
);
}
);
}
/* 04 — custom cursor with damped following */
function initCursor() {
if(!fine||reduced)return;
const ring=$(".cursor-ring"),dot=$(".cursor-dot");
if(!ring||!dot)return;
document.body.classList.add("fine-pointer");
let x=-100,y=-100,rx=x,ry=y,frame=0;
const draw=()=> {
rx+=(x-rx)*.18;
ry+=(y-ry)*.18;
ring.style.transform=`translate3d(${rx-18}px,${ry-18}px,0)`;
if(Math.abs(x-rx)+Math.abs(y-ry)>.25)frame=requestAnimationFrame(draw);
else frame=0;
}
;
document.addEventListener("pointermove",event=> {
x=event.clientX;y=event.clientY;dot.style.transform=`translate3d(${x-4}px,${y-4}px,0)`;if(!frame)frame=requestAnimationFrame(draw);}
, {
passive:true}
);
$$("a,button,input").forEach(el=> {
el.addEventListener("pointerenter",()=>document.body.classList.add("cursor-active"));el.addEventListener("pointerleave",()=>document.body.classList.remove("cursor-active"));}
);
}
/* 05 — project filtering and card micro-interactions */
function initProjects() {
const buttons=$$("[data-filter]"),cards=$$(".project[data-category]"),count=$("#count");
if(!buttons.length)return;
const filter=value=> {
let visible=0;
cards.forEach(card=> {
const show=value==="all"||card.dataset.category===value;card.classList.toggle("hidden",!show);card.setAttribute("aria-hidden",String(!show));if(show)visible++;}
);
buttons.forEach(button=> {
const active=button.dataset.filter===value;button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));}
);
if(count)count.textContent=`SHOWING ${String(visible).padStart(2,"0")} PROJECT${visible===1?"":"S"}`;
}
;
buttons.forEach(button=> {
button.setAttribute("aria-pressed",String(button.classList.contains("active")));button.addEventListener("click",()=>filter(button.dataset.filter));}
);
cards.forEach(card=>card.addEventListener("pointermove",event=> {
if(!fine)return;const r=card.getBoundingClientRect();card.style.setProperty("--px",`${(event.clientX-r.left)/r.width*100}%`);card.style.setProperty("--py",`${(event.clientY-r.top)/r.height*100}%`);}
));
}
/* 06 — command palette: shortcut, filtering, keyboard navigation */
function initCommandPalette() {
const dialog=$("#palette"),trigger=$("#command"),close=$("#closePalette"),input=$("#paletteInput"),items=$$(".palette-items a");
if(!dialog||!trigger||!input)return;
const open=()=> {
if(!dialog.open)dialog.showModal();
input.value="";
filter("");
requestAnimationFrame(()=>input.focus());
}
;
const shut=()=>dialog.close();
const filter=query=> {
const term=query.trim().toLowerCase();
items.forEach(item=> {
item.hidden=!item.textContent.toLowerCase().includes(term);item.classList.remove("selected");}
);
items.find(item=>!item.hidden)?.classList.add("selected");
}
;
trigger.addEventListener("click",open);
close.addEventListener("click",shut);
input.addEventListener("input",()=>filter(input.value));
items.forEach(item=>item.addEventListener("click",shut));
dialog.addEventListener("click",event=> {
if(event.target===dialog)shut();}
);
document.addEventListener("keydown",event=> {
if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k") {
event.preventDefault();dialog.open?shut():open();}
if(!dialog.open||!["ArrowDown","ArrowUp"].includes(event.key))return;event.preventDefault();const visible=items.filter(item=>!item.hidden);if(!visible.length)return;const current=visible.findIndex(item=>item.classList.contains("selected"));const next=(current+(event.key==="ArrowDown"?1:-1)+visible.length)%visible.length;visible.forEach(item=>item.classList.remove("selected"));visible[next].classList.add("selected");}
);
input.addEventListener("keydown",event=> {
if(event.key==="Enter")items.find(item=>item.classList.contains("selected")&&!item.hidden)?.click();}
);
}
/* 07 — playful lab: deterministic generative grid, type deformation, orbit pulse */
function initLab() {
initGrid();
initType();
initOrbit();
}
function initGrid() {
const grid=$("#gridArt"),tile=$('[data-lab="grid"]');
if(!grid||!tile)return;
let seed=19;
for(let i=0;i<35;i++) {
const cell=document.createElement("i");
cell.style.transitionDelay=`${i%7*20}ms`;
grid.append(cell);
}
const random=()=> {
seed=(seed*9301+49297)%233280;
return seed/233280;
}
;
const shuffle=()=> {
seed+=13;
$$("i",grid).forEach((cell,index)=> {
const tone=random(),angle=Math.round(random()*3)*15,scale=.62+random()*.5;cell.style.background=tone>.84?"#d8ef73":tone>.68?"rgba(255,255,255,.75)":"rgba(255,255,255,.18)";cell.style.transform=`rotate(${angle}deg) scale(${scale})`;cell.style.opacity=String(.45+random()*.55);cell.setAttribute("aria-label",`Pattern cell ${index+1}`);}
);
}
;
tile.addEventListener("click",shuffle);
shuffle();
}
function initType() {
const tile=$('[data-lab="type"]'),type=tile?.querySelector("strong");
if(!tile||!type)return;
let active=false;
tile.addEventListener("click",()=> {
active=!active;type.style.transform=active?"skew(-9deg) rotate(-4deg) scale(1.08)":"";type.style.letterSpacing=active?"-.14em":"";}
);
}
function initOrbit() {
const tile=$('[data-lab="orbit"]'),art=tile?.querySelector(".orbit-art");
if(!tile||!art)return;
tile.addEventListener("click",()=> {
art.animate([ {
transform:"translate(-50%,-50%) rotate(0) scale(1)"}
, {
transform:"translate(-50%,-50%) rotate(180deg) scale(1.18)"}
, {
transform:"translate(-50%,-50%) rotate(360deg) scale(1)"}
], {
duration:1100,easing:"cubic-bezier(.2,.8,.2,1)"}
);}
);
}
